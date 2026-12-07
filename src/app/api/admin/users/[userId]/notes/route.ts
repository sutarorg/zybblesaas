import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";
import { recordAudit } from "@/lib/admin/audit";


// One field: the note itself. A separate "reason" would ask the same
// question twice — the note is the administrator's own words, and it is what
// the audit entry quotes.
const bodySchema = z.strictObject({
  body: z
    .string()
    .trim()
    .min(4, "A note needs at least 4 characters.")
    .max(2000, "That note is too long."),
});

/**
 * An administrative note about a customer.
 *
 * Visible to administrators only and never to the customer. Stored verbatim
 * and recorded in the audit log against the author, so a note is always
 * attributable to someone.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requirePermission("users:note");
    const { userId } = await params;
    const parsed = await parseBody(request, bodySchema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    // The note table has a foreign key to the account; without this the
    // audit entry would be written for a customer who does not exist.
    const { data: account, error: lookupError } = await db
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    // A read that failed is not a record that is missing: reporting it as
    // "does not exist" would tell the administrator something untrue, and
    // what follows is a write.
    if (lookupError) {
      logServerError("api/admin.users.notes", lookupError, {
        userId,
        stage: "lookup",
      });
      return fail(503, "unavailable", "That account could not be loaded. The note was not saved.");
    }
    if (!account) return fail(404, "not_found", "That account does not exist.");

    const recorded = await recordAudit({
      actor,
      action: "add_admin_note",
      resourceType: "profile",
      resourceId: userId,
      reason: "Administrative note",
      newValue: parsed.data.body.slice(0, 200),
      request,
    });
    if (!recorded) {
      return fail(
        500,
        "audit_failed",
        "The note was not saved. An administrative change without an audit entry is not permitted.",
      );
    }

    const { data, error } = await db
      .from("admin_notes")
      .insert({
        user_id: userId,
        author_id: actor.id,
        author_name: actor.email,
        author_role: actor.operationalRole,
        body: parsed.data.body,
      })
      .select("id, created_at")
      .maybeSingle();

    if (error) return fail(500, "internal_error", "The note could not be saved.");

    return ok({ noteId: data?.id ?? null, createdAt: data?.created_at ?? null });
  } catch (error) {
    return toResponse(error, "api/admin/users/notes");
  }
}
