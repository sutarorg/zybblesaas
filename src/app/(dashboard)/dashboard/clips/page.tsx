import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { PageHeader, SkeletonCards } from "@/components/dashboard/Primitives";
import { ClipsList } from "@/components/dashboard/lists/ClipsList";
import { Plus } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Clips" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

export default async function ClipsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Clips"
        description="Everything Zybble has made for you, newest first."
        action={
          <Link
            href="/dashboard/projects/new"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
          >
            <Plus className="size-4" />
            New Video
          </Link>
        }
      />

      <Suspense fallback={<SkeletonCards count={10} />}>
        <ClipsSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ClipsSection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.clips(), preview);
  return <ClipsList query={query} />;
}
