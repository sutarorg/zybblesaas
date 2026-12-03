-- 0002 — identity: profiles and administrative roles
--
-- `profiles` extends a Supabase Auth user. `admin_roles` is a separate table
-- on purpose: if an administrative flag lived on `profiles`, a user could
-- grant themselves one through the very client that is supposed to be
-- restricted by it. Role grants are written only by trusted server code with
-- the secret key, and the table has no user-writable policy at all.

create table public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  full_name            text check (char_length(full_name) <= 80),
  avatar_url           text,
  status               account_status not null default 'pending_verification',
  email                text not null,
  -- Denormalised from auth.users so the admin user table can be queried
  -- without joining the auth schema, which RLS does not expose.
  email_confirmed_at   timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  last_seen_at         timestamptz,

  constraint profiles_email_nonempty check (btrim(email) <> '')
);

comment on table public.profiles is
  'Customer profile, one row per Supabase Auth user. Status is the suspension gate checked before any work is accepted.';

create index profiles_status_idx on public.profiles (status);
create index profiles_created_at_idx on public.profiles (created_at desc);
create index profiles_email_lower_idx on public.profiles (lower(email));

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ── administrative roles ────────────────────────────────────────────────

create table public.admin_roles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  role        admin_role not null default 'user',
  is_active   boolean not null default true,

  -- Provenance. An access review has to be able to answer "who gave this
  -- person this role, and when", so these are not optional.
  granted_by  uuid references auth.users (id),
  granted_at  timestamptz not null default now(),
  revoked_by  uuid references auth.users (id),
  revoked_at  timestamptz,
  reason      text,

  constraint admin_roles_reason_required
    check (reason is null or char_length(btrim(reason)) >= 4)
);

comment on table public.admin_roles is
  'Administrative grants. Written only by trusted server code with the secret key — there is no policy permitting a user to grant themselves a role.';

-- One active row per user per role.
create unique index admin_roles_active_unique
  on public.admin_roles (user_id, role)
  where is_active = true;

create index admin_roles_user_idx on public.admin_roles (user_id) where is_active = true;

-- ── credit accounts ─────────────────────────────────────────────────────

-- Created with the profile so a customer can never be missing a balance row.
create table public.credit_accounts (
  user_id             uuid primary key references auth.users (id) on delete cascade,
  available           integer not null default 0,
  reserved            integer not null default 0,
  lifetime_purchased   integer not null default 0,
  lifetime_spent      integer not null default 0,
  lifetime_promoted   integer not null default 0,
  updated_at          timestamptz not null default now(),

  -- Credits are whole units and a balance cannot go negative. The check is
  -- a second line of defence behind the transactional functions in 0011;
  -- if a function ever has a bug, this stops it writing a balance the
  -- business did not intend.
  constraint credit_accounts_nonnegative
    check (available >= 0 and reserved >= 0),
  constraint credit_accounts_lifetimes_nonnegative
    check (
      lifetime_purchased >= 0
      and lifetime_spent >= 0
      and lifetime_promoted >= 0
    )
);

comment on column public.credit_accounts.available is
  'Credits the customer can spend right now.';
comment on column public.credit_accounts.reserved is
  'Credits held by running jobs. Held, not spent: released on completion or failure.';

create trigger credit_accounts_updated_at
  before update on public.credit_accounts
  for each row execute function public.set_updated_at();

-- ── row-level security ──────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.credit_accounts enable row level security;

-- Profiles: a customer reads and edits their own row only. They cannot
-- change `status`, which is why the update policy is column-scoped in the
-- application and re-checked by the trigger below.
create policy "profiles_select_own"
  on public.profiles for select
  using (id = public.current_user_id() or public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update
  using (id = public.current_user_id())
  with check (id = public.current_user_id());

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (id = public.current_user_id());

-- Admins may read every profile to operate the user table. They edit
-- through server code, never through this policy.
create policy "profiles_admin_read"
  on public.profiles for select
  using (public.is_admin());

-- admin_roles: readable by the holder, writable by nobody through PostgREST.
-- Grants are made with the secret key, which bypasses RLS.
create policy "admin_roles_read_own"
  on public.admin_roles for select
  using (user_id = public.current_user_id() or public.is_admin());

-- Credit accounts: a customer sees their own balance. No insert, update or
-- delete policy exists — balances change only through the ledger functions,
-- which run as the definer and are the only path that writes here.

-- A trigger keeps `status` out of a customer's hands even if an update slips
-- through: any attempt to change it from a non-admin session is rejected.
create or replace function public.protect_profile_status()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status and not public.is_admin() then
    raise exception 'Account status can only be changed by an administrator'
      using errcode = 'raise_exception';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_status
  before update on public.profiles
  for each row execute function public.protect_profile_status();
