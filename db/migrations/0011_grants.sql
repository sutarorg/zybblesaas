-- 0011 — execution privileges
--
-- The credit functions take an arbitrary `p_user_id`. That is required:
-- they are called by webhooks and background workers on behalf of a
-- customer, where no one is signed in. But it also means that if an
-- ordinary user could execute them, any customer could reserve, settle or
-- adjust credits on any other customer's account.
--
-- So execution is granted to the service role only. The application calls
-- these through the admin client, which holds the secret key, and that
-- client is reachable only after `requireUser` or `requireAdmin` has run.
-- RLS on the tables is the second layer; this is the first.

revoke execute on function public.reserve_credits(uuid, integer, uuid, text, text) from public;
revoke execute on function public.settle_credits(uuid, uuid, integer, integer, text, text) from public;
revoke execute on function public.release_credits(uuid, uuid, integer, text, text) from public;
revoke execute on function public.grant_credits(uuid, integer, ledger_kind, text, text, uuid, jsonb) from public;
revoke execute on function public.adjust_credits(uuid, integer, text, text, uuid, text, text) from public;
revoke execute on function public.claim_tasks(text, integer, text[]) from public;
revoke execute on function public.reclaim_stale_tasks(interval) from public;

-- The role predicates are safe to expose: they answer a question about the
-- current session and cannot be used to change anything.
grant execute on function public.current_user_id() to anon, authenticated, service_role;
grant execute on function public.has_admin_role(admin_role) to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_super_admin() to anon, authenticated, service_role;

grant execute on function public.reserve_credits(uuid, integer, uuid, text, text) to service_role;
grant execute on function public.settle_credits(uuid, uuid, integer, integer, text, text) to service_role;
grant execute on function public.release_credits(uuid, uuid, integer, text, text) to service_role;
grant execute on function public.grant_credits(uuid, integer, ledger_kind, text, text, uuid, jsonb) to service_role;
grant execute on function public.adjust_credits(uuid, integer, text, text, uuid, text, text) to service_role;
grant execute on function public.claim_tasks(text, integer, text[]) to service_role;
grant execute on function public.reclaim_stale_tasks(interval) to service_role;

-- ── authorisation lookups ───────────────────────────────────────────────
--
-- Reading another customer's record is a job for the service role. The
-- admin API does the checking; the database does not hand out rows to a
-- signed-in user on the strength of a role claim from the browser.

revoke all on public.contact_submissions from authenticated, anon;
revoke all on public.admin_audit_logs from authenticated, anon;
revoke all on public.webhook_events from authenticated, anon;
revoke all on public.task_queue from authenticated, anon;

-- The administrative read policies still apply to the service role's
-- PostgREST queries where a session is present. Where the secret key is used
-- directly, RLS is bypassed by design and the application is responsible for
-- the scoping.

-- ── default privileges ──────────────────────────────────────────────────
--
-- New tables created by a later migration should not quietly become
-- world-readable. This sets the default for the two exposed roles.

alter default privileges in schema public
  revoke all on tables from anon, authenticated;

alter default privileges in schema public
  revoke all on functions from anon, authenticated;
