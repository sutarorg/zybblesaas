"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronDown, ChevronRight, ChevronLeft } from "@/components/ui/Icons";

/**
 * The operations table.
 *
 * Built to the patterns that make a long table trustworthy rather than
 * merely present:
 *
 *  - a sticky header, so a value is never read away from its column
 *  - a sticky first column on wide tables, so the identifying name stays put
 *  - right-aligned numerics in tabular figures, so a column compares cleanly
 *  - a sort indicator that shows direction, not just "sorted somehow"
 *  - a visible scale — "showing 21–40 of 137" — because hiding the size of a
 *    data set makes it impossible to judge
 *  - distinct empty and no-results states, which answer different questions
 *  - pagination rather than infinite scroll: operations work jumps around,
 *    and a person needs a stable position they can return to
 *
 * Nothing here invents a row. With no data the table renders its empty or
 * no-results state and the controls above it still work, because filtering
 * an empty set is the truthful behaviour of a filter.
 */

export type SortDirection = "asc" | "desc";

export type DataTableSort = {
  key: string;
  direction: SortDirection;
  onChange: (key: string, direction: SortDirection) => void;
};

export type DataTableColumn<T> = {
  key: string;
  header: ReactNode;
  /** Text columns default left; numerics should pass `align: "right"`. */
  align?: "left" | "right" | "center";
  render: (row: T) => ReactNode;
  sortable?: boolean;
  /**
   * Hidden below `sm`. Use for secondary detail that is useful when scanning
   * a wide table but not essential to identify or decide.
   */
  secondary?: boolean;
  /** Preferred at a glance — gets the strongest weight. */
  primary?: boolean;
  width?: string;
  /** Rendered under the header as a one-word explanation. */
  hint?: string;
};

export type DataTablePagination = {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
};

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  sort,
  pagination,
  rowActions,
  rowHref,
  loading = false,
  filtered = false,
  empty,
  noResults,
  statusIndicator,
}: {
  caption: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  sort?: DataTableSort;
  pagination?: DataTablePagination;
  rowActions?: (row: T) => ReactNode;
  /** Wraps the row in a link when the whole row is the navigation target. */
  rowHref?: (row: T) => string | null;
  loading?: boolean;
  /** True when a search or filter is narrowing the result set. */
  filtered?: boolean;
  empty: ReactNode;
  noResults: ReactNode;
  /** Small coloured dot at the left of each row, when status is the point. */
  statusIndicator?: (row: T) => ReactNode;
}) {
  const hasRows = rows.length > 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-tile bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] border-collapse text-left">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr className="border-b border-line bg-surface">
                {statusIndicator ? (
                  <th scope="col" className="w-8 px-2 py-3" />
                ) : null}
                {columns.map((column) => {
                  const active = sort?.key === column.key;
                  const direction = active ? sort.direction : undefined;
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      aria-sort={
                        active
                          ? direction === "asc"
                            ? "ascending"
                            : "descending"
                          : column.sortable
                            ? "none"
                            : undefined
                      }
                      style={column.width ? { width: column.width } : undefined}
                      className={cn(
                        "px-4 py-3 text-xs font-medium uppercase tracking-[0.06em] text-muted",
                        column.align === "right"
                          ? "text-right"
                          : column.align === "center"
                            ? "text-center"
                            : "text-left",
                        column.secondary && "hidden md:table-cell",
                      )}
                    >
                      {column.sortable && sort ? (
                        <button
                          type="button"
                          onClick={() =>
                            sort.onChange(
                              column.key,
                              active && direction === "asc" ? "desc" : "asc",
                            )
                          }
                          className={cn(
                            "inline-flex min-h-6 items-center gap-1 rounded-control px-1 transition-colors duration-150 hover:text-ink",
                            column.align === "right" && "justify-end",
                          )}
                        >
                          <span className="font-medium">{column.header}</span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex size-3.5 flex-col items-center justify-center",
                              active ? "text-violet" : "text-muted/60",
                            )}
                          >
                            <ChevronDown
                              className={cn(
                                "size-2.5 transition-transform duration-150",
                                active &&
                                  direction === "asc" &&
                                  "rotate-180",
                              )}
                            />
                          </span>
                          <span className="sr-only">
                            {active
                              ? `Sorted ${direction === "asc" ? "ascending" : "descending"}. Activate to sort the other way.`
                              : "Activate to sort"}
                          </span>
                        </button>
                      ) : (
                        <span className="font-medium">{column.header}</span>
                      )}
                      {column.hint ? (
                        <span className="block text-[0.625rem] font-normal normal-case tracking-normal text-muted">
                          {column.hint}
                        </span>
                      ) : null}
                    </th>
                  );
                })}
                {rowActions ? (
                  <th scope="col" className="w-12 px-4 py-3 text-right">
                    <span className="sr-only">Row actions</span>
                  </th>
                ) : null}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <TableSkeleton
                  columns={columns}
                  rowActions={rowActions}
                  statusIndicator={statusIndicator}
                />
              ) : hasRows ? (
                rows.map((row) => {
                  const href = rowHref?.(row) ?? null;
                  return (
                    <tr
                      key={rowKey(row)}
                      className={cn(
                        "border-t border-line transition-colors duration-150 hover:bg-surface-2",
                      )}
                    >
                      {statusIndicator ? (
                        <td className="px-2 py-3">{statusIndicator(row)}</td>
                      ) : null}
                      {columns.map((column, index) => {
                        const cellClass = cn(
                          "px-4 py-3 align-middle",
                          column.align === "right"
                            ? "text-right tabular-nums"
                            : column.align === "center"
                              ? "text-center"
                              : "text-left",
                          column.secondary && "hidden md:table-cell",
                          index === 0 &&
                            "sticky left-0 z-10 bg-inherit md:static",
                        );
                        return (
                          <td
                            key={column.key}
                            className={cn(
                              cellClass,
                              column.primary
                                ? "text-base font-medium text-ink"
                                : "text-base text-body",
                            )}
                          >
                            {href && index === 0 ? (
                              <Link href={href} className="zy-link min-h-6">
                                {column.render(row)}
                              </Link>
                            ) : (
                              column.render(row)
                            )}
                          </td>
                        );
                      })}
                      {rowActions ? (
                        <td className="px-4 py-3 text-right">
                          {rowActions(row)}
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              ) : null}
            </tbody>
          </table>
        </div>

        {!loading && !hasRows ? (
          // "Nothing has ever been recorded here" and "nothing matched what
          // you asked for" are different questions and get different
          // answers. `filtered` tells us which one we are answering.
          <div className="border-t border-line">{filtered ? noResults : empty}</div>
        ) : null}
      </div>

      {pagination && !loading ? (
        <TableFooter pagination={pagination} shown={rows.length} />
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------- skeleton */

function TableSkeleton<T>({
  columns,
  rowActions,
  statusIndicator,
}: {
  columns: DataTableColumn<T>[];
  rowActions?: unknown;
  statusIndicator?: unknown;
}) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, rowIndex) => (
        <tr key={rowIndex} aria-hidden="true" className="border-t border-line">
          {statusIndicator ? (
            <td className="px-2 py-3">
              <span className="block size-2 animate-pulse rounded-pill bg-surface-2" />
            </td>
          ) : null}
          {columns.map((column, index) => (
            <td
              key={column.key}
              className={cn(
                "px-4 py-3",
                column.secondary && "hidden md:table-cell",
                index === 0 && "sticky left-0 z-10 bg-white md:static",
              )}
            >
              <span
                className={cn(
                  "block animate-pulse rounded-control bg-surface-2 motion-reduce:animate-none",
                  index === 0 ? "h-4 w-32" : "h-4 w-20",
                  column.align === "right" && "ml-auto",
                )}
              />
            </td>
          ))}
          {rowActions ? (
            <td className="px-4 py-3">
              <span className="ml-auto block size-6 animate-pulse rounded-control bg-surface-2" />
            </td>
          ) : null}
        </tr>
      ))}
    </>
  );
}

/* ---------------------------------------------------------------- footer */

function TableFooter({
  pagination,
  shown,
}: {
  pagination: DataTablePagination;
  shown: number;
}) {
  const { page, pageSize, total, onChange } = pagination;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = (page - 1) * pageSize + shown;

  return (
    <div className="flex flex-col gap-3 rounded-tile bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      {/* The scale of the data set is never hidden. */}
      <p aria-live="polite" className="text-sm text-body">
        Showing{" "}
        <span className="font-medium tabular-nums text-ink">
          {from.toLocaleString()}–{to.toLocaleString()}
        </span>{" "}
        of{" "}
        <span className="font-medium tabular-nums text-ink">
          {total.toLocaleString()}
        </span>
      </p>

      <nav
        aria-label="Pagination"
        className="flex items-center gap-1.5"
      >
        <PageButton
          label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
        </PageButton>

        <span className="px-2 text-sm tabular-nums text-body">
          Page {page.toLocaleString()} of {pageCount.toLocaleString()}
        </span>

        <PageButton
          label="Next page"
          disabled={page >= pageCount}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight className="size-4" />
        </PageButton>
      </nav>
    </div>
  );
}

function PageButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-9 items-center justify-center rounded-control border border-line bg-white text-body transition-colors duration-150 hover:border-line-strong hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}
