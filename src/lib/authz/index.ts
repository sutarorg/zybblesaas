import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";
import { can } from "@/lib/admin/permissions";
import type { AdminRole } from "@/lib/admin/types";

/**
 * Request authorization.
 *
 * Every route handler and every server action goes through one of these
 * before it touches data. There is no proxy in front of the application:
 * the dashboard and the administration panel are gated in their layouts,
 * which call the functions below. That is deliberate — as Next.js
 * documents, and as CVE-2025-29927 made expensive, **a proxy is a redirect
 * for convenience, not an authorization boundary.** A matcher that stops
 * covering a path, or a Server Action that moves to a different route,
 * silently removes that coverage. So the check lives here, and here is the
 * one that matters.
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
  /**
   * The privilege tier. Decides whether the panel is reachable at all, so
   * an identity that exists here is never a plain `user`: the query that
   * produces it only reads `admin` and `super_admin` grants.
   */
  role: "admin" | "super_admin";
  /**
   * The administrator's job function. This is what `lib/admin/permissions.ts`
   * evaluates against — the tier says they may enter, this says what they may
   * do once inside.
   */
  operationalRole: AdminRole;
};

/** The job functions an `admin_roles.operational_role` may hold. */
const OPERATIONAL_ROLES: AdminRole[] = [
  "owner",
  "finance",
  "support",
  "content",
  "auditor",
];

/**
 * Maps an `admin_roles` row onto the job function the permission model is
 * written against.
 *
 * A `super_admin` holds every permission, so `owner` describes them
 * accurately whatever the column says. An `admin` is taken at their word;
 * the database requires the column to be set for anyone who is not a plain
 * user (0013), and a value outside the five roles is treated as the
 * least-privileged one rather than trusted.
 */
export function operationalRoleFor(row: {
  role: string;
  operational_role: string | null;
}): AdminRole {
  if (row.role === "super_admin") return "owner";
  return OPERATIONAL_ROLES.includes(row.operational_role as AdminRole)
    ? (row.operational_role as AdminRole)
    : "auditor";
}

/**
 * Resolves the caller and their administrative role.
 *
 * The role comes from `admin_roles`, written only by trusted server code.
 * It is not read from the profile, not from a request header and not from
 * anything the browser can set — which is the entire point of keeping it in
 * a separate table.
 *
 * A person may hold more than one active grant — the unique index is on
 * (user, role), not on user — so the rows are read as a list and the
 * highest tier wins. Asking for "the" row with `maybeSingle()` turns two
 * grants into a 503 for someone who is, if anything, over-qualified.
 */
/**
 * The outcome of asking whether the visitor may see the administration
 * panel, without throwing.
 *
 * The panel's layout has to tell three visitors apart — nobody signed in,
 * somebody signed in without a grant, and an administrator — and render a
 * different page for each. `requireAdmin` answers with an exception, which
 * is right for a route handler and wrong for a layout that wants to draw
 * something. Both read the same rows; neither trusts the browser.
 */
export type AdminAccess =
  | { state: "signed_out" }
  | { state: "forbidden" }
  | { state: "unavailable" }
  | { state: "admin"; identity: AdminIdentity };

export async function resolveAdmin(): Promise<AdminAccess> {
  const user = await currentUser();
  if (!user) return { state: "signed_out" };

  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("admin_roles")
    .select("role, operational_role")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .in("role", ["admin", "super_admin"])
    .limit(2);

  if (error) return { state: "unavailable" };

  const grants = data ?? [];
  const grant =
    grants.find((row) => row.role === "super_admin") ?? grants[0] ?? null;

  if (!grant) return { state: "forbidden" };

  return {
    state: "admin",
    identity: {
      ...user,
      role: grant.role as AdminIdentity["role"],
      operationalRole: operationalRoleFor(grant),
    },
  };
}

export async function requireAdmin(): Promise<AdminIdentity> {
  const access = await resolveAdmin();
  switch (access.state) {
    case "admin":
      return access.identity;
    case "signed_out":
      throw new AuthError(
        "unauthenticated",
        "You need to be signed in to do that.",
      );
    case "forbidden":
      throw new AuthError(
        "forbidden",
        "This action is restricted to administrators.",
      );
    case "unavailable":
      throw new AuthError(
        "unavailable",
        "Could not verify administrative access. Try again.",
      );
  }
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
 * Resolves the caller and confirms their role holds a permission.
 *
 * The panel has always described itself as role-based; this is where that
 * becomes true. Every administrative route names the permission it needs,
 * so a support agent cannot move money and a finance operator cannot
 * suspend an account by calling the endpoint directly — the same answer
 * the interface gives them, enforced where it matters.
 *
 * A permission id that does not exist is refused rather than allowed: a
 * typo in a route must fail closed.
 */
export async function requirePermission(
  permissionId: string,
): Promise<AdminIdentity> {
  const identity = await requireAdmin();
  if (!can(identity.operationalRole, permissionId)) {
    throw new AuthError(
      "forbidden",
      "Your role does not allow that action.",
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
