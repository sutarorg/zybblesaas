import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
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
 * The reads run before anything is sent, so `notFound()` below produces a
 * real 404 for an id that matches no account. Streaming the shell first
 * would commit a 200 before that check runs, turning it into a soft one.
 */
export const instant = false;

type Params = { params: Promise<{ userId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminUserDetailPage({ params, searchParams }: Params) {
  const { userId } = await params;
  // An id that is not a uuid cannot name an account, and asking the database
  // about it would fail rather than answer.
  if (!z.uuid().safeParse(userId).success) notFound();
  const preview = await previewFrom(searchParams);

  const [user, ledger, purchases, notes] = await Promise.all([
    adminData.user(userId),
    adminData.userLedger(userId),
    adminData.userPayments(userId),
    adminData.userNotes(userId),
  ]);
  // An id that matches no account is a 404, not a page of empty panels. The
  // development preview override is exempt: its purpose is to show the
  // empty state.
  if (!preview && user.state === "empty") notFound();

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
