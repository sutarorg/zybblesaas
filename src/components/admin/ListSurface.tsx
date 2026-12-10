"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { Query } from "@/lib/dashboard/types";
import type { Page } from "@/lib/admin/types";
import {
  applyListQuery,
  type ListSpec,
  type SortDirection,
} from "@/lib/admin/list";
import {
  DataTable,
  type DataTableColumn,
  type DataTableSort,
} from "./DataTable";
import { NoResultsState } from "./Primitives";
import { Toolbar, type ToolbarFilter } from "@/components/dashboard/Toolbar";
import { UnavailableState } from "@/components/dashboard/Primitives";

export type SortOption = {
  value: string;
  label: string;
  /** The order this option means. Defaults to descending. */
  direction?: SortDirection;
};

const PAGE_SIZE = 20;

/**
 * A table with a toolbar that actually does something.
 *
 * Search, every filter, the sort and the page are applied here, over the
 * records the server sent. The server read is bounded (see
 * `lib/admin/data.ts`), so when there are more records in the database than
 * were loaded the surface says so: a search that cannot see the older
 * records must never look like a search that found nothing.
 */
export function ListSurface<T>({
  caption,
  columns,
  query,
  rowKey,
  search,
  filters = [],
  sort,
  spec,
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
  sort?: { options: SortOption[]; initial?: string };
  spec: ListSpec<T>;
  rowActions?: (row: T) => ReactNode;
  rowHref?: (row: T) => string | null;
  statusIndicator?: (row: T) => ReactNode;
  empty: ReactNode;
  noun?: string;
  toolbarExtra?: ReactNode;
}) {
  const [page, setPage] = useState(1);
  const [sortState, setSortState] = useState<{ key: string; dir: SortDirection }>(() => {
    const key = sort?.initial ?? sort?.options[0]?.value ?? "";
    const option = sort?.options.find((entry) => entry.value === key);
    return { key, dir: option?.direction ?? "desc" };
  });

  const ready = query.state === "ready";
  const loading = query.state === "loading";

  const result = useMemo(() => {
    if (query.state !== "ready") {
      return { rows: [] as T[], total: 0, page: 1, pageCount: 1 };
    }
    return applyListQuery(
      query.data.items,
      {
        search: search?.value ?? "",
        filters: Object.fromEntries(filters.map((filter) => [filter.id, filter.value])),
        sortKey: sortState.key,
        direction: sortState.dir,
        page,
        pageSize: PAGE_SIZE,
      },
      spec,
    );
  }, [query, search?.value, filters, sortState, page, spec]);

  const sortSpec: DataTableSort | undefined = sort
    ? {
        key: sortState.key,
        direction: sortState.dir,
        onChange: (key, direction) => {
          setSortState({ key, dir: direction });
          setPage(1);
        },
      }
    : undefined;

  const filterActive =
    Boolean(search?.value.trim()) ||
    filters.some((filter) => filter.value !== "all" && filter.value !== "");

  const clearAll = () => {
    search?.onChange("");
    for (const filter of filters) filter.onChange("all");
    setPage(1);
  };

  const loaded = ready ? query.data.items.length : 0;
  const inSource = ready ? query.data.total : 0;
  const truncated = ready && query.data.truncated;

  // A column header can sort by a key the dropdown does not offer; the
  // dropdown then shows that column rather than silently claiming another.
  const sortOptions: SortOption[] = useMemo(() => {
    if (!sort) return [];
    if (sort.options.some((option) => option.value === sortState.key)) return sort.options;
    const header = columns.find((column) => column.key === sortState.key)?.header;
    const label = typeof header === "string" ? header : sortState.key;
    return [{ value: sortState.key, label: `By ${label}` }, ...sort.options];
  }, [sort, sortState.key, columns]);

  const resultLabel = ready
    ? filterActive
      ? `${result.total.toLocaleString()} of ${loaded.toLocaleString()} ${noun} match`
      : truncated
        ? `${loaded.toLocaleString()} of ${inSource.toLocaleString()} ${noun}`
        : `${loaded.toLocaleString()} ${noun}`
    : loading
      ? `Loading ${noun}…`
      : undefined;

  return (
    <>
      {search || filters.length > 0 || sort ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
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
                        options: sortOptions,
                        value: sortState.key,
                        onChange: (value) => {
                          const option = sort.options.find((entry) => entry.value === value);
                          setSortState({ key: value, dir: option?.direction ?? "desc" });
                          setPage(1);
                        },
                      }
                    : undefined
                }
              resultLabel={resultLabel}
            />
          </div>
          {toolbarExtra ? <div className="shrink-0">{toolbarExtra}</div> : null}
        </div>
      ) : null}

      {truncated ? (
        <p className="mb-3 rounded-control bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-body">
          This list holds the {loaded.toLocaleString()} most recent of{" "}
          {inSource.toLocaleString()} {noun}. Search and filters run over those{" "}
          {loaded.toLocaleString()}, so an older record will not be found here.
        </p>
      ) : null}

      {query.state === "unavailable" ? (
        <UnavailableState
          inset
          title={`No ${noun} to show.`}
          description="This panel reads from the operational database, and the read did not happen."
          reason={query.reason}
        />
      ) : query.state === "error" ? (
        <div
          role="alert"
          className="rounded-tile bg-error-soft px-6 py-10 text-center"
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
          rows={result.rows}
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
            loading
              ? undefined
              : {
                  page: result.page,
                  pageSize: PAGE_SIZE,
                  total: result.total,
                  onChange: setPage,
                }
          }
        />
      )}
    </>
  );
}
