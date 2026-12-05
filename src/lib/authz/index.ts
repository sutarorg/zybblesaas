import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";

/**
 * Request authorization.
 *
 * Every route handler and every server action goes through one of these
 * before it touches data. The proxy refreshes sessions and redirects
 * unauthenticated visitors away from private pages — but as Next.js
 * documents, and as CVE-2025-29927 made expensive, **the proxy is a
 * redirect for convenience, not an authorization boundary.** A matcher that
 * stops covering a path, or a Server Action that moves to a different
 * route, silently removes that coverage. So the check lives here too, and
 * here is the one that matters.
 *
 * The three things it refuses to trust:
 *
 *  - a user id from the request body or query string. The caller is whoever
 *    the session says they are, always.
 *  - an admin claim from the client. The role is read from `admin_roles`,
 *    never from a profile field or a header.
 *  - a resource id without an ownership check. `requireOwned` compares the
 *    row's `user_id` to the caller's before anything is returned.
 */

export class AuthError extends Error {
  constructor(
    readonly kind:
      | "unauthenticated"
      | "forbidden"
      | "not_found"
      | "invalid"
      | "conflict"
      | "rate_limited"
      | "unavailable",
    message: string,
  ) {
    super(message);
    this.name = "AuthError";
  }

  get status(): number {
    switch (this.kind) {
      case "unauthenticated":
        return 401;
      case "forbidden":
        return 403;
      case "not_found":
        return 404;
      case "invalid":
        return 400;
      case "conflict":
        return 409;
      case "rate_limited":
        return 429;
      case "unavailable":
        return 503;
    }
  }
}

export type AuthenticatedUser = {
  id: string;
  email: string;
  emailConfirmed: boolean;
  /** When the address was confirmed, as Supabase reports it. */
  emailConfirmedAt: string | null;
  /** The name given at sign-up, if any. */
  fullName: string | null;
};

/**
 * Resolves the signed-in customer.
 *
 * Uses `getUser()`, which revalidates the session token against Supabase
 * rather than trusting the cookie's contents. Returns null when there is no
 * valid session; call `requireUser` when a missing session is an error.
 */
export async function currentUser(): Promise<AuthenticatedUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const fullName = user.user_metadata?.full_name;

  return {
    id: user.id,
    email: user.email ?? "",
    emailConfirmed: Boolean(user.email_confirmed_at),
    emailConfirmedAt: user.email_confirmed_at ?? null,
    fullName:
      typeof fullName === "string" && fullName.trim() ? fullName.trim() : null,
  };
}

export async function requireUser(): Promise<AuthenticatedUser> {
  const user = await currentUser();
  if (!user) {
    throw new AuthError(
      "unauthenticated",
      "You need to be signed in to do that.",
    );
  }
  return user;
}

/**
 * Resolves the caller and confirms their account may start new work.
 *
 * `suspended` and `deactivated` are the two statuses the schema describes
 * as blocking work, and a customer in either keeps a valid session — so the
 * check cannot live in the sign-in path. It belongs on the two actions that
 * spend the account's storage and credits: uploading a source video and
 * starting a generation.
 *
 * A missing profile is not a block: the row is created on first use. A
 * failed read is not a block either — a database blip must not stop a
 * customer from work they are entitled to — but it is logged.
 */
export async function requireActiveUser(): Promise<AuthenticatedUser> {
  const user = await requireUser();
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("status")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    logServerError("lib/authz", error, { userId: user.id, stage: "status" });
    return user;
  }
  if (data?.status === "suspended" || data?.status === "deactivated") {
    throw new AuthError(
      "forbidden",
      "This account cannot start new work. Contact support if that looks wrong.",
    );
  }
  return user;
}

export type AdminIdentity = AuthenticatedUser & {
  /** The privilege tier. Decides whether the panel is reachable at all. */
  role: "user" | "admin" | "super_admin";
  /**
   * The administrator's job function. This is what `lib/admin/permissions.ts`
   * evaluates against — the tier says they may enter, this says what they may
   * do once inside.
   */
  operationalRole: string | null;
};

/**
 * Resolves the caller and their administrative role.
 *
 * The role comes from `admin_roles`, written only by trusted server code.
 * It is not read from the profile, not from a request header and not from
 * anything the browser can set — which is the entire point of keeping it in
 * a separate table.
 */
export async function requireAdmin(): Promise<AdminIdentity> {
  const user = await requireUser();
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("admin_roles")
    .select("role, operational_role")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new AuthError(
      "unavailable",
      "Could not verify administrative access. Try again.",
    );
  }

  if (!data || (data.role !== "admin" && data.role !== "super_admin")) {
    throw new AuthError(
      "forbidden",
      "This action is restricted to administrators.",
    );
  }

  return {
    ...user,
    role: data.role as AdminIdentity["role"],
    operationalRole: data.operational_role,
  };
}

export async function requireSuperAdmin(): Promise<AdminIdentity> {
  const identity = await requireAdmin();
  if (identity.role !== "super_admin") {
    throw new AuthError(
      "forbidden",
      "This action is restricted to the owner.",
    );
  }
  return identity;
}

/**
 * Verifies that a row belongs to the caller before it is returned or acted
 * on.
 *
 * Reads through the RLS-scoped client as a second check, so a bug in the
 * query cannot return another customer's record even if the filter is
 * forgotten.
 */
export async function requireOwned<T extends { user_id: string }>(
  table: string,
  id: string,
  column = "id",
): Promise<{ row: T; user: AuthenticatedUser }> {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq(column, id)
    .maybeSingle();

  if (error) {
    throw new AuthError("unavailable", "Could not load that record.");
  }
  if (!data) {
    // A record that exists but belongs to someone else is indistinguishable
    // from one that does not exist. Telling the caller which would leak the
    // existence of other customers' data.
    throw new AuthError("not_found", "That record does not exist.");
  }

  const row = data as T;
  if (row.user_id !== user.id) {
    throw new AuthError("not_found", "That record does not exist.");
  }

  return { row, user };
}

/**
 * Rate limiting for unauthenticated and abuse-prone endpoints.
 *
 * In-memory and per-instance. That is genuinely weaker than a shared store,
 * and it is documented as such in SECURITY.md: it raises the cost of abuse
 * on a single instance and stops a trivially scripted flood, but it is not
 * an abuse-prevention guarantee across a multi-instance deployment. The
 * durable protection is the per-address row in `contact_submissions` plus
 * the provider's own limits.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  return { ok: true, retryAfterSeconds: 0 };
}

/** Test seam: clears the in-memory buckets between cases. */
export function resetRateLimits() {
  buckets.clear();
}
