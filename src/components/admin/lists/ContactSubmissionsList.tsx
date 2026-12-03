"use client";

import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, ContactSubmission } from "@/lib/admin/types";
import type { PillTone } from "../Primitives";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatDateTime } from "@/lib/dashboard/format";

/**
 * The submissions list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function ContactSubmissionsList({ query }: { query: Query<Page<ContactSubmission>> }) {
  return (
    <FilteredList<ContactSubmission>
          caption="Contact form submissions"
          noun="submissions"
          query={query}
          rowKey={(row) => row.id}
          searchPlaceholder="Search by name, email, subject or message"
          filterConfig={[
            {
              id: "read",
              label: "Status",
              options: [
                { value: "all", label: "All submissions" },
                { value: "unread", label: "Unread" },
                { value: "read", label: "Read" },
              ],
            },
            {
              id: "delivery",
              label: "Email delivery",
              options: [
                { value: "all", label: "Any delivery state" },
                { value: "delivered", label: "Delivered" },
                { value: "failed", label: "Failed" },
                { value: "not_sent", label: "Not sent" },
                { value: "unknown", label: "Unknown" },
              ],
            },
            {
              id: "window",
              label: "Date",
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
            { value: "oldest", label: "Oldest first" },
          ]}
          defaultSort="newest"
          statusIndicator={(row) => (
            <span
              aria-hidden="true"
              title={row.read ? "Read" : "Unread"}
              className={
                row.read
                  ? "block size-2 rounded-pill bg-muted/50"
                  : "block size-2 rounded-pill bg-violet"
              }
            />
          )}
          columns={columns}
          empty={
            <TableEmptyState
              title="No messages have been sent."
              description="Submissions from the public contact form appear here. With the contact endpoint not connected, nothing has been received."
            />
          }
        />
  );
}

const columns: DataTableColumn<ContactSubmission>[] = [
  {
    key: "sender",
    header: "From",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="truncate text-ink">
          {row.read ? row.name : <strong className="font-medium">{row.name}</strong>}
        </span>
        <span className="truncate text-sm text-muted">{row.email}</span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "subject",
    header: "Subject",
    render: (row) => <span className="truncate text-body">{row.subject}</span>,
    sortable: true,
  },
  {
    key: "message",
    header: "Message",
    secondary: true,
    render: (row) => (
      <span
        className="block max-w-[28rem] truncate text-sm text-muted"
        title={row.message}
      >
        {row.message}
      </span>
    ),
  },
  {
    key: "read",
    header: "Status",
    render: (row) => (
      <StatusPill tone={row.read ? "neutral" : ("info" as PillTone)}>
        {row.read ? "Read" : "Unread"}
      </StatusPill>
    ),
    sortable: true,
  },
  {
    key: "delivery",
    header: "Email delivery",
    hint: "notification",
    secondary: true,
    render: (row) => (
      <StatusPill
        tone={
          row.deliveryStatus === "delivered"
            ? "success"
            : row.deliveryStatus === "failed"
              ? "error"
              : row.deliveryStatus === "not_sent"
                ? "warning"
                : "neutral"
        }
      >
        {row.deliveryStatus.replace(/_/g, " ")}
      </StatusPill>
    ),
  },
  {
    key: "submitted",
    header: "Submitted",
    align: "right",
    render: (row) => formatDateTime(row.submittedAt),
    sortable: true,
  },
];
