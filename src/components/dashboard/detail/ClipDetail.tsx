"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { CLIPSDK } from "@/lib/dashboard/clipsdk";
import { dashboardActions } from "@/lib/dashboard/actions";
import {
  formatDateTime,
  formatDuration,
  formatLongDuration,
} from "@/lib/dashboard/format";
import type { Clip, Query } from "@/lib/dashboard/types";
import {
  PageHeader,
  Panel,
  PanelHeading,
  Skeleton,
  UnavailableState,
} from "../Primitives";
import { QueryView } from "../QueryView";
import {
  Captions,
  Check,
  Crop,
  Download,
  Film,
  Sparkle,
} from "@/components/ui/Icons";

export function ClipDetail({
  clipId,
  clip,
}: {
  clipId: string;
  clip: Query<Clip>;
}) {
  return (
    <>
      {clip.state === "loading" ? (
        <div className="mb-7">
          <Skeleton className="h-9 w-72" />
          <Skeleton className="mt-3 h-4 w-52" />
        </div>
      ) : (
        <PageHeader
          title={clip.state === "ready" ? clip.data.title : "Clip"}
          description={
            clip.state === "ready"
              ? `${clip.data.projectName} · ${formatDateTime(clip.data.createdAt)}`
              : `Reference ${clipId}`
          }
        />
      )}

      <QueryView
        query={clip}
        loading={<LoadingBody />}
        empty={
          <UnavailableState
            title="This clip isn't available."
            description="It may have been deleted with its project, or it belongs to another account."
            reason="No account data is connected in this build, so no clip can be loaded."
            primary={{ label: "Back to clips", href: "/dashboard/clips" }}
          />
        }
      >
        {(data) => <Body clip={data} />}
      </QueryView>
    </>
  );
}

function LoadingBody() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <Skeleton className="aspect-[9/16] w-full rounded-panel" />
      <div className="flex flex-col gap-5">
        <Panel>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-4 h-24 w-full" />
        </Panel>
        <Panel>
          <Skeleton className="h-5 w-28" />
          <Skeleton className="mt-4 h-40 w-full" />
        </Panel>
      </div>
    </div>
  );
}

function Body({ clip }: { clip: Clip }) {
  const [copied, setCopied] = useState(false);
  const [aspect, setAspect] = useState(clip.aspect);
  const [captions, setCaptions] = useState(CLIPSDK.defaultCaptionStyle as string);
  const [recut, setRecut] = useState<
    | { phase: "idle" }
    | { phase: "busy" }
    | { phase: "message"; tone: "warning" | "error"; message: string }
  >({ phase: "idle" });

  const changed = aspect !== clip.aspect || captions !== CLIPSDK.defaultCaptionStyle;

  const copyCaption = async () => {
    if (!clip.caption) return;
    try {
      await navigator.clipboard.writeText(clip.caption);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const applyRecut = async () => {
    setRecut({ phase: "busy" });
    const outcome = await dashboardActions.recutClip();
    if (outcome.status === "ok") {
      setRecut({ phase: "idle" });
      return;
    }
    setRecut({
      phase: "message",
      tone: outcome.status === "unavailable" ? "warning" : "error",
      message: outcome.message,
    });
  };

  const downloads = [
    { label: "MP4 video", hint: "The clip itself", url: clip.mp4Url },
    { label: "SRT subtitles", hint: "For most platforms", url: clip.srtUrl },
    { label: "VTT subtitles", hint: "For web players", url: clip.vttUrl },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      {/* ---- the player: the reason this page exists ---- */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-panel border border-line bg-ink">
          {clip.mp4Url ? (
            <video
              controls
              playsInline
              preload="metadata"
              poster={clip.posterUrl ?? undefined}
              className="aspect-[9/16] w-full bg-ink object-contain"
            >
              <source src={clip.mp4Url} type="video/mp4" />
              {clip.vttUrl ? (
                <track
                  kind="captions"
                  src={clip.vttUrl}
                  label="Captions"
                  default
                />
              ) : null}
            </video>
          ) : (
            <div className="relative flex aspect-[9/16] w-full items-center justify-center">
              {clip.posterUrl ? (
                <Image
                  src={clip.posterUrl}
                  alt={`Poster frame from ${clip.title}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 360px"
                  className="object-cover"
                />
              ) : (
                <span className="flex flex-col items-center gap-2 text-white/70">
                  <Film className="size-7" />
                  <span className="text-sm">No video file yet</span>
                </span>
              )}
            </div>
          )}
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2 rounded-card border border-line bg-white p-3 text-center">
          <div>
            <dt className="text-xs text-muted">Length</dt>
            <dd className="mt-0.5 text-base font-medium tabular-nums text-ink">
              {formatDuration(clip.durationSeconds)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Ratio</dt>
            <dd className="mt-0.5 text-base font-medium text-ink">
              {clip.aspect}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Score</dt>
            <dd className="mt-0.5 text-base font-medium tabular-nums text-ink">
              {clip.score ?? "—"}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-5">
        {/* ---- where it came from ---- */}
        <Panel>
          <PanelHeading title="Where this came from" />
          <dl className="flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
            <Row
              label="In the source"
              value={`${formatLongDuration(clip.startSeconds)} → ${formatLongDuration(clip.endSeconds)}`}
            />
            <Row label="Project" value={clip.projectName} />
            <Row label="Created" value={formatDateTime(clip.createdAt)} />
          </dl>

          {clip.scoreReason ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-card bg-surface p-4">
              <Sparkle className="mt-0.5 size-4 shrink-0 text-violet" />
              <p className="text-base leading-relaxed text-body">
                <span className="font-medium text-ink">Why it scored {clip.score}:</span>{" "}
                {clip.scoreReason}
              </p>
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-4">
            <Link
              href={`/dashboard/generations/${clip.generationId}`}
              className="inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
            >
              Open the generation
            </Link>
            <Link
              href={`/dashboard/projects/${clip.projectId}`}
              className="inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
            >
              Open the project
            </Link>
          </div>
        </Panel>

        {/* ---- caption ---- */}
        <Panel>
          <PanelHeading
            title="Ready-to-post caption"
            description="Written by the provider from what is said in the clip."
            action={
              clip.caption ? (
                <button
                  type="button"
                  onClick={copyCaption}
                  className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface"
                >
                  {copied ? <Check className="size-3.5 text-success-ink" /> : null}
                  {copied ? "Copied" : "Copy"}
                </button>
              ) : undefined
            }
          />
          {clip.caption ? (
            <p className="whitespace-pre-wrap rounded-card bg-surface p-4 text-base leading-relaxed text-ink">
              {clip.caption}
            </p>
          ) : (
            <p className="rounded-card bg-surface p-4 text-base text-body">
              No caption was returned for this clip.
            </p>
          )}
        </Panel>

        {/* ---- transcript ---- */}
        <Panel>
          <PanelHeading
            title="Transcript"
            description="The spoken words in this clip, as transcribed by the provider."
          />
          {clip.transcript ? (
            <div className="max-h-[22rem] overflow-y-auto rounded-card bg-surface p-4">
              <p className="whitespace-pre-wrap text-base leading-relaxed text-body">
                {clip.transcript}
              </p>
            </div>
          ) : (
            <p className="rounded-card bg-surface p-4 text-base text-body">
              No transcript was returned for this clip.
            </p>
          )}
        </Panel>

        {/* ---- downloads ---- */}
        <Panel>
          <PanelHeading
            title="Downloads"
            description={`Every clip ships as ${CLIPSDK.outputsPerClip.join(", ")}.`}
          />
          <ul className="flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
            {downloads.map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-base font-medium text-ink">{item.label}</p>
                  <p className="text-sm text-muted">{item.hint}</p>
                </div>
                {item.url ? (
                  <a
                    href={item.url}
                    download
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-pill border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:bg-surface"
                  >
                    <Download className="size-4" />
                    Download
                  </a>
                ) : (
                  <span className="shrink-0 text-sm text-muted">
                    Not available
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Panel>

        {/* ---- re-render ---- */}
        <Panel>
          <PanelHeading
            title="Re-render this moment"
            description="Same start and end, different framing or captions. This is a new render, so it is a new job."
          />

          <div className="flex flex-col gap-5">
            <OptionRow
              legend="Aspect ratio"
              icon={<Crop className="size-3.5" />}
              name="clip-aspect"
              options={CLIPSDK.aspects.map((entry) => ({
                value: entry.value,
                label: entry.label,
                hint: entry.pixels,
              }))}
              value={aspect}
              onChange={setAspect}
            />
            <OptionRow
              legend="Caption style"
              icon={<Captions className="size-3.5" />}
              name="clip-captions"
              options={CLIPSDK.captionStyles.map((entry) => ({
                value: entry.value,
                label: entry.label,
              }))}
              value={captions}
              onChange={setCaptions}
            />
          </div>

          <p className="mt-5 rounded-card bg-surface p-4 text-sm leading-relaxed text-body">
            A re-render sends this clip&apos;s segment back to ClipSDK, so it is
            billed like any other job: on the length of the segment, rounded up
            to the next minute. The estimate is shown and accepted before
            anything is reserved.
          </p>

          {recut.phase === "message" ? (
            <p
              role="alert"
              className={cn(
                "mt-4 rounded-card border p-3.5 text-sm leading-relaxed text-ink",
                recut.tone === "warning"
                  ? "border-warning/40 bg-warning-soft"
                  : "border-error/35 bg-error-soft",
              )}
            >
              {recut.message}
            </p>
          ) : null}

          <button
            type="button"
            onClick={applyRecut}
            disabled={!changed || recut.phase === "busy"}
            className="mt-5 inline-flex h-11 items-center justify-center rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
          >
            {recut.phase === "busy" ? "Starting…" : "Re-render clip"}
          </button>
          {!changed ? (
            <p className="mt-2 text-sm text-muted">
              Change the ratio or caption style to re-render.
            </p>
          ) : null}
        </Panel>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-base text-body">{label}</dt>
      <dd className="min-w-0 break-words text-right text-base font-medium tabular-nums text-ink">
        {value}
      </dd>
    </div>
  );
}

function OptionRow({
  legend,
  icon,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  icon: React.ReactNode;
  name: string;
  options: Array<{ value: string; label: string; hint?: string }>;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 flex items-center gap-1.5 text-base font-medium text-ink">
        <span className="text-violet">{icon}</span>
        {legend}
      </legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-control border p-3 transition-colors duration-150",
                selected
                  ? "border-violet bg-violet-light"
                  : "border-line bg-white hover:border-line-strong",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span
                className={cn(
                  "block text-sm font-medium",
                  selected ? "text-violet" : "text-ink",
                )}
              >
                {option.label}
              </span>
              {option.hint ? (
                // Muted is AA on white but not on the selected tile's light
                // violet, so the selected state steps a shade darker.
                <span
                  className={cn(
                    "mt-0.5 block text-xs",
                    selected ? "text-body" : "text-muted",
                  )}
                >
                  {option.hint}
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
