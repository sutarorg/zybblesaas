"use client";

import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AdminClip } from "@/lib/admin/types";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatBytes, formatDateTime, formatDuration } from "@/lib/dashboard/format";

/**
 * The clips list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function ClipsList({ query }: { query: Query<Page<AdminClip>> }) {
  return (
    <FilteredList<AdminClip>
          caption="Generated clip assets"
          noun="clips"
          query={query}
          rowKey={(row) => row.id}
          rowHref={(row) => `/admin/generations/${row.generationId}`}
          searchPlaceholder="Search by title, owner or storage key"
          filterConfig={[
            {
              id: "asset",
              label: "Asset status",
              options: [
                { value: "all", label: "Any status" },
                { value: "pending", label: "Pending copy" },
                { value: "copied", label: "Copied" },
                { value: "failed", label: "Copy failed" },
              ],
            },
            {
              id: "review",
              label: "Review",
              options: [
                { value: "all", label: "Any review state" },
                { value: "flagged", label: "Flagged for review" },
                { value: "clear", label: "Not flagged" },
              ],
            },
            {
              id: "aspect",
              label: "Aspect ratio",
              options: [
                { value: "all", label: "All ratios" },
                { value: "9:16", label: "9:16 vertical" },
                { value: "1:1", label: "1:1 square" },
                { value: "4:5", label: "4:5 portrait" },
                { value: "16:9", label: "16:9 landscape" },
              ],
            },
          ]}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first" },
            { value: "duration", label: "Longest first" },
            { value: "size", label: "Largest file" },
          ]}
          defaultSort="newest"
          columns={columns}
          empty={
            <TableEmptyState
              title="No clip assets recorded."
              description="A row appears for every clip the provider renders. With no processing or storage service connected there are no assets to inspect."
            />
          }
        />
  );
}

const columns: DataTableColumn<AdminClip>[] = [
  {
    key: "clip",
    header: "Clip",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="truncate text-ink">{row.title}</span>
        <span className="truncate font-mono text-sm text-muted">
          {row.storageKey ?? "not yet copied"}
        </span>
      </span>
    ),
  },
  {
    key: "owner",
    header: "Owner",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block truncate text-body">{row.userEmail}</span>
        <span className="block text-sm text-muted">
          job {row.generationId.slice(0, 12)}
        </span>
      </span>
    ),
  },
  {
    key: "shape",
    header: "Shape",
    hint: "ratio / length",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block text-body">{row.aspect}</span>
        <span className="block text-sm tabular-nums text-muted">
          {formatDuration(row.durationSeconds)}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "copy",
    header: "Copy status",
    render: (row) => (
      <StatusPill
        tone={
          row.assetStatus === "copied"
            ? "success"
            : row.assetStatus === "failed"
              ? "error"
              : "neutral"
        }
      >
        {row.assetStatus === "copied"
          ? "In storage"
          : row.assetStatus === "failed"
            ? "Copy failed"
            : "Pending copy"}
      </StatusPill>
    ),
    sortable: true,
  },
  {
    key: "size",
    header: "Size",
    align: "right",
    render: (row) =>
      row.sizeBytes != null ? formatBytes(row.sizeBytes) : "—",
    sortable: true,
  },
  {
    key: "review",
    header: "Review",
    render: (row) =>
      row.flagged ? (
        <StatusPill tone="warning">{row.flagReason ?? "Flagged"}</StatusPill>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
  {
    key: "created",
    header: "Created",
    align: "right",
    secondary: true,
    render: (row) => formatDateTime(row.createdAt),
    sortable: true,
  },
];
