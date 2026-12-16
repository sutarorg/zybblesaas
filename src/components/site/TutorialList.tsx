"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Tutorial } from "@/content/pages/tutorials";
import { Check, ChevronDown } from "@/components/ui/Icons";

/**
 * The tutorial reader.
 *
 * Steps can be ticked off as they are done, which makes the page usable with
 * a recording open in another tab. Progress is kept per tutorial for as long
 * as the page is open — nothing is stored.
 *
 * On a phone the selector is a disclosure: closed, it is one line, so the
 * instructions start near the top of the screen instead of below a list of
 * seven titles.
 */
export function TutorialList({ tutorials }: { tutorials: Tutorial[] }) {
  const [activeId, setActiveId] = useState(tutorials[0].id);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const active = tutorials.find((tutorial) => tutorial.id === activeId) ?? tutorials[0];
  const activeIndex = tutorials.findIndex((tutorial) => tutorial.id === active.id);

  const completed = active.steps.filter((step) => done[`${active.id}:${step.title}`]).length;
  const progress = Math.round((completed / active.steps.length) * 100);

  function toggle(stepTitle: string) {
    const key = `${active.id}:${stepTitle}`;
    setDone((current) => ({ ...current, [key]: !current[key] }));
  }

  function select(id: string) {
    setActiveId(id);
    setPickerOpen(false);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-14">
      {/* Phone: one line, opening into the list. */}
      <div className="lg:hidden">
        <button
          type="button"
          aria-expanded={pickerOpen}
          aria-controls="tutorial-picker"
          onClick={() => setPickerOpen((open) => !open)}
          className="flex min-h-12 w-full items-center justify-between gap-4 rounded-control border border-line bg-white px-4 text-left"
        >
          <span className="min-w-0">
            <span className="block text-xs text-muted">
              Tutorial {activeIndex + 1} of {tutorials.length}
            </span>
            <span className="block truncate text-base font-semibold text-ink">
              {active.title}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-5 shrink-0 text-muted transition-transform duration-200",
              pickerOpen && "rotate-180",
            )}
          />
        </button>
        <ol id="tutorial-picker" hidden={!pickerOpen} className="mt-2 flex flex-col gap-1">
          {tutorials.map((tutorial, index) => {
            const selected = tutorial.id === active.id;
            return (
              <li key={tutorial.id}>
                <button
                  type="button"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => select(tutorial.id)}
                  className={cn(
                    "flex min-h-11 w-full items-center gap-3 rounded-control px-4 text-left text-base transition-colors duration-150",
                    selected
                      ? "bg-violet font-medium text-white"
                      : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  <span className="text-sm tabular-nums opacity-70">{index + 1}</span>
                  {tutorial.title}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Desktop: the rail, with progress on each. */}
      <ol className="hidden lg:sticky lg:top-28 lg:flex lg:flex-col lg:gap-1">
        {tutorials.map((tutorial, index) => {
          const selected = tutorial.id === active.id;
          const tutorialDone = tutorial.steps.filter(
            (step) => done[`${tutorial.id}:${step.title}`],
          ).length;
          return (
            <li key={tutorial.id}>
              <button
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => select(tutorial.id)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-control px-3 py-3 text-left transition-colors duration-150",
                  selected
                    ? "bg-violet text-white"
                    : "text-body hover:bg-surface hover:text-ink",
                )}
              >
                <span className="mt-0.5 text-sm tabular-nums opacity-70">{index + 1}</span>
                <span className="min-w-0 flex-1 text-base leading-snug font-medium">
                  {tutorial.title}
                </span>
                {tutorialDone > 0 ? (
                  <span
                    className={cn(
                      "mt-0.5 shrink-0 text-xs tabular-nums",
                      selected ? "text-white/80" : "text-muted",
                    )}
                  >
                    {tutorialDone}/{tutorial.steps.length}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>

      <article>
        <header>
          <p className="text-sm font-semibold text-violet">
            Tutorial {activeIndex + 1} of {tutorials.length}
          </p>
          <h3 className="text-subsection mt-3 text-ink">{active.title}</h3>
          <p className="mt-3 max-w-measure text-base leading-relaxed text-body">
            {active.summary}
          </p>
          <p className="mt-5 max-w-measure border-l-2 border-violet pl-4 text-base leading-relaxed text-body">
            <strong className="font-semibold text-ink">You will end up with: </strong>
            {active.outcome}
          </p>
        </header>

        <div className="mt-7">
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

        <ol className="mt-7 border-b border-line">
          {active.steps.map((step, index) => {
            const checked = Boolean(done[`${active.id}:${step.title}`]);
            return (
              <li key={step.title} className="border-t border-line">
                <div className="flex gap-4 py-5 sm:gap-5">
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
                      <span className="mr-2 tabular-nums text-muted">{index + 1}.</span>
                      {step.title}
                    </h4>
                    <p className="mt-1.5 max-w-measure text-base leading-relaxed text-body">
                      {step.body}
                    </p>
                    {step.note ? (
                      <p className="mt-3 max-w-measure border-l-2 border-warning pl-3 text-sm leading-relaxed text-muted">
                        {step.note}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              const next = tutorials[activeIndex + 1];
              if (next) setActiveId(next.id);
            }}
            disabled={active.id === tutorials[tutorials.length - 1].id}
            className="inline-flex h-11 items-center justify-center rounded-control bg-violet px-4 text-base font-semibold text-white transition-colors duration-150 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-45"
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
            className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-4 text-base font-semibold text-ink transition-colors duration-150 hover:bg-surface"
          >
            Reset this tutorial
          </button>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-muted">
          If a step does not go as described, the{" "}
          <Link href="/help-center" className="zy-link">
            Help Center
          </Link>{" "}
          has the fixes for the problems that come up most often, and{" "}
          <Link href="/contact" className="zy-link">
            contact
          </Link>{" "}
          reaches a person.
        </p>
      </article>
    </div>
  );
}
