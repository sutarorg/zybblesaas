"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { CaptionStyleIllustration } from "./illustrations";
import { Play } from "@/components/ui/Icons";

/**
 * A source recording with the moments that were cut out of it.
 *
 * Select a marked segment to read what it contains and why it works as a
 * clip. The timestamps are illustrative — they show the shape of a result,
 * not a measurement of one.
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
    <div className="rounded-tile bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-xl text-ink">{sourceLabel}</h3>
        <span className="text-sm tabular-nums text-muted">{sourceLength}</span>
      </div>

      {/* the recording */}
      <div className="mt-5 rounded-card bg-white p-4">
        <div className="relative h-16 w-full overflow-hidden rounded-control bg-surface">
          <div className="absolute inset-0 flex items-center gap-[2px] px-2" aria-hidden="true">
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

      {/* the clips */}
      <div className="mt-4 grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <ul className="flex min-w-0 flex-col gap-2">
          {moments.map((moment, index) => {
            const selected = moment.id === active.id;
            return (
              <li key={moment.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(moment.id)}
                  aria-pressed={selected}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-card px-4 py-3 text-left transition-colors duration-150",
                    selected ? "bg-violet text-white" : "bg-white text-body hover:bg-surface-2",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-pill text-xs font-semibold tabular-nums",
                      selected ? "bg-white/20 text-white" : "bg-surface text-muted",
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium">{moment.title}</span>
                    <span
                      className={cn(
                        "block text-xs tabular-nums",
                        selected ? "text-white/80" : "text-muted",
                      )}
                    >
                      {moment.start} – {moment.end} · {moment.length}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex gap-4 rounded-card bg-white p-5">
          <div className="hidden w-28 shrink-0 sm:block">
            <div className="flex aspect-[9/16] flex-col justify-end rounded-control bg-violet-tint p-3">
              <span className="mx-auto mb-3 size-9 rounded-pill bg-violet/25" aria-hidden="true" />
              <span className="rounded-control bg-white px-2 py-2 text-center text-xs font-semibold leading-tight text-ink">
                {active.line}
              </span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
              Clip · {active.length}
            </p>
            <h4 className="mt-2 text-xl text-ink">{active.title}</h4>
            <p className="mt-2.5 text-base leading-relaxed text-body">{active.why}</p>
            <p className="mt-4 flex items-center gap-2 text-sm tabular-nums text-muted">
              <Play className="size-3.5 text-violet" aria-hidden="true" />
              {active.start} to {active.end} in the source
            </p>
          </div>
        </div>
      </div>
    </div>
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

export function CaptionPreview() {
  const [styleId, setStyleId] = useState<(typeof STYLES)[number]["id"]>("bold");
  const style = STYLES.find((entry) => entry.id === styleId) ?? STYLES[0];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {STYLES.map((entry) => {
          const selected = entry.id === style.id;
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setStyleId(entry.id)}
              className={cn(
                "flex flex-col rounded-tile p-4 text-left transition-colors duration-150",
                selected ? "bg-white ring-2 ring-violet" : "bg-surface hover:bg-surface-2",
              )}
            >
              <CaptionStyleIllustration style={entry.id} />
              <span className="mt-4 text-lg font-semibold text-ink">{entry.label}</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col justify-between rounded-tile bg-surface p-6 sm:p-7">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
            Caption style
          </p>
          <h3 className="mt-3 text-2xl text-ink">{style.label}</h3>
          <p className="mt-3 text-base leading-relaxed text-body">{style.description}</p>
        </div>
        <p className="mt-6 text-sm leading-relaxed text-muted">
          The illustrations are mock-ups of the three styles. The words shown are
          a sample, not a transcript of a real recording.
        </p>
      </div>
    </div>
  );
}
