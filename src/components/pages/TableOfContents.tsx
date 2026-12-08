"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ChevronRight } from "@/components/ui/Icons";

/**
 * A table of contents that follows the reader.
 *
 * Uses an IntersectionObserver on the headings themselves rather than scroll
 * position, so the highlighted entry is the section actually on screen.
 *
 * Two renderings of the same list, because the right one differs by width:
 *   - below `lg` it is a disclosure, closed, so a ten-item list does not push
 *     the article a screen and a half down a phone;
 *   - from `lg` it is the sticky rail beside the text, always open.
 * Only one of the two is ever displayed, so a screen reader sees one list.
 */
export function TableOfContents({
  items,
  label = "On this page",
}: {
  items: Array<{ id: string; text: string }>;
  label?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);
  const disclosure = useRef<HTMLDetailsElement>(null);

  // Picking a section on a phone should land on the section. Leaving the
  // disclosure open would put the whole list between the reader and the
  // heading they asked for. The browser scrolls after this handler runs, so
  // it measures the target with the list already closed.
  const closeOnPick = (event: React.MouseEvent<HTMLElement>) => {
    const link = (event.target as HTMLElement).closest("a[href^='#']");
    if (link) disclosure.current?.removeAttribute("open");
  };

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

  const entries = items.map((item, index) => {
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
  });

  return (
    <>
      {/* Phone and tablet: a disclosure. */}
      <details ref={disclosure} className="group rounded-tile bg-surface lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 text-base font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <span>{label}</span>
          <span className="flex items-center gap-2 text-sm font-normal text-muted">
            {items.length} sections
            <ChevronRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-open:rotate-90"
            />
          </span>
        </summary>
        <nav aria-label={label} className="px-3 pb-3" onClick={closeOnPick}>
          <ol className="flex flex-col gap-1">{entries}</ol>
        </nav>
      </details>

      {/* Desktop: the rail. */}
      <nav aria-label={label} className="hidden rounded-tile bg-surface p-5 lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
        <ol className="mt-3 flex flex-col gap-1">{entries}</ol>
      </nav>
    </>
  );
}
