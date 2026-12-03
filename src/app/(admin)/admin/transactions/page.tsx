import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { TransactionsList } from "@/components/admin/lists/TransactionsList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "All transactions" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * The complete credit ledger, including movements no customer ever sees.
 *
 * Separate from the customer-facing ledger because it carries two columns
 * that would be meaningless there: who caused the movement, and why. Those
 * two are what make a ledger auditable, and they are the reason this table
 * exists rather than the operator reading a customer's own history.
 *
 * Nothing on this page can modify a row. The ledger is append-only by
 * construction — corrections are new transactions, never edits to old ones.
 */
export default function AdminTransactionsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="All transactions"
        description="Every credit movement across every account, with who caused it and why. Append-only — nothing here can be edited."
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
  const query = applyPreview(await adminData.creditTransactions(), preview);
  return <TransactionsList query={query} />;
}
