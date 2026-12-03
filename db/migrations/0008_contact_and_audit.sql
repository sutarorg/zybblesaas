-- 0008 — contact submissions and the administrative audit trail

create table public.contact_submissions (
  id                uuid primary key default gen_random_uuid(),
  name              text not null check (char_length(btrim(name)) between 1 and 120),
  email             text not null check (char_length(email) <= 254),
  subject           text not null check (char_length(btrim(subject)) between 1 and 200),
  message           text not null check (char_length(btrim(message)) between 1 and 5000),

  -- Not a customer. This person may never have an account, so nothing here
  -- is linked to auth.users.
  user_id           uuid references auth.users (id) on delete set null,

  -- Delivery of the notification to the owner inbox, tracked so a silent
  -- failure is visible rather than assumed away.
  delivery_status   text not null default 'not_sent'
                      check (delivery_status in ('not_sent', 'delivered', 'failed')),
  resend_message_id text,
  delivery_error    text,

  read_at           timestamptz,
  assigned_to       uuid references auth.users (id) on delete set null,

  -- Anti-abuse: the remote address is kept long enough to enforce rate
  -- limits and to investigate abuse, and is only shown to administrators.
  remote_ip         inet,
  user_agent        text,

  created_at        timestamptz not null default now()
);

comment on table public.contact_submissions is
  'Messages from the public contact form. Contains personal data from people who may never be customers.';

create index contact_submissions_created_idx
  on public.contact_submissions (created_at desc);
create index contact_submissions_unread_idx
  on public.contact_submissions (created_at desc)
  where read_at is null;
create index contact_submissions_email_idx
  on public.contact_submissions (lower(email));

-- ── audit log ───────────────────────────────────────────────────────────

create table public.admin_audit_logs (
  id              uuid primary key default gen_random_uuid(),

  -- Who acted. Deliberately not a foreign key that cascades: an audit entry
  -- has to survive the account that caused it.
  actor_id        uuid,
  actor_name      text not null,
  actor_role      text not null,

  action          text not null,
  resource_type   text not null,
  resource_id     text not null,
  resource_label  text,

  -- Before and after, where the action changed a value. Storing both is
  -- what makes an entry evidence rather than a note.
  previous_value  text,
  new_value       text,

  reason          text,
  request_ip      inet,
  user_agent      text,

  created_at      timestamptz not null default now()
);

comment on table public.admin_audit_logs is
  'Append-only record of administrative actions. The audit entry is written before the action takes effect.';

create index admin_audit_logs_created_idx
  on public.admin_audit_logs (created_at desc);
create index admin_audit_logs_actor_idx
  on public.admin_audit_logs (actor_id, created_at desc);
create index admin_audit_logs_resource_idx
  on public.admin_audit_logs (resource_type, resource_id, created_at desc);
create index admin_audit_logs_action_idx
  on public.admin_audit_logs (action, created_at desc);

-- Same append-only rule as the credit ledger: an audit trail that can be
-- edited is not an audit trail.
create trigger admin_audit_logs_reject_update
  before update on public.admin_audit_logs
  for each row execute function public.reject_ledger_mutation();

create trigger admin_audit_logs_reject_delete
  before delete on public.admin_audit_logs
  for each row execute function public.reject_ledger_mutation();

-- ── row-level security ──────────────────────────────────────────────────

alter table public.contact_submissions enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Contact messages are personal data belonging to people who may never have
-- been customers. Readable only by an administrator; never writable through
-- PostgREST. Insertion happens in the contact route with the secret key.
create policy "contact_submissions_admin_read"
  on public.contact_submissions for select
  using (public.is_admin());

-- The audit log is administrative only, and read-only even for them.
create policy "audit_logs_admin_read"
  on public.admin_audit_logs for select
  using (public.is_admin());
