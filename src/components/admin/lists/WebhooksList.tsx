"use client";

import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AdminWebhookEvent } from "@/lib/admin/types";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatDateTime } from "@/lib/dashboard/format";
import { byDate, byNumber, byText, comparators, type ListSpec } from "@/lib/admin/list";

/**
 * The webhook events list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function WebhooksList({ query }: { query: Query<Page<AdminWebhookEvent>> }) {
  return (
    <FilteredList<AdminWebhookEvent>
          caption="Inbound provider events"
          noun="webhook events"
          query={query}
          rowKey={(row) => row.id}
          searchPlaceholder="Search by event id, type or provider"
          filterConfig={[
            {
              id: "provider",
              label: "Provider",
              options: [
                { value: "all", label: "All providers" },
                { value: "clipsdk", label: "ClipSDK" },
                { value: "dodo", label: "Dodo Payments" },
                { value: "resend", label: "Resend" },
              ],
            },
            {
              id: "signature",
              label: "Signature",
              options: [
                { value: "all", label: "Any verdict" },
                { value: "verified", label: "Verified" },
                { value: "failed", label: "Failed verification" },
                { value: "missing", label: "Missing signature" },
              ],
            },
            {
              id: "processing",
              label: "Processing",
              options: [
                { value: "all", label: "Any outcome" },
                { value: "received", label: "Received, not yet handled" },
                { value: "processed", label: "Processed" },
                { value: "duplicate_ignored", label: "Duplicate ignored" },
                { value: "failed", label: "Failed" },
                { value: "retrying", label: "Retrying" },
              ],
            },
          ]}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first", direction: "asc" },
            { value: "retries", label: "Most retries" },
          ]}
          defaultSort="newest"
          spec={SPEC}
          columns={columns}
          empty={
            <TableEmptyState
              title="No webhook events recorded."
              description="Every event a provider sends appears here with its verification verdict."
              action={{ label: "See the job queue", href: "/admin/jobs" }}
            />
          }
        />
  );
}

const columns: DataTableColumn<AdminWebhookEvent>[] = [
  {
    key: "event",
    header: "Event",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="truncate text-ink">{row.eventType}</span>
        <span className="truncate font-mono text-sm text-muted">{row.eventId}</span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "provider",
    header: "Provider",
    render: (row) => <span className="text-body capitalize">{row.provider}</span>,
    sortable: true,
  },
  {
    key: "signature",
    header: "Signature",
    hint: "verification",
    render: (row) => (
      <StatusPill
        tone={
          row.signatureStatus === "verified"
            ? "success"
            : row.signatureStatus === "failed"
              ? "error"
              : row.signatureStatus === "missing"
                ? "warning"
                : "neutral"
        }
      >
        {row.signatureStatus.replace(/_/g, " ")}
      </StatusPill>
    ),
    sortable: true,
  },
  {
    key: "processing",
    header: "Processing",
    render: (row) => (
      <StatusPill
        tone={
          row.processingStatus === "processed"
            ? "success"
            : row.processingStatus === "failed"
              ? "error"
              : row.processingStatus === "retrying"
                ? "warning"
                : "neutral"
        }
      >
        {row.processingStatus.replace(/_/g, " ")}
      </StatusPill>
    ),
  },
  {
    key: "retries",
    header: "Retries",
    align: "right",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block tabular-nums text-body">{row.retryCount}</span>
        <span className="block text-sm text-muted">
          {row.processedAt ? "delivered" : row.lastError ? "in trouble" : "—"}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "related",
    header: "Related record",
    secondary: true,
    render: (row) =>
      row.relatedRecordType ? (
        <span>
          <span className="block text-body">{row.relatedRecordType}</span>
          <span className="block truncate font-mono text-xs text-muted">
            {row.relatedRecordId}
          </span>
        </span>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
  {
    key: "received",
    header: "Received",
    align: "right",
    render: (row) => formatDateTime(row.receivedAt),
    sortable: true,
  },
];

const SPEC: ListSpec<AdminWebhookEvent> = {
  searchText: (row) =>
    `${row.eventId} ${row.eventType} ${row.provider} ${row.relatedRecordId ?? ""}`,
  matches: (row, filters) => {
    if (filters.provider && row.provider !== filters.provider) return false;
    if (filters.signature && row.signatureStatus !== filters.signature) return false;
    if (filters.processing && row.processingStatus !== filters.processing) return false;
    return true;
  },
  compare: comparators<AdminWebhookEvent>({
    newest: byDate((row) => row.receivedAt),
    oldest: byDate((row) => row.receivedAt),
    received: byDate((row) => row.receivedAt),
    retries: byNumber((row) => row.retryCount),
    event: byText((row) => row.eventType),
    provider: byText((row) => row.provider),
    signature: byText((row) => row.signatureStatus),
  }),
};
