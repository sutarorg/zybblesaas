import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { recordAudit } from "@/lib/admin/audit";


const schema = z.object({
  userId: z.string().uuid(),
  amount: z.number().int().min(-10_000).max(10_000).refine((v) => v !== 0, {
    message: "An adjustment of zero does nothing.",
  }),
  reason: z.string().trim().min(12).max(500),
});

/**
 * A correction to a balance.
 *
 * Posts an `adjustment` ledger row and refuses to take a balance below zero.
 * It does not edit a balance in place and it does not edit an existing ledger
 * entry — corrections are new rows, always.
 */
export async function POST(request: Request) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requirePermission("credits:adjust");
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const { creditBalance, adjustCredits } = await import("@/lib/credits/ledger");
    const before = await creditBalance(parsed.data.userId);

    const recorded = await recordAudit({
      actor,
      action: "adjust_credits",
      resourceType: "credit_account",
      resourceId: parsed.data.userId,
      previousValue: before ? `${before.available} available` : "unknown",
      newValue: `${parsed.data.amount > 0 ? "+" : ""}${parsed.data.amount} credits`,
      reason: parsed.data.reason,
      request,
    });
    if (!recorded) {
      return fail(
        500,
        "audit_failed",
        "The adjustment was not made. An action without an audit entry is not permitted.",
      );
    }

    const result = await adjustCredits({
      userId: parsed.data.userId,
      amount: parsed.data.amount,
      idempotencyKey: `admin-adjust:${crypto.randomUUID()}`,
      reason: parsed.data.reason,
      actorId: actor.id,
      actorRole: actor.operationalRole,
      description: `Adjustment by ${actor.email}`,
    });

    if (!result.ok) {
      // The entry above records an attempt. If the ledger refused it, the
      // log has to say so, or it reads as a balance that was changed.
      const unchanged = before ? `${before.available} available` : "unknown";
      await recordAudit({
        actor,
        action: "adjust_credits_failed",
        resourceType: "credit_account",
        resourceId: parsed.data.userId,
        previousValue: unchanged,
        newValue: unchanged,
        reason: `Failed: ${parsed.data.reason}`,
        request,
      });
      return fail(400, "refused", result.reason);
    }
    return ok({ newBalance: result.data.newBalance });
  } catch (error) {
    return toResponse(error, "api.admin.credits.adjust");
  }
}
