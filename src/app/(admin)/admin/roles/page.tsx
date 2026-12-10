import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { ROLES } from "@/lib/admin/permissions";
import type { RoleGrant } from "@/lib/admin/types";
import { PermissionMatrix } from "@/components/admin/PermissionMatrix";
import { StatusPill } from "@/components/admin/Primitives";
import {
  PageHeader,
  Panel,
  PanelHeading,
  SkeletonRows,
  UnavailableState,
} from "@/components/dashboard/Primitives";
import { QueryView } from "@/components/dashboard/QueryView";
import { formatDateTime } from "@/lib/dashboard/format";
import { ChevronLeft } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Admin Roles" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Who can do what, and why.
 *
 * Two things are on this page and they are different in kind:
 *
 *  - **the model** — the roles and the permissions each holds. It is a
 *    constant in `lib/admin/permissions.ts`, the same object the server
 *    checks every request against, so it is safe to show to any
 *    administrator.
 *  - **the grants** — which account holds which role, granted by whom and
 *    when. That is read from `admin_roles` and gated on `audit:view`, the
 *    same permission as the audit log.
 *
 * There is no third thing. A grant cannot be created or revoked here;
 * `admin_roles` is changed in the database, and the page says so.
 */
export default function AdminRolesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <PageHeader
        title="Admin Roles"
        description="The roles, the powers each one holds, and who currently holds them."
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
      <div className="flex flex-col gap-6">
        <Suspense fallback={<SkeletonRows rows={4} />}>
          <GrantsSection searchParams={searchParams} />
        </Suspense>
        <PermissionMatrix />
      </div>
    </>
  );
}

async function GrantsSection({ searchParams }: { searchParams: SearchParams }) {
  // Read inside this boundary so the grants are fetched per request, after
  // the administrator check, rather than at build time.
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await adminData.roleGrants(), preview);
  return (
    <Panel>
      <PanelHeading
        title="Who holds a role"
        description="Read from the admin_roles table: the account, the role it works as, who granted it and when."
      />
      <QueryView
        query={query}
        loading={<SkeletonRows rows={3} />}
        empty={
          <p className="rounded-card bg-white p-4 text-base leading-relaxed text-body">
            No account holds an administrator role. If you are reading this
            page you are signed in, so the table you are reading from is not
            the one your own grant is in.
          </p>
        }
        unavailable={
          <UnavailableState
            inset
            title="The grants are not available to you."
            description="Who holds administrative power is shown to the owner and to auditors, because it is an audit question. Your role does not include it."
            reason={query.state === "unavailable" ? query.reason : ""}
          />
        }
      >
        {(grants) => <GrantsTable grants={grants} />}
      </QueryView>
    </Panel>
  );
}

function GrantsTable({ grants }: { grants: RoleGrant[] }) {
  const active = grants.filter((grant) => grant.active);
  const past = grants.filter((grant) => !grant.active);
  const ordered = [...active, ...past];
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[52rem] border-collapse text-left">
        <caption className="sr-only">
          Administrator accounts, their roles and who granted them
        </caption>
        <thead>
          <tr className="border-b border-line bg-surface-2">
            {["Account", "Role", "Granted by", "Granted", "Reason", "Status"].map(
              (heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-3 text-xs font-medium uppercase tracking-[0.06em] text-muted"
                >
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-line)]">
          {ordered.map((grant) => (
            <tr key={grant.id} className={grant.active ? "" : "opacity-70"}>
              <th scope="row" className="px-4 py-3 text-base font-medium text-ink">
                <Link
                  href={`/admin/users/${grant.userId}`}
                  className="zy-link break-all"
                >
                  {grant.userEmail}
                </Link>
              </th>
              <td className="px-4 py-3 text-base text-body">
                {grant.operationalRole
                  ? (ROLES.find((role) => role.id === grant.operationalRole)?.label ??
                    grant.operationalRole)
                  : "No working role"}
                <span className="block text-xs text-muted">
                  {grant.tier === "super_admin" ? "Super administrator" : "Administrator"}
                </span>
              </td>
              <td className="px-4 py-3 text-base text-body">
                {grant.grantedBy ?? "Not recorded"}
              </td>
              <td className="px-4 py-3 text-base tabular-nums text-body">
                {formatDateTime(grant.grantedAt)}
              </td>
              <td className="max-w-[24rem] px-4 py-3 text-sm leading-relaxed text-body">
                {grant.reason ?? "Not recorded"}
              </td>
              <td className="px-4 py-3">
                {grant.active ? (
                  <StatusPill tone="success">Active</StatusPill>
                ) : (
                  <StatusPill tone="neutral">
                    Revoked{grant.revokedAt ? ` ${formatDateTime(grant.revokedAt)}` : ""}
                  </StatusPill>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
