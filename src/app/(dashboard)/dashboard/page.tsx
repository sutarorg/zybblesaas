import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { formatCredits } from "@/lib/dashboard/format";
import {
  EmptyState,
  PageHeader,
  Panel,
  PanelHeading,
  SkeletonRows,
  SkeletonStats,
  StatCard,
} from "@/components/dashboard/Primitives";
import { QueryView } from "@/components/dashboard/QueryView";
import { GenerationRow, ProjectCard } from "@/components/dashboard/Records";
import {
  Film,
  Layers,
  Sparkle,
  Upload,
  Wallet,
} from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Overview" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

export default async function OverviewPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Your video repurposing workspace."
        action={
          <Link
            href="/dashboard/projects/new"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
          >
            <Upload className="size-4" />
            Upload New Video
          </Link>
        }
      />

      <Suspense fallback={<SkeletonStats />}>
        <SummarySection searchParams={searchParams} />
      </Suspense>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Suspense fallback={<SkeletonRows rows={3} />}>
          <RecentGenerations searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<SkeletonRows rows={2} />}>
          <RecentProjects searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

/* ------------------------------------------------------------ summary */

async function SummarySection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.overview(), preview);

  if (query.state === "loading") return <SkeletonStats />;

  // Values stay null outside the ready state. A zero would be a claim about
  // an account that does not exist; an em dash is the absence of one.
  const summary = query.state === "ready" ? query.data : null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Available credits"
        value={summary ? formatCredits(summary.credits.available) : null}
        hint={
          summary
            ? `${formatCredits(summary.credits.reserved)} reserved`
            : "Not connected"
        }
        icon={<Wallet className="size-3.5" />}
        href="/dashboard/credits"
      />
      <StatCard
        label="Reserved credits"
        value={summary ? formatCredits(summary.credits.reserved) : null}
        hint={summary ? "Held by jobs in progress" : "Not connected"}
        icon={<Sparkle className="size-3.5" />}
        href="/dashboard/credits"
      />
      <StatCard
        label="Total generations"
        value={summary ? formatCredits(summary.totalGenerations) : null}
        hint={
          summary
            ? `${summary.activeGenerations} running now`
            : "Not connected"
        }
        icon={<Layers className="size-3.5" />}
        href="/dashboard/generations"
      />
      <StatCard
        label="Clips generated"
        value={summary ? formatCredits(summary.totalClips) : null}
        hint={summary ? "Across every project" : "Not connected"}
        icon={<Film className="size-3.5" />}
        href="/dashboard/clips"
      />
    </div>
  );
}

/* -------------------------------------------------- recent generations */

async function RecentGenerations({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.generations(), preview);

  return (
    <Panel padded={false} className="overflow-hidden">
      <div className="p-5 sm:p-6 sm:pb-4">
        <PanelHeading
          title="Recent generations"
          description="The last jobs you ran, and where each one is."
          action={
            <Link
              href="/dashboard/generations"
              className="inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
            >
              View all
            </Link>
          }
        />
      </div>

      <QueryView
        query={query}
        loading={<SkeletonRows rows={3} />}
        empty={
          <div className="px-5 pb-6 sm:px-6">
            <EmptyState
              title="Your workspace starts here."
              description="Upload your first video and let Zybble find the moments worth sharing."
              icon={<Upload className="size-6" />}
              primary={{ label: "Upload Video", href: "/dashboard/projects/new" }}
              secondary={{ label: "See how it works", href: "/how-it-works" }}
              tone="bare"
            />
          </div>
        }
      >
        {(generations) => (
          <div>
            {generations.slice(0, 6).map((generation) => (
              <GenerationRow key={generation.id} generation={generation} />
            ))}
          </div>
        )}
      </QueryView>
    </Panel>
  );
}

/* ----------------------------------------------------- recent projects */

async function RecentProjects({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.projects(), preview);

  return (
    <Panel>
      <PanelHeading
        title="Projects"
        description="Where your source videos and clips live."
        action={
          <Link
            href="/dashboard/projects"
            className="inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
          >
            View all
          </Link>
        }
      />

      <QueryView
        query={query}
        loading={<SkeletonRows rows={2} />}
        empty={
          <div className="rounded-card border border-dashed border-line-strong px-5 py-8 text-center">
            <p className="text-base font-medium text-ink">No projects yet</p>
            <p className="mx-auto mt-1.5 max-w-[34ch] text-sm leading-relaxed text-body">
              A project is created the first time you upload a video. You can
              also create one up front to organise a series.
            </p>
            <Link
              href="/dashboard/projects/new"
              className="mt-5 inline-flex h-10 items-center rounded-pill border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:bg-surface"
            >
              Create a project
            </Link>
          </div>
        }
      >
        {(projects) => (
          <div className="grid gap-4">
            {projects.slice(0, 3).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </QueryView>
    </Panel>
  );
}
