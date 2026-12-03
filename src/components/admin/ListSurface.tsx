"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { Query } from "@/lib/dashboard/types";
import type { Page } from "@/lib/admin/types";
import {
  DataTable,
  type DataTableColumn,
  type DataTableSort,
} from "./DataTable";
import { NoResultsState, TableEmptyState } from "./Primitives";
import { Toolbar, type ToolbarFilter } from "@/components/dashboard/Toolbar";
import { UnavailableState, SkeletonRows } from "@/components/dashboard/Primitives";

/**
 * The standard administration list surface.
 *
 * Every operations table in this application goes through here: search,
 * filters, sort, pagination, loading, empty, no-results and unavailable all
 * behave identically on every page. A table that looks and acts the same way
 * as the one before it is what makes an operator fast.
 *
 * The `unavailable` branch is the important one. When the data source cannot
 * be reached, this renders `UnavailableState` rather than the empty state —
 * a page must never imply "you have none of these" when the truth is "we
 * cannot look". That distinction is the whole reason `Query<T>` carries
 * `unavailable` alongside `empty`.
 */
export function ListSurface<T>({
  caption,
  columns,
  query,
  rowKey,
  search,
  filters = [],
  sort,
  rowActions,
  rowHref,
  statusIndicator,
  empty,
  noun = "records",
  toolbarExtra,
}: {
  caption: string;
  columns: DataTableColumn<T>[];
  query: Query<Page<T>>;
  rowKey: (row: T) => string;
  search?: { placeholder: string; value: string; onChange: (v: string) => void };
  filters?: ToolbarFilter[];
  sort?: { options: Array<{ value: string; label: string }>; value: string; onChange: (v: string) => void };
  rowActions?: (row: T) => ReactNode;
  rowHref?: (row: T) => string | null;
  statusIndicator?: (row: T) => ReactNode;
  empty: ReactNode;
  noun?: string;
  /** Rendered beside the toolbar result count, for a page-level action. */
  toolbarExtra?: ReactNode;
}) {
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // Sort is declarative at the column level; the direction is held here so a
  // click on a header updates the indicator immediately, as it must.
  const [sortState, setSortState] = useState<{ key: string; dir: "asc" | "desc" }>(
    { key: sort?.value ?? "", dir: "desc" },
  );

  const sortSpec: DataTableSort | undefined = useMemo(() => {
    if (!sort) return undefined;
    return {
      key: sortState.key,
      direction: sortState.dir,
      onChange: (key, direction) => {
        setSortState({ key, dir: direction });
        sort.onChange(key);
        setPage(1);
      },
    };
  }, [sort, sortState]);

  const loading = query.state === "loading";
  const ready = query.state === "ready";
  const rows = ready ? query.data.items : [];
  const total = ready ? query.data.total : 0;

  const filterActive =
    Boolean(search?.value.trim()) ||
    filters.some((filter) => filter.value !== "all" && filter.value !== "") ||
    Boolean(sort?.value);

  const clearAll = () => {
    search?.onChange("");
    for (const filter of filters) filter.onChange("all");
    setPage(1);
  };

  return (
    <>
      {search || filters.length > 0 || sort ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <Toolbar
                searchValue={search?.value ?? ""}
                onSearchChange={(value) => {
                  search?.onChange(value);
                  setPage(1);
                }}
                searchPlaceholder={search?.placeholder ?? "Search"}
                filters={filters}
                sort={
                  sort
                    ? {
                        id: "sort",
                        label: "Sort by",
                        options: sort.options,
                        value: sortState.key || sort.value,
                        onChange: (value) => {
                          setSortState((current) => ({
                            key: value,
                            dir: current.dir,
                          }));
                          sort.onChange(value);
                          setPage(1);
                        },
                      }
                    : undefined
                }
                resultLabel={
                  ready
                    ? `${rows.length.toLocaleString()} of ${total.toLocaleString()} ${noun}`
                    : loading
                      ? `Loading ${noun}…`
                      : undefined
                }
              />
            </div>
            {toolbarExtra ? (
              <div className="shrink-0 sm:self-start">{toolbarExtra}</div>
            ) : null}
          </div>
        </div>
      ) : null}

      {query.state === "unavailable" ? (
        <UnavailableState
          title={`No ${noun} to show.`}
          description="This panel reads from the operational database, which is not connected in this build."
          reason={query.reason}
        />
      ) : query.state === "error" ? (
        <div
          role="alert"
          className="rounded-panel border border-error/30 bg-error-soft px-6 py-10 text-center"
        >
          <h3 className="text-subsection text-ink">We couldn&apos;t load this</h3>
          <p className="mx-auto mt-2.5 max-w-[52ch] text-base leading-relaxed text-body">
            {query.message}
          </p>
        </div>
      ) : (
        <DataTable
          caption={caption}
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          sort={sortSpec}
          rowActions={rowActions}
          rowHref={rowHref}
          statusIndicator={statusIndicator}
          loading={loading}
          filtered={filterActive}
          empty={empty}
          noResults={<NoResultsState onClear={clearAll} noun={noun} />}
          pagination={
            // The scale is shown even for an empty set: "Showing 0–0 of 0" is
            // the truthful answer to "how much is in here", and hiding it
            // when the table is empty leaves an operator guessing whether the
            // filter is at fault or there is genuinely nothing.
            loading
              ? undefined
              : {
                  page,
                  pageSize,
                  total: ready ? query.data.total : 0,
                  onChange: setPage,
                }
          }
        />
      )}
    </>
  );
}

/** Skeleton matching a wide table with a status column. */
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return <SkeletonRows rows={rows} />;
}

export { TableEmptyState };
