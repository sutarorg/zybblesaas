import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { GenerationPanels } from "@/components/admin/GenerationPanels";
import {
  PageHeader,
  SkeletonRows,
} from "@/components/dashboard/Primitives";
import { ChevronLeft } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Generation" };

/** Blocking so an unknown job returns a real 404 in Phase 6. */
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
  const preview = await previewFrom(searchParams);

  const [generation, webhooks, assets] = await Promise.all([
    adminData.generation(generationId),
    adminData.generationWebhooks(generationId),
    adminData.generationAssets(generationId),
  ]);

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
