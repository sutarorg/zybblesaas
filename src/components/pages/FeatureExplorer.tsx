"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Capability } from "@/content/pages/features";
import {
  CaptionsIllustration,
  DevicesIllustration,
  PipelineIllustration,
  ReframeIllustration,
  TimelineCutIllustration,
  WaveformIllustration,
} from "./illustrations";
import { Check } from "@/components/ui/Icons";

/**
 * The capability explorer on /features.
 *
 * Six capabilities, one panel. Tabs rather than six stacked sections, so the
 * page reads as one product rather than a list of feature cards — and so the
 * settings table that follows can be the place the detail lives.
 */
export function FeatureExplorer({ items }: { items: Capability[] }) {
  const [activeId, setActiveId] = useState(items[0].id);
  const active = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-5">
      <div
        role="tablist"
        aria-label="Capabilities"
        aria-orientation="vertical"
        // All six on screen at every width: two columns on a phone, three on
        // a tablet, the vertical rail from `lg`. A sideways strip would hide
        // the last two behind a scroll nobody notices.
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-col"
      >
        {items.map((item, index) => {
          const selected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`capability-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`capability-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              onKeyDown={(event) => {
                const last = items.length - 1;
                let next = index;
                if (event.key === "ArrowDown" || event.key === "ArrowRight") next = index === last ? 0 : index + 1;
                else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = last;
                else return;
                event.preventDefault();
                setActiveId(items[next].id);
                document.getElementById(`capability-tab-${items[next].id}`)?.focus();
              }}
              className={cn(
                "flex items-center gap-2.5 rounded-control px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150 sm:gap-3 sm:px-4 sm:py-3 sm:text-base",
                selected
                  ? "bg-violet text-white"
                  : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-pill text-xs font-semibold tabular-nums sm:size-6",
                  selected ? "bg-white/20 text-white" : "bg-white text-muted",
                )}
              >
                {index + 1}
              </span>
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`capability-panel-${active.id}`}
        aria-labelledby={`capability-tab-${active.id}`}
        tabIndex={0}
        className="rounded-tile bg-surface p-6 sm:p-8"
      >
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] xl:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
              {active.label}
            </p>
            <h3 className="text-subsection mt-3 text-ink">{active.headline}</h3>
            <p className="mt-4 text-base leading-relaxed text-body">{active.body}</p>

            <h4 className="mt-6 text-sm font-semibold uppercase tracking-[0.06em] text-muted">
              What you control
            </h4>
            <ul className="mt-3 flex flex-col gap-2.5">
              {active.controls.map((control) => (
                <li key={control} className="flex items-start gap-2.5 text-base text-body">
                  <Check className="mt-1 size-3.5 shrink-0 text-violet" />
                  <span>{control}</span>
                </li>
              ))}
            </ul>

            <p className="mt-6 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
              <strong className="font-semibold text-ink">Good to know. </strong>
              {active.note}
            </p>
          </div>

          <div className="rounded-card bg-white p-5">
            <CapabilityDrawing id={active.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

function CapabilityDrawing({ id }: { id: string }) {
  switch (id) {
    case "moments":
      return <WaveformIllustration />;
    case "clips":
      return <TimelineCutIllustration />;
    case "captions":
      return <CaptionsIllustration />;
    case "reframe":
      return <ReframeIllustration />;
    case "aspect":
      return <DevicesIllustration />;
    default:
      return <PipelineIllustration />;
  }
}
