"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, ChevronLeft, ChevronRight, Download, Upload } from "@/components/ui/Icons";
import { STAGES, type Stage } from "./walkthrough-stages";

/**
 * The five stages on /how-it-works.
 *
 * A rail across the top, the open stage below it. Each stage says who
 * decides — you, or the job — and shows a schematic of what happens rather
 * than a mock of a screen: the drawings carry no data and claim no results.
 */

export function Walkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = STAGES[activeIndex];

  return (
    <div>
      {/* Phone: which stage, and a bar to jump. */}
      <div className="sm:hidden">
        <p className="text-sm text-muted">
          Stage {activeIndex + 1} of {STAGES.length} ·{" "}
          <span className="font-semibold text-ink">{active.label}</span>
        </p>
        <ol className="mt-3 grid grid-cols-5 gap-1.5">
          {STAGES.map((stage, index) => (
            <li key={stage.id}>
              <button
                type="button"
                aria-label={`Stage ${index + 1}: ${stage.label}`}
                aria-current={index === activeIndex ? "step" : undefined}
                onClick={() => setActiveIndex(index)}
                className="flex h-11 w-full items-center justify-center"
              >
                <span
                  className={cn(
                    "h-1.5 w-full rounded-pill transition-colors duration-150",
                    index === activeIndex
                      ? "bg-violet"
                      : index < activeIndex
                        ? "bg-violet-light"
                        : "bg-surface-2",
                  )}
                />
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* Tablet and desktop: the five stops, named. */}
      <ol className="hidden sm:grid sm:grid-cols-5 sm:gap-2">
        {STAGES.map((stage, index) => {
          const selected = index === activeIndex;
          return (
            <li key={stage.id}>
              <button
                type="button"
                aria-current={selected ? "step" : undefined}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "flex w-full flex-col gap-1 border-t-2 pt-3 text-left transition-colors duration-150",
                  selected
                    ? "border-violet"
                    : "border-line hover:border-line-strong",
                )}
              >
                <span className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                  {index + 1}
                  <span
                    className={cn(
                      "rounded-pill px-2 py-0.5 tracking-normal normal-case",
                      stage.who === "you"
                        ? "bg-violet-light text-violet"
                        : "bg-surface-2 text-muted",
                    )}
                  >
                    {stage.who === "you" ? "You decide" : "Automatic"}
                  </span>
                </span>
                <span
                  className={cn(
                    "text-lg font-semibold",
                    selected ? "text-ink" : "text-body",
                  )}
                >
                  {stage.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid gap-8 rounded-tile bg-surface p-6 sm:p-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-12">
        <div>
          <p className="text-sm font-semibold text-violet">
            {active.who === "you" ? "You decide" : "Nothing to decide"}
          </p>
          <h3 className="text-subsection mt-3 text-ink">{active.title}</h3>
          <p className="mt-4 text-base leading-relaxed text-body">{active.body}</p>
          <p className="mt-5 border-l-2 border-line-strong pl-4 text-sm leading-relaxed text-muted">
            {active.detail}
          </p>

          <div className="mt-7 flex gap-3">
            <button
              type="button"
              onClick={() => setActiveIndex((index) => Math.max(0, index - 1))}
              disabled={activeIndex === 0}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-control border border-line bg-white px-4 text-base font-semibold text-ink transition-colors duration-150 hover:bg-surface disabled:pointer-events-none disabled:opacity-45"
            >
              <ChevronLeft className="size-4" />
              Previous
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((index) => Math.min(STAGES.length - 1, index + 1))
              }
              disabled={activeIndex === STAGES.length - 1}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-control bg-violet px-4 text-base font-semibold text-white transition-colors duration-150 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-45"
            >
              Next stage
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <div className="rounded-card bg-white p-5 sm:p-7">
          <StageDrawing id={active.id} />
        </div>
      </div>
    </div>
  );
}

const PROCESSING_STEPS = [
  "Transcription",
  "Moment detection",
  "Cutting",
  "Reframing",
  "Captioning",
  "Packaging",
];

const FILES = [
  { name: "clip-01.mp4", meta: "1080 × 1920 · 0:28" },
  { name: "clip-01.jpg", meta: "Poster image" },
  { name: "clip-01.srt", meta: "Captions" },
  { name: "clip-01.vtt", meta: "Captions" },
];

function StageDrawing({ id }: { id: Stage["id"] }) {
  switch (id) {
    case "upload":
      return (
        <div>
          <div className="flex flex-col items-center rounded-card border border-dashed border-line-strong px-6 py-9 text-center">
            <span className="flex size-12 items-center justify-center rounded-pill bg-violet-light text-violet">
              <Upload className="size-5" />
            </span>
            <p className="mt-4 text-base font-medium text-ink">
              Drop a video, or paste a link
            </p>
            <p className="mt-1 text-sm text-muted">MP4, MOV, WebM, MKV</p>
          </div>
          <div className="mt-5 flex items-center gap-4 border-t border-line pt-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-surface text-body">
              <Upload className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">
                episode-42-master.mp4
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-surface-2">
                <div className="h-full w-2/3 rounded-pill bg-violet" />
              </div>
            </div>
            <span className="text-sm tabular-nums text-muted">42:10</span>
          </div>
        </div>
      );

    case "settings":
      return (
        <dl className="divide-y divide-line">
          {[
            { label: "Clips", value: "5", range: "1 to 20" },
            { label: "Aspect ratio", value: "9:16", range: "9:16, 1:1, 4:5 or 16:9" },
            { label: "Reframing", value: "Auto", range: "Auto, centre or none" },
            { label: "Captions", value: "Bold", range: "Bold, karaoke, minimal or none" },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
            >
              <dt className="text-sm text-muted">{row.label}</dt>
              <dd className="text-right">
                <span className="text-base font-semibold text-ink">{row.value}</span>
                <span className="mt-0.5 block text-xs text-muted">{row.range}</span>
              </dd>
            </div>
          ))}
        </dl>
      );

    case "cost":
      return (
        <div>
          <p className="text-sm text-muted">A 42 min 10 s recording, five clips</p>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-muted">Source, in started minutes</dt>
              <dd className="text-base font-medium tabular-nums text-ink">43</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-muted">
                Clips, at most 5 × 90 seconds
              </dt>
              <dd className="text-base font-medium tabular-nums text-ink">8</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm font-semibold text-ink">The greater of the two</dt>
              <dd className="text-base font-semibold tabular-nums text-ink">43</dd>
            </div>
          </dl>
          <p className="mt-5 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-[-0.04em] tabular-nums text-ink">
              43
            </span>
            <span className="text-base text-body">credits, shown before you confirm</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Started minutes are rounded up, so 42 min 10 s is 43. Asking for
            twenty clips would still be 43.
          </p>
        </div>
      );

    case "processing":
      return (
        <ol className="flex flex-col">
          {PROCESSING_STEPS.map((step, index) => (
            <li key={step} className="flex gap-4">
              <span className="flex flex-col items-center">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-violet-light text-violet">
                  <Check className="size-3.5" />
                </span>
                {index < PROCESSING_STEPS.length - 1 ? (
                  <span className="w-px flex-1 bg-line" />
                ) : null}
              </span>
              <span className="pb-5 text-base font-medium text-ink last:pb-0">
                {step}
              </span>
            </li>
          ))}
        </ol>
      );

    default:
      return (
        <ul className="divide-y divide-line">
          {FILES.map((file) => (
            <li key={file.name} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-surface text-violet">
                <Download className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-mono text-sm font-medium text-ink">
                  {file.name}
                </span>
                <span className="block text-xs text-muted">{file.meta}</span>
              </span>
            </li>
          ))}
        </ul>
      );
  }
}
