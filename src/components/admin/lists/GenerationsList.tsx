"use client";

import { FilteredList, type SortOption } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AdminGeneration } from "@/lib/admin/types";
import type { PillTone } from "../Primitives";
import { STATUS_META } from "@/lib/dashboard/types";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatCredits, formatDateTime, formatLongDuration, formatUsd } from "@/lib/dashboard/format";
import { byDate, byNumber, byText, comparators, withinWindow, type ListSpec } from "@/lib/admin/list";

/**
 * The generations list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function GenerationsList({ query }: { query: Query<Page<AdminGeneration>> }) {
  return (
    <FilteredList<AdminGeneration>
          caption="Generation jobs"
          noun="generations"
          query={query}
          rowKey={(row) => row.id}
          rowHref={(row) => `/admin/generations/${row.id}`}
          searchPlaceholder="Search by user, filename or provider job id"
          filterConfig={[
            { id: "status", label: "Status", options: STATUS_OPTIONS },
            {
              id: "window",
              label: "Created",
              options: [
                { value: "all", label: "Any time" },
                { value: "24h", label: "Last 24 hours" },
                { value: "7d", label: "Last 7 days" },
                { value: "30d", label: "Last 30 days" },
              ],
            },
            {
              id: "outcome",
              label: "Outcome",
              options: [
                { value: "all", label: "Any outcome" },
                { value: "delivered", label: "Delivered clips" },
                { value: "none", label: "No clips returned" },
                { value: "cost_mismatch", label: "Cost differs from estimate" },
              ],
            },
          ]}
          sortOptions={SORT_OPTIONS}
          defaultSort="newest"
          spec={SPEC}
          columns={columns}
          empty={
            <TableEmptyState
              title="No generations recorded."
              description="A row appears here for every job submitted to the provider, whatever its outcome."
            />
          }
        />
  );
}

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "queued", label: "Queued" },
  { value: "processing", label: "Processing" },
  { value: "copying", label: "Copying outputs" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];
const SORT_OPTIONS: SortOption[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first", direction: "asc" },
  { value: "cost", label: "Highest cost" },
  { value: "duration", label: "Longest source" },
];

const columns: DataTableColumn<AdminGeneration>[] = [
  {
    key: "source",
    header: "Source video",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="truncate text-ink">{row.sourceFilename}</span>
        <span className="truncate text-sm text-muted">
          {row.userEmail}
          {row.providerJobId ? ` · ${row.providerJobId}` : ""}
        </span>
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (row) => {
      const meta = STATUS_META[row.status];
      return (
        <StatusPill tone={meta.tone as PillTone}>
          {meta.label}
        </StatusPill>
      );
    },
    sortable: true,
  },
  {
    key: "created",
    header: "Created",
    hint: "processing time",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block text-body">{formatDateTime(row.createdAt)}</span>
        <span className="block text-sm text-muted">
          {row.processingSeconds !== null
            ? `${Math.round(row.processingSeconds)}s to finish`
            : "not finished"}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "usage",
    header: "ClipSDK usage",
    hint: "source minutes",
    align: "right",
    secondary: true,
    render: (row) =>
      row.billableMinutes !== null ? (
        <span>
          <span className="block">{row.billableMinutes.toLocaleString()} min</span>
          <span className="block text-sm text-muted">
            {formatLongDuration(row.sourceDurationSeconds)} source
          </span>
        </span>
      ) : (
        <span className="text-muted">not confirmed</span>
      ),
    sortable: true,
  },
  {
    key: "cost",
    header: "Cost",
    hint: "estimate / actual",
    align: "right",
    render: (row) => (
      <span>
        <span className="block text-sm text-muted">
          est {formatUsd(row.estimatedCostUsd)}
        </span>
        <span className="block font-medium text-ink">
          {row.actualCostUsd !== null ? formatUsd(row.actualCostUsd) : "not billed"}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "credits",
    header: "Credits",
    hint: "reserved / settled",
    align: "right",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block text-sm text-muted">
          {formatCredits(row.creditsReserved)} reserved
        </span>
        <span className="block text-body">
          {row.creditsSettled !== null
            ? `${formatCredits(row.creditsSettled)} settled`
            : "unreleased"}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "clips",
    header: "Clips",
    align: "right",
    render: (row) => row.clipCount.toLocaleString(),
    sortable: true,
  },
];

/**
 * "Cost differs from estimate": the provider's charge and the estimate the
 * reservation was based on are more than rounding apart. The estimate is
 * rounded up to whole credits (three cents each), so a difference within
 * five cents or one percent — whichever is larger — is the same number.
 */
function costDiffers(row: AdminGeneration): boolean {
  if (row.actualCostUsd === null) return false;
  const tolerance = Math.max(0.05, row.estimatedCostUsd * 0.01);
  return Math.abs(row.actualCostUsd - row.estimatedCostUsd) > tolerance;
}

const SPEC: ListSpec<AdminGeneration> = {
  searchText: (row) =>
    `${row.userEmail} ${row.sourceFilename} ${row.providerJobId ?? ""}`,
  matches: (row, filters) => {
    if (filters.status && row.status !== filters.status) return false;
    if (filters.window && !withinWindow(row.createdAt, filters.window)) return false;
    if (filters.outcome === "delivered" && row.clipCount === 0) return false;
    if (filters.outcome === "none" && row.clipCount !== 0) return false;
    if (filters.outcome === "cost_mismatch" && !costDiffers(row)) return false;
    return true;
  },
  compare: comparators<AdminGeneration>({
    newest: byDate((row) => row.createdAt),
    oldest: byDate((row) => row.createdAt),
    created: byDate((row) => row.createdAt),
    cost: byNumber((row) => row.actualCostUsd ?? row.estimatedCostUsd),
    duration: byNumber((row) => row.sourceDurationSeconds),
    status: byText((row) => row.status),
    usage: byNumber((row) => row.billableMinutes),
    credits: byNumber((row) => row.creditsReserved),
    clips: byNumber((row) => row.clipCount),
  }),
};
