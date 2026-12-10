"use client";

import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AdminCreditTransaction } from "@/lib/admin/types";
import Link from "next/link";
import { TRANSACTION_LABELS } from "@/lib/dashboard/credits";
import { TableEmptyState } from "../Primitives";
import { formatCredits, formatDateTime } from "@/lib/dashboard/format";
import { byDate, byNumber, byText, comparators, withinWindow, type ListSpec } from "@/lib/admin/list";

/**
 * The transactions list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function TransactionsList({ query }: { query: Query<Page<AdminCreditTransaction>> }) {
  return (
    <FilteredList<AdminCreditTransaction>
          caption="Complete credit ledger"
          noun="transactions"
          query={query}
          rowKey={(row) => row.id}
          rowHref={(row) => `/admin/users/${row.userId}`}
          searchPlaceholder="Search by customer, description or reference"
          filterConfig={[
            {
              id: "kind",
              label: "Type",
              options: [
                { value: "all", label: "All types" },
                ...Object.entries(TRANSACTION_LABELS).map(([value, label]) => ({
                  value,
                  label,
                })),
              ],
            },
            {
              id: "actor",
              label: "Caused by",
              options: [
                { value: "all", label: "Anyone" },
                { value: "system", label: "System" },
                { value: "admin", label: "An administrator" },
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
            { value: "amount", label: "Largest movement" },
          ]}
          defaultSort="newest"
          spec={SPEC}
          columns={columns}
          empty={
            <TableEmptyState
              title="The ledger is empty."
              description="Every purchase, reservation, settlement, release, refund, promotional grant and adjustment posts here. Nothing moves a balance without appearing in this table."
              action={{ label: "How credits behave", href: "/admin/credits" }}
            />
          }
        />
  );
}

const columns: DataTableColumn<AdminCreditTransaction>[] = [
  {
    key: "when",
    header: "When",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="tabular-nums text-ink">
          {formatDateTime(row.createdAt)}
        </span>
        <span className="truncate text-sm text-muted">{row.userEmail}</span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "kind",
    header: "Type",
    render: (row) => (
      <span className="inline-flex rounded-pill bg-surface-2 px-2.5 py-1 text-xs font-medium text-body">
        {TRANSACTION_LABELS[row.kind]}
      </span>
    ),
  },
  {
    key: "description",
    header: "What happened",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block text-body">{row.description}</span>
        {row.reason ? (
          <span className="mt-0.5 block text-sm text-muted">
            Reason: {row.reason}
          </span>
        ) : null}
      </span>
    ),
  },
  {
    key: "amount",
    header: "Change",
    align: "right",
    render: (row) => (
      <span
        className={
          row.amount >= 0
            ? "font-medium tabular-nums text-success-ink"
            : "font-medium tabular-nums text-ink"
        }
      >
        {row.amount >= 0 ? "+" : "−"}
        {formatCredits(Math.abs(row.amount))}
      </span>
    ),
    sortable: true,
  },
  {
    key: "balance",
    header: "Balance after",
    align: "right",
    render: (row) => (
      <span className="tabular-nums text-body">
        {formatCredits(row.balanceAfter)}
      </span>
    ),
  },
  {
    key: "actor",
    header: "Caused by",
    secondary: true,
    render: (row) =>
      row.actorName ? (
        <span>
          <span className="block text-body">{row.actorName}</span>
          <span className="block text-sm text-muted">{row.actorRole}</span>
        </span>
      ) : (
        <span className="text-muted">System</span>
      ),
  },
  {
    key: "reference",
    header: "Reference",
    align: "right",
    secondary: true,
    render: (row) =>
      row.generationId ? (
        <Link
          href={`/admin/generations/${row.generationId}`}
          className="zy-link inline-flex min-h-6 items-center font-mono text-xs"
        >
          job
        </Link>
      ) : row.paymentId ? (
        <Link
          href="/admin/payments"
          className="zy-link inline-flex min-h-6 items-center font-mono text-xs"
        >
          payment
        </Link>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
];

const SPEC: ListSpec<AdminCreditTransaction> = {
  searchText: (row) =>
    `${row.userEmail} ${row.description} ${row.reason ?? ""} ${row.idempotencyKey ?? ""} ${row.actorName ?? ""}`,
  matches: (row, filters) => {
    if (filters.kind && row.kind !== filters.kind) return false;
    if (filters.actor === "system" && row.actorName !== null) return false;
    if (filters.actor === "admin" && row.actorName === null) return false;
    if (filters.window && !withinWindow(row.createdAt, filters.window)) return false;
    return true;
  },
  compare: comparators<AdminCreditTransaction>({
    newest: byDate((row) => row.createdAt),
    oldest: byDate((row) => row.createdAt),
    when: byDate((row) => row.createdAt),
    amount: byNumber((row) => Math.abs(row.amount)),
    kind: byText((row) => row.kind),
  }),
};
