import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";
import { recordAudit } from "@/lib/admin/audit";

const schema = z.strictObject({
  read: z.boolean().optional(),
});

/**
 * Marks a contact submission as read, or puts it back as unread.
 *
 * The only thing this changes is whether the message still shows as
 * outstanding. The message itself is never edited, and nothing is deleted.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ submissionId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requirePermission("contact:manage");
    const { submissionId } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;
    const read = parsed.data.read ?? true;

    const db = createAdminClient();
    const { data: submission, error: lookupError } = await db
      .from("contact_submissions")
      .select("id, name, subject, read_at")
      .eq("id", submissionId)
      .maybeSingle();

    // A read that failed is not a record that is missing: reporting it as
    // "does not exist" would tell the administrator something untrue, and
    // what follows is a write.
    if (lookupError) {
      logServerError("api/admin.contact.read", lookupError, {
        submissionId,
        stage: "lookup",
      });
      return fail(
        503,
        "unavailable",
        "That message could not be loaded. Nothing was changed.",
      );
    }
    if (!submission) return fail(404, "not_found", "That message does not exist.");

    // Nothing to do, so nothing is written and no audit entry is made.
    if ((submission.read_at !== null) === read) {
      return ok({ submissionId, read, changed: false });
    }

    const at = read ? new Date().toISOString() : null;
    const recorded = await recordAudit({
      actor,
      action: read ? "mark_contact_read" : "mark_contact_unread",
      resourceType: "contact_submission",
      resourceId: submissionId,
      resourceLabel: `${submission.name}: ${submission.subject}`,
      previousValue: submission.read_at ?? "unread",
      newValue: at ?? "unread",
      reason: read ? "Marked as read" : "Marked as unread",
      request,
    });
    if (!recorded) {
      return fail(
        500,
        "audit_failed",
        "That was not changed. An administrative change without an audit entry is not permitted.",
      );
    }

    const { error } = await db
      .from("contact_submissions")
      .update({ read_at: at })
      .eq("id", submissionId);
    if (error) {
      logServerError("api/admin.contact.read", error, { submissionId, stage: "update" });
      return fail(500, "internal_error", "The message could not be updated.");
    }

    return ok({ submissionId, read, changed: true });
  } catch (error) {
    return toResponse(error, "api/admin/contact-submissions/read");
  }
}
