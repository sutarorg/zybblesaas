-- 0019 — a promotional grant records who gave it and why
--
-- The credit ledger has required an actor and a written reason for every
-- manual movement since 0005:
--
--   credit_ledger_actor_for_manual   kind in ('adjustment', 'promotional_grant') → actor_id not null
--   credit_ledger_reason_for_manual  kind in ('adjustment', 'promotional_grant') → reason ≥ 12 chars
--
-- `grant_credits` never wrote either column. The administrator grant route
-- (`POST /api/admin/credits/grant`) passed them inside `p_metadata`, where
-- the function stored them as JSON, and the insert was rejected by the
-- constraint. Every promotional grant therefore failed: the route answered
-- "refused", no credits were given, and the audit entry said a grant had
-- been made.
--
-- The fix is to give the function the two things the ledger asks for, as
-- parameters, and to refuse a promotional grant that does not carry them —
-- the same rules `adjust_credits` follows. A refund reversal may carry them
-- too, so the ledger shows who recorded it.
--
-- The signature grows, and PostgreSQL cannot change a function's parameters
-- in place, so the seven-parameter version is dropped and a ten-parameter
-- one is created. The three new parameters have defaults, so every existing
-- caller — the Dodo webhook, which names seven — resolves to the new
-- function. Execution is re-granted to the service role only, exactly as
-- 0011 did; a dropped function loses its grants.
--
-- Until this migration is applied the grant route still fails, and fails
-- safely: nothing is written and no credits move.

drop function if exists public.grant_credits(uuid, integer, ledger_kind, text, text, uuid, jsonb);

create function public.grant_credits(
  p_user_id           uuid,
  p_amount            integer,
  p_kind              ledger_kind,
  p_idempotency_key   text,
  p_description       text,
  p_checkout_order_id uuid default null,
  p_metadata          jsonb default '{}'::jsonb,
  p_reason            text default null,
  p_actor_id          uuid default null,
  p_actor_role        text default null
)
returns table (ok boolean, granted integer, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_available integer;
begin
  if p_amount = 0 then
    return query select false, 0::integer, 'A movement of zero credits does nothing.';
    return;
  end if;

  if p_kind not in ('purchase', 'promotional_grant', 'refund') then
    return query select false, 0::integer, 'grant_credits only accepts purchase, promotional_grant or refund.';
    return;
  end if;

  if p_amount < 0 and p_kind <> 'refund' then
    return query select false, 0::integer, 'Only a refund may take credits back.';
    return;
  end if;

  if p_amount > 0 and p_kind = 'refund' then
    return query select false, 0::integer, 'A refund reversal must be a negative amount.';
    return;
  end if;

  -- A promotional grant is a manual movement. The ledger's constraints
  -- require an actor and a reason for it; refusing here turns what would be
  -- a constraint violation into a message the administrator can act on.
  if p_kind = 'promotional_grant' then
    if p_actor_id is null then
      return query select false, 0::integer, 'A promotional grant must record who made it.';
      return;
    end if;

    if p_reason is null or char_length(btrim(p_reason)) < 12 then
      return query select false, 0::integer, 'A written reason of at least 12 characters is required.';
      return;
    end if;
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

  if v_available + p_amount < 0 then
    return query select false, 0::integer,
      'The customer has already spent these credits, so the balance cannot be taken below zero.';
    return;
  end if;

  update public.credit_accounts
  set available = available + p_amount,
      lifetime_purchased = case
        when p_kind = 'purchase' then lifetime_purchased + p_amount
        when p_kind = 'refund' then greatest(0, lifetime_purchased + p_amount)
        else lifetime_purchased
      end,
      lifetime_promoted  = case when p_kind = 'promotional_grant' then lifetime_promoted + p_amount else lifetime_promoted end
  where user_id = p_user_id;

  insert into public.credit_ledger (
    user_id, kind, amount, balance_after, description, reason,
    actor_id, actor_role, checkout_order_id, idempotency_key, metadata
  ) values (
    p_user_id, p_kind, p_amount, v_available + p_amount, p_description,
    nullif(btrim(p_reason), ''),
    p_actor_id, p_actor_role,
    p_checkout_order_id, p_idempotency_key, p_metadata
  );

  return query select true, p_amount, 'Granted.';
end;
$$;

comment on function public.grant_credits is
  'Adds credits: a completed purchase or a promotional grant. Takes credits back for a refund reversal, which is the only negative amount it accepts and which never takes a balance below zero. A promotional grant must name the administrator who made it and a written reason; the ledger stores both.';

revoke execute on function public.grant_credits(uuid, integer, ledger_kind, text, text, uuid, jsonb, text, uuid, text) from public;
grant execute on function public.grant_credits(uuid, integer, ledger_kind, text, text, uuid, jsonb, text, uuid, text) to service_role;
