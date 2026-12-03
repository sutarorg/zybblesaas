"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * A table of contents that follows the reader.
 *
 * Uses an IntersectionObserver on the headings themselves rather than scroll
 * position, so the highlighted entry is the section actually on screen.
 */
export function TableOfContents({
  items,
  label = "On this page",
}: {
  items: Array<{ id: string; text: string }>;
  label?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: 0 },
    );

    for (const heading of headings) observer.observe(heading);
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label={label} className="rounded-tile bg-surface p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <ol className="mt-3 flex flex-col gap-1">
        {items.map((item, index) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={cn(
                  "flex gap-2.5 rounded-control px-2.5 py-2 text-sm leading-snug transition-colors duration-150",
                  active ? "bg-white font-medium text-ink" : "text-body hover:text-ink",
                )}
              >
                <span className="w-4 shrink-0 tabular-nums text-muted">{index + 1}</span>
                <span>{item.text}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
