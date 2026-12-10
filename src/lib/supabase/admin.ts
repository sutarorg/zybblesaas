import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { databaseEnv } from "@/lib/env";

/**
 * Supabase client for trusted server code: webhooks, workers, server
 * actions that act on behalf of the system, and the admin API.
 *
 * Uses the secret key, which **bypasses row-level security entirely**.
 * That makes this module dangerous by construction, so two rules apply
 * everywhere it is used:
 *
 *  1. **Authenticate the caller first.** Reaching code that holds this
 *     client is not the same as being allowed to do what it does. Every
 *     caller runs `requireUser` or `requireAdmin` before it gets here.
 *  2. **Never return its results to a customer without an ownership
 *     filter.** RLS is not protecting that query, so the query itself has to
 *     be scoped.
 *
 * ### Why there is a fetch wrapper
 *
 * Supabase's publishable and secret keys (`sb_publishable_…`,
 * `sb_secret_…`) are short strings, not JWTs. The platform expects them on
 * the `apikey` header only — and it *rejects* a request that also carries
 * one on `Authorization: Bearer`, because it tries to parse it as a JWT and
 * fails with `Invalid JWT`.
 *
 * `@supabase/supabase-js` sets `Authorization: Bearer <key>` by default when
 * there is no signed-in user, which is exactly the case for a service
 * client. The wrapper below rewrites that header on the way out. This is
 * required for the new key model to work at all; it is not a workaround for
 * a bug in our code.
 *
 * Once legacy `anon` / `service_role` keys are removed in early 2027 this
 * is the only supported form, so getting it right now rather than later.
 */
function stripBearerSecret() {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const env = databaseEnv();
    const headers = new Headers(init?.headers);

    // The secret key travels on `apikey`, set by the SDK. It must not also
    // appear as a bearer token.
    headers.set("apikey", env.SUPABASE_SECRET_KEY);
    const authorization = headers.get("authorization");
    if (authorization?.toLowerCase() === `bearer ${env.SUPABASE_SECRET_KEY}`.toLowerCase()) {
      headers.delete("authorization");
    }

    return fetch(input, { ...init, headers });
  };
}

let cached: ReturnType<typeof createSupabaseClient<Database>> | null = null;

/**
 * Returns a singleton service client.
 *
 * One instance rather than one per request: this client carries no user
 * cookies and no user JWT, so there is nothing request-specific in it, and
 * constructing it repeatedly allocates a new PostgREST client each time.
 */
export function createAdminClient() {
  if (cached) return cached;

  const env = databaseEnv();
  cached = createSupabaseClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
    {
      auth: {
        // A service client has no session to persist and must not write
        // auth cookies into a response it happens to be rendering.
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: stripBearerSecret(),
      },
    },
  );

  return cached;
}

/**
 * For tests and for code that must hit two different projects. Production
 * code uses `createAdminClient()`.
 */
export function createAdminClientFor(url: string, secretKey: string) {
  return createSupabaseClient<Database>(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
