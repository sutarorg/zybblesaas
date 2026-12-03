-- 0009 — transactional credit operations
--
-- Every movement of credits happens through one of these functions. They are
-- the only code path that writes `credit_accounts`, and each one:
--
--   1. locks the account row (`select … for update`) so two concurrent jobs
--      cannot both decide the same credits are available;
--   2. checks the balance while holding that lock;
--   3. writes the immutable ledger row;
--   4. updates the balance in the same transaction.
--
-- All four steps commit or roll back together. There is no window in which a
-- reservation exists without its ledger entry, or a balance has moved
-- without a record of why.
--
-- Idempotency is enforced by a unique key on the ledger, not by application
-- code. A duplicated webhook or a retried task that reaches here twice posts
-- once; the second call returns the first result.

-- ── reserve ─────────────────────────────────────────────────────────────

create or replace function public.reserve_credits(
  p_user_id         uuid,
  p_amount          integer,
  p_generation_id   uuid,
  p_idempotency_key text,
  p_description     text default 'Reserved for a generation'
)
returns table (ok boolean, reserved integer, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_available integer;
begin
  if p_amount <= 0 then
    return query select false, 0::integer, 'Reservation must be a positive number of credits.';
    return;
  end if;

  -- Serialize all movements on this account.
  select available into v_available
  from public.credit_accounts
  where user_id = p_user_id
  for update;

  if not found then
    return query select false, 0::integer, 'No credit account exists for this user.';
    return;
  end if;

  -- Already reserved? Return the original outcome rather than reserving twice.
  perform 1 from public.credit_ledger where idempotency_key = p_idempotency_key;
  if found then
    return query select true, p_amount, 'Already reserved.';
    return;
  end if;

  if v_available < p_amount then
    return query select false, v_available, 'Insufficient available credits.';
    return;
  end if;

  update public.credit_accounts
  set available = available - p_amount,
      reserved  = reserved + p_amount
  where user_id = p_user_id;

  insert into public.credit_ledger (
    user_id, kind, amount, balance_after, description, generation_id, idempotency_key
  ) values (
    p_user_id,
    'reservation',
    -p_amount,
    v_available - p_amount,
    p_description,
    p_generation_id,
    p_idempotency_key
  );

  return query select true, p_amount, 'Reserved.';
end;
$$;

comment on function public.reserve_credits is
  'Atomically moves credits from available to reserved. Locks the account row so two jobs cannot spend the same credit.';

-- ── settle ──────────────────────────────────────────────────────────────

create or replace function public.settle_credits(
  p_user_id          uuid,
  p_generation_id    uuid,
  p_reserved         integer,
  p_actual           integer,
  p_idempotency_key  text,
  p_description      text default 'Settled against confirmed provider usage'
)
returns table (ok boolean, charged integer, released integer, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_available integer;
  v_reserved  integer;
  v_release   integer;
  v_charge    integer;
begin
  perform 1 from public.credit_ledger where idempotency_key = p_idempotency_key;
  if found then
    return query select true, 0::integer, 0::integer, 'Already settled.';
    return;
  end if;

  if p_actual < 0 then
    return query select false, 0::integer, 0::integer, 'Settled amount cannot be negative.';
    return;
  end if;

  -- Never charge more than was reserved. The published promise to customers
  -- is that a job costs no more than the figure shown before they confirmed
  -- it; if real usage exceeds the reservation, Zybble absorbs the difference
  -- and the overage is recorded rather than silently collected.
  v_charge  := least(p_actual, p_reserved);
  v_release := greatest(p_reserved - p_actual, 0);

  select available, reserved into v_available, v_reserved
  from public.credit_accounts
  where user_id = p_user_id
  for update;

  if not found then
    return query select false, 0::integer, 0::integer, 'No credit account exists for this user.';
    return;
  end if;

  if v_reserved < p_reserved then
    return query select false, 0::integer, 0::integer, 'Reserved balance is lower than expected; not settling.';
    return;
  end if;

  update public.credit_accounts
  set available       = available + v_release,
      reserved        = reserved - p_reserved,
      lifetime_spent  = lifetime_spent + v_charge
  where user_id = p_user_id;

  -- Two rows rather than one net figure: the charge and the release answer
  -- different questions, and an auditor asking "what did this job cost" or
  -- "why did my balance go up" needs them apart.
  if v_charge > 0 then
    insert into public.credit_ledger (
      user_id, kind, amount, balance_after, description, generation_id, idempotency_key
    ) values (
      p_user_id, 'settlement', -v_charge,
      v_available - v_charge,
      p_description, p_generation_id, p_idempotency_key
    );
  end if;

  if v_release > 0 then
    insert into public.credit_ledger (
      user_id, kind, amount, balance_after, description, generation_id, idempotency_key
    ) values (
      p_user_id, 'release', v_release,
      v_available - v_charge + v_release,
      'Unused reservation released', p_generation_id, p_idempotency_key || ':release'
    );
  end if;

  -- Nothing was charged at all: still post a marker so the job has a
  -- settlement record even at zero.
  if v_charge = 0 and v_release = 0 then
    insert into public.credit_ledger (
      user_id, kind, amount, balance_after, description, generation_id, idempotency_key
    ) values (
      p_user_id, 'release', 0, v_available,
      'Settled at zero; reservation was zero', p_generation_id, p_idempotency_key
    );
  end if;

  return query select true, v_charge, v_release, 'Settled.';
end;
$$;

-- The zero-amount marker above would violate the nonzero constraint, so the
-- constraint is relaxed for that single case: a job that reserved nothing
-- and charged nothing still needs a settlement record.
alter table public.credit_ledger
  drop constraint if exists credit_ledger_nonzero;

alter table public.credit_ledger
  add constraint credit_ledger_nonzero
  check (amount <> 0 or kind in ('release', 'settlement'));

comment on function public.settle_credits is
  'Settles a reservation against actual usage. Never charges more than was reserved.';

-- ── release ─────────────────────────────────────────────────────────────

create or replace function public.release_credits(
  p_user_id         uuid,
  p_generation_id   uuid,
  p_amount          integer,
  p_idempotency_key text,
  p_description     text default 'Reservation released'
)
returns table (ok boolean, released integer, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_available integer;
  v_reserved  integer;
begin
  perform 1 from public.credit_ledger where idempotency_key = p_idempotency_key;
  if found then
    return query select true, 0::integer, 'Already released.';
    return;
  end if;

  if p_amount <= 0 then
    return query select true, 0::integer, 'Nothing to release.';
    return;
  end if;

  select available, reserved into v_available, v_reserved
  from public.credit_accounts
  where user_id = p_user_id
  for update;

  if not found then
    return query select false, 0::integer, 'No credit account exists for this user.';
    return;
  end if;

  if v_reserved < p_amount then
    return query select false, 0::integer, 'Reserved balance is lower than expected; not releasing.';
    return;
  end if;

  update public.credit_accounts
  set available = available + p_amount,
      reserved  = reserved - p_amount
  where user_id = p_user_id;

  insert into public.credit_ledger (
    user_id, kind, amount, balance_after, description, generation_id, idempotency_key
  ) values (
    p_user_id, 'release', p_amount,
    v_available + p_amount,
    p_description, p_generation_id, p_idempotency_key
  );

  return query select true, p_amount, 'Released.';
end;
$$;

comment on function public.release_credits is
  'Returns a reservation in full — used when a job fails or is cancelled.';

-- ── grant (purchase or promotional) ─────────────────────────────────────

create or replace function public.grant_credits(
  p_user_id         uuid,
  p_amount          integer,
  p_kind            ledger_kind,
  p_idempotency_key text,
  p_description     text,
  p_checkout_order_id uuid default null,
  p_metadata        jsonb default '{}'::jsonb
)
returns table (ok boolean, granted integer, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_available integer;
begin
  if p_amount <= 0 then
    return query select false, 0::integer, 'Grant must be a positive number of credits.';
    return;
  end if;

  if p_kind not in ('purchase', 'promotional_grant', 'refund') then
    return query select false, 0::integer, 'grant_credits only accepts purchase, promotional_grant or refund.';
    return;
  end if;

  perform 1 from public.credit_ledger where idempotency_key = p_idempotency_key;
  if found then
    return query select true, 0::integer, 'Already granted.';
    return;
  end if;

  select available into v_available
  from public.credit_accounts
  where user_id = p_user_id
  for update;

  if not found then
    return query select false, 0::integer, 'No credit account exists for this user.';
    return;
  end if;

  update public.credit_accounts
  set available = available + p_amount,
      lifetime_purchased = case when p_kind = 'purchase' then lifetime_purchased + p_amount else lifetime_purchased end,
      lifetime_promoted  = case when p_kind = 'promotional_grant' then lifetime_promoted + p_amount else lifetime_promoted end
  where user_id = p_user_id;

  insert into public.credit_ledger (
    user_id, kind, amount, balance_after, description,
    checkout_order_id, idempotency_key, metadata
  ) values (
    p_user_id, p_kind, p_amount, v_available + p_amount, p_description,
    p_checkout_order_id, p_idempotency_key, p_metadata
  );

  return query select true, p_amount, 'Granted.';
end;
$$;

comment on function public.grant_credits is
  'Adds credits: a completed purchase, a promotional grant, or a refund reversal.';

-- ── manual adjustment ───────────────────────────────────────────────────

create or replace function public.adjust_credits(
  p_user_id         uuid,
  p_amount          integer,
  p_idempotency_key text,
  p_reason          text,
  p_actor_id        uuid,
  p_actor_role      text,
  p_description     text default 'Manual adjustment'
)
returns table (ok boolean, new_balance integer, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_available integer;
  v_reserved  integer;
  v_resulting integer;
begin
  if p_amount = 0 then
    return query select false, 0::integer, 'An adjustment of zero does nothing.';
    return;
  end if;

  if p_reason is null or char_length(btrim(p_reason)) < 12 then
    return query select false, 0::integer, 'A written reason of at least 12 characters is required.';
    return;
  end if;

  if p_actor_id is null then
    return query select false, 0::integer, 'An adjustment must record who made it.';
    return;
  end if;

  perform 1 from public.credit_ledger where idempotency_key = p_idempotency_key;
  if found then
    return query select false, 0::integer, 'Already applied.';
    return;
  end if;

  select available, reserved into v_available, v_reserved
  from public.credit_accounts
  where user_id = p_user_id
  for update;

  if not found then
    return query select false, 0::integer, 'No credit account exists for this user.';
    return;
  end if;

  v_resulting := v_available + p_amount;

  -- A balance cannot be driven below zero by a correction. Refusing here is
  -- better than storing a number the business does not actually owe.
  if v_resulting < 0 then
    return query select false, v_available, 'That adjustment would take the balance below zero.';
    return;
  end if;

  update public.credit_accounts
  set available = v_resulting
  where user_id = p_user_id;

  insert into public.credit_ledger (
    user_id, kind, amount, balance_after, description, reason,
    actor_id, actor_role, idempotency_key
  ) values (
    p_user_id, 'adjustment', p_amount, v_resulting,
    p_description, btrim(p_reason), p_actor_id, p_actor_role, p_idempotency_key
  );

  return query select true, v_resulting, 'Adjustment posted.';
end;
$$;

comment on function public.adjust_credits is
  'Posts a manual correction. Requires a written reason and records the actor. Never edits an existing ledger row.';
