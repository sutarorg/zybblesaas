-- 0014 — administrative notes
--
-- Context one administrator leaves for the next. Named explicitly rather
-- than folded into `admin_audit_logs`, because an audit entry records that
-- something happened and a note records a judgement about it — an access
-- review and a support handover read them differently.
--
-- Append-only: a note can be added to but not rewritten. A note that could
-- be quietly edited after the fact is worth nothing at a handover.

create table public.admin_notes (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  author_id    uuid not null,
  author_name  text not null,
  author_role  text not null,
  body         text not null check (char_length(btrim(body)) between 4 and 2000),
  created_at   timestamptz not null default now()
);

comment on table public.admin_notes is
  'Administrator notes about a customer. Never shown to the customer.';

create index admin_notes_user_idx on public.admin_notes (user_id, created_at desc);

alter table public.admin_notes enable row level security;

-- Administrators read them. There is no write policy: notes are written by
-- trusted server code after the audit entry lands.
create policy "admin_notes_admin_read"
  on public.admin_notes for select
  using (public.is_admin());

create trigger admin_notes_reject_update
  before update on public.admin_notes
  for each row execute function public.reject_ledger_mutation();

create trigger admin_notes_reject_delete
  before delete on public.admin_notes
  for each row execute function public.reject_ledger_mutation();

revoke all on public.admin_notes from authenticated, anon;
