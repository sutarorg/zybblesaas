import { connection } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordAudit } from "@/lib/admin/audit";


const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(12, "Give a reason of at least 12 characters.")
    .max(500, "That reason is too long."),
});

const bodySchema = reasonSchema.extend({
  body: z.string().trim().min(4).max(2000),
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
    const actor = await requireAdmin();
    const { userId } = await params;
    const parsed = await parseBody(request, bodySchema);
    if (!parsed.ok) return parsed.response;

    const recorded = await recordAudit({
      actor,
      action: "add_admin_note",
      resourceType: "profile",
      resourceId: userId,
      reason: parsed.data.reason,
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

    const db = createAdminClient();
    const { data, error } = await db
      .from("admin_notes")
      .insert({
        user_id: userId,
        author_id: actor.id,
        author_name: actor.email,
        author_role: actor.operationalRole ?? actor.role,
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
