import type { Metadata } from "next";
import {
  applyPreview,
  dashboardData,
  resolvePreviewState,
} from "@/lib/dashboard/data";
import { ClipDetail } from "@/components/dashboard/detail/ClipDetail";

export const metadata: Metadata = { title: "Clip" };

type PageProps = {
  params: Promise<{ clipId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Blocking so an unknown clip returns a real 404 in Phase 6. */
export const instant = false;

export default async function ClipPage({ params, searchParams }: PageProps) {
  const { clipId } = await params;
  const preview = resolvePreviewState((await searchParams).__state);
  const clip = applyPreview(await dashboardData.clip(clipId), preview);

  return <ClipDetail clipId={clipId} clip={clip} />;
}
