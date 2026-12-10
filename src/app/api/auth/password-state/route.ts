import { connection } from "next/server";
import { z } from "zod";
import { logServerWarning } from "@/lib/api/log";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { deriveAuthMethods, ZYBBLE_PASSWORD_FLAG } from "@/lib/auth/methods";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * `POST /api/auth/password-state` — records that the signed-in account now
 * has a password created through Zybble's Set password form.
 *
 * ### Why this exists
 *
 * Adding a password to a Google-only account with `updateUser({ password })`
 * does not, by default, give the account an `email` identity, so nothing in
 * Supabase's own data says a password exists. Without a record, the security
 * page would offer "Set password" forever and — with Supabase's "Require
 * current password when updating" switched on — every later attempt would be
 * refused for a current password the customer was never asked for. The
 * marker is that record; `lib/auth/methods.ts` explains how it is read.
 *
 * ### What this does not do
 *
 * It does not set a password and it does not receive one. The password was
 * already set through the customer's own session before this is called, and
 * the server has no way to see a password hash. What is recorded is
 * therefore "Zybble's Set password flow reported success for this verified
 * session" — which is enough for the page to show the right form, and is
 * not a security boundary: a visitor who calls this without having set a
 * password only makes their own account ask them for a current password
 * they do not have.
 *
 * ### What is trusted
 *
 *  - The account is the one `getUser()` resolves from the session cookie.
 *    There is no user id in the request, and the schema rejects a body that
 *    carries anything other than the one field.
 *  - `SUPABASE_SECRET_KEY` is used only to write `app_metadata`, which no
 *    browser can write. It never leaves the server.
 *
 * A cross-site request cannot reach this: the session cookie is
 * `SameSite=Lax`, and a JSON body from another origin needs a preflight
 * this route does not answer.
 *
 * A failure is reported as `not_recorded`, never as a failed password: the
 * password exists either way.
 */

const bodySchema = z.object({ hasPassword: z.literal(true) }).strict();

export async function POST(request: Request) {
  // Marks the handler as request-scoped under Cache Components.
  await connection();
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      return fail(
        401,
        "not_signed_in",
        "Sign in to manage your password.",
      );
    }

    const parsed = await parseBody(request, bodySchema);
    if (!parsed.ok) return parsed.response;

    // Already recorded — by an email identity, or by an earlier call. The
    // call is idempotent, and nothing is written twice.
    if (deriveAuthMethods(user).hasPassword) {
      return ok({ recorded: false, hasPassword: true });
    }

    // Only the marker is sent. Supabase merges it into the account's
    // existing `app_metadata`, so `provider`, `providers` and anything an
    // administrator added are left as they are.
    const admin = createAdminClient();
    const { data, error: writeError } = await admin.auth.admin.updateUserById(
      user.id,
      { app_metadata: { [ZYBBLE_PASSWORD_FLAG]: true } },
    );
    const recorded = data.user
      ? deriveAuthMethods(data.user).passwordEvidence === "zybble-marker"
      : false;
    if (writeError || !recorded) {
      // Logged with the customer id so a support report can be matched to
      // the line; the error itself never reaches the browser.
      logServerWarning(
        "api/auth/password-state",
        writeError ?? new Error("The password marker was missing after the write."),
        { userId: user.id, stage: "app_metadata" },
      );
      return fail(
        503,
        "not_recorded",
        "Your password was created, but we couldn't record it on your account. You can sign in with it now.",
      );
    }
    return ok({ recorded: true, hasPassword: true });
  } catch (error) {
    return toResponse(error, "api/auth/password-state");
  }
}
