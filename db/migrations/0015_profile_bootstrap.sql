-- 0015 — create the profile and credit account when an auth user is created
--
-- `profiles` and `credit_accounts` were declared with foreign keys to
-- `auth.users` but nothing ever inserted the rows. Every new sign-up
-- therefore had an auth user with no profile and no balance row, which is
-- why the profile page said "Not signed in" for a signed-in customer and why
-- anything that expects those rows to exist could not proceed.
--
-- This migration does three things:
--
--   1. a trigger on `auth.users` creates both rows on sign-up and keeps the
--      profile's email and confirmation state in step with the auth user;
--   2. existing auth users are backfilled;
--   3. `protect_profile_status()` is corrected so trusted server code (the
--      secret key, which carries no end-user identity) can change a status.
--      As written it rejected those updates too, because `is_admin()` is
--      false when there is no `auth.uid()`.
--
-- It is safe to run more than once.

-- ── 1. the trigger ──────────────────────────────────────────────────────

create or replace function public.handle_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text := left(
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    80
  );
begin
  if tg_op = 'INSERT' then
    -- `profiles.email` must not be blank. A user without an email address
    -- (phone-only, which this product does not offer) gets no profile here;
    -- the application creates one on first use if that ever changes.
    if new.email is not null and btrim(new.email) <> '' then
      insert into public.profiles (id, full_name, email, email_confirmed_at, status)
      values (
        new.id,
        v_full_name,
        new.email,
        new.email_confirmed_at,
        case
          when new.email_confirmed_at is not null then 'active'::public.account_status
          else 'pending_verification'::public.account_status
        end
      )
      on conflict (id) do nothing;
    end if;

    insert into public.credit_accounts (user_id)
    values (new.id)
    on conflict (user_id) do nothing;

    return new;
  end if;

  -- UPDATE
  if new.email is distinct from old.email
     and new.email is not null
     and btrim(new.email) <> '' then
    update public.profiles
       set email = new.email
     where id = new.id;
  end if;

  if new.email_confirmed_at is distinct from old.email_confirmed_at
     and new.email_confirmed_at is not null then
    update public.profiles
       set email_confirmed_at = new.email_confirmed_at,
           status = case
             when status = 'pending_verification' then 'active'::public.account_status
             else status
           end
     where id = new.id;
  end if;

  return new;
end;
$$;

comment on function public.handle_auth_user() is
  'Trigger function: creates the profile and credit account for a new auth user and mirrors email confirmation onto the profile.';

revoke all on function public.handle_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_auth_user();

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of email, email_confirmed_at on auth.users
  for each row execute function public.handle_auth_user();

-- ── 2. backfill ─────────────────────────────────────────────────────────

insert into public.profiles (id, full_name, email, email_confirmed_at, status, created_at)
select
  u.id,
  left(nullif(btrim(coalesce(u.raw_user_meta_data ->> 'full_name', '')), ''), 80),
  u.email,
  u.email_confirmed_at,
  case
    when u.email_confirmed_at is not null then 'active'::public.account_status
    else 'pending_verification'::public.account_status
  end,
  u.created_at
from auth.users u
where u.email is not null
  and btrim(u.email) <> ''
on conflict (id) do nothing;

insert into public.credit_accounts (user_id)
select u.id
from auth.users u
on conflict (user_id) do nothing;

-- A profile that already exists but has never been told the address was
-- confirmed.
update public.profiles p
   set email_confirmed_at = u.email_confirmed_at,
       status = 'active'
  from auth.users u
 where u.id = p.id
   and u.email_confirmed_at is not null
   and p.email_confirmed_at is null
   and p.status = 'pending_verification';

-- ── 3. status changes by trusted server code ────────────────────────────

create or replace function public.protect_profile_status()
returns trigger
language plpgsql
as $$
begin
  -- A request that carries no end-user identity is trusted server code: the
  -- secret key, or the trigger above. Row-level security already stops an
  -- anonymous request from reaching this row at all, so the only sessions
  -- this branch admits are the ones that bypass RLS by design. A signed-in
  -- customer still needs an admin role to change a status.
  if new.status is distinct from old.status
     and public.current_user_id() is not null
     and not public.is_admin() then
    raise exception 'Account status can only be changed by an administrator'
      using errcode = 'raise_exception';
  end if;
  return new;
end;
$$;
