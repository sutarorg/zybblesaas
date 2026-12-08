-- 0020 — a customer can read their own credit balance
--
-- 0002 turned row-level security on for `credit_accounts` and described the
-- policy a customer reads their own balance through —
--
--   "Credit accounts: a customer sees their own balance. No insert, update
--    or delete policy exists — balances change only through the ledger
--    functions"
--
-- — but never created it. With security on and no policy, a read made with
-- a customer's own session sees no rows and gets no error: the balance is
-- there, and invisible. Every other table a customer reads has its policy
-- (`profiles_select_own`, `generations_select_own`, `credit_ledger_select_own`
-- and the rest); this one was the only table left with none.
--
-- So `/dashboard` showed "Not connected" on its credit and generation cards
-- and `/dashboard/credits` showed "Balance could not be read", for a
-- signed-in customer whose balance existed. `ensureAccount` in the
-- application inserted the missing row with the secret key and read it again
-- with the customer's session, which is the read that could not see it.
--
-- The policy is SELECT only, as 0002 intended: a balance is still written
-- only through the ledger functions in 0009, which run as their definer and
-- are executable by the service role alone.
--
-- It is safe to run more than once.

-- The customer role has to be able to reach the table before a policy can
-- apply to it. Supabase grants that by default to a table created before
-- 0011 changed the default privileges; stated here so that the fix does not
-- depend on which of the two happened.
grant select on public.credit_accounts to authenticated;

drop policy if exists "credit_accounts_select_own" on public.credit_accounts;

create policy "credit_accounts_select_own"
  on public.credit_accounts for select
  to authenticated
  using (user_id = public.current_user_id());

comment on policy "credit_accounts_select_own" on public.credit_accounts is
  'A signed-in customer reads their own balance and nobody else''s. Balances are written only through the ledger functions.';
