import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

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

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
