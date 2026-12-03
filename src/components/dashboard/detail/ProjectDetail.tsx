"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type {
  Clip,
  Generation,
  Project,
  Query,
  SourceVideo,
} from "@/lib/dashboard/types";
import { dashboardActions } from "@/lib/dashboard/actions";
import {
  formatBytes,
  formatDate,
  formatDateTime,
  formatLongDuration,
} from "@/lib/dashboard/format";
import {
  EmptyState,
  PageHeader,
  Panel,
  PanelHeading,
  Skeleton,
  SkeletonCards,
  SkeletonRows,
  StatusBadge,
} from "../Primitives";
import { QueryView } from "../QueryView";
import { ClipCard, GenerationRow } from "../Records";
import { ConfirmDialog } from "../ConfirmDialog";
import {
  Clip as ClipIcon,
  ExternalLink,
  Film,
  Plus,
  Trash,
} from "@/components/ui/Icons";

export function ProjectDetail({
  projectId,
  project,
  sourceVideos,
  generations,
  clips,
}: {
  projectId: string;
  project: Query<Project>;
  sourceVideos: Query<SourceVideo[]>;
  generations: Query<Generation[]>;
  clips: Query<Clip[]>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const name = project.state === "ready" ? project.data.name : null;

  const remove = async () => {
    const outcome = await dashboardActions.deleteProject(projectId);
    if (outcome.status === "ok") {
      setConfirming(false);
      return;
    }
    setResult({
      tone: outcome.status === "unavailable" ? "warning" : "error",
      message: outcome.message,
    });
  };

  return (
    <>
      {project.state === "loading" ? (
        <div className="mb-7">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="mt-3 h-4 w-48" />
        </div>
      ) : (
        <PageHeader
          title={name ?? "Project"}
          description={
            project.state === "ready"
              ? `Created ${formatDate(project.data.createdAt)} · last activity ${formatDate(project.data.updatedAt)}`
              : `Reference ${projectId}`
          }
          action={
            <Link
              href="/dashboard/projects/new"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
            >
              <Plus className="size-4" />
              New Generation
            </Link>
          }
        />
      )}

      <div className="flex flex-col gap-5">
        {/* ---- source videos ---- */}
        <Panel>
          <PanelHeading
            title="Source videos"
            description="The recordings uploaded to this project. Clips are cut from these."
          />
          <QueryView
            query={sourceVideos}
            loading={<SkeletonRows rows={1} />}
            empty={
              <EmptyState
                icon={<Film className="size-6" />}
                title="No source video yet."
                description="Upload a recording and it will be attached to this project."
                primary={{
                  label: "Upload a video",
                  href: "/dashboard/projects/new",
                }}
                tone="inset"
              />
            }
          >
            {(videos) => (
              <div className="flex flex-col gap-3">
                {videos.map((video) => (
                  <SourceVideoRow key={video.id} video={video} />
                ))}
              </div>
            )}
          </QueryView>
        </Panel>

        {/* ---- generations ---- */}
        <Panel>
          <PanelHeading
            title="Generations"
            description="Each run against this project, with its stage and cost."
            action={
              <Link
                href="/dashboard/generations"
                className="inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
              >
                View all
              </Link>
            }
          />
          <QueryView
            query={generations}
            loading={<SkeletonRows rows={3} />}
            empty={
              <EmptyState
                icon={<Film className="size-6" />}
                title="No generations in this project."
                description="Start a run and its progress, clips and credit usage appear here."
                primary={{
                  label: "Start a generation",
                  href: "/dashboard/projects/new",
                }}
                tone="inset"
              />
            }
          >
            {(rows) => (
              <div className="overflow-hidden rounded-card border border-line">
                {rows.map((generation) => (
                  <GenerationRow key={generation.id} generation={generation} />
                ))}
              </div>
            )}
          </QueryView>
        </Panel>

        {/* ---- clips ---- */}
        <Panel>
          <PanelHeading
            title="Clips"
            description="Everything produced from this project's videos."
            action={
              <Link
                href="/dashboard/clips"
                className="inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
              >
                View all
              </Link>
            }
          />
          <QueryView
            query={clips}
            loading={<SkeletonCards count={5} />}
            empty={
              <EmptyState
                icon={<ClipIcon className="size-6" />}
                title="No clips in this project."
                description="Clips appear here as soon as a generation finishes."
                tone="inset"
              />
            }
          >
            {(rows) => (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {rows.map((clip) => (
                  <ClipCard key={clip.id} clip={clip} />
                ))}
              </div>
            )}
          </QueryView>
        </Panel>

        {/* ---- settings ---- */}
        <Panel>
          <PanelHeading
            title="Project settings"
            description="Details and the controls that affect stored files."
          />

          <dl className="flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
            <DetailRow
              label="Project reference"
              value={<span className="font-mono text-sm">{projectId}</span>}
            />
            <DetailRow
              label="Created"
              value={
                project.state === "ready"
                  ? formatDateTime(project.data.createdAt)
                  : "—"
              }
            />
            <DetailRow
              label="Last activity"
              value={
                project.state === "ready"
                  ? formatDateTime(project.data.updatedAt)
                  : "—"
              }
            />
            <DetailRow
              label="Latest status"
              value={
                project.state === "ready" && project.data.latestStatus ? (
                  <StatusBadge status={project.data.latestStatus} />
                ) : (
                  "—"
                )
              }
            />
          </dl>

          <div className="mt-6 rounded-card border border-error/30 bg-error-soft p-5">
            <h3 className="text-base font-semibold text-ink">
              Delete this project
            </h3>
            <p className="mt-1.5 max-w-[60ch] text-base leading-relaxed text-body">
              This removes the project, its uploaded video and every clip
              generated from it. Credits already spent are not returned, and
              the files cannot be recovered afterwards.
            </p>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setConfirming(true);
              }}
              className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-pill border border-error/40 bg-white px-5 text-base font-medium text-error-ink transition-colors duration-150 hover:bg-error hover:text-white"
            >
              <Trash className="size-4" />
              Delete project
            </button>
          </div>
        </Panel>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this project?"
        intro={
          <>
            You are about to permanently delete{" "}
            <strong className="font-medium text-ink">
              {name ?? "this project"}
            </strong>
            .
          </>
        }
        consequences={[
          "The uploaded source video is deleted from storage.",
          "Every clip generated from it is deleted, including MP4, SRT and VTT files.",
          "Download links you have shared stop working immediately.",
          "Credits already spent on finished generations are not refunded.",
          "Any generation still running is cancelled and its reservation released.",
        ]}
        confirmPhrase="DELETE"
        confirmLabel="Delete permanently"
        onCancel={() => setConfirming(false)}
        onConfirm={remove}
        result={result}
      />
    </>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <dt className="text-base text-body">{label}</dt>
      <dd className="text-base font-medium text-ink">{value}</dd>
    </div>
  );
}

/** One uploaded or imported recording, as listed on the project page. */
function SourceVideoRow({ video }: { video: SourceVideo }) {
  const {
    filename,
    sizeBytes,
    durationSeconds,
    uploadedAt,
    origin,
    sourceUrl,
    posterUrl,
  } = video;

  return (
    <div className="flex items-center gap-4 rounded-card border border-line p-4">
      <span className="relative size-14 shrink-0 overflow-hidden rounded-control bg-surface-2">
        {posterUrl ? (
          <Image src={posterUrl} alt="" fill sizes="56px" className="object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center text-muted">
            <Film className="size-4" />
          </span>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-medium text-ink">{filename}</p>
        <p className="mt-0.5 text-sm text-muted">
          {formatLongDuration(durationSeconds)} · {formatBytes(sizeBytes)} ·
          added {formatDate(uploadedAt)}
        </p>
      </div>
      {origin === "url" && sourceUrl ? (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex min-h-6 shrink-0 items-center gap-1 text-sm font-medium text-violet hover:text-violet-hover"
        >
          Source
          <ExternalLink className="size-3.5" />
        </a>
      ) : null}
    </div>
  );
}
