import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";
import { PurchasesTable } from "@/components/dashboard/lists/PurchasesTable";

export const metadata: Metadata = { title: "Purchases" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

export default async function PurchasesPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Purchases"
        description="Every credit pack bought on this account, matched to the payment provider's record."
        action={
          <Link
            href="/pricing"
            className="inline-flex h-11 items-center justify-center rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
          >
            Buy Credits
          </Link>
        }
      />

      <Suspense fallback={<SkeletonRows rows={4} />}>
        <PurchasesSection searchParams={searchParams} />
      </Suspense>

      <p className="mt-5 max-w-[70ch] text-sm leading-relaxed text-body">
        Receipts are issued by Dodo Payments, the merchant of record for Zybble
        purchases. Refund eligibility is set out in the{" "}
        <Link href="/refund-policy" className="zy-link">
          refund policy
        </Link>
        . If a payment is missing from this table, it has not reached Zybble —
        contact{" "}
        <Link href="/contact" className="zy-link">
          support
        </Link>{" "}
        with the order reference from your card statement.
      </p>
    </>
  );
}

async function PurchasesSection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.purchases(), preview);
  return <PurchasesTable query={query} />;
}
