"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A table that is wider than the screen, in a box of its own.
 *
 * The box scrolls sideways; the page does not. A soft white edge on the right
 * shows that there is more to the right, and goes away once the reader has
 * reached the end, so it never sits over the last column.
 *
 * The box is a labelled, focusable region, so a keyboard can scroll it too.
 */
export function ScrollTable({
  children,
  label,
  className,
}: {
  children: ReactNode;
  /** What the table is, for the region label. */
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;

    const update = () => {
      setMore(box.scrollLeft < box.scrollWidth - box.clientWidth - 1);
    };
    update();

    box.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => {
      box.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={ref}
        className={cn("overflow-x-auto rounded-tile bg-white", className)}
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        {children}
      </div>
      {more ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 rounded-r-tile bg-gradient-to-l from-white via-white/70 to-transparent"
        />
      ) : null}
    </div>
  );
}
