import { connection } from "next/server";
import { requireUser } from "@/lib/authz";
import { fail, failWithReference, ok, toResponse } from "@/lib/api/respond";
import { logServerError } from "@/lib/api/log";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The status of one checkout order.
 *
 * Used by the success page to tell the customer where things stand
 * **without** granting anything. A returning browser sees "paid" or "still
 * confirming"; the credits themselves are granted by the webhook. If a
 * customer closes the tab at checkout and comes back later, this endpoint
 * is how they find out what happened.
 */

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {
    const user = await requireUser();
    const { orderId } = await params;

    const db = createAdminClient();
    const { data: order, error } = await db
      .from("checkout_orders")
      .select(
        "id, user_id, pack_slug, credits, amount_usd, currency, status, fulfilled_at, created_at",
      )
      .eq("id", orderId)
      .maybeSingle();

    if (error) {
      const reference = logServerError("api/checkout/status", error, {
        userId: user.id,
        orderId,
        stage: "checkout_orders.select",
      });
      return failWithReference(
        500,
        "internal_error",
        "The order could not be read.",
        reference,
      );
    }
    // Same answer for "does not exist" and "belongs to someone else".
    if (!order || order.user_id !== user.id) {
      return fail(404, "not_found", "That order does not exist.");
    }

    return ok({
      orderId: order.id,
      pack: order.pack_slug,
      credits: order.credits,
      amountUsd: order.amount_usd,
      currency: order.currency,
      status: order.status,
      fulfilledAt: order.fulfilled_at,
      createdAt: order.created_at,
      // Stated plainly so the page can say it too: the redirect is not what
      // grants credits.
      awaitingWebhook: order.status === "pending",
    });
  } catch (error) {
    return toResponse(error, "api/checkout/status");
  }
}
