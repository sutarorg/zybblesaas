import { connection } from "next/server";
import { requireAdmin } from "@/lib/authz";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Administrative user search.
 *
 * Gated by `requireAdmin`, which reads the role from `admin_roles` rather
 * than from anything the browser sent. Returns personal data — name, email,
 * balances — so it is reachable only by someone the database says is an
 * administrator, and only through this route.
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
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

    await requireAdmin();

    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
    const limit = Math.min(Number(url.searchParams.get("limit") ?? "20"), 50);

    const db = createAdminClient();
    let query = db
      .from("profiles")
      .select("id, email, full_name, status, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (q) {
      query = query.or(`email.ilike.%${q}%,full_name.ilike.%${q}%`);
    }

    const { data, error } = await query;
    if (error) return fail(500, "internal_error", "The directory could not be searched.");

    // Balances are a second read rather than an embedded relation: the two
    // tables both key on the auth user id but have no foreign key between
    // them, and inventing one just to satisfy an embed would couple the
    // schema to this query.
    const ids = (data ?? []).map((row) => row.id);
    const { data: balances } = ids.length
      ? await db
          .from("credit_accounts")
          .select("user_id, available, reserved")
          .in("user_id", ids)
      : { data: [] as Array<{ user_id: string; available: number; reserved: number }> };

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
          availableCredits: balance?.available ?? 0,
          reservedCredits: balance?.reserved ?? 0,
        };
      }),
    });
  } catch (error) {
    return toResponse(error, "api/admin/users");
  }
}
