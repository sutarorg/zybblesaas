import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Closes an order that never reached the payment provider.
 *
 * The checkout route writes the order before it asks Dodo for a session, so
 * that a provider timeout leaves something to investigate. If the process
 * dies between those two steps, the row stays `pending` with no session id —
 * and an order with no session can never be paid, because the webhook finds
 * orders by the session or by our own reference on a session's metadata.
 *
 * The reconciliation sweep finds those after a day and queues this. It moves
 * nothing else: no credits were granted, so none are taken back.
 *
 * The conditions are repeated in the update, so an order that acquired a
 * session or a payment since the sweep looked is left exactly as it is.
 */
export async function closeOrphanedOrder(orderId: string): Promise<void> {
  const db = createAdminClient();

  const { error } = await db
    .from("checkout_orders")
    .update({ status: "failed" })
    .eq("id", orderId)
    .eq("status", "pending")
    .is("dodo_checkout_session_id", null);

  if (error) throw new Error("The order could not be closed.");
}
