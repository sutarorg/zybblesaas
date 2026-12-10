import { connection } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/authz";
import {
  fail,
  failWithReference,
  created as createdResponse,
  methodNotAllowed,
  parseBody,
  toResponse,
} from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";
import { classifyStoreError } from "@/lib/storage/errors";
import {
  CheckoutError,
  createCheckout,
} from "@/lib/payments/dodo";
import { expectedAmountCents, findPack } from "@/lib/payments/catalog";
import { appBaseUrl, envStatus, paymentEnv } from "@/lib/env";
import { readLiveSettings } from "@/lib/settings/live";

/**
 * Starts a purchase.
 *
 * The request carries a **package slug** and nothing else. Product id,
 * price and credit quantity all come from the server-side catalogue, so a
 * tampered request can at most name a pack that exists — and even then the
 * credits that arrive are decided by the webhook after it has verified the
 * payment against that same catalogue.
 *
 * Order of operations matters:
 *
 *   1. the order row is created and marked pending;
 *   2. the Dodo session is created;
 *   3. the session id is written back to the order.
 *
 * If step 2 fails, the order is left pending with no session — which is
 * visible and reconcilable. If the order were created only after the
 * provider accepted, a provider timeout would leave us with nothing to
 * investigate.
 *
 * Nothing here grants credits. A redirect back from checkout is not proof
 * of payment.
 */

const schema = z.object({
  pack: z.enum(["starter", "creator", "studio"]),
});

export async function POST(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {

    const user = await requireUser();
    // The operator's switch, read on every request that would start a
    // payment. Nothing has been created or charged at this point, and
    // credits already bought are unaffected.
    if (!(await readLiveSettings()).checkout) {
      return fail(
        503,
        "checkout_paused",
        "Purchases are paused while we deal with a payment issue. Nothing was charged, and credits you already have are unaffected.",
      );
    }
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const pack = findPack(parsed.data.pack);
    if (!pack) {
      return fail(400, "unknown_pack", "That credit pack does not exist.");
    }

    // Checked before an order exists. A deployment without the provider's
    // credentials must say so rather than create an order it cannot take to
    // checkout, and a variable belonging to some other integration is not
    // this route's concern — the contact inbox being unset must not stop a
    // purchase.
    const productId = paymentEnv()[pack.envKey];
    const status = envStatus();
    if (
      !productId ||
      !status.DODO_PAYMENTS_API_KEY ||
      !status.DODO_PAYMENTS_WEBHOOK_KEY ||
      !status.DODO_PAYMENTS_ENVIRONMENT ||
      !status.APP_BASE_URL
    ) {
      return fail(
        503,
        "not_configured",
        "Payments are not configured yet. Nothing was charged.",
      );
    }

    const db = createAdminClient();

    // The customer's name and email come from their own profile, not from
    // the request. What is shown at checkout should match the account.
    const { data: profile } = await db
      .from("profiles")
      .select("email, full_name")
      .eq("id", user.id)
      .maybeSingle();

    // A fresh id for every attempt. An order that already carries a
    // provider session id belongs to a checkout the customer may still be
    // in, and reusing it would attach two payments to one order.
    const orderId = crypto.randomUUID();
    const { error: orderError } = await db.from("checkout_orders").insert({
      id: orderId,
      user_id: user.id,
      pack_slug: pack.slug,
      dodo_product_id: productId,
      credits: pack.credits,
      amount_usd: pack.priceUsd,
      currency: "USD",
      status: "pending",
    });

    if (orderError) {
      const failure = classifyStoreError(orderError, "order");
      const reference = logServerError("api/checkout", orderError, {
        userId: user.id,
        orderId,
        stage: "checkout_orders.insert",
      });
      // The classified message already says nothing was charged.
      return failWithReference(
        failure.status,
        failure.code,
        failure.message,
        reference,
      );
    }

    const appUrl = appBaseUrl();
    let session: { sessionId: string; checkoutUrl: string };
    try {
      session = await createCheckout({
        orderId,
        packSlug: pack.slug,
        userId: user.id,
        email: profile?.email ?? user.email,
        name: profile?.full_name ?? null,
        // A successful payment brings the customer back to the dashboard,
        // where the confirmation panel waits for the webhook to grant the
        // credits and then refreshes the balance.
        //
        // `from=checkout` is ours. Dodo appends its own `status`, `payment_id`
        // and sometimes `email` to this URL, so nothing of ours may be called
        // `status` — two parameters with that name would arrive as an array.
        successUrl: `${appUrl}/dashboard?order=${orderId}&from=checkout`,
      });
    } catch (error) {
      // The order has no provider session, so nothing can ever pay it. It
      // is closed here rather than left pending for ever on the customer's
      // list of purchases. Best effort: the refusal below stands either way.
      const closed = await db
        .from("checkout_orders")
        .update({ status: "failed" })
        .eq("id", orderId)
        .is("dodo_checkout_session_id", null);
      if (closed.error) {
        logServerError("api/checkout", closed.error, {
          userId: user.id,
          orderId,
          stage: "checkout_orders.close",
        });
      }

      if (error instanceof CheckoutError) {
        return fail(
          error.kind === "not_configured" ? 503 : 502,
          error.kind === "not_configured" ? "not_configured" : "provider_error",
          error.message,
        );
      }
      throw error;
    }

    await db
      .from("checkout_orders")
      .update({ dodo_checkout_session_id: session.sessionId })
      .eq("id", orderId);

    return createdResponse({
      orderId,
      checkoutUrl: session.checkoutUrl,
      // The provider's rule, stated so the page can say it: the link is for
      // this one payment and stops working after a day. A customer who comes
      // back later starts a new checkout rather than reusing an old link.
      checkoutUrlExpiresInHours: 24,
      pack: {
        slug: pack.slug,
        name: pack.name,
        priceUsd: pack.priceUsd,
        credits: pack.credits,
      },
      expectedAmountCents: expectedAmountCents(pack),
      // Said out loud because it is the promise: credits arrive from the
      // payment webhook, not from coming back to this page.
      note: "Credits are added when the payment is confirmed, not when you return from checkout.",
    });
  } catch (error) {
    return toResponse(error, "api/checkout");
  }
}

export async function GET() {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  return methodNotAllowed(["POST"]);
}
