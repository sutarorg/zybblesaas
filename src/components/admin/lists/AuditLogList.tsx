"use client";

import { FilteredList } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AuditLogEntry } from "@/lib/admin/types";
import { TableEmptyState } from "../Primitives";
import { formatDateTime } from "@/lib/dashboard/format";
import { byDate, byText, comparators, withinWindow, type ListSpec } from "@/lib/admin/list";

/**
 * The audit entries list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function AuditLogList({ query }: { query: Query<Page<AuditLogEntry>> }) {
  return (
    <FilteredList<AuditLogEntry>
          caption="Administrative audit log"
          noun="entries"
          query={query}
          rowKey={(row) => row.id}
          searchPlaceholder="Search by actor, action, target or reason"
          filterConfig={[
            {
              id: "action",
              label: "Action",
              options: [
                { value: "all", label: "All actions" },
                { value: "user", label: "Account changes" },
                { value: "credit", label: "Credit changes" },
                { value: "payment", label: "Payment changes" },
                { value: "processing", label: "Processing changes" },
                { value: "content", label: "Content changes" },
                { value: "role", label: "Role changes" },
                { value: "setting", label: "Settings changes" },
              ],
            },
            {
              id: "actor",
              label: "Actor",
              options: [
                { value: "all", label: "Anyone" },
                { value: "owner", label: "Owner" },
                { value: "finance", label: "Finance operator" },
                { value: "support", label: "Support agent" },
                { value: "content", label: "Content manager" },
                { value: "auditor", label: "Read-only auditor" },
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
                { value: "90d", label: "Last 90 days" },
              ],
            },
          ]}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first", direction: "asc" },
          ]}
          defaultSort="newest"
          spec={SPEC}
          columns={columns}
          empty={
            <TableEmptyState
              title="The audit log is empty."
              description="Nothing administrative has happened yet. Every action that changes access, money, content or settings writes an entry here before it takes effect — so an empty log means nothing has been changed, not that logging is off."
            />
          }
        />
  );
}

const columns: DataTableColumn<AuditLogEntry>[] = [
  {
    key: "when",
    header: "When",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="tabular-nums text-ink">
          {formatDateTime(row.createdAt)}
        </span>
        {row.requestIp ? (
          <span className="font-mono text-xs text-muted">{row.requestIp}</span>
        ) : null}
      </span>
    ),
    sortable: true,
  },
  {
    key: "actor",
    header: "Actor",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block text-body">{row.actorName}</span>
        <span className="block text-sm text-muted">
          {row.actorRole ?? "role not recorded"}
        </span>
      </span>
    ),
  },
  {
    key: "action",
    header: "Action",
    render: (row) => <span className="text-body">{row.action}</span>,
    sortable: true,
  },
  {
    key: "target",
    header: "Target record",
    secondary: true,
    render: (row) => (
      <span>
        <span className="block text-body">
          {row.targetLabel ?? row.targetType}
        </span>
        <span className="block truncate font-mono text-xs text-muted">
          {row.targetType} · {row.targetId}
        </span>
      </span>
    ),
  },
  {
    key: "change",
    header: "Change",
    hint: "before → after",
    secondary: true,
    render: (row) =>
      row.previousValue === null && row.newValue === null ? (
        <span className="text-muted">no value change</span>
      ) : (
        <span className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="rounded-control bg-surface-2 px-1.5 py-0.5 font-mono text-body">
            {row.previousValue ?? "—"}
          </span>
          <span aria-hidden="true" className="text-muted">
            →
          </span>
          <span className="rounded-control bg-violet-light px-1.5 py-0.5 font-mono text-violet">
            {row.newValue ?? "—"}
          </span>
        </span>
      ),
  },
  {
    key: "reason",
    header: "Reason",
    secondary: true,
    render: (row) =>
      row.reason ? (
        <span
          className="block max-w-[22rem] truncate text-sm text-body"
          title={row.reason}
        >
          {row.reason}
        </span>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
];

/** Which part of the business an audit action belongs to. */
const ACTION_CATEGORY: Record<string, string> = {
  suspend_user: "user",
  reactivate_user: "user",
  add_admin_note: "user",
  grant_credits: "credit",
  adjust_credits: "credit",
  record_refund: "payment",
  retry_generation: "processing",
  reconcile_generation: "processing",
  delete_asset: "processing",
  replay_webhook: "processing",
  update_showcase_item: "content",
  update_testimonial: "content",
  update_brand_logo: "content",
  update_setting: "setting",
  grant_role: "role",
  revoke_role: "role",
};

/** An action that failed part-way is filed under the action it attempted. */
function actionCategory(action: string): string | null {
  return ACTION_CATEGORY[action.replace(/_(failed|incomplete)$/, "")] ?? null;
}

const SPEC: ListSpec<AuditLogEntry> = {
  searchText: (row) =>
    `${row.actorName} ${row.action} ${row.targetType} ${row.targetId} ${row.targetLabel ?? ""} ${row.reason ?? ""}`,
  matches: (row, filters) => {
    if (filters.action && actionCategory(row.action) !== filters.action) return false;
    if (filters.actor && row.actorRole !== filters.actor) return false;
    if (filters.window && !withinWindow(row.createdAt, filters.window)) return false;
    return true;
  },
  compare: comparators<AuditLogEntry>({
    newest: byDate((row) => row.createdAt),
    oldest: byDate((row) => row.createdAt),
    when: byDate((row) => row.createdAt),
    action: byText((row) => row.action),
    actor: byText((row) => row.actorName),
  }),
};
