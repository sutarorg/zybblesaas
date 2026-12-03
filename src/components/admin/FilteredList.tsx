"use client";

import { useState, type ReactNode } from "react";
import type { Query } from "@/lib/dashboard/types";
import type { Page } from "@/lib/admin/types";
import type { DataTableColumn } from "./DataTable";
import { ListSurface } from "./ListSurface";
import type { ToolbarFilter } from "@/components/dashboard/Toolbar";

/**
 * A list page's working state, in one place.
 *
 * Search text, the filter selections, the sort key and the page number all
 * live here so each page declares *what* it filters on and nothing else.
 * Ten list pages with ten copies of the same state is how two of them end up
 * behaving differently for no reason.
 *
 * Changing a filter resets to page 1. Landing on page 7 of a filter that now
 * returns 3 rows is a small thing that makes a table feel broken.
 */
export function FilteredList<T>({
  caption,
  columns,
  query,
  rowKey,
  searchPlaceholder,
  filterConfig = [],
  sortOptions = [],
  defaultSort,
  noun,
  empty,
  rowHref,
  rowActions,
  statusIndicator,
  toolbarExtra,
}: {
  caption: string;
  columns: DataTableColumn<T>[];
  query: Query<Page<T>>;
  rowKey: (row: T) => string;
  searchPlaceholder?: string;
  filterConfig?: Array<{ id: string; label: string; options: Array<{ value: string; label: string }> }>;
  sortOptions?: Array<{ value: string; label: string }>;
  defaultSort?: string;
  noun: string;
  empty: ReactNode;
  rowHref?: (row: T) => string | null;
  rowActions?: (row: T) => ReactNode;
  statusIndicator?: (row: T) => ReactNode;
  toolbarExtra?: ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [sortValue, setSortValue] = useState(defaultSort ?? sortOptions[0]?.value ?? "");
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(filterConfig.map((filter) => [filter.id, "all"])),
  );

  const filters: ToolbarFilter[] = filterConfig.map((filter) => ({
    id: filter.id,
    label: filter.label,
    options: filter.options,
    value: values[filter.id] ?? "all",
    onChange: (value) => {
      setValues((current) => ({ ...current, [filter.id]: value }));
    },
  }));

  return (
    <ListSurface
      caption={caption}
      columns={columns}
      query={query}
      rowKey={rowKey}
      noun={noun}
      search={
        searchPlaceholder
          ? {
              placeholder: searchPlaceholder,
              value: search,
              onChange: setSearch,
            }
          : undefined
      }
      filters={filters}
      sort={
        sortOptions.length > 0
          ? {
              options: sortOptions,
              value: sortValue,
              onChange: setSortValue,
            }
          : undefined
      }
      rowHref={rowHref}
      rowActions={rowActions}
      statusIndicator={statusIndicator}
      empty={empty}
      toolbarExtra={toolbarExtra}
    />
  );
}
