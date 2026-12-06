"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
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
  Alert,
  Captions,
  Check,
  Crop,
  Download,
  Film,
  Refresh,
  Spinner,
  Sparkle,
} from "@/components/ui/Icons";

/**
 * Links to a clip's files, as `GET /api/clips/{id}?links=1` issues them.
 *
 * `downloads` are saved under the clip's title; `playback` is served inline
 * for the player. Both expire, so they are fetched when the page opens
 * rather than stored anywhere.
 */
type ClipLinks = {
  downloads: Record<string, string>;
  playback: { video?: string; poster?: string };
};

type LinksState =
  | { phase: "loading" }
  | { phase: "ready"; links: ClipLinks }
  | { phase: "failed" };

/** Asks the server for this clip's links. Null when they could not be issued. */
async function fetchLinks(clipId: string): Promise<ClipLinks | null> {
  try {
    const response = await fetch(`/api/clips/${clipId}?links=1`, {
      // A signed link is issued for this visit and must not be reused from
      // a shared cache.
      cache: "no-store",
    });
    if (!response.ok) return null;
    const body = (await response.json()) as {
      ok: boolean;
      data?: {
        downloads?: Record<string, string>;
        playback?: ClipLinks["playback"];
      };
    };
    if (!body.ok || !body.data?.downloads) return null;
    return {
      downloads: body.data.downloads,
      playback: body.data.playback ?? {},
    };
  } catch {
    return null;
  }
}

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
  const [links, setLinks] = useState<LinksState>({ phase: "loading" });
  // A signed link that has expired reports as a media error, and the fix is
  // a new link rather than a reload of the page — once. A file the browser
  // cannot play would otherwise be fetched again for ever.
  const [videoFailed, setVideoFailed] = useState(false);
  const retried = useRef(false);

  const reload = useCallback(async () => {
    retried.current = false;
    setVideoFailed(false);
    setLinks({ phase: "loading" });
    const issued = await fetchLinks(clip.id);
    setLinks(issued ? { phase: "ready", links: issued } : { phase: "failed" });
  }, [clip.id]);

  useEffect(() => {
    let cancelled = false;
    void fetchLinks(clip.id).then((issued) => {
      if (cancelled) return;
      setLinks(issued ? { phase: "ready", links: issued } : { phase: "failed" });
    });
    return () => {
      cancelled = true;
    };
  }, [clip.id]);

  const downloads = links.phase === "ready" ? links.links.downloads : {};
  const playback = links.phase === "ready" ? links.links.playback : {};
  const [aspect, setAspect] = useState(clip.aspect);
  const [captions, setCaptions] = useState<string>(CLIPSDK.defaultCaptionPreset);
  const [recut, setRecut] = useState<
    | { phase: "idle" }
    | { phase: "busy" }
    | { phase: "message"; tone: "warning" | "error"; message: string }
  >({ phase: "idle" });

  const changed =
    aspect !== clip.aspect || captions !== CLIPSDK.defaultCaptionPreset;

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

  const files = [
    { label: "MP4 video", hint: "The clip itself", url: downloads.video },
    { label: "Poster image", hint: "A frame for the thumbnail", url: downloads.poster },
    { label: "SRT subtitles", hint: "For most platforms", url: downloads.srt },
    { label: "VTT subtitles", hint: "For web players", url: downloads.vtt },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      {/* ---- the player: the reason this page exists ---- */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-tile bg-surface bg-ink">
          {playback.video && !videoFailed ? (
            <video
              key={playback.video}
              controls
              playsInline
              preload="metadata"
              poster={playback.poster}
              onError={() => {
                if (!retried.current) {
                  retried.current = true;
                  void reload();
                } else {
                  setVideoFailed(true);
                }
              }}
              className="aspect-[9/16] w-full bg-ink object-contain"
            >
              <source src={playback.video} type="video/mp4" />
            </video>
          ) : links.phase === "loading" ? (
            <div
              role="status"
              className="flex aspect-[9/16] w-full items-center justify-center"
            >
              <span className="flex flex-col items-center gap-2 text-white/70">
                <Spinner
                  className="size-6 animate-spin motion-reduce:animate-none"
                  strokeWidth={2}
                />
                <span className="text-sm">Loading the clip…</span>
              </span>
            </div>
          ) : playback.poster ? (
            <div className="relative aspect-[9/16] w-full">
              <Image
                src={playback.poster}
                alt={`Poster frame from ${clip.title}`}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 360px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-[9/16] w-full items-center justify-center">
              <span className="flex flex-col items-center gap-2 px-6 text-center text-white/70">
                {links.phase === "failed" || videoFailed ? (
                  <>
                    <Alert className="size-7" />
                    <span className="text-sm">
                      {videoFailed
                        ? "This clip could not be played here. Download the MP4 instead."
                        : "The clip could not be loaded. Nothing is wrong with your files."}
                    </span>
                    <button
                      type="button"
                      onClick={() => void reload()}
                      className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-control bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Refresh className="size-3.5" />
                      Try again
                    </button>
                  </>
                ) : (
                  <>
                    <Film className="size-7" />
                    <span className="text-sm">
                      {clip.hasVideo
                        ? "This clip's video file could not be opened."
                        : "No video file yet"}
                    </span>
                  </>
                )}
              </span>
            </div>
          )}
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2 rounded-tile bg-surface p-3 text-center">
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
              value={`${formatLongDuration(clip.startSeconds)} to ${formatLongDuration(clip.endSeconds)}`}
            />
            <Row label="Project" value={clip.projectName} />
            <Row label="Created" value={formatDateTime(clip.createdAt)} />
          </dl>

          {clip.scoreReason ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-card bg-white p-4">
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
                  className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                >
                  {copied ? <Check className="size-3.5 text-success-ink" /> : null}
                  {copied ? "Copied" : "Copy"}
                </button>
              ) : undefined
            }
          />
          {clip.caption ? (
            <p className="whitespace-pre-wrap rounded-card bg-white p-4 text-base leading-relaxed text-ink">
              {clip.caption}
            </p>
          ) : (
            <p className="rounded-card bg-white p-4 text-base text-body">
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
            <div className="max-h-[22rem] overflow-y-auto rounded-card bg-white p-4">
              <p className="whitespace-pre-wrap text-base leading-relaxed text-body">
                {clip.transcript}
              </p>
            </div>
          ) : (
            <p className="rounded-card bg-white p-4 text-base text-body">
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
            {files.map((item) => (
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
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                  >
                    <Download className="size-4" />
                    Download
                  </a>
                ) : links.phase === "loading" ? (
                  <span
                    role="status"
                    className="shrink-0 text-sm text-muted"
                  >
                    Preparing…
                  </span>
                ) : links.phase === "failed" ? (
                  <button
                    type="button"
                    onClick={() => void reload()}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                  >
                    <Refresh className="size-4" />
                    Try again
                  </button>
                ) : (
                  <span className="shrink-0 text-sm text-muted">
                    Not available
                  </span>
                )}
              </li>
            ))}
          </ul>
          {links.phase === "ready" ? (
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Links are issued for this visit and expire after ten minutes.
              Reload the page for new ones.
            </p>
          ) : null}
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
              options={CLIPSDK.captionPresets.map((entry) => ({
                value: entry.value,
                label: entry.label,
              }))}
              value={captions}
              onChange={setCaptions}
            />
          </div>

          <p className="mt-5 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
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
            className="mt-5 inline-flex h-11 items-center justify-center rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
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
                "cursor-pointer rounded-control p-3 transition-colors duration-150",
                selected
                  ? "bg-violet-light"
                  : "bg-white hover:bg-surface-2",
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
