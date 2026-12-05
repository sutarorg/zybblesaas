/**
 * Reading a Dodo Payments webhook.
 *
 * Dodo delivers every event in the same envelope:
 *
 *   { business_id, data, timestamp, type }
 *
 * and everything about the payment — its id, the amount, the product, the
 * metadata we attached at checkout — is inside `data`. An earlier version of
 * the receiver read those fields from the top level, where none of them
 * exist, so every payment would have been refused for having no product and
 * no amount. The functions here read one place and only that place.
 *
 * They are pure, so the cases that matter — a payload in the documented
 * shape, a payload from an older shape, a payload missing its metadata — are
 * unit-tested without a server or a database.
 */

export type DodoEnvelope = {
  type: string;
  businessId: string | null;
  timestamp: string | null;
  /** The event's subject: a Payment, a Refund, a Dispute and so on. */
  data: Record<string, unknown>;
};

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/**
 * Splits a verified event into its envelope parts.
 *
 * Returns null when there is no `type` or no `data` object. `data` is
 * required even for event types we do not act on, because its absence means
 * the body is not the shape the signature was meant to cover.
 */
export function readEnvelope(event: unknown): DodoEnvelope | null {
  const root = record(event);
  if (!root) return null;

  const type = text(root.type);
  const data = record(root.data);
  if (!type || !data) return null;

  return {
    type,
    businessId: text(root.business_id),
    timestamp: text(root.timestamp),
    data,
  };
}

export type PaymentFacts = {
  paymentId: string | null;
  /** The checkout session the payment came from, when it came from one. */
  sessionId: string | null;
  /** Our order reference, from the metadata attached at checkout. */
  orderId: string | null;
  /** The account that started the checkout, from the same metadata. */
  userId: string | null;
  /** The first product in the cart. */
  productId: string | undefined;
  /** What the customer paid, in dollars. Undefined when it cannot be read. */
  amountUsd: number | undefined;
  currency: string | undefined;
  status: string | null;
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * The facts the receiver needs from a payment payload.
 *
 * Metadata is signed by Dodo along with the rest of the body, so the order
 * reference in it is trustworthy. It is still checked for shape before it is
 * used in a query, because a value that is not a UUID would make PostgREST
 * raise a cast error rather than return no rows.
 */
export function readPaymentFacts(data: unknown): PaymentFacts {
  const payment = record(data) ?? {};
  const metadata = record(payment.metadata) ?? {};

  const orderId = text(metadata.zybble_order_id);
  const userId = text(metadata.zybble_user_id);

  const cart = Array.isArray(payment.product_cart) ? payment.product_cart : [];
  const first = record(cart[0]);
  const productId = text(first?.product_id) ?? undefined;

  return {
    paymentId: text(payment.payment_id),
    sessionId: text(payment.checkout_session_id),
    orderId: orderId && UUID.test(orderId) ? orderId : null,
    userId: userId && UUID.test(userId) ? userId : null,
    productId,
    amountUsd: centsToUsd(payment.total_amount),
    currency: text(payment.currency) ?? undefined,
    status: text(payment.status),
  };
}

/**
 * Dodo reports money as an integer in the currency's smallest unit.
 *
 * Returns undefined for anything that is not a finite non-negative number,
 * so a missing or malformed amount fails reconciliation instead of being
 * read as zero — which would be the one value that could make a payment
 * look cheaper than it was.
 */
export function centsToUsd(value: unknown): number | undefined {
  const amount =
    typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    return undefined;
  }
  return amount / 100;
}

/**
 * True when a failed insert was refused by a unique index.
 *
 * The SQLSTATE is the stable signal. Matching on the message text — which
 * the previous version did — depends on wording that differs between
 * drivers and locales, and a duplicate that is not recognised is treated as
 * a server failure, which asks the provider to retry a delivery that has
 * already been handled.
 */
export function isUniqueViolation(error: unknown): boolean {
  const code = record(error)?.code;
  return code === "23505";
}
