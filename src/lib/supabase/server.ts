import { createServerClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { cookies } from "next/headers";
import { publicEnv } from "@/lib/env";

/**
 * Supabase client for server components, route handlers and server actions.
 *
 * Cookie-based and RLS-respecting: it acts as the signed-in customer, so
 * every query is limited to what that customer may see. Anything that must
 * cross a user's permissions uses `admin.ts` instead.
 *
 * Two things this does deliberately:
 *
 *  - **`getUser()`, never `getSession()`.** `getSession()` decodes the
 *    session cookie without verifying the JWT, so a forged cookie passes.
 *    `getUser()` revalidates against Supabase. This is the difference
 *    between a redirect and an authorization check.
 *  - **A new client per request.** A shared client would carry one user's
 *    cookies into another's request.
 */
export async function createClient() {
  const env = publicEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component, which cannot write cookies.
            // The proxy refreshes the session instead, so this is expected
            // and not an error.
          }
        },
      },
    },
  );
}
