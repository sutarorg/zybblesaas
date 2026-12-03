-- 0005 — the credit ledger and checkout orders

-- ── credit ledger ───────────────────────────────────────────────────────

create table public.credit_ledger (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  kind             ledger_kind not null,

  -- Signed: positive adds to the balance, negative removes.
  amount           integer not null,
  -- Denormalised and stored, not derived: an auditor can compare the ledger
  -- against the balance and see a disagreement rather than silently
  -- accepting one.
  balance_after    integer not null,

  description      text not null,
  reason           text,

  -- Who caused it. Null for system entries; set for anything an
  -- administrator did.
  actor_id         uuid references auth.users (id),
  actor_role       text,

  generation_id    uuid references public.generations (id) on delete set null,
  checkout_order_id uuid,

  -- Required for every financial transition that must happen exactly once:
  -- payment grants, settlements, releases and refunds. Unique, so a
  -- duplicated webhook or a retried task cannot post the same movement
  -- twice.
  idempotency_key  text unique,

  metadata         jsonb not null default '{}'::jsonb,
  created_at       timestamptz not null default now(),

  constraint credit_ledger_nonzero check (amount <> 0),
  constraint credit_ledger_reason_for_manual
    check (
      kind not in ('adjustment', 'promotional_grant')
      or (reason is not null and char_length(btrim(reason)) >= 12)
    ),
  constraint credit_ledger_actor_for_manual
    check (
      kind not in ('adjustment', 'promotional_grant')
      or actor_id is not null
    )
);

comment on table public.credit_ledger is
  'Append-only record of every credit movement. Corrections are new compensating rows, never edits.';
comment on column public.credit_ledger.idempotency_key is
  'Unique key for a financial transition. A duplicate webhook or task retry cannot post it twice.';

create index credit_ledger_user_idx on public.credit_ledger (user_id, created_at desc);
create index credit_ledger_kind_idx on public.credit_ledger (kind, created_at desc);
create index credit_ledger_generation_idx on public.credit_ledger (generation_id);
create index credit_ledger_created_idx on public.credit_ledger (created_at desc);

-- The append-only rule, enforced where no application bug can route around
-- it. UPDATE and DELETE are both rejected.
create trigger credit_ledger_reject_update
  before update on public.credit_ledger
  for each row execute function public.reject_ledger_mutation();

create trigger credit_ledger_reject_delete
  before delete on public.credit_ledger
  for each row execute function public.reject_ledger_mutation();

-- ── checkout orders ─────────────────────────────────────────────────────

create table public.checkout_orders (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references auth.users (id) on delete cascade,

  -- Server-side catalogue lookup. A browser cannot choose a product id or a
  -- credit quantity; it sends a pack slug and the server decides what that
  -- means and what it costs.
  pack_slug             text not null check (pack_slug in ('starter', 'creator', 'studio')),
  dodo_product_id       text not null,
  credits               integer not null check (credits > 0),
  amount_usd            numeric(10,2) not null check (amount_usd > 0),
  currency              text not null default 'USD',

  dodo_checkout_session_id text unique,
  dodo_payment_id       text unique,
  status                order_status not null default 'pending',

  -- Set when credits were actually granted, so a second webhook can see the
  -- work is already done without guessing.
  fulfilled_at          timestamptz,
  fulfillment_key       text unique,

  metadata              jsonb not null default '{}'::jsonb,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

comment on table public.checkout_orders is
  'One checkout attempt. Credits are granted only on a verified payment.succeeded webhook — never from a browser redirect.';

create index checkout_orders_user_idx on public.checkout_orders (user_id, created_at desc);
create index checkout_orders_status_idx on public.checkout_orders (status);
create index checkout_orders_pending_idx on public.checkout_orders (created_at)
  where status = 'pending';

create unique index checkout_orders_fulfillment_unique
  on public.checkout_orders (fulfillment_key)
  where fulfillment_key is not null;

create trigger checkout_orders_updated_at
  before update on public.checkout_orders
  for each row execute function public.set_updated_at();

-- ── row-level security ──────────────────────────────────────────────────

alter table public.credit_ledger enable row level security;
alter table public.checkout_orders enable row level security;

-- Customers read their own history. There is no write policy: balances move
-- only through the functions in 0011, which run as the definer.
create policy "credit_ledger_select_own"
  on public.credit_ledger for select
  using (user_id = public.current_user_id() or public.is_admin());

create policy "checkout_orders_select_own"
  on public.checkout_orders for select
  using (user_id = public.current_user_id() or public.is_admin());

-- Orders are created by server code during checkout and updated by the
-- webhook. No customer write policy exists: a browser cannot mark its own
-- order paid.

-- The order's identity cannot be rewritten after the fact.
create or replace function public.protect_checkout_order()
returns trigger
language plpgsql
as $$
begin
  if new.user_id is distinct from old.user_id then
    raise exception 'checkout_orders.user_id is immutable' using errcode = 'raise_exception';
  end if;
  if new.credits is distinct from old.credits
     or new.dodo_product_id is distinct from old.dodo_product_id
     or new.amount_usd is distinct from old.amount_usd then
    raise exception 'the commercial terms of a checkout order cannot be edited'
      using errcode = 'raise_exception';
  end if;
  if old.status = 'paid' and new.status not in ('paid', 'refunded', 'disputed') then
    raise exception 'a paid order cannot be moved back to %', new.status
      using errcode = 'raise_exception';
  end if;
  return new;
end;
$$;

create trigger checkout_orders_protect
  before update on public.checkout_orders
  for each row execute function public.protect_checkout_order();
