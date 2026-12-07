import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";
import { recordAudit, describeChange } from "@/lib/admin/audit";


const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(12, "Give a reason of at least 12 characters.")
    .max(500, "That reason is too long."),
});

/**
 * Block sign-in and processing. Credits are preserved.
 *
 * Every step is audited before it happens, and the entry is written with the
 * administrator's own words as the reason. If the audit write fails the
 * action is refused.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requirePermission("users:suspend");
    const { userId } = await params;
    const parsed = await parseBody(request, reasonSchema);
    if (!parsed.ok) return parsed.response;

    // An administrator locking themselves out is never the intent, and the
    // last owner doing it would leave nobody able to undo it.
    if (userId === actor.id) {
      return fail(409, "self_target", "You cannot change the status of your own account.");
    }

    const db = createAdminClient();
    const { data: before, error: lookupError } = await db
      .from("profiles")
      .select("email, status")
      .eq("id", userId)
      .maybeSingle();

    // A read that failed is not a record that is missing: reporting it as
    // "does not exist" would tell the administrator something untrue, and
    // what follows is a write.
    if (lookupError) {
      logServerError("api/admin.users.[userId].suspend", lookupError, {
        userId,
        stage: "lookup",
      });
      return fail(503, "unavailable", "That account could not be loaded. Nothing was changed.");
    }
    if (!before) return fail(404, "not_found", "That account does not exist.");

    const change = describeChange(
      before.status,
      "suspended",
    );

    const recorded = await recordAudit({
      actor,
      action: "suspend_user",
      resourceType: "profile",
      resourceId: userId,
      resourceLabel: before.email,
      previousValue: change.previous,
      newValue: change.next,
      reason: parsed.data.reason,
      request,
    });
    if (!recorded) {
      return fail(
        500,
        "audit_failed",
        "That change was not made. An administrative action without an audit entry is not permitted.",
      );
    }

    const { error } = await db
      .from("profiles")
      .update({ status: "suspended" })
      .eq("id", userId);
    if (error) {
      // The entry above records an attempt. If the attempt failed, the log
      // has to say so, or it reads as a change that happened.
      await recordAudit({
        actor,
        action: "suspend_user_failed",
        resourceType: "profile",
        resourceId: userId,
        resourceLabel: before.email,
        previousValue: change.previous,
        newValue: change.previous,
        reason: `Failed: ${parsed.data.reason}`,
        request,
      });
      return fail(500, "internal_error", "The account could not be suspended.");
    }

    return ok({ userId, status: change.next });
  } catch (error) {
    return toResponse(error, "api/admin.users.[userId].suspend");
  }
}
