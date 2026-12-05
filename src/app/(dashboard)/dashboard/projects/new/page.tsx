import type { Metadata } from "next";
import { Suspense } from "react";
import { dashboardData } from "@/lib/dashboard/data";
import {
  PageHeader,
  Panel,
  Skeleton,
} from "@/components/dashboard/Primitives";
import {
  UploadWorkspace,
  type ForcedUploadPhase,
} from "@/components/dashboard/upload/UploadWorkspace";

export const metadata: Metadata = { title: "New clips" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

/**
 * QA-only override for the upload phases.
 *
 * Preparing, uploading, checking and failed are states of a request that
 * cannot be seen without a real file, so this lets them be reviewed and
 * screenshotted without pretending an upload happened. Ignored in production
 * builds.
 */
const UPLOAD_PHASES = [
  "preparing",
  "uploading",
  "confirming",
  "failed_prepare",
  "failed_upload",
  "failed_confirm",
] as const satisfies ReadonlyArray<ForcedUploadPhase>;

/**
 * Collapses to `undefined` in a production build, so `searchParams` is never
 * awaited there and the page stays prerenderable under Cache Components.
 */
async function resolveUploadPhase(
  searchParams: SearchParams,
): Promise<ForcedUploadPhase | undefined> {
  if (process.env.NODE_ENV === "production") return undefined;
  const raw = (await searchParams).__upload;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return UPLOAD_PHASES.find((phase) => phase === value);
}

export default function NewProjectPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="New clips"
        description="Give Zybble the full recording. It finds the moments worth sharing, reframes them and writes the captions."
      />
      <Suspense fallback={<WorkspaceSkeleton />}>
        <Workspace searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Workspace({ searchParams }: { searchParams: SearchParams }) {
  const [balance, forcedUploadPhase] = await Promise.all([
    dashboardData.credits(),
    resolveUploadPhase(searchParams),
  ]);

  return (
    <UploadWorkspace
      availableCredits={balance.state === "ready" ? balance.data.available : null}
      forcedUploadPhase={forcedUploadPhase}
    />
  );
}

function WorkspaceSkeleton() {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        <Panel>
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-5 h-48 w-full rounded-card" />
        </Panel>
        <Panel>
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-5 h-11 w-full" />
        </Panel>
      </div>
      <Panel>
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-5 h-64 w-full" />
      </Panel>
    </div>
  );
}
