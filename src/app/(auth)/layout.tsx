import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";

/**
 * Authentication routes.
 *
 * `noindex` applies to every page in the group. These screens are not useful
 * search results, and `/reset-password`, `/verify-email` and `/auth/callback`
 * carry link parameters that should never be indexed. They stay crawlable so
 * the directive is actually seen — a robots.txt block would hide the noindex
 * and could still leave bare URLs in the index.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function AuthRouteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AuthShell>{children}</AuthShell>;
}
