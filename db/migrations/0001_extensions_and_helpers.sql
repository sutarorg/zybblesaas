-- 0001 — extensions, shared types and role helpers
--
-- Applied first because every later migration depends on the types and on
-- the two role predicates. Both predicates are SECURITY DEFINER so that
-- reading `admin_roles` inside a row-level-security policy cannot recurse
-- back into a policy on `admin_roles` itself — the classic Supabase trap.

create extension if not exists "pgcrypto";

-- ── shared enums ────────────────────────────────────────────────────────

create type account_status as enum (
  'active',          -- normal
  'suspended',       -- blocked from signing in and from starting work
  'pending_verification',
  'deactivated'      -- closed at the customer's request
);

create type upload_status as enum (
  'pending',         -- record created, bytes not yet uploaded
  'uploading',
  'complete',
  'failed',
  'abandoned'
);

create type source_origin as enum ('upload', 'url');

create type generation_status as enum (
  'pending',         -- created locally, not yet sent to ClipSDK
  'queued',          -- accepted by ClipSDK, not started
  'processing',      -- fetching, transcribing, ranking or rendering
  'copying',         -- outputs being moved into our own storage
  'completed',
  'failed',
  'cancelled'
);

create type task_status as enum (
  'pending',
  'running',
  'succeeded',
  'failed',
  'dead'             -- retries exhausted; requires a human
);

create type ledger_kind as enum (
  'purchase',           -- credits granted through a completed payment
  'promotional_grant',  -- credits granted by an administrator
  'reservation',        -- held while a job runs
  'settlement',         -- final charge against confirmed provider usage
  'release',            -- unused reservation returned
  'refund',             -- reversal after a refund or chargeback
  'adjustment'          -- manual correction, always with a reason
);

create type order_status as enum (
  'pending',
  'paid',
  'failed',
  'refunded',
  'disputed'
);

create type webhook_status as enum (
  'received',
  'processed',
  'duplicate_ignored',
  'failed',
  'retrying'
);

create type admin_role as enum (
  'user',
  'admin',
  'super_admin'
);

-- ── role predicates ─────────────────────────────────────────────────────

create or replace function public.current_user_id()
returns uuid
language sql
stable
as $$
  select nullif(auth.uid()::text, '')::uuid
$$;

-- Read-only view of who holds which administrative role.
--
-- SECURITY DEFINER is required here: without it, a policy on any table that
-- calls this function would trigger the policy on `admin_roles`, which calls
-- this function again, and the query never resolves.
--
-- These are written in PL/pgSQL rather than plain SQL on purpose. A
-- `language sql` body is parsed and validated at CREATE time, which fails
-- with `relation "public.admin_roles" does not exist` because that table is
-- only created in 0002. PL/pgSQL resolves relations at first execution, so
-- the helpers can be declared here and every later migration can use them.
--
-- `admin_role` is an enum declared in order user < admin < super_admin, so
-- `r.role >= minimum` means "holds at least this role".
create or replace function public.has_admin_role(minimum admin_role default 'admin')
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return exists (
    select 1
    from public.admin_roles r
    where r.user_id = public.current_user_id()
      and r.is_active = true
      and r.role >= minimum
  );
end;
$$;

create or replace function public.is_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return public.has_admin_role('admin');
end;
$$;

create or replace function public.is_super_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return public.has_admin_role('super_admin');
end;
$$;

-- ── immutability guard ──────────────────────────────────────────────────

-- Blocks UPDATE and DELETE on ledger rows at the database level.
--
-- The credit ledger is the only record of why a balance is what it is, so it
-- is append-only by construction: corrections are new compensating rows.
-- Doing this with a trigger rather than relying on application discipline
-- means a bug, a console session or a future refactor cannot quietly rewrite
-- financial history.
create or replace function public.reject_ledger_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception
    'credit_ledger is append-only: % is not permitted. Post a compensating transaction instead.',
    tg_op
    using errcode = 'raise_exception';
end;
$$;

-- ── shared timestamps ───────────────────────────────────────────────────

-- Every table below uses timestamptz throughout. There is no local time in
-- this schema: billing windows, retention periods and audit records are all
-- compared against UTC, and storing anything else makes those comparisons
-- wrong twice a year.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
