import type { Metadata } from "next";
import { Suspense } from "react";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { GenerationsList } from "@/components/admin/lists/GenerationsList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Generations" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * Every job sent to the provider.
 *
 * Cost columns are paired deliberately: the estimate next to the actual.
 * Seeing only one of the two is how a systematic under- or over-charge goes
 * unnoticed, so the discrepancy is visible in the row rather than requiring
 * arithmetic on two screens.
 */
export default function AdminGenerationsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Generations"
        description="Every job sent to the provider, what it cost to run and what came back."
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
  const query = applyPreview(await adminData.generations(), preview);
  return <GenerationsList query={query} />;
}
