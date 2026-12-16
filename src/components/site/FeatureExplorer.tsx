"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Capability } from "@/content/pages/features";
import { Check, ChevronDown } from "@/components/ui/Icons";
import { ExperienceFigure } from "./figures";

/**
 * The six experiences on /features.
 *
 * A list of the six, one open at a time, with a figure that stays beside the
 * list on a wide screen and sits inside the open entry on a phone. The
 * reader moves through the list rather than through six stacked sections, so
 * the settings table that follows can be the place the detail lives.
 */
export function FeatureExplorer({ items }: { items: Capability[] }) {
  const [activeId, setActiveId] = useState(items[0].id);
  const active = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-start lg:gap-12">
      <ol className="border-b border-line">
        {items.map((item, index) => {
          const open = item.id === active.id;
          const panelId = `experience-${item.id}`;
          return (
            <li key={item.id} className="border-t border-line">
              <h3>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setActiveId(item.id)}
                  className="group flex w-full items-start gap-4 py-5 text-left sm:gap-6"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 text-sm font-semibold tabular-nums",
                      open ? "text-violet" : "text-muted",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-xl font-semibold transition-colors duration-150 sm:text-2xl",
                        open ? "text-ink" : "text-body group-hover:text-ink",
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="mt-1 block text-base leading-snug text-muted">
                      {item.headline}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 size-5 shrink-0 text-muted transition-transform duration-200",
                      open && "rotate-180 text-violet",
                    )}
                  />
                </button>
              </h3>

              <div id={panelId} hidden={!open} className="pb-7 sm:pl-10">
                <div className="mb-5 rounded-card bg-white p-4 lg:hidden">
                  <ExperienceFigure id={item.id} />
                </div>
                <p className="max-w-measure text-base leading-relaxed text-body">
                  {item.body}
                </p>
                <h4 className="mt-5 text-sm font-semibold text-ink">
                  What you control
                </h4>
                <ul className="mt-2.5 flex flex-col gap-2">
                  {item.controls.map((control) => (
                    <li
                      key={control}
                      className="flex items-start gap-2.5 text-base text-body"
                    >
                      <Check className="mt-1 size-3.5 shrink-0 text-violet" />
                      <span>{control}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 max-w-measure border-l-2 border-line-strong pl-4 text-sm leading-relaxed text-muted">
                  {item.note}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="hidden lg:sticky lg:top-28 lg:block">
        <div className="rounded-tile bg-surface p-6">
          <div className="rounded-card bg-white p-5">
            <ExperienceFigure id={active.id} />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {active.label}. {active.headline}
          </p>
        </div>
      </div>
    </div>
  );
}
