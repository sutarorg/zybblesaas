import type { Metadata } from "next";
import {
  applyPreview,
  dashboardData,
  resolvePreviewState,
} from "@/lib/dashboard/data";
import { ProjectDetail } from "@/components/dashboard/detail/ProjectDetail";

export const metadata: Metadata = { title: "Project" };

type PageProps = {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Blocking render, matching the marketing detail routes.
 *
 * Once Phase 6 connects Supabase this page calls notFound() for a project
 * the signed-in account does not own. Streaming the shell first would commit
 * a 200 before that check runs, turning a real 404 into a soft one.
 */
export const instant = false;

export default async function ProjectPage({ params, searchParams }: PageProps) {
  const { projectId } = await params;
  const preview = resolvePreviewState((await searchParams).__state);

  const [project, sourceVideos, generations, clips] = await Promise.all([
    dashboardData.project(projectId),
    dashboardData.sourceVideos(projectId),
    dashboardData.generations({ projectId }),
    dashboardData.clips({ projectId }),
  ]);

  return (
    <ProjectDetail
      projectId={projectId}
      project={applyPreview(project, preview)}
      sourceVideos={applyPreview(sourceVideos, preview)}
      generations={applyPreview(generations, preview)}
      clips={applyPreview(clips, preview)}
    />
  );
}
