import type { Metadata } from "next";
import Link from "next/link";
import { PermissionMatrix } from "@/components/admin/PermissionMatrix";
import { PageHeader } from "@/components/dashboard/Primitives";
import { ChevronLeft } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Admin Roles" };

/**
 * Who can do what, and why.
 *
 * This route is the surface for `docs/ADMIN_PERMISSIONS.md`. It is listed in
 * the Operations group of the sidebar alongside Settings and Audit Logs,
 * because access control belongs next to the two things that observe it.
 *
 * The matrix here is a description of the model. Enforcement lives in the
 * Server Actions and in row-level security, and this page says so at the
 * top rather than letting a rendered tick imply that it grants anything.
 */
export default function AdminRolesPage() {
  return (
    <>
      <PageHeader
        title="Admin Roles"
        description="The roles, the powers each one holds, and the provenance behind every grant."
        action={
          <Link
            href="/admin/settings"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
          >
            <ChevronLeft className="size-4" />
            Settings
          </Link>
        }
      />

      <PermissionMatrix />
    </>
  );
}
