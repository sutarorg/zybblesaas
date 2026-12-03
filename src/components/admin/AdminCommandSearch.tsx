"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { ADMIN_SEARCH_TARGETS } from "@/content/admin-nav";
import { Search, ChevronRight, Alert } from "@/components/ui/Icons";

/**
 * ⌘K palette for the administration panel.
 *
 * Surfaces only. Record search — "jump to this customer, this payment id,
 * this provider job" — needs the data layer, so the footer says that plainly
 * rather than offering a search box that cannot find anything. A search that
 * silently returns nothing teaches an operator that the record does not
 * exist, which is a worse outcome than not offering the search.
 */
export function AdminCommandSearch({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery("");
      setActive(0);
      dialog.showModal();
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const needle = query.trim().toLowerCase();
  const results = ADMIN_SEARCH_TARGETS.filter((target) =>
    needle ? target.label.toLowerCase().includes(needle) : true,
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => Math.min(current + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = results[active];
      if (target) {
        onClose();
        window.location.assign(target.href);
      }
    }
  };

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      aria-label="Search administration"
      className="m-0 max-h-full max-w-full bg-transparent p-0 backdrop:bg-ink/45"
    >
      <div className="mx-auto mt-[12vh] w-[min(92vw,36rem)] overflow-hidden rounded-panel border border-line bg-white shadow-float">
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <Search className="size-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a section…"
            aria-label="Jump to a section"
            className="h-14 w-full bg-transparent text-base text-ink outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-control border border-line px-2 py-1 text-xs text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
          >
            Esc
          </button>
        </div>

        <ul className="max-h-[22rem] overflow-y-auto p-2">
          {results.length === 0 ? (
            <li className="px-3 py-8 text-center">
              <p className="text-base text-ink">No section matches that.</p>
              <p className="mt-1 text-sm text-muted">
                Try &quot;users&quot;, &quot;payments&quot; or
                &quot;webhooks&quot;.
              </p>
            </li>
          ) : (
            results.map((target, index) => (
              <li key={`${target.href}-${target.label}`}>
                <Link
                  href={target.href}
                  onClick={onClose}
                  onMouseEnter={() => setActive(index)}
                  className={cn(
                    "flex items-center gap-3 rounded-control px-3 py-2.5 transition-colors duration-150",
                    index === active ? "bg-violet-light" : "hover:bg-surface",
                  )}
                >
                  <span className="flex-1 text-base text-ink">
                    {target.label}
                  </span>
                  <span className="text-xs text-muted">{target.group}</span>
                  <ChevronRight className="size-3.5 text-muted" />
                </Link>
              </li>
            ))
          )}
        </ul>

        <div className="flex items-start gap-2 border-t border-line bg-surface px-4 py-3">
          <Alert className="mt-0.5 size-3.5 shrink-0 text-muted" />
          <p className="text-xs leading-relaxed text-muted">
            Surface search only. Searching inside records — customers, payment
            references, provider job ids — arrives with the data layer.
          </p>
        </div>
      </div>
    </dialog>
  );
}
