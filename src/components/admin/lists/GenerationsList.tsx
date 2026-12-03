"use client";

import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AdminGeneration } from "@/lib/admin/types";
import type { PillTone } from "../Primitives";
import { STATUS_META } from "@/lib/dashboard/types";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatCredits, formatDateTime, formatLongDuration, formatUsd } from "@/lib/dashboard/format";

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
          columns={columns}
          empty={
            <TableEmptyState
              title="No generations recorded."
              description="A row appears here for every job submitted to the provider, whatever its outcome. With no processing backend connected there is nothing to list."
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
const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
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
