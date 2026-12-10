"use client";

import { useState, type ReactNode } from "react";
import type { Query } from "@/lib/dashboard/types";
import type { Page } from "@/lib/admin/types";
import type { ListSpec } from "@/lib/admin/list";
import type { DataTableColumn } from "./DataTable";
import { ListSurface, type SortOption } from "./ListSurface";
import type { ToolbarFilter } from "@/components/dashboard/Toolbar";

export type { SortOption } from "./ListSurface";

/**
 * A list with search, filters and sort state wired to it.
 *
 * The state lives here; `ListSurface` applies it to the rows through the
 * list's `spec`, which says what is searchable, what each filter means and
 * how each sort key orders two rows.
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
  spec,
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
  filterConfig?: Array<{
    id: string;
    label: string;
    options: Array<{ value: string; label: string }>;
  }>;
  sortOptions?: SortOption[];
  defaultSort?: string;
  spec: ListSpec<T>;
  noun: string;
  empty: ReactNode;
  rowHref?: (row: T) => string | null;
  rowActions?: (row: T) => ReactNode;
  statusIndicator?: (row: T) => ReactNode;
  toolbarExtra?: ReactNode;
}) {
  const [search, setSearch] = useState("");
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
      spec={spec}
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
          ? { options: sortOptions, initial: defaultSort ?? sortOptions[0]?.value }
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
