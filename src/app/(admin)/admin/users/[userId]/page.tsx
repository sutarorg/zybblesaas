import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  adminData,
  applyPreview,
  previewFrom,
} from "@/lib/admin/data";
import { UserDetailPanels } from "@/components/admin/UserDetailPanels";
import {
  PageHeader,
  SkeletonRows,
} from "@/components/dashboard/Primitives";
import { ChevronLeft } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "User" };

/**
 * Blocking render, matching the other detail routes.
 *
 * Once Phase 6 connects the database this page calls `notFound()` for a
 * customer that does not exist. Streaming the shell first would commit a 200
 * before that check runs, turning a real 404 into a soft one.
 */
export const instant = false;

type Params = { params: Promise<{ userId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminUserDetailPage({ params, searchParams }: Params) {
  const { userId } = await params;
  const preview = await previewFrom(searchParams);

  const [user, ledger, purchases, notes] = await Promise.all([
    adminData.user(userId),
    adminData.userLedger(userId),
    adminData.userPayments(userId),
    adminData.userNotes(userId),
  ]);

  return (
    <>
      <PageHeader
        title="Customer account"
        description="Standing, balances, history and the actions an administrator can take."
        action={
          <Link
            href="/admin/users"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
          >
            <ChevronLeft className="size-4" />
            All users
          </Link>
        }
      />

      <Suspense fallback={<SkeletonRows rows={5} />}>
        <UserDetailPanels
          userId={userId}
          user={applyPreview(user, preview)}
          ledger={applyPreview(ledger, preview)}
          purchases={applyPreview(purchases, preview)}
          notes={applyPreview(notes, preview)}
        />
      </Suspense>
    </>
  );
}
