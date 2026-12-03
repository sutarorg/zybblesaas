"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { Grid, Layers, Search, Sort } from "@/components/ui/Icons";

/**
 * List controls: search, filters, sort and an optional view switch.
 *
 * All of it is wired to local state and reported upward. Nothing is
 * disabled: a control the user cannot operate teaches them the product is
 * broken. With no records to filter, the controls still work — they just
 * filter an empty set, which is the honest behaviour.
 */

export type ToolbarFilter = {
  id: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
};

const selectClass =
  "h-10 w-full appearance-none rounded-control border border-line bg-white pl-3 pr-9 text-base text-ink " +
  "transition-colors duration-150 hover:border-line-strong " +
  "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

const chevronStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23706d83' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m3.5 6 4.5 4.5L12.5 6'/%3E%3C/svg%3E\")",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 0.65rem center",
  backgroundSize: "16px",
};

export function Toolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search",
  filters = [],
  sort,
  view,
  resultLabel,
}: {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ToolbarFilter[];
  sort?: ToolbarFilter;
  view?: { value: "grid" | "list"; onChange: (value: "grid" | "list") => void };
  resultLabel?: string;
}) {
  const id = useId();

  return (
    <div className="mb-5 flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1 sm:max-w-[22rem]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            id={`${id}-search`}
            data-toolbar-search
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-10 w-full rounded-control border border-line bg-white pl-9 pr-3 text-base text-ink transition-colors duration-150 hover:border-line-strong placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          />
        </div>

        {view ? (
          <div className="ml-auto flex shrink-0 rounded-control border border-line bg-white p-0.5">
            {(["grid", "list"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => view.onChange(mode)}
                aria-pressed={view.value === mode}
                className={cn(
                  "flex h-9 items-center gap-1.5 rounded-[7px] px-3 text-sm font-medium transition-colors duration-150",
                  view.value === mode
                    ? "bg-violet-light text-violet"
                    : "text-body hover:text-ink",
                )}
              >
                {mode === "grid" ? (
                  <Grid className="size-3.5" />
                ) : (
                  <Layers className="size-3.5" />
                )}
                <span className="capitalize">{mode}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {filters.length > 0 || sort ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          {filters.map((filter) => (
            <div key={filter.id} className="min-w-0 flex-1 sm:max-w-[13rem]">
              <label
                htmlFor={`${id}-${filter.id}`}
                className="mb-1 block text-xs font-medium text-muted"
              >
                {filter.label}
              </label>
              <select
                id={`${id}-${filter.id}`}
                value={filter.value}
                onChange={(event) => filter.onChange(event.target.value)}
                className={selectClass}
                style={chevronStyle}
              >
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {sort ? (
            <div className="min-w-0 flex-1 sm:ml-auto sm:max-w-[13rem]">
              <label
                htmlFor={`${id}-${sort.id}`}
                className="mb-1 flex items-center gap-1 text-xs font-medium text-muted"
              >
                <Sort className="size-3" />
                {sort.label}
              </label>
              <select
                id={`${id}-${sort.id}`}
                value={sort.value}
                onChange={(event) => sort.onChange(event.target.value)}
                className={selectClass}
                style={chevronStyle}
              >
                {sort.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
      ) : null}

      {resultLabel ? (
        <p aria-live="polite" className="text-sm text-muted">
          {resultLabel}
        </p>
      ) : null}
    </div>
  );
}
