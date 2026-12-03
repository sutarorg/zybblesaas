import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { PaymentsList } from "@/components/admin/lists/PaymentsList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Payments" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * Provider payment records.
 *
 * The provider's own payment identifier and checkout reference are shown
 * verbatim and side by side, because reconciliation is the act of matching
 * those two against what we recorded. Hiding either one behind a click makes
 * the matching job slower for no benefit.
 */
export default function AdminPaymentsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Payments"
        description="Dodo Payments records, matched to our own. Reconciliation starts here."
        action={
          <Link
            href="/admin/credits"
            className="inline-flex h-11 items-center justify-center rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
          >
            Adjust a balance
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
  const query = applyPreview(await adminData.payments(), preview);
  return <PaymentsList query={query} />;
}
