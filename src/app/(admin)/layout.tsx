import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAccessGate } from "@/components/admin/AdminAccessGate";
import { resolveAdmin } from "@/lib/authz";
import { adminBackendStatus } from "@/lib/dashboard/capabilities.server";

/**
 * Administration route group.
 *
 * `(admin)` does not appear in the URL, so every route is exactly what it
 * looks like: `/admin`, `/admin/users`, and so on.
 *
 * Everything under here is `noindex, nofollow` and disallowed in
 * `robots.txt`. There is no public administrator sign-up anywhere in this
 * application — the panel is reached only by a role granted on an existing
 * account, which is why `/admin` links to `/login` rather than to a
 * registration page.
 */
/**
 * A gated visitor sees `AdminAccessGate` and the page below is not rendered
 * at all. In development that makes Next report "Could not validate that a
 * segment in your UI has instant navigation… dropped segment" for the page:
 * it cannot check a segment that was never rendered. That message is
 * expected here, and it is a development-time validation notice, not a
 * rendering failure.
 */

export const metadata: Metadata = {
  title: {
    default: "Administration",
    template: "%s · Zybble Admin",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

/**
 * The gate.
 *
 * An administration panel that renders for a stranger is the wrong shape,
 * so nothing below this layout is drawn until the visitor is known to hold
 * an administrator grant.
 *
 * The role is read from `admin_roles` on every request. That makes this
 * layout request-time, so it sits inside a Suspense boundary: the visitor
 * sees the loading screen while the server finds out who they are, and the
 * rest of the document is unaffected.
 *
 * The API routes under `/api/admin` check again, per action, with
 * `requirePermission`. This is the page-level half of the same rule; neither
 * replaces the other.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AuthorizedShell>{children}</AuthorizedShell>
    </Suspense>
  );
}

async function AuthorizedShell({ children }: { children: ReactNode }) {
  // Outside the `try`, for the same reason as in `lib/admin/data`: the
  // rejection `connection()` throws when a prerender finishes is how React
  // learns this boundary is request-time, so it must reach React rather
  // than be turned into an "unavailable" gate inside the static shell.
  await connection();
  let access: Awaited<ReturnType<typeof resolveAdmin>>;
  try {
    access = await resolveAdmin();
  } catch {
    // An unconfigured environment, or a session that could not be read.
    // Not the same as "forbidden", and the gate says so.
    access = { state: "unavailable" };
  }

  if (access.state !== "admin") {
    return <AdminAccessGate state={access.state} />;
  }

  return (
    <AdminShell
      identity={{
        email: access.identity.email,
        role: access.identity.role,
        operationalRole: access.identity.operationalRole,
      }}
      backend={adminBackendStatus()}
    >
      {children}
    </AdminShell>
  );
}

function AdminLoading() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-canvas px-6">
      <p role="status" className="text-base text-muted">
        Checking administrator access…
      </p>
    </div>
  );
}
