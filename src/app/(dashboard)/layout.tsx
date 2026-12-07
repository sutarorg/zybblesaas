import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardLoading } from "@/components/dashboard/DashboardLoading";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SignInRequired } from "@/components/dashboard/SignInRequired";
import { currentUser } from "@/lib/authz";
import { dashboardData } from "@/lib/dashboard/data";
import { dashboardBackendStatus } from "@/lib/dashboard/capabilities.server";

/**
 * The authenticated application.
 *
 * `noindex` across the group: these are private screens and must never
 * appear in search results. `/dashboard` is also disallowed in robots.txt,
 * because once real data is behind it there is nothing a crawler should be
 * fetching at all.
 */
export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Zybble" },
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Nothing here reads a request: the session and the account are resolved
 * inside a Suspense boundary, so the visitor sees the loading screen the
 * moment they ask for a dashboard page rather than a blank tab while the
 * server finds out who they are.
 */
export default function DashboardGroupLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}

async function AuthenticatedShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Reading the session opts the boundary into request time (see
  // `createClient`), so the loading screen above is what a visitor sees
  // until the server knows who they are.
  //
  // There is no proxy in front of the application, so this is the one place
  // that decides whether a visitor may see it. Someone who is not signed in
  // is asked to sign in rather than shown an empty workspace that looks like
  // a new account.
  const user = await currentUser().catch(() => null);
  // A signed-out visitor sees `SignInRequired` and the page below is not
  // rendered at all. In development that makes Next report "Could not
  // validate that a segment in your UI has instant navigation… dropped
  // segment" for the page: it cannot check a segment that was never
  // rendered. Expected, development-time only, and not a rendering failure.
  if (!user) return <SignInRequired />;

  // The shell shows the balance and the signed-in account on every screen, so
  // they are read once here rather than by each page.
  const [credits, account] = await Promise.all([
    dashboardData.credits(),
    dashboardData.account(),
  ]);

  return (
    <DashboardShell
      balance={credits.state === "ready" ? credits.data : null}
      account={account.state === "ready" ? account.data : null}
      backend={dashboardBackendStatus()}
    >
      {children}
    </DashboardShell>
  );
}
