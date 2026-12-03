import { connection } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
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
    const actor = await requireAdmin();
    const { userId } = await params;
    const parsed = await parseBody(request, reasonSchema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    const { data: before } = await db
      .from("profiles")
      .select("email, status")
      .eq("id", userId)
      .maybeSingle();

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
  if (error) return fail(500, "internal_error", "The account could not be suspended.");

    return ok({ userId, status: change.next });
  } catch (error) {
    return toResponse(error, "api/admin.users.[userId].suspend");
  }
}
