import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";
import { GenerationsList } from "@/components/dashboard/lists/GenerationsList";
import { Plus } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Generations" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

export default async function GenerationsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Generations"
        description="Every job you have run, the stage it reached and what it actually cost."
        action={
          <Link
            href="/dashboard/projects/new"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
          >
            <Plus className="size-4" />
            New Generation
          </Link>
        }
      />

      <Suspense fallback={<SkeletonRows rows={5} />}>
        <GenerationsSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function GenerationsSection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.generations(), preview);
  return <GenerationsList query={query} />;
}
