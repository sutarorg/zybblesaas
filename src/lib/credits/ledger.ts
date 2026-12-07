import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import { logServerError } from "@/lib/api/log";

/**
 * Credit movements, as a typed service.
 *
 * Every balance change goes through one of these functions, and every one of
 * them calls a PostgreSQL function that locks the account row, checks the
 * balance, writes an immutable ledger entry and updates the balance in a
 * single transaction. Nothing here writes `credit_accounts` directly, and
 * nothing here edits a ledger row.
 *
 * `idempotencyKey` is required on every call that must happen exactly once.
 * It is the difference between "the webhook arrived twice" being harmless
 * and being a double credit grant.
 */

export type LedgerResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; reason: string };

/**
 * The outcome of asking for a reservation.
 *
 * A refusal and a failure are different things to the caller: a refusal means
 * the account looked at the balance and said no, which the customer can fix
 * by topping up; a failure means the database call itself did not complete,
 * which they cannot. Telling them apart is what lets the API answer 402 for
 * one and 500 for the other.
 */
export type ReservationResult =
  | { ok: true; data: { reserved: number } }
  | { ok: false; reason: string; refused: boolean };

function reasonFrom(rows: unknown, fallback: string): string {
  if (Array.isArray(rows) && rows.length > 0) {
    const first = rows[0] as { message?: string };
    return first.message ?? fallback;
  }
  return fallback;
}

function firstRow<T>(rows: unknown): T | null {
  if (Array.isArray(rows) && rows.length > 0) return rows[0] as T;
  return null;
}

/* ------------------------------------------------------------- reservation */

export async function reserveCredits(args: {
  userId: string;
  amount: number;
  generationId: string;
  idempotencyKey: string;
  description?: string;
}): Promise<ReservationResult> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("reserve_credits", {
    p_user_id: args.userId,
    p_amount: args.amount,
    p_generation_id: args.generationId,
    p_idempotency_key: args.idempotencyKey,
    p_description: args.description ?? "Reserved for a generation",
  });

  if (error) {
    logServerError("lib/credits/ledger", error, {
      userId: args.userId,
      generationId: args.generationId,
      stage: "reserve",
    });
    return {
      ok: false,
      reason: "The credit reservation could not be made.",
      refused: false,
    };
  }

  const row = firstRow<{ ok: boolean; reserved: number; message: string }>(data);
  if (!row?.ok) {
    return {
      ok: false,
      reason: reasonFrom(data, "The credit reservation was refused."),
      refused: true,
    };
  }

  return { ok: true, data: { reserved: row.reserved } };
}

/* ----------------------------------------------------------------- settle */

export async function settleCredits(args: {
  userId: string;
  generationId: string;
  reserved: number;
  actual: number;
  idempotencyKey: string;
  description?: string;
}): Promise<LedgerResult<{ charged: number; released: number }>> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("settle_credits", {
    p_user_id: args.userId,
    p_generation_id: args.generationId,
    p_reserved: args.reserved,
    p_actual: args.actual,
    p_idempotency_key: args.idempotencyKey,
    p_description:
      args.description ?? "Settled against confirmed provider usage",
  });

  if (error) {
    logServerError("lib/credits/ledger", error, {
      userId: args.userId,
      generationId: args.generationId,
      stage: "settle",
    });
    return {
      ok: false,
      reason: "The job could not be settled. It is marked for reconciliation.",
    };
  }

  const row = firstRow<{
    ok: boolean;
    charged: number;
    released: number;
    message: string;
  }>(data);
  if (!row?.ok) {
    return {
      ok: false,
      reason: reasonFrom(data, "The settlement was refused."),
    };
  }

  return { ok: true, data: { charged: row.charged, released: row.released } };
}

/* ---------------------------------------------------------------- release */

export async function releaseCredits(args: {
  userId: string;
  generationId: string;
  amount: number;
  idempotencyKey: string;
  description?: string;
}): Promise<LedgerResult<{ released: number }>> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("release_credits", {
    p_user_id: args.userId,
    p_generation_id: args.generationId,
    p_amount: args.amount,
    p_idempotency_key: args.idempotencyKey,
    p_description: args.description ?? "Reservation released",
  });

  if (error) {
    logServerError("lib/credits/ledger", error, {
      userId: args.userId,
      generationId: args.generationId,
      stage: "release",
    });
    return { ok: false, reason: "The reservation could not be released." };
  }

  const row = firstRow<{ ok: boolean; released: number; message: string }>(data);
  if (!row?.ok) {
    return {
      ok: false,
      reason: reasonFrom(data, "The release was refused."),
    };
  }

  return { ok: true, data: { released: row.released } };
}

/* ------------------------------------------------------------------ grant */

export async function grantCredits(args: {
  userId: string;
  amount: number;
  kind: "purchase" | "promotional_grant" | "refund";
  idempotencyKey: string;
  description: string;
  checkoutOrderId?: string;
  metadata?: Json;
  /**
   * Who made the movement and why. The ledger requires both on a
   * promotional grant — `grant_credits` refuses one without them — and
   * stores them on a refund reversal when they are given. A purchase is a
   * system entry and carries neither.
   */
  reason?: string;
  actorId?: string;
  actorRole?: string;
}): Promise<LedgerResult<{ granted: number }>> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("grant_credits", {
    p_user_id: args.userId,
    p_amount: args.amount,
    p_kind: args.kind,
    p_idempotency_key: args.idempotencyKey,
    p_description: args.description,
    p_checkout_order_id: args.checkoutOrderId ?? null,
    p_metadata: args.metadata ?? {},
    p_reason: args.reason ?? null,
    p_actor_id: args.actorId ?? null,
    p_actor_role: args.actorRole ?? null,
  });

  if (error) {
    logServerError("lib/credits/ledger", error, {
      userId: args.userId,
      orderId: args.checkoutOrderId ?? null,
      stage: "grant",
    });
    return { ok: false, reason: "The credits could not be granted." };
  }

  const row = firstRow<{ ok: boolean; granted: number; message: string }>(data);
  if (!row?.ok) {
    return { ok: false, reason: reasonFrom(data, "The grant was refused.") };
  }

  return { ok: true, data: { granted: row.granted } };
}

/* --------------------------------------------------------------- adjust */

export async function adjustCredits(args: {
  userId: string;
  amount: number;
  idempotencyKey: string;
  reason: string;
  actorId: string;
  actorRole: string;
  description?: string;
}): Promise<LedgerResult<{ newBalance: number }>> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("adjust_credits", {
    p_user_id: args.userId,
    p_amount: args.amount,
    p_idempotency_key: args.idempotencyKey,
    p_reason: args.reason,
    p_actor_id: args.actorId,
    p_actor_role: args.actorRole,
    p_description: args.description ?? "Manual adjustment",
  });

  if (error) {
    logServerError("lib/credits/ledger", error, {
      userId: args.userId,
      stage: "adjust",
    });
    return { ok: false, reason: "The adjustment could not be posted." };
  }

  const row = firstRow<{ ok: boolean; new_balance: number; message: string }>(
    data,
  );
  if (!row?.ok) {
    return {
      ok: false,
      reason: reasonFrom(data, "The adjustment was refused."),
    };
  }

  return { ok: true, data: { newBalance: row.new_balance } };
}

/* --------------------------------------------------------------- reading */

export async function creditBalance(userId: string): Promise<{
  available: number;
  reserved: number;
  lifetimePurchased: number;
  lifetimeSpent: number;
} | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("credit_accounts")
    .select("available, reserved, lifetime_purchased, lifetime_spent")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return null;

  return {
    available: data.available,
    reserved: data.reserved,
    lifetimePurchased: data.lifetime_purchased,
    lifetimeSpent: data.lifetime_spent,
  };
}

/**
 * Total source minutes already processed this UTC month.
 *
 * Feeds the volume rate: ClipSDK charges $0.02 per source minute past 2,000
 * in a UTC month. Read from our own settled generations rather than from the
 * provider, because it has to be available at reservation time and the
 * provider has no month-to-date endpoint.
 */
export async function sourceMinutesThisUtcMonth(): Promise<number> {
  const supabase = createAdminClient();
  const monthStart = new Date(
    Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1),
  ).toISOString();

  const { data, error } = await supabase
    .from("generations")
    .select("source_duration_seconds")
    .gte("created_at", monthStart);

  if (error || !data) return 0;

  return data.reduce(
    (total, row) => total + (row.source_duration_seconds ?? 0) / 60,
    0,
  );
}
