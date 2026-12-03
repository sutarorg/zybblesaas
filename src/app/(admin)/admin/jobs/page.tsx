import type { Metadata } from "next";
import { Suspense } from "react";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { JobsList } from "@/components/admin/lists/JobsList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Background Jobs" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * The background queue.
 *
 * Three things an operator needs at a glance and cannot get from a status
 * alone: how long it has been retrying, when it next tries, and what the
 * last error actually said. A job that failed once and is scheduled to try
 * again in ten seconds is healthy; a job that has failed forty times and is
 * waiting an hour is not, and the two should not look alike.
 */
export default function AdminJobsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Background Jobs"
        description="The work queue: what is waiting, what is retrying, and what has been given up on."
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
  const query = applyPreview(await adminData.jobs(), preview);
  return <JobsList query={query} />;
}
