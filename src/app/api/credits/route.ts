import { connection } from "next/server";
import { requireUser } from "@/lib/authz";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { creditBalance } from "@/lib/credits/ledger";

/**
 * The signed-in customer's credit balance.
 *
 * Read-only. Balances never change in response to anything a browser does;
 * they change through the ledger functions, which run on the server and post
 * an immutable record of every movement.
 */
export async function GET() {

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
    const balance = await creditBalance(user.id);

    if (!balance) {
      // A customer with no credit account is a customer who has never bought
      // anything. That is zero, not an error — and it is a real zero, unlike
      // a figure the system has failed to compute.
      return ok({
        available: 0,
        reserved: 0,
        lifetimePurchased: 0,
        lifetimeSpent: 0,
      });
    }

    return ok(balance);
  } catch (error) {
    return toResponse(error, "api/credits");
  }
}

export async function POST() {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  return fail(
    405,
    "method_not_allowed",
    "Credit balances cannot be changed from the browser.",
  );
}
