"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Tutorial } from "@/content/pages/tutorials";
import { Check } from "@/components/ui/Icons";

/**
 * The tutorial reader.
 *
 * Steps can be ticked off as they are done, which makes the page usable with
 * a recording open in another tab. Progress is kept per tutorial for as long
 * as the page is open — nothing is stored.
 */
export function TutorialList({ tutorials }: { tutorials: Tutorial[] }) {
  const [activeId, setActiveId] = useState(tutorials[0].id);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const active = tutorials.find((tutorial) => tutorial.id === activeId) ?? tutorials[0];

  const completed = active.steps.filter((step) => done[`${active.id}:${step.title}`]).length;
  const progress = Math.round((completed / active.steps.length) * 100);

  function toggle(stepTitle: string) {
    const key = `${active.id}:${stepTitle}`;
    setDone((current) => ({ ...current, [key]: !current[key] }));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-5">
      {/* All seven on screen at every width — one column on a phone, two on a
          tablet, the vertical rail from `lg`. A sideways strip would hide the
          last four behind a scroll. */}
      <ol className="grid gap-2 sm:grid-cols-2 lg:flex lg:flex-col">
        {tutorials.map((tutorial, index) => {
          const selected = tutorial.id === active.id;
          return (
            <li key={tutorial.id}>
              <button
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => setActiveId(tutorial.id)}
                className={cn(
                  "flex h-full w-full items-start gap-3 rounded-control px-3 py-2.5 text-left transition-colors duration-150 sm:px-4 sm:py-3.5",
                  selected
                    ? "bg-violet text-white"
                    : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill text-xs font-semibold tabular-nums",
                    selected ? "bg-white/20 text-white" : "bg-white text-muted",
                  )}
                >
                  {index + 1}
                </span>
                <span className="text-sm font-medium leading-snug sm:text-base">{tutorial.title}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <article className="rounded-tile bg-surface p-6 sm:p-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
            Tutorial {tutorials.findIndex((tutorial) => tutorial.id === active.id) + 1} of{" "}
            {tutorials.length}
          </p>
          <h3 className="text-subsection mt-3 text-ink">{active.title}</h3>
          <p className="mt-3 max-w-measure text-base leading-relaxed text-body">{active.summary}</p>
          <p className="mt-4 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
            <strong className="font-semibold text-ink">You will end up with: </strong>
            {active.outcome}
          </p>
        </header>

        <div className="mt-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted">
              {completed} of {active.steps.length} steps done
            </span>
            <span className="text-sm font-medium tabular-nums text-ink">{progress}%</span>
          </div>
          <div
            className="mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-surface-2"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tutorial progress"
          >
            <div
              className="h-full rounded-pill bg-violet transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <ol className="mt-6 flex flex-col gap-3">
          {active.steps.map((step, index) => {
            const checked = Boolean(done[`${active.id}:${step.title}`]);
            return (
              <li key={step.title}>
                <div className="flex gap-4 rounded-card bg-white p-5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-label={`Mark step ${index + 1} as done: ${step.title}`}
                    onClick={() => toggle(step.title)}
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-control border transition-colors duration-150",
                      checked
                        ? "border-violet bg-violet text-white"
                        : "border-line-strong bg-white text-transparent hover:border-violet",
                    )}
                  >
                    <Check className="size-4" />
                  </button>
                  <div className="min-w-0">
                    <h4
                      className={cn(
                        "text-lg font-medium text-ink",
                        checked && "text-muted line-through",
                      )}
                    >
                      <span className="mr-2 text-muted tabular-nums">{index + 1}.</span>
                      {step.title}
                    </h4>
                    <p className="mt-1.5 max-w-measure text-base leading-relaxed text-body">
                      {step.body}
                    </p>
                    {step.note ? (
                      <p className="mt-3 max-w-measure border-l-2 border-violet pl-3 text-sm leading-relaxed text-muted">
                        {step.note}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              const index = tutorials.findIndex((tutorial) => tutorial.id === active.id);
              const next = tutorials[index + 1];
              if (next) setActiveId(next.id);
            }}
            disabled={active.id === tutorials[tutorials.length - 1].id}
            className="inline-flex h-10 items-center justify-center rounded-control bg-violet px-4 text-base font-semibold text-white transition-colors duration-150 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-45"
          >
            Next tutorial
          </button>
          <button
            type="button"
            onClick={() => setDone((current) => {
              const next = { ...current };
              for (const step of active.steps) next[`${active.id}:${step.title}`] = false;
              return next;
            })}
            className="inline-flex h-10 items-center justify-center rounded-control border border-line bg-white px-4 text-base font-semibold text-ink transition-colors duration-150 hover:bg-surface"
          >
            Reset this tutorial
          </button>
        </div>
      </article>
    </div>
  );
}
