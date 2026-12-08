"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Download, Play, Upload } from "@/components/ui/Icons";

/**
 * The five-step walkthrough on /how-it-works.
 *
 * Each step pairs the instruction with a small mock of the screen it
 * describes, so the page shows the product rather than narrating it. The
 * mocks are illustrative HTML — they carry no real data and make no claim
 * about results.
 */

const STEPS = [
  {
    id: "upload",
    label: "Upload",
    title: "Bring in one long recording",
    body: "Drop a video file, or paste a link to a video you own or a direct link to a video file. Zybble reads the length of the source and nothing else at this point — no credits are held until you confirm the job.",
    detail: "Up to 5 GB and 48 hours. Only the first 3 hours are processed.",
  },
  {
    id: "settings",
    label: "Settings",
    title: "Choose how the clips should look",
    body: "Pick the number of clips, the shortest and longest length, the aspect ratio, how the frame should follow the speaker, and the caption style. Add a short prompt if there is something specific you are looking for.",
    detail: "Every control has a default. You can start a job without touching any of them.",
  },
  {
    id: "cost",
    label: "Cost",
    title: "Read the estimate, then confirm",
    body: "The estimate is one credit for each started minute of the source, or the total minutes of the clips if they could come to more. A 42-minute recording estimates at 42 credits whether you ask for three clips or twenty. The figure is shown before you confirm, and nothing can be charged above the credits held for the job.",
    detail: "A small buffer is held while the job runs and released when it finishes.",
  },
  {
    id: "review",
    label: "Review",
    title: "Watch the clips before you keep them",
    body: "Each clip is previewed in the frame you chose. Keep the ones that stand on their own; leave the rest. There is no timeline to edit — if a clip needs a different start or a different length, run the job again with different settings.",
    detail: "Captions are burned in, so read them here rather than after posting.",
  },
  {
    id: "download",
    label: "Download",
    title: "Take the files with you",
    body: "Every clip downloads as an MP4, with a poster image and SRT and VTT caption files alongside it. Zybble does not post, schedule or connect to your accounts — what happens next is yours to decide.",
    detail: "Download links are short-lived. Save what you want to keep.",
  },
] as const;

export function Walkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = STEPS[activeIndex];

  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-5">
      {/* Every step is on screen at every width: three across on a phone, five
          on a tablet, the vertical rail from `lg`. A sideways strip would
          hide the last two steps behind a scroll. */}
      <ol className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:flex lg:flex-col">
        {STEPS.map((step, index) => {
          const selected = index === activeIndex;
          const done = index < activeIndex;
          return (
            <li key={step.id}>
              <button
                type="button"
                aria-current={selected ? "step" : undefined}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-control px-3 py-2.5 text-left transition-colors duration-150 sm:gap-3 sm:px-4 sm:py-3",
                  selected
                    ? "bg-violet text-white"
                    : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-pill text-xs font-semibold tabular-nums sm:size-6",
                    selected
                      ? "bg-white/20 text-white"
                      : done
                        ? "bg-violet-light text-violet"
                        : "bg-white text-muted",
                  )}
                >
                  {done ? <Check className="size-3" /> : index + 1}
                </span>
                <span className="text-sm font-medium sm:text-base">{step.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="rounded-tile bg-surface p-6 sm:p-8">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
              Step {activeIndex + 1} of {STEPS.length}
            </p>
            <h3 className="text-subsection mt-3 text-ink">{active.title}</h3>
            <p className="mt-4 text-base leading-relaxed text-body">{active.body}</p>
            <p className="mt-5 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
              {active.detail}
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setActiveIndex((index) => Math.max(0, index - 1))}
                disabled={activeIndex === 0}
                className="inline-flex h-10 items-center justify-center rounded-control border border-line bg-white px-4 text-base font-semibold text-ink transition-colors duration-150 hover:bg-surface disabled:pointer-events-none disabled:opacity-45"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((index) => Math.min(STEPS.length - 1, index + 1))}
                disabled={activeIndex === STEPS.length - 1}
                className="inline-flex h-10 items-center justify-center rounded-control bg-violet px-4 text-base font-semibold text-white transition-colors duration-150 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-45"
              >
                Next step
              </button>
            </div>
          </div>

          <div className="rounded-card bg-white p-5 sm:p-6">
            <Mock step={active.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Mock({ step }: { step: (typeof STEPS)[number]["id"] }) {
  switch (step) {
    case "upload":
      return (
        <div>
          <div className="flex flex-col items-center rounded-card border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-card bg-white text-violet">
              <Upload className="size-5" />
            </span>
            <p className="mt-4 text-base font-medium text-ink">Drop a video, or paste a link</p>
            <p className="mt-1 text-sm text-muted">MP4, MOV, WebM, MKV</p>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-card bg-surface p-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-white text-body">
              <Play className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">episode-42-master.mp4</p>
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
        <div className="flex flex-col gap-3">
          {[
            { label: "Clips", value: "5", options: ["1", "5", "10", "20"] },
            { label: "Aspect ratio", value: "9:16", options: ["9:16", "1:1", "4:5", "16:9"] },
            { label: "Captions", value: "Bold", options: ["Bold", "Karaoke", "Minimal", "None"] },
          ].map((row) => (
            <div key={row.label} className="rounded-card bg-surface p-4">
              <p className="text-sm font-medium text-ink">{row.label}</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {row.options.map((option) => (
                  <span
                    key={option}
                    className={cn(
                      "rounded-control px-3 py-1.5 text-sm font-medium",
                      option === row.value
                        ? "bg-violet text-white"
                        : "bg-white text-body",
                    )}
                  >
                    {option}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      );

    case "cost":
      return (
        <div>
          <div className="rounded-card bg-surface p-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm text-muted">Source length</span>
              <span className="text-base font-medium tabular-nums text-ink">42 min 10 s</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <span className="text-sm text-muted">Clips requested</span>
              <span className="text-base font-medium tabular-nums text-ink">5</span>
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4">
              <span className="text-base font-medium text-ink">This job</span>
              <span className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
                43 <span className="text-base font-normal text-body">credits</span>
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Started minutes are rounded up, so 42 min 10 s is 43. Asking for
            twenty clips would still be 43.
          </p>
        </div>
      );

    case "review":
      return (
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="rounded-card bg-surface p-2">
              <div
                className={cn(
                  "flex aspect-[9/16] flex-col items-center justify-end rounded-control p-2",
                  index === 1 ? "bg-violet-tint" : "bg-white",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mb-2 size-6 rounded-pill",
                    index === 1 ? "bg-violet/30" : "bg-surface-2",
                  )}
                />
                <span className="h-1.5 w-3/4 rounded-pill bg-ink/80" />
                <span className="mt-1 h-1.5 w-1/2 rounded-pill bg-violet" />
              </div>
              <div className="mt-2 flex items-center justify-between px-1">
                <span className="text-xs tabular-nums text-muted">{["0:28", "0:41", "0:19"][index]}</span>
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-pill",
                    index === 1 ? "bg-violet text-white" : "bg-white text-muted",
                  )}
                >
                  <Check className="size-2.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      );

    default:
      return (
        <div className="flex flex-col gap-2.5">
          {[
            { name: "clip-01.mp4", meta: "1080 × 1920 · 0:28" },
            { name: "clip-01.jpg", meta: "Poster image" },
            { name: "clip-01.srt", meta: "Captions" },
            { name: "clip-01.vtt", meta: "Captions" },
          ].map((file) => (
            <div
              key={file.name}
              className="flex items-center gap-3 rounded-card bg-surface px-4 py-3"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-control bg-white text-violet">
                <Download className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{file.name}</span>
                <span className="block text-xs text-muted">{file.meta}</span>
              </span>
            </div>
          ))}
        </div>
      );
  }
}
