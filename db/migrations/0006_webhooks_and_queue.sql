-- 0006 — webhook events and the durable task queue

-- ── webhook events ──────────────────────────────────────────────────────

create table public.webhook_events (
  id                  uuid primary key default gen_random_uuid(),
  provider            text not null check (provider in ('clipsdk', 'dodo', 'resend')),

  -- The provider's own event identifier. Unique per provider, which is what
  -- makes duplicate delivery harmless.
  provider_event_id   text not null,
  event_type          text not null,

  signature_status    text not null
                        check (signature_status in ('verified', 'failed', 'missing')),
  processing_status   webhook_status not null default 'received',

  attempt             integer not null default 1,
  retry_count         integer not null default 0,
  last_error          text,

  -- The raw verified payload. Kept for reconciliation and support; never
  -- returned to a browser, and never containing signing secrets.
  payload             jsonb not null default '{}'::jsonb,

  related_record_type text,
  related_record_id   text,

  received_at         timestamptz not null default now(),
  processed_at        timestamptz,

  constraint webhook_events_attempt_positive check (attempt >= 1),
  constraint webhook_events_retry_nonneg check (retry_count >= 0)
);

comment on table public.webhook_events is
  'Every inbound provider event, verified or not. Deduplicated on provider_event_id so a retry cannot process twice.';

create unique index webhook_events_provider_event_unique
  on public.webhook_events (provider, provider_event_id);

create index webhook_events_received_idx on public.webhook_events (received_at desc);
create index webhook_events_status_idx on public.webhook_events (processing_status)
  where processing_status in ('received', 'failed', 'retrying');
create index webhook_events_related_idx on public.webhook_events (related_record_type, related_record_id);

-- ── durable task queue ──────────────────────────────────────────────────
--
-- A PostgreSQL queue rather than Supabase Queues, for one concrete reason:
-- the tasks here move money and touch customer media, and they must be
-- committed in the same transaction as the state change they describe. A
-- credit reservation and the job that spends it cannot be split across two
-- systems without a window where one exists and the other does not. A
-- `select … for update skip locked` queue in the same database gives exactly
-- that atomicity, and needs no second piece of infrastructure.

create table public.task_queue (
  id               uuid primary key default gen_random_uuid(),
  task_type        text not null,

  -- Free-form arguments. Handlers validate their own shape; the queue does
  -- not interpret them.
  payload          jsonb not null default '{}'::jsonb,

  status           task_status not null default 'pending',

  -- Atomic claiming. A worker sets `locked_at` and `locked_by` in the same
  -- statement it reads the row, so two workers cannot take the same task.
  locked_at        timestamptz,
  locked_by        text,

  attempts         integer not null default 0,
  max_attempts     integer not null default 5,
  last_error       text,

  -- When the next attempt is allowed. Exponential backoff writes here, and
  -- the claim query only takes rows whose time has come.
  run_at           timestamptz not null default now(),
  next_retry_at    timestamptz,

  -- Exactly-once where it matters. A handler that has already completed for
  -- this key returns early rather than doing the work twice.
  idempotency_key  text unique,

  queue            text not null default 'default',

  created_at       timestamptz not null default now(),
  started_at       timestamptz,
  completed_at     timestamptz,

  constraint task_queue_attempts_nonneg check (attempts >= 0),
  constraint task_queue_max_attempts_pos check (max_attempts >= 1),
  constraint task_queue_locked_consistent
    check ((locked_at is null) = (locked_by is null))
);

comment on table public.task_queue is
  'Durable background work. Claimed with FOR UPDATE SKIP LOCKED so parallel workers cannot take the same task.';

create index task_queue_claim_idx
  on public.task_queue (run_at, created_at)
  where status = 'pending';

create index task_queue_status_idx on public.task_queue (status, queue);
create index task_queue_stuck_idx on public.task_queue (locked_at)
  where status = 'running';
create index task_queue_created_idx on public.task_queue (created_at desc);

alter table public.webhook_events enable row level security;
alter table public.task_queue enable row level security;

-- Neither table is reachable through PostgREST at all. Webhook events hold
-- customer payment and usage data; the queue is worker plumbing. Both are
-- read and written only by trusted server code.
--
-- A single permissive read policy for administrators is added here so the
-- admin jobs and webhooks pages have something to query, but no insert,
-- update or delete policy exists on either table.

create policy "webhook_events_admin_read"
  on public.webhook_events for select
  using (public.is_admin());

create policy "task_queue_admin_read"
  on public.task_queue for select
  using (public.is_admin());

-- ── atomic task claiming ────────────────────────────────────────────────
--
-- Takes the oldest task whose time has come and marks it running in one
-- statement. `skip locked` is what makes this safe with several workers:
-- a row already being claimed by another transaction is skipped rather than
-- waited on, so no two workers ever hold the same task.

create or replace function public.claim_tasks(
  worker_id text,
  batch_size integer default 1,
  task_types text[] default null
)
returns setof public.task_queue
language sql
security definer
set search_path = public
as $$
  with claimed as (
    select id
    from public.task_queue
    where status = 'pending'
      and run_at <= now()
      and (task_types is null or task_type = any (task_types))
    order by run_at, created_at
    limit greatest(batch_size, 1)
    for update skip locked
  )
  update public.task_queue q
  set
    status        = 'running',
    locked_at     = now(),
    locked_by     = worker_id,
    started_at    = coalesce(q.started_at, now()),
    attempts      = q.attempts + 1
  from claimed
  where q.id = claimed.id
  returning q.*
$$;

comment on function public.claim_tasks is
  'Atomically claims up to batch_size pending tasks for one worker. FOR UPDATE SKIP LOCKED prevents two workers claiming the same row.';

-- Reclaims tasks whose worker died mid-run. Without this a crash between
-- claim and completion would strand a task as "running" for ever.
create or replace function public.reclaim_stale_tasks(
  stale_after interval default interval '15 minutes'
)
returns integer
language sql
security definer
set search_path = public
as $$
  with stale as (
    select id
    from public.task_queue
    where status = 'running'
      and locked_at < now() - stale_after
    for update skip locked
  ),
  reclaimed as (
    update public.task_queue q
    set
      status       = 'pending',
      locked_at    = null,
      locked_by    = null,
      last_error   = coalesce(q.last_error, 'worker stopped responding; reclaimed'),
      next_retry_at = now()
    from stale
    where q.id = stale.id
    returning q.id
  )
  -- Returns how many tasks were reclaimed.
  select count(*)::integer from reclaimed
$$;
