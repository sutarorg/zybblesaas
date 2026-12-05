import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";
import type { AuthenticatedUser } from "@/lib/authz";

/**
 * Creates the rows every customer is assumed to have: one `profiles` row and
 * one `credit_accounts` row.
 *
 * Migration 0015 adds a trigger that creates both when an auth user is
 * created, so this is a safety net rather than the normal path. It covers the
 * accounts that already existed before that trigger was installed, and any
 * deployment where the migration has not been run yet — without it, a
 * perfectly valid session shows "Not signed in" on the profile page and has
 * no balance to read.
 *
 * It only ever inserts. `ignoreDuplicates` means an existing row is left
 * exactly as it is: a customer's name, avatar and status are never written
 * from here, and a balance is never touched.
 *
 * The caller must already have authenticated the user. The admin client
 * bypasses row-level security, so the id written is the one `currentUser()`
 * resolved from the session — never one from a request.
 */
export async function ensureAccount(user: AuthenticatedUser): Promise<void> {
  if (!user.email) return;

  const db = createAdminClient();

  const { error: profileError } = await db.from("profiles").upsert(
    {
      id: user.id,
      email: user.email,
      full_name: user.fullName,
      email_confirmed_at: user.emailConfirmedAt,
      status: user.emailConfirmed ? "active" : "pending_verification",
    },
    { onConflict: "id", ignoreDuplicates: true },
  );

  const { error: creditsError } = await db
    .from("credit_accounts")
    .upsert({ user_id: user.id }, { onConflict: "user_id", ignoreDuplicates: true });

  // A profile created before the address was confirmed keeps a null
  // timestamp. The trigger in migration 0015 mirrors the confirmation; this
  // covers a deployment where that trigger is not installed yet. It writes
  // nothing when the timestamp is already there, and never touches `status`,
  // which the database reserves for an administrator.
  if (user.emailConfirmedAt) {
    await db
      .from("profiles")
      .update({ email_confirmed_at: user.emailConfirmedAt })
      .eq("id", user.id)
      .is("email_confirmed_at", null);
  }

  if (profileError || creditsError) {
    // Not thrown: the caller has its own way of reporting a missing row, and
    // a failed repair must not turn a readable page into an error page.
    logServerError(
      "lib/auth/account",
      profileError ?? creditsError,
      { userId: user.id, stage: "account.upsert" },
    );
  }
}
