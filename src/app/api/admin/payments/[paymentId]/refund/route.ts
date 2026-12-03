import { connection } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordAudit } from "@/lib/admin/audit";


const schema = z.object({
  reason: z.string().trim().min(12).max(500),
});

/**
 * Records a refund or dispute.
 *
 * Marks the order and posts a reversal to the ledger. It does **not** call
 * Dodo to issue the refund — the provider's own dashboard is where money is
 * actually returned, and doing it in two places is how a customer gets
 * refunded twice. This records the accounting consequence of a refund that
 * happened there.
 *
 * The product's commercial policy is that credit purchases are final and no
 * discretionary change-of-mind refund is offered. Provider reversals,
 * incorrect charges and lawful remedies are different things and are
 * reconciled here.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ paymentId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requireAdmin();
    const { paymentId } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    const { data: order } = await db
      .from("checkout_orders")
      .select("id, user_id, credits, status")
      .eq("dodo_payment_id", paymentId)
      .maybeSingle();

    if (!order) return fail(404, "not_found", "That payment does not exist.");

    const recorded = await recordAudit({
      actor,
      action: "record_refund",
      resourceType: "checkout_order",
      resourceId: order.id,
      previousValue: order.status,
      newValue: "refunded",
      reason: parsed.data.reason,
      request,
    });
    if (!recorded) {
      return fail(500, "audit_failed", "The refund was not recorded.");
    }

    await db
      .from("checkout_orders")
      .update({ status: "refunded" })
      .eq("id", order.id);

    const { grantCredits } = await import("@/lib/credits/ledger");
    // The reversal takes the credits back. It is a new ledger row, never an
    // edit to the purchase that granted them.
    await grantCredits({
      userId: order.user_id,
      amount: -order.credits,
      kind: "refund",
      idempotencyKey: `refund:${paymentId}`,
      description: `Reversal after refund of ${paymentId}`,
      checkoutOrderId: order.id,
      metadata: { actor_id: actor.id, reason: parsed.data.reason },
    });

    return ok({ orderId: order.id, status: "refunded" });
  } catch (error) {
    return toResponse(error, "api.admin.payments.refund");
  }
}
