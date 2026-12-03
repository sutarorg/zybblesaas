-- 0004 — generations, clips and clip assets

create table public.generations (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references auth.users (id) on delete cascade,
  project_id            uuid not null references public.projects (id) on delete cascade,
  source_video_id       uuid not null references public.source_videos (id) on delete cascade,

  -- ClipSDK
  provider_job_id       text unique,
  idempotency_key       text not null unique,
  status                generation_status not null default 'pending',
  provider_stage        text,
  provider_metadata     jsonb not null default '{}'::jsonb,

  -- Parameters exactly as submitted. Kept so a job can be retried
  -- identically and so a support question can be answered from the record
  -- rather than from a log.
  params                jsonb not null,

  -- Provider-reported facts
  source_duration_seconds double precision,
  provider_error_code   text,
  provider_error_message text,

  -- Usage and billing
  -- `pricing_basis` is the provider's own answer to "what was this billed
  -- on", and `pricing_reason` is why. The provider does not return a dollar
  -- amount, so cost is derived from these two fields plus the published
  -- rate table — never from a guessed formula.
  pricing_basis         text check (pricing_basis in ('source_minutes', 'clip_minutes')),
  pricing_reason        text check (
                          pricing_reason in
                          ('above_1080p', 'above_60fps', 'high_bitrate', 'volume_floor')
                        ),
  billable_units        numeric(12,3),
  provider_cost_usd     numeric(12,4),
  credits_reserved      integer not null default 0,
  credits_settled       integer,
  financially_settled   boolean not null default false,
  needs_reconciliation  boolean not null default false,

  -- Output copying
  output_copy_status    text not null default 'pending'
                          check (output_copy_status in ('pending','copying','complete','failed')),

  clip_count            integer not null default 0,

  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  submitted_at          timestamptz,
  completed_at          timestamptz,

  constraint generations_credits_nonnegative
    check (credits_reserved >= 0 and (credits_settled is null or credits_settled >= 0)),
  constraint generations_cost_nonnegative
    check (provider_cost_usd is null or provider_cost_usd >= 0),
  -- A settled job must have both the amount and the flag, or neither.
  constraint generations_settlement_consistent
    check ((credits_settled is null) = (financially_settled = false))
);

comment on table public.generations is
  'One ClipSDK job. Credits are reserved before submission and settled against provider-confirmed usage afterwards.';
comment on column public.generations.pricing_basis is
  'ClipSDK pricing.basis: source_minutes or clip_minutes. Which rate applies.';
comment on column public.generations.pricing_reason is
  'ClipSDK pricing.reason: above_1080p, above_60fps, high_bitrate or volume_floor. Null on source minutes.';

create index generations_user_idx on public.generations (user_id, created_at desc);
create index generations_status_idx on public.generations (status) where status not in ('completed','failed','cancelled');
create index generations_project_idx on public.generations (project_id, created_at desc);
create index generations_stale_idx on public.generations (submitted_at)
  where status in ('queued','processing','copying');
create index generations_provider_job_idx on public.generations (provider_job_id);

create trigger generations_updated_at
  before update on public.generations
  for each row execute function public.set_updated_at();

-- ── clips ───────────────────────────────────────────────────────────────

create table public.clips (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  generation_id     uuid not null references public.generations (id) on delete cascade,
  project_id        uuid not null references public.projects (id) on delete cascade,

  -- Provider output
  provider_clip_id  text,
  rank              integer check (rank is null or rank >= 1),
  score             integer check (score is null or (score between 0 and 100)),
  score_reason      text,
  title             text,
  post_caption      text,
  transcript        text,

  start_seconds     double precision,
  end_seconds       double precision,
  duration_seconds  double precision,
  aspect            text not null,

  provider_metadata jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),

  constraint clips_span_valid
    check (
      (start_seconds is null and end_seconds is null)
      or (start_seconds is not null and end_seconds is not null and end_seconds > start_seconds)
    ),
  constraint clips_aspect_valid
    check (aspect in ('9:16', '1:1', '4:5', '16:9'))
);

comment on table public.clips is
  'One generated clip. Scores and titles come from the provider and are stored verbatim.';

create index clips_generation_idx on public.clips (generation_id, rank);
create index clips_user_idx on public.clips (user_id, created_at desc);
create index clips_project_idx on public.clips (project_id, created_at desc);

-- ── clip assets ─────────────────────────────────────────────────────────

create table public.clip_assets (
  id               uuid primary key default gen_random_uuid(),
  clip_id          uuid not null references public.clips (id) on delete cascade,
  user_id          uuid not null references auth.users (id) on delete cascade,

  kind             text not null check (kind in ('video', 'poster', 'srt', 'vtt')),

  -- Our own copy. The provider deletes its files after 7 days, so nothing a
  -- customer can download is allowed to depend on a provider URL.
  r2_object_key    text not null,
  r2_bucket        text not null,
  mime_type        text not null,
  size_bytes       bigint check (size_bytes is null or size_bytes >= 0),
  checksum         text,

  copy_status      text not null default 'pending'
                     check (copy_status in ('pending','copied','failed')),

  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),

  constraint clip_assets_one_per_kind unique (clip_id, kind)
);

comment on table public.clip_assets is
  'Files we hold in our own R2 for one clip. Private bucket; access is by short-lived signed URL after an ownership check.';

create index clip_assets_clip_idx on public.clip_assets (clip_id);
create index clip_assets_user_idx on public.clip_assets (user_id);
create index clip_assets_copy_idx on public.clip_assets (copy_status) where copy_status <> 'copied';

create trigger clip_assets_updated_at
  before update on public.clip_assets
  for each row execute function public.set_updated_at();

-- ── row-level security ──────────────────────────────────────────────────

alter table public.generations enable row level security;
alter table public.clips enable row level security;
alter table public.clip_assets enable row level security;

create policy "generations_select_own"
  on public.generations for select
  using (user_id = public.current_user_id() or public.is_admin());

-- Customers never write generation rows: status, usage and cost are set by
-- server code from provider responses. There is no insert/update/delete
-- policy on purpose.
create policy "generations_admin_read"
  on public.generations for select
  using (public.is_admin());

create policy "clips_select_own"
  on public.clips for select
  using (user_id = public.current_user_id() or public.is_admin());

create policy "clip_assets_select_own"
  on public.clip_assets for select
  using (user_id = public.current_user_id() or public.is_admin());

-- Ownership and object keys are immutable once written.
create or replace function public.protect_generation_identity()
returns trigger
language plpgsql
as $$
begin
  if new.user_id is distinct from old.user_id then
    raise exception 'generations.user_id is immutable' using errcode = 'raise_exception';
  end if;
  if new.idempotency_key is distinct from old.idempotency_key then
    raise exception 'generations.idempotency_key is immutable' using errcode = 'raise_exception';
  end if;
  -- A settled financial record cannot be re-opened through a row edit.
  if old.financially_settled and new.credits_settled is distinct from old.credits_settled then
    raise exception 'settled generations cannot be re-billed: post a compensating transaction instead'
      using errcode = 'raise_exception';
  end if;
  return new;
end;
$$;

create trigger generations_protect_identity
  before update on public.generations
  for each row execute function public.protect_generation_identity();
