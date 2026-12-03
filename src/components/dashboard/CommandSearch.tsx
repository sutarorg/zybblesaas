"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { SEARCH_TARGETS } from "@/content/dashboard-nav";
import { Search } from "@/components/ui/Icons";

/**
 * ⌘K / Ctrl-K navigation palette.
 *
 * Searches destinations only. It does not pretend to search projects, clips
 * or generations, because there is no record store to search yet — a palette
 * that returns nothing for every query would read as broken. Phase 6 adds
 * record results alongside these.
 *
 * Built on a native `<dialog>`: focus trapping and Escape come for free.
 */
export function CommandSearch({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return SEARCH_TARGETS;
    return SEARCH_TARGETS.filter((target) =>
      `${target.label} ${target.group}`.toLowerCase().includes(needle),
    );
  }, [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery("");
      setCursor(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      aria-label="Search and navigate"
      className="m-0 mx-auto mt-[12vh] w-[min(92vw,34rem)] rounded-panel border border-line bg-white p-0 shadow-float backdrop:bg-ink/45 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-2.5 border-b border-line px-4">
        <Search className="size-4 shrink-0 text-muted" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCursor(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setCursor((c) => Math.min(c + 1, results.length - 1));
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setCursor((c) => Math.max(c - 1, 0));
            }
            if (event.key === "Enter" && results[cursor]) {
              event.preventDefault();
              go(results[cursor].href);
            }
          }}
          placeholder="Go to…"
          aria-label="Search destinations"
          aria-controls="command-results"
          className="h-14 w-full bg-transparent text-md text-ink outline-none placeholder:text-muted"
        />
        <kbd className="shrink-0 rounded-[5px] border border-line bg-surface px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted">
          Esc
        </kbd>
      </div>

      <div id="command-results" className="max-h-[52vh] overflow-y-auto p-2">
        {results.length === 0 ? (
          <p className="px-3 py-6 text-center text-base text-body">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {results.map((target, index) => (
              <li key={target.href + target.label}>
                <button
                  type="button"
                  onClick={() => go(target.href)}
                  onMouseEnter={() => setCursor(index)}
                  className={cn(
                    "flex h-11 w-full items-center gap-3 rounded-control px-3 text-left text-base transition-colors duration-100",
                    index === cursor
                      ? "bg-violet-light text-ink"
                      : "text-body hover:bg-surface",
                  )}
                >
                  <span className="flex-1 truncate font-medium">
                    {target.label}
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {target.group}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="border-t border-line px-4 py-2.5 text-xs text-muted">
        Searching destinations. Project, generation and clip search arrives
        with the data layer.
      </p>
    </dialog>
  );
}
