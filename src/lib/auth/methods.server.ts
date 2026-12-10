import { createClient } from "@/lib/supabase/server";
import { deriveAuthMethods, type AuthMethods } from "./methods";

/**
 * The signed-in customer's sign-in methods, read on the server.
 *
 * `getUser()` revalidates the session against Supabase and returns the user
 * record from the database, so `app_metadata` and `identities` here are
 * Supabase's own — not a cookie's claim and not anything the browser sent.
 *
 * Returns null when nobody is signed in or the user could not be read. The
 * caller must not guess a mode from that: the security page pauses password
 * changes rather than showing a form that might ask for the wrong thing.
 *
 * `createClient()` awaits `connection()` first, so this must be called from
 * inside a `<Suspense>` boundary and its rejection must not be caught.
 */
export async function readAuthMethods(): Promise<AuthMethods | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return deriveAuthMethods(data.user);
}
