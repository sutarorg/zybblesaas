-- 0018 — a refund takes the credits back
--
-- `grant_credits` was written for grants, and its first rule was that the
-- amount must be positive. The refund route
-- (`POST /api/admin/payments/{paymentId}/refund`) posts the reversal as
-- `amount: -order.credits, kind: 'refund'`, so the function refused every
-- refund: the order was marked `refunded`, the response said the refund was
-- recorded, and the credits stayed in the customer's balance. The
-- function's own comment already promised "a refund reversal"; this
-- migration makes the body agree with it.
--
-- The rules the replacement adds, and why each one:
--
--   * a negative amount is accepted only for the `refund` kind, and the
--     `refund` kind is accepted only as a negative amount — so a grant
--     cannot be turned into a withdrawal and a refund cannot be posted as a
--     second grant;
--   * a reversal refuses to take the balance below zero, the same rule
--     `adjust_credits` follows. A customer who has already spent the
--     credits is a decision for a person, not a silent negative balance;
--   * `lifetime_purchased` falls by the refunded amount, so the figure a
--     customer sees is what they have actually paid for and kept.
--
-- Everything else is unchanged: the signature, the idempotency key, the
-- ledger row, and the behaviour of every purchase and promotional grant.
-- `create or replace` keeps the existing grants from 0011.
--
-- Until this migration is applied the refund route fails safely: the
-- reversal is refused, so the payment is not marked refunded.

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
  'Adds credits: a completed purchase or a promotional grant. Takes credits back for a refund reversal, which is the only negative amount it accepts and which never takes a balance below zero.';
