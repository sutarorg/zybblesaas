"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Play } from "@/components/ui/Icons";

/**
 * The interactive parts of /examples.
 *
 * `SourceTimeline` marks the moments that were cut from one recording and
 * explains the selected one. `CaptionPreview` shows the three caption styles
 * on one frame. The timestamps and the caption words are illustrative: they
 * show the shape of a result, not a measurement of one.
 */

export type Moment = {
  id: string;
  /** Position on the source timeline, as a percentage of its length. */
  from: number;
  to: number;
  start: string;
  end: string;
  length: string;
  title: string;
  why: string;
  line: string;
};

export function SourceTimeline({
  sourceLabel,
  sourceLength,
  moments,
}: {
  sourceLabel: string;
  sourceLength: string;
  moments: Moment[];
}) {
  const [activeId, setActiveId] = useState(moments[0].id);
  const active = moments.find((moment) => moment.id === activeId) ?? moments[0];

  return (
    <figure className="rounded-tile bg-surface p-5 sm:p-8">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-xl font-semibold text-ink">{sourceLabel}</h3>
        <span className="text-sm tabular-nums text-muted">
          {sourceLength} in total
        </span>
      </figcaption>

      {/* the recording, with its moments */}
      <div className="mt-5 rounded-card bg-white p-4">
        <div className="relative h-20 w-full overflow-hidden rounded-control bg-surface">
          <div
            className="absolute inset-0 flex items-center gap-[2px] px-2"
            aria-hidden="true"
          >
            {Array.from({ length: 96 }, (_, index) => {
              const n = Math.sin(index * 12.9898 + sourceLabel.length * 4.1) * 43758.5453;
              const random = n - Math.floor(n);
              return (
                <span
                  key={index}
                  className="flex-1 rounded-pill bg-line-strong"
                  style={{ height: `${Math.round(18 + random * 70)}%` }}
                />
              );
            })}
          </div>
          {moments.map((moment) => {
            const selected = moment.id === active.id;
            return (
              <button
                key={moment.id}
                type="button"
                aria-pressed={selected}
                aria-label={`Clip from ${moment.start} to ${moment.end}`}
                onClick={() => setActiveId(moment.id)}
                style={{
                  left: `${moment.from}%`,
                  width: `${Math.max(moment.to - moment.from, 4)}%`,
                }}
                className={cn(
                  // The drawn width is the segment's real share of the
                  // recording, which on a phone can be 11px. The hit area is
                  // the same box grown by 8px on each side, so it is never
                  // under the 24px minimum.
                  "absolute inset-y-0 rounded-control border-2 transition-colors duration-150 before:absolute before:-inset-x-2 before:inset-y-0 before:content-['']",
                  selected
                    ? "border-violet bg-violet/25"
                    : "border-violet/50 bg-violet/10 hover:bg-violet/20",
                )}
              />
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-xs tabular-nums text-muted">
          <span>0:00</span>
          <span>{sourceLength}</span>
        </div>
      </div>

      {/* the moments, as a row to pick from */}
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Moments in this recording">
        {moments.map((moment, index) => {
          const selected = moment.id === active.id;
          return (
            <button
              key={moment.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setActiveId(moment.id)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-pill px-4 text-sm font-medium transition-colors duration-150",
                selected
                  ? "bg-violet text-white"
                  : "bg-white text-body hover:bg-surface-2 hover:text-ink",
              )}
            >
              <span className="tabular-nums">{index + 1}</span>
              <span className="tabular-nums">{moment.length}</span>
            </button>
          );
        })}
      </div>

      {/* the selected moment */}
      <div className="mt-5 grid gap-6 rounded-card bg-white p-5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-8">
        <div className="mx-auto w-28 sm:w-full">
          <div className="flex aspect-[9/16] flex-col justify-end rounded-control bg-[#1d2030] p-3">
            <span className="mx-auto mb-3 size-9 rounded-pill bg-white/15" aria-hidden="true" />
            <span className="rounded-control bg-white px-2 py-2 text-center text-xs font-semibold leading-tight text-ink">
              {active.line}
            </span>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-violet">
            Clip {moments.findIndex((moment) => moment.id === active.id) + 1} ·{" "}
            {active.length}
          </p>
          <h4 className="mt-2 text-xl font-semibold text-ink">{active.title}</h4>
          <p className="mt-2.5 max-w-measure text-base leading-relaxed text-body">
            {active.why}
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm tabular-nums text-muted">
            <Play className="size-3.5 text-violet" aria-hidden="true" />
            {active.start} to {active.end} in the source
          </p>
        </div>
      </div>
    </figure>
  );
}

const STYLES = [
  {
    id: "bold" as const,
    label: "Bold",
    description:
      "Heavy type with a contrasting outline, one to three words per line. The most legible on a phone held at arm's length, and the usual choice for Shorts, Reels and TikTok.",
  },
  {
    id: "karaoke" as const,
    label: "Karaoke",
    description:
      "The line is shown in full and the words light up as they are spoken. It pulls the eye along with the voice, which suits fast speech and dense explanations.",
  },
  {
    id: "minimal" as const,
    label: "Minimal",
    description:
      "A single quiet line, close to a subtitle. It leaves the picture alone, which is the right call when the frame already carries the message.",
  },
];

const BOLD_LINES = [["NOBODY", "TOLD", "US"], ["THE", "SECOND", "YEAR"], ["WOULD", "BE", "HARDER."]];
const KARAOKE_LINES = [["Nobody", "told", "us", "the"], ["second", "year", "would"], ["be", "harder."]];
const KARAOKE_CURRENT = "second";

export function CaptionPreview() {
  const [styleId, setStyleId] = useState<(typeof STYLES)[number]["id"]>("bold");
  const style = STYLES.find((entry) => entry.id === styleId) ?? STYLES[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:items-center lg:gap-16">
      {/* one frame, the chosen style on it */}
      <div className="mx-auto w-full max-w-[15rem]">
        <div className="relative flex aspect-[9/16] flex-col justify-end overflow-hidden rounded-card bg-[#1d2030] p-4">
          <svg
            viewBox="0 0 120 120"
            className="absolute top-[16%] left-1/2 w-[56%] -translate-x-1/2"
            aria-hidden="true"
          >
            <circle cx="60" cy="40" r="24" fill="#3b4057" />
            <path d="M28 110a32 32 0 0 1 64 0z" fill="#3b4057" />
          </svg>
          <div className="relative pb-[14%] text-center" aria-hidden="true">
            {style.id === "bold" ? (
              <p
                className="text-lg leading-[1.12] font-extrabold tracking-tight text-white uppercase"
                style={{ textShadow: "0 2px 0 #101013, 0 0 8px rgba(16,16,19,0.75)" }}
              >
                {BOLD_LINES.map((line) => (
                  <span key={line.join(" ")} className="block">
                    {line.join(" ")}
                  </span>
                ))}
              </p>
            ) : null}
            {style.id === "karaoke" ? (
              <p className="text-base leading-[1.35] font-bold text-white">
                {KARAOKE_LINES.map((line) => (
                  <span key={line.join(" ")} className="block">
                    {line.map((word) => (
                      <span
                        key={word}
                        className={cn(
                          "mx-[0.1em] inline-block rounded-[0.2em] px-[0.12em]",
                          word === KARAOKE_CURRENT && "bg-violet",
                        )}
                      >
                        {word}
                      </span>
                    ))}
                  </span>
                ))}
              </p>
            ) : null}
            {style.id === "minimal" ? (
              <p className="text-xs leading-snug font-medium text-white">
                Nobody told us the second year would be harder.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div>
        <div
          className="inline-flex flex-wrap gap-1 rounded-pill bg-surface p-1"
          role="group"
          aria-label="Caption style"
        >
          {STYLES.map((entry) => {
            const selected = entry.id === style.id;
            return (
              <button
                key={entry.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setStyleId(entry.id)}
                className={cn(
                  "min-h-10 rounded-pill px-5 text-base font-medium transition-colors duration-150",
                  selected
                    ? "bg-white text-ink shadow-xs"
                    : "text-body hover:text-ink",
                )}
              >
                {entry.label}
              </button>
            );
          })}
        </div>
        <h3 className="text-subsection mt-6 text-ink">{style.label}</h3>
        <p className="mt-3 max-w-measure text-base leading-relaxed text-body">
          {style.description}
        </p>
        <p className="mt-6 max-w-measure text-sm leading-relaxed text-muted">
          The frame is a mock-up of the style. The words shown are a sample, not
          a transcript of a real recording.
        </p>
      </div>
    </div>
  );
}
