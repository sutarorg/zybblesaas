"use client";

import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AdminUser } from "@/lib/admin/types";
import type { PillTone } from "../Primitives";
import { ACCOUNT_STATUS_META } from "@/lib/admin/types";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatCredits, formatDate, formatDateTime, formatUsd } from "@/lib/dashboard/format";

/**
 * The users list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function UsersList({ query }: { query: Query<Page<AdminUser>> }) {
  return (
    <FilteredList<AdminUser>
          caption="Registered customer accounts"
          noun="users"
          query={query}
          rowKey={(user) => user.id}
          rowHref={(user) => `/admin/users/${user.id}`}
          searchPlaceholder="Search by email or name"
          filterConfig={[
            { id: "status", label: "Account status", options: STATUS_OPTIONS },
            {
              id: "registered",
              label: "Registered",
              options: [
                { value: "all", label: "Any time" },
                { value: "24h", label: "Last 24 hours" },
                { value: "7d", label: "Last 7 days" },
                { value: "30d", label: "Last 30 days" },
                { value: "90d", label: "Last 90 days" },
              ],
            },
          ]}
          sortOptions={SORT_OPTIONS}
          defaultSort="recent"
          statusIndicator={(user) => {
            const meta = ACCOUNT_STATUS_META[user.status];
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
          columns={columns}
          empty={
            <TableEmptyState
              title="No customer accounts yet."
              description="Accounts appear here the moment someone signs up. With no authentication backend connected there is nothing to list — this is not an empty database, it is no database."
            />
          }
        />
  );
}

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
  { value: "pending_verification", label: "Pending verification" },
  { value: "deactivated", label: "Deactivated" },
];
const SORT_OPTIONS = [
  { value: "recent", label: "Recently registered" },
  { value: "oldest", label: "Longest registered" },
  { value: "email", label: "Email A–Z" },
  { value: "credits", label: "Most credits held" },
  { value: "cost", label: "Highest provider cost" },
];

const columns: DataTableColumn<AdminUser>[] = [
  {
    key: "email",
    header: "Customer",
    primary: true,
    render: (user) => (
      <span className="flex flex-col">
        <span className="truncate text-ink">{user.email}</span>
        <span className="truncate text-sm text-muted">
          {user.fullName ?? "No name on file"}
          {user.emailConfirmed ? "" : " · unverified"}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "status",
    header: "Status",
    render: (user) => {
      const meta = ACCOUNT_STATUS_META[user.status];
      return (
        <StatusPill tone={meta.tone as PillTone}>{meta.label}</StatusPill>
      );
    },
    sortable: true,
  },
  {
    key: "registered",
    header: "Registered",
    hint: "date",
    secondary: true,
    render: (user) => (
      <span className="text-body">
        <span className="block">{formatDate(user.registeredAt)}</span>
        <span className="block text-sm text-muted">
          {user.lastSeenAt ? `seen ${formatDateTime(user.lastSeenAt)}` : "never signed in"}
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "credits",
    header: "Credits",
    hint: "available / reserved",
    align: "right",
    render: (user) => (
      <span>
        <span className="block font-medium text-ink">
          {formatCredits(user.availableCredits)}
        </span>
        <span className="block text-sm text-muted">
          {formatCredits(user.reservedCredits)} held
        </span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "generations",
    header: "Generations",
    align: "right",
    secondary: true,
    render: (user) => user.generationCount.toLocaleString(),
    sortable: true,
  },
  {
    key: "cost",
    header: "Provider cost",
    hint: "USD",
    align: "right",
    render: (user) => formatUsd(user.providerCostUsd),
    sortable: true,
  },
];
