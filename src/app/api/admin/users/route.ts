import { connection } from "next/server";
import { requirePermission } from "@/lib/authz";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";

/**
 * Administrative user search.
 *
 * Gated by `requirePermission("users:view_contact")`: the role comes from
 * `admin_roles` rather than from anything the browser sent, and the role has
 * to be one that may read personal data — owner, support or finance. A
 * content manager or an auditor reaches the panel but not this route.
 *
 * Results are capped: this is a picker for an administrative action, not a
 * data export.
 */
export async function GET(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {

    await requirePermission("users:view_contact");

    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
    // PostgREST reads the inside of `or=(…)` as its own filter grammar, so a
    // comma, a parenthesis or a backslash in the search term would be parsed
    // as syntax rather than as text — `q=a,id.eq.<uuid>` would become three
    // filters instead of one. `%` and `_` are wildcards. None of those
    // characters is useful in a name or an address, so they are dropped
    // before the term is interpolated.
    const term = q.replace(/[^a-zA-Z0-9 @.+-]/g, " ").replace(/\s+/g, " ").trim();
    const requested = Number(url.searchParams.get("limit") ?? "20");
    const limit = Number.isFinite(requested)
      ? Math.min(Math.max(Math.trunc(requested), 1), 50)
      : 20;

    const db = createAdminClient();
    let query = db
      .from("profiles")
      .select("id, email, full_name, status, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (term) {
      query = query.or(`email.ilike.%${term}%,full_name.ilike.%${term}%`);
    }

    const { data, error } = await query;
    if (error) return fail(500, "internal_error", "The directory could not be searched.");

    // Balances are a second read rather than an embedded relation: the two
    // tables both key on the auth user id but have no foreign key between
    // them, and inventing one just to satisfy an embed would couple the
    // schema to this query.
    const ids = (data ?? []).map((row) => row.id);
    const { data: balances, error: balanceError } = ids.length
      ? await db
          .from("credit_accounts")
          .select("user_id, available, reserved")
          .in("user_id", ids)
      : {
          data: [] as Array<{ user_id: string; available: number; reserved: number }>,
          error: null,
        };

    // A balance that failed to load must not read as zero: an administrator
    // who sees every customer with no credits acts on it.
    if (balanceError) {
      logServerError("api/admin/users", balanceError, { stage: "balances" });
      return fail(500, "internal_error", "The directory could not be searched.");
    }

    const byUser = new Map(
      (balances ?? []).map((row) => [row.user_id, row]),
    );

    return ok({
      users: (data ?? []).map((row) => {
        const balance = byUser.get(row.id);
        return {
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          status: row.status,
          registeredAt: row.created_at,
          availableCredits: balance?.available ?? null,
          reservedCredits: balance?.reserved ?? null,
        };
      }),
    });
  } catch (error) {
    return toResponse(error, "api/admin/users");
  }
}
