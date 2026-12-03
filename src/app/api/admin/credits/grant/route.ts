import { connection } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { recordAudit } from "@/lib/admin/audit";


const schema = z.object({
  userId: z.string().uuid(),
  amount: z.number().int().min(1).max(10_000),
  reason: z.string().trim().min(12).max(500),
});

/**
 * Promotional credits.
 *
 * Posts a `promotional_grant` ledger row rather than touching a balance, so
 * credits handed out by an administrator can always be told apart from
 * credits a customer bought. A grant is a cost, a purchase is revenue, and
 * collapsing them makes that distinction unrecoverable.
 */
export async function POST(request: Request) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requireAdmin();
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const recorded = await recordAudit({
      actor,
      action: "grant_credits",
      resourceType: "credit_account",
      resourceId: parsed.data.userId,
      newValue: `+${parsed.data.amount} credits`,
      reason: parsed.data.reason,
      request,
    });
    if (!recorded) {
      return fail(
        500,
        "audit_failed",
        "The grant was not made. An action without an audit entry is not permitted.",
      );
    }

    const { grantCredits } = await import("@/lib/credits/ledger");
    const result = await grantCredits({
      userId: parsed.data.userId,
      amount: parsed.data.amount,
      kind: "promotional_grant",
      idempotencyKey: `admin-grant:${crypto.randomUUID()}`,
      description: `Promotional grant by ${actor.email}`,
      metadata: { actor_id: actor.id, reason: parsed.data.reason },
    });

    if (!result.ok) return fail(400, "refused", result.reason);
    return ok({ granted: result.data.granted });
  } catch (error) {
    return toResponse(error, "api.admin.credits.grant");
  }
}
