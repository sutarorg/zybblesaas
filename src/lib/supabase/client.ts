import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { publicEnv } from "@/lib/env";

/**
 * Supabase client for client components.
 *
 * Publishable key only — everything it reaches is gated by row-level
 * security, which is why the policies in `db/migrations` are load-bearing
 * rather than defensive. This module must never import a server accessor
 * such as `serverEnv`.
 */
export function createClient() {
  const env = publicEnv();
  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
