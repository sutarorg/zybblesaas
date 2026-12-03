import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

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

export default function DashboardGroupLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <DashboardShell>{children}</DashboardShell>;
}
