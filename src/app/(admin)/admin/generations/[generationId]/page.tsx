import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { GenerationPanels } from "@/components/admin/GenerationPanels";
import {
  PageHeader,
  SkeletonRows,
} from "@/components/dashboard/Primitives";
import { ChevronLeft } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Generation" };

/**
 * Blocking, so an unknown id returns a real 404: the reads run before
 * anything is sent and `notFound()` below decides the status.
 */
export const instant = false;

type Params = {
  params: Promise<{ generationId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminGenerationDetailPage({
  params,
  searchParams,
}: Params) {
  const { generationId } = await params;
  // An id that is not a uuid cannot name a job, and asking the database
  // about it would fail rather than answer.
  if (!z.uuid().safeParse(generationId).success) notFound();
  const preview = await previewFrom(searchParams);

  const [generation, webhooks, assets] = await Promise.all([
    adminData.generation(generationId),
    adminData.generationWebhooks(generationId),
    adminData.generationAssets(generationId),
  ]);
  // An id that matches no job is a 404, not a page of empty panels. The
  // development preview override is exempt: its purpose is to show the
  // empty state.
  if (!preview && generation.state === "empty") notFound();

  return (
    <>
      <PageHeader
        title="Generation"
        description="Provider job metadata, cost, history and safe recovery options."
        action={
          <Link
            href="/admin/generations"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
          >
            <ChevronLeft className="size-4" />
            All generations
          </Link>
        }
      />

      <Suspense fallback={<SkeletonRows rows={5} />}>
        <GenerationPanels
          generationId={generationId}
          generation={applyPreview(generation, preview)}
          webhooks={applyPreview(webhooks, preview)}
          assets={applyPreview(assets, preview)}
        />
      </Suspense>
    </>
  );
}
