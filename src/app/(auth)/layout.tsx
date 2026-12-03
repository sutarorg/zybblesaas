import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";

/**
 * Authentication routes.
 *
 * `noindex` applies to every page in the group. Auth screens are not useful
 * search results, and `/reset-password`, `/verify-email` and `/auth/callback`
 * carry link parameters that should never be indexed. They remain crawlable
 * so the directive is actually seen — a robots.txt block would hide the
 * noindex and could still leave bare URLs in the index.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function AuthRouteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AuthLayout>{children}</AuthLayout>;
}
