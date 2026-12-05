-- 0016 — support messages from the in-app widget
--
-- The widget in the corner of the dashboard is a message box, not a live
-- chat. A message it sends has to survive two things that can each fail on
-- their own: the email to the team, and the record of what was asked. This
-- table is the record.
--
-- It is written and read by the server with the secret key. The policies
-- below let a customer read their own messages and an administrator read
-- all of them; nothing is writable through PostgREST, so a message cannot
-- be forged or edited by a client.
--
-- APPLY THIS BY HAND: the production database cannot be reached from the
-- build environment. Until it is applied, the support endpoint still
-- delivers the email and reports that the message could not be recorded.

create table if not exists public.support_messages (
  id                uuid primary key default gen_random_uuid(),

  -- Always a customer: the widget only exists inside the signed-in
  -- application. Deleting the account deletes its messages.
  user_id           uuid not null references auth.users (id) on delete cascade,

  -- Where the reply should go. Usually the account address, but the widget
  -- lets a customer send it somewhere else.
  reply_email       text not null check (char_length(reply_email) <= 254),

  -- Where in the application the message was written from, so a report
  -- about a screen can be matched to the screen.
  page_path         text check (page_path is null or char_length(page_path) <= 300),

  message           text not null check (char_length(btrim(message)) between 10 and 2000),

  -- Delivery of the notification to the team inbox, tracked so a silent
  -- failure is visible rather than assumed away.
  delivery_status   text not null default 'not_sent'
                      check (delivery_status in ('not_sent', 'delivered', 'failed')),
  resend_message_id text,

  -- Only kept so a rate limit can be enforced and abuse investigated.
  remote_ip         inet,
  user_agent        text,

  created_at        timestamptz not null default now()
);

comment on table public.support_messages is
  'Messages sent from the in-app support widget. Contains the words and reply address of a signed-in customer.';

create index if not exists support_messages_created_idx
  on public.support_messages (created_at desc);

create index if not exists support_messages_user_idx
  on public.support_messages (user_id, created_at desc);

-- ── row-level security ──────────────────────────────────────────────────

alter table public.support_messages enable row level security;

-- A customer may read their own messages: it is their own correspondence.
-- `current_user_id()` is the helper every other table uses, so the meaning
-- of "the signed-in user" is defined in exactly one place.
drop policy if exists "support_messages_read" on public.support_messages;
create policy "support_messages_read"
  on public.support_messages for select
  using (user_id = public.current_user_id() or public.is_admin());

-- No insert, update or delete policy: the only writer is the support
-- endpoint, which uses the secret key and bypasses these policies.

-- ── privileges ──────────────────────────────────────────────────────────
-- Migration 0011 grants table privileges to the application roles. The new
-- table needs the same grant, or a signed-in customer reading their own
-- messages through PostgREST is refused before the policy is consulted.

grant select on public.support_messages to authenticated;
grant all on public.support_messages to service_role;
