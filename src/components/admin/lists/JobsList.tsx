"use client";

import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AdminJob } from "@/lib/admin/types";
import type { PillTone } from "../Primitives";
import { JOB_STATUS_META } from "@/lib/admin/types";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatDateTime } from "@/lib/dashboard/format";
import { byDate, byNumber, byText, comparators, withinWindow, type ListSpec } from "@/lib/admin/list";

/**
 * The jobs list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function JobsList({ query }: { query: Query<Page<AdminJob>> }) {
  return (
    <FilteredList<AdminJob>
          caption="Background job queue"
          noun="jobs"
          query={query}
          rowKey={(row) => row.id}
          searchPlaceholder="Search by task type, queue or reference"
          filterConfig={[
            {
              id: "status",
              label: "Status",
              options: [
                { value: "all", label: "Any status" },
                { value: "queued", label: "Queued" },
                { value: "running", label: "Running" },
                { value: "succeeded", label: "Succeeded" },
                { value: "failed", label: "Failed" },
                { value: "retrying", label: "Retrying" },
                { value: "dead", label: "Exhausted" },
              ],
            },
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
          ]}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first", direction: "asc" },
            { value: "retries", label: "Most retries" },
            { value: "duration", label: "Longest running" },
          ]}
          defaultSort="newest"
          statusIndicator={(row) => {
            const meta = JOB_STATUS_META[row.status];
            return (
              <span
                aria-hidden="true"
                title={meta.label}
                className={
                  meta.tone === "success"
                    ? "block size-2 rounded-pill bg-success"
                    : meta.tone === "error"
                      ? "block size-2 rounded-pill bg-error"
                      : meta.tone === "warning"
                        ? "block size-2 rounded-pill bg-warning"
                        : "block size-2 rounded-pill bg-muted"
                }
              />
            );
          }}
          spec={SPEC}
          columns={columns}
          empty={
            <TableEmptyState
              title="No background jobs recorded."
              description="Queued work appears here as soon as a generation, an asset copy or a webhook needs a worker."
            />
          }
        />
  );
}

const columns: DataTableColumn<AdminJob>[] = [
  {
    key: "task",
    header: "Task",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="truncate text-ink">{row.taskType}</span>
        <span className="truncate text-sm text-muted">
          {row.queue} queue
          {row.relatedRecordType
            ? ` · ${row.relatedRecordType} ${row.relatedRecordId?.slice(0, 10) ?? ""}`
            : ""}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "status",
    header: "Status",
    render: (row) => {
      const meta = JOB_STATUS_META[row.status];
      return (
        <StatusPill
          tone={meta.tone as PillTone}
          spinner={row.status === "running"}
        >
          {meta.label}
        </StatusPill>
      );
    },
    sortable: true,
  },
  {
    key: "retries",
    header: "Retries",
    align: "right",
    render: (row) => (
      <span>
        <span className="block tabular-nums text-body">
          {row.retryCount} / {row.maxRetries}
        </span>
        <span className="block text-sm text-muted">
          {row.nextRetryAt
            ? `next ${formatDateTime(row.nextRetryAt)}`
            : row.status === "dead"
              ? "no further attempts"
              : "—"}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "error",
    header: "Last error",
    secondary: true,
    render: (row) =>
      row.lastError ? (
        <span
          className="block max-w-[24rem] truncate text-sm text-error-ink"
          title={row.lastError}
        >
          {row.lastError}
        </span>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
  {
    key: "timing",
    header: "Created",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block text-body">{formatDateTime(row.createdAt)}</span>
        <span className="block text-sm text-muted">
          {row.completedAt
            ? `done ${formatDateTime(row.completedAt)}`
            : row.durationMs != null
              ? `${(row.durationMs / 1000).toFixed(1)}s so far`
              : "not started"}
        </span>
      </span>
    ),
    sortable: true,
  },
];

const SPEC: ListSpec<AdminJob> = {
  searchText: (row) =>
    `${row.taskType} ${row.queue} ${row.relatedRecordId ?? ""} ${row.lastError ?? ""}`,
  matches: (row, filters) => {
    if (filters.status && row.status !== filters.status) return false;
    if (filters.window && !withinWindow(row.createdAt, filters.window)) return false;
    return true;
  },
  compare: comparators<AdminJob>({
    newest: byDate((row) => row.createdAt),
    oldest: byDate((row) => row.createdAt),
    timing: byDate((row) => row.createdAt),
    retries: byNumber((row) => row.retryCount),
    duration: byNumber((row) => row.durationMs),
    task: byText((row) => row.taskType),
    status: byText((row) => row.status),
  }),
};
