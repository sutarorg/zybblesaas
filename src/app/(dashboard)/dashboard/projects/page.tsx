import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";
import { ProjectsList } from "@/components/dashboard/lists/ProjectsList";
import { Plus } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Projects" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

export default async function ProjectsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Projects"
        description="Each project holds a source video, the jobs you ran on it and every clip that came back."
        action={
          <Link
            href="/dashboard/projects/new"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
          >
            <Plus className="size-4" />
            New Project
          </Link>
        }
      />

      <Suspense fallback={<SkeletonRows rows={3} />}>
        <ProjectsSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProjectsSection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.projects(), preview);
  return <ProjectsList query={query} />;
}
