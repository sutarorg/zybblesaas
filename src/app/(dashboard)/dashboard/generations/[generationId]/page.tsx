import type { Metadata } from "next";
import {
  applyPreview,
  dashboardData,
  resolvePreviewState,
} from "@/lib/dashboard/data";
import { GenerationDetail } from "@/components/dashboard/detail/GenerationDetail";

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

  return (
    <GenerationDetail
      generationId={generationId}
      generation={applyPreview(generation, preview)}
      clips={applyPreview(clips, preview)}
      availableCredits={balance.state === "ready" ? balance.data.available : null}
    />
  );
}
