"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { actionMessage, adminActions } from "@/lib/admin/actions";
import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, ContactSubmission } from "@/lib/admin/types";
import type { PillTone } from "../Primitives";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatDateTime } from "@/lib/dashboard/format";
import { byDate, byNumber, byText, comparators, withinWindow, type ListSpec } from "@/lib/admin/list";

/**
 * The submissions list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 *
 * Marking a message read or unread is the one write on this page. It is a
 * small, reversible record that someone has dealt with the message, so it
 * needs no reason and no dialog — but the list is rendered from the
 * server's rows, so after the write it asks for those rows again rather
 * than showing a status the database does not hold.
 */
export function ContactSubmissionsList({ query }: { query: Query<Page<ContactSubmission>> }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failure, setFailure] = useState<string | null>(null);

  const toggleRead = (row: ContactSubmission) => {
    setFailure(null);
    startTransition(async () => {
      const outcome = await adminActions.markContactRead(row.id, !row.read);
      if (outcome.status !== "ok") {
        setFailure(actionMessage(outcome));
        return;
      }
      router.refresh();
    });
  };

  return (
    <>
      {failure ? (
        <p
          role="alert"
          className="mb-4 rounded-card bg-error-soft px-4 py-3 text-sm leading-relaxed text-error-ink"
        >
          {failure}
        </p>
      ) : null}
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
            { value: "oldest", label: "Oldest first", direction: "asc" },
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
          spec={SPEC}
          columns={columns}
          rowActions={(row) => (
            <button
              type="button"
              onClick={() => toggleRead(row)}
              disabled={pending}
              className="zy-link inline-flex min-h-6 items-center px-1.5 text-sm disabled:pointer-events-none disabled:opacity-50"
            >
              {row.read ? "Mark unread" : "Mark read"}
            </button>
          )}
          empty={
            <TableEmptyState
              title="No messages have been sent."
              description="Submissions from the public contact form appear here."
            />
          }
        />
    </>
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

const SPEC: ListSpec<ContactSubmission> = {
  searchText: (row) => `${row.name} ${row.email} ${row.subject} ${row.message}`,
  matches: (row, filters) => {
    if (filters.read === "unread" && row.read) return false;
    if (filters.read === "read" && !row.read) return false;
    if (filters.delivery && row.deliveryStatus !== filters.delivery) return false;
    if (filters.window && !withinWindow(row.submittedAt, filters.window)) return false;
    return true;
  },
  compare: comparators<ContactSubmission>({
    newest: byDate((row) => row.submittedAt),
    oldest: byDate((row) => row.submittedAt),
    submitted: byDate((row) => row.submittedAt),
    sender: byText((row) => row.name),
    subject: byText((row) => row.subject),
    read: byNumber((row) => (row.read ? 1 : 0)),
  }),
};
