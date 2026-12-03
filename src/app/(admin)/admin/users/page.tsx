import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { UsersList } from "@/components/admin/lists/UsersList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Users" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * Customer accounts.
 *
 * The columns are chosen for the two decisions an operator makes at this
 * screen: "is this account in good standing" and "is this account costing us
 * money". Credit balances and provider cost sit side by side because those
 * two numbers together are what a support question is usually about.
 */
export default function AdminUsersPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Users"
        description="Every registered account, its standing and what it has cost to serve."
        action={
          <Link
            href="/admin/audit-logs"
            className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
          >
            View audit log
          </Link>
        }
      />

      <Suspense fallback={<SkeletonRows rows={6} />}>
        <ListSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ListSection({ searchParams }: { searchParams: SearchParams }) {
  // The preview override is read inside this boundary. Reading it at the top
  // of the page would opt the whole route out of prerendering under Cache
  // Components — in production the override short-circuits before the await,
  // but in development that breaks the build of every route that uses it.
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await adminData.users(), preview);
  return <UsersList query={query} />;
}
