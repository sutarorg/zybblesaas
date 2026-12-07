import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";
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
    const actor = await requirePermission("payments:refund");
    const { paymentId } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    const { data: order, error: lookupError } = await db
      .from("checkout_orders")
      .select("id, user_id, credits, status")
      .eq("dodo_payment_id", paymentId)
      .maybeSingle();

    // A read that failed is not a record that is missing: reporting it as
    // "does not exist" would tell the administrator something untrue, and
    // what follows is a write.
    if (lookupError) {
      logServerError("api.admin.payments.refund", lookupError, {
        stage: "payment.lookup",
      });
      return fail(503, "unavailable", "That payment could not be loaded. Nothing was changed.");
    }
    if (!order) return fail(404, "not_found", "That payment does not exist.");
    // A refund is a reversal of a payment that was made. Refunding a pending
    // or failed order would take credits that were never granted, and
    // refunding a refunded one would take them twice.
    if (order.status === "refunded") {
      return fail(409, "already_refunded", "That payment is already recorded as refunded.");
    }
    if (order.status !== "paid") {
      return fail(
        409,
        "not_refundable",
        `Only a paid order can be refunded; this one is ${order.status}.`,
      );
    }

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

    const { grantCredits } = await import("@/lib/credits/ledger");
    // The reversal takes the credits back. It is a new ledger row, never an
    // edit to the purchase that granted them. It runs before the order is
    // marked, and its result is checked: a payment that says "refunded"
    // while the credits are still in the customer's balance is a lie the
    // ledger would have to be corrected for later.
    const reversal = await grantCredits({
      userId: order.user_id,
      amount: -order.credits,
      kind: "refund",
      idempotencyKey: `refund:${paymentId}`,
      description: `Reversal after refund of ${paymentId}`,
      checkoutOrderId: order.id,
      reason: parsed.data.reason,
      actorId: actor.id,
      actorRole: actor.operationalRole,
    });
    if (!reversal.ok) {
      // The entry above records an attempt. If the ledger refused it, the
      // log has to say so, or it reads as a refund that was recorded.
      await recordAudit({
        actor,
        action: "record_refund_failed",
        resourceType: "checkout_order",
        resourceId: order.id,
        previousValue: order.status,
        newValue: order.status,
        reason: `Failed: ${parsed.data.reason}`,
        request,
      });
      return fail(409, "refused", reversal.reason);
    }

    const { error } = await db
      .from("checkout_orders")
      .update({ status: "refunded" })
      .eq("id", order.id);
    if (error) {
      // The credits are already gone and the key is spent, so a retry
      // finishes the job: `grant_credits` reports the duplicate as success.
      // The first entry says the order was marked; it was not, and this is
      // the entry that says so.
      logServerError("api.admin.payments.refund", error, {
        orderId: order.id,
        stage: "mark",
      });
      await recordAudit({
        actor,
        action: "record_refund_incomplete",
        resourceType: "checkout_order",
        resourceId: order.id,
        previousValue: order.status,
        newValue: "credits taken back; order not marked",
        reason: `Failed: ${parsed.data.reason}`,
        request,
      });
      return fail(
        500,
        "internal_error",
        "The credits were taken back but the payment could not be marked refunded. Retry to finish.",
      );
    }

    return ok({ orderId: order.id, status: "refunded", creditsReversed: order.credits });
  } catch (error) {
    return toResponse(error, "api.admin.payments.refund");
  }
}
