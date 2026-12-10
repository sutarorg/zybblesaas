import type { Metadata } from "next";
import {
  applyPreview,
  dashboardData,
  resolvePreviewState,
} from "@/lib/dashboard/data";
import { GenerationDetail } from "@/components/dashboard/detail/GenerationDetail";
import { IN_FLIGHT_STATUSES } from "@/lib/dashboard/types";
import { kickWorker } from "@/lib/queue/kick";

export const metadata: Metadata = { title: "Generation" };

type PageProps = {
  params: Promise<{ generationId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Blocking so an unknown job returns a real 404 in Phase 6. */
export const instant = false;

export default async function GenerationPage({
  params,
  searchParams,
}: PageProps) {
  const { generationId } = await params;
  const preview = resolvePreviewState((await searchParams).__state);

  const [generation, clips, balance] = await Promise.all([
    dashboardData.generation(generationId),
    dashboardData.clips({ generationId }),
    dashboardData.credits(),
  ]);

  // A job that is still moving is the one thing this page can push along.
  // The page refreshes itself while the job is in flight, and every render
  // drains the queue once more, so work that outlasted the last kick — a
  // long copy, a task waiting on another — does not wait for the schedule.
  if (
    generation.state === "ready" &&
    IN_FLIGHT_STATUSES.includes(generation.data.status)
  ) {
    kickWorker("generation.page");
  }

  return (
    <GenerationDetail
      generationId={generationId}
      generation={applyPreview(generation, preview)}
      clips={applyPreview(clips, preview)}
      availableCredits={balance.state === "ready" ? balance.data.available : null}
    />
  );
}
