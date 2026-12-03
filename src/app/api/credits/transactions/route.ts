import { connection } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/authz";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The customer's credit ledger.
 *
 * Read-only and append-only. Every row is a movement that actually
 * happened, with the balance it left behind; the running total can be
 * checked against the current balance and a disagreement is visible rather
 * than silent.
 */

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  before: z.string().datetime().optional(),
  kind: z
    .enum([
      "purchase",
      "promotional_grant",
      "reservation",
      "settlement",
      "release",
      "refund",
      "adjustment",
    ])
    .optional(),
});

export async function GET(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  try {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

    const user = await requireUser();

    const url = new URL(request.url);
    const parsed = querySchema.safeParse({
      limit: url.searchParams.get("limit") ?? undefined,
      before: url.searchParams.get("before") ?? undefined,
      kind: url.searchParams.get("kind") ?? undefined,
    });

    if (!parsed.success) {
      return fail(400, "invalid_request", "Those filters are not valid.");
    }

    const db = createAdminClient();
    let query = db
      .from("credit_ledger")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(parsed.data.limit);

    if (parsed.data.before) {
      query = query.lt("created_at", parsed.data.before);
    }
    if (parsed.data.kind) {
      query = query.eq("kind", parsed.data.kind);
    }

    const { data, error } = await query;
    if (error) return fail(500, "internal_error", "The ledger could not be loaded.");

    return ok({ transactions: data ?? [] });
  } catch (error) {
    return toResponse(error, "api/credits/transactions");
  }
}
