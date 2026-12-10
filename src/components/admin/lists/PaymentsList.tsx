"use client";

import { FilteredList, type SortOption } from "../FilteredList";
import type { DataTableColumn } from "../DataTable";
import type { Query, Page, AdminPayment } from "@/lib/admin/types";
import { PURCHASE_STATUS_META, type PurchaseStatus } from "@/lib/dashboard/types";
import type { PillTone } from "../Primitives";
import { StatusPill, TableEmptyState } from "../Primitives";
import { formatDateTime, formatUsd } from "@/lib/dashboard/format";
import { byDate, byNumber, byText, comparators, type ListSpec } from "@/lib/admin/list";

/**
 * The payments list, as a client component.
 *
 * Columns and row keys are functions, and a server component cannot hand a
 * function to a client component — so the definition lives beside the table
 * that renders it, exactly as the customer dashboard's list components do.
 * The page stays a server component and supplies only the resolved query.
 */
export function PaymentsList({ query }: { query: Query<Page<AdminPayment>> }) {
  return (
    <FilteredList<AdminPayment>
          caption="Payment records"
          noun="payments"
          query={query}
          rowKey={(row) => row.id}
          rowHref={(row) => `/admin/users/${row.userId}`}
          searchPlaceholder="Search by payment id, reference or email"
          filterConfig={[
            { id: "status", label: "Payment state", options: STATUS_OPTIONS },
            { id: "dispute", label: "Dispute", options: DISPUTE_OPTIONS },
            {
              id: "pack",
              label: "Package",
              options: [
                { value: "all", label: "All packages" },
                { value: "starter", label: "Starter" },
                { value: "creator", label: "Creator" },
                { value: "studio", label: "Studio" },
              ],
            },
          ]}
          sortOptions={SORT_OPTIONS}
          defaultSort="newest"
          spec={SPEC}
          columns={columns}
          empty={
            <TableEmptyState
              title="No payments recorded."
              description="Every Dodo Payments charge appears here with the provider's own identifier."
              action={{ label: "Open the credit ledger", href: "/admin/credits" }}
            />
          }
        />
  );
}

const STATUS_OPTIONS = [
  { value: "all", label: "All states" },
  ...(Object.keys(PURCHASE_STATUS_META) as PurchaseStatus[]).map((value) => ({
    value,
    label: PURCHASE_STATUS_META[value].label,
  })),
];
const DISPUTE_OPTIONS = [
  { value: "all", label: "Any dispute state" },
  { value: "disputed", label: "Disputed" },
  { value: "none", label: "No dispute" },
];
const SORT_OPTIONS: SortOption[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first", direction: "asc" },
  { value: "amount", label: "Largest amount" },
];
function toneFor(status: AdminPayment["status"]) {
  return PURCHASE_STATUS_META[status].tone;
}

const columns: DataTableColumn<AdminPayment>[] = [
  {
    key: "customer",
    header: "Customer",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="truncate text-ink">{row.userEmail}</span>
        <span className="truncate font-mono text-sm text-muted">
          {row.providerPaymentId}
        </span>
      </span>
    ),
  },
  {
    key: "reference",
    header: "Checkout reference",
    secondary: true,
    render: (row) => (
      <span className="font-mono text-sm text-body">{row.checkoutReference}</span>
    ),
  },
  {
    key: "pack",
    header: "Package",
    render: (row) => row.packName,
  },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    render: (row) => (
      <span>
        <span className="block font-medium text-ink">
          {formatUsd(row.amountUsd)}
        </span>
        <span className="block text-sm text-muted">{row.currency}</span>
      </span>
    ),
    sortable: true,
  },
  {
    key: "status",
    header: "Payment state",
    render: (row) => (
      <StatusPill tone={toneFor(row.status) as PillTone}>
        {row.status}
      </StatusPill>
    ),
  },
  {
    key: "dispute",
    header: "Dispute",
    render: (row) =>
      row.dispute === "none" ? (
        <span className="text-muted">—</span>
      ) : (
        <StatusPill
          tone={row.dispute === "chargeback" ? "error" : "warning"}
        >
          {row.dispute}
        </StatusPill>
      ),
    secondary: true,
  },
  {
    key: "purchased",
    header: "Purchased",
    align: "right",
    render: (row) => formatDateTime(row.createdAt),
    sortable: true,
  },
];

const SPEC: ListSpec<AdminPayment> = {
  searchText: (row) =>
    `${row.providerPaymentId} ${row.checkoutReference} ${row.userEmail} ${row.packName}`,
  matches: (row, filters) => {
    if (filters.status && row.status !== filters.status) return false;
    if (filters.dispute && row.dispute !== filters.dispute) return false;
    if (filters.pack && row.packName.toLowerCase() !== filters.pack) return false;
    return true;
  },
  compare: comparators<AdminPayment>({
    newest: byDate((row) => row.createdAt),
    oldest: byDate((row) => row.createdAt),
    purchased: byDate((row) => row.createdAt),
    amount: byNumber((row) => row.amountUsd),
    customer: byText((row) => row.userEmail),
    reference: byText((row) => row.checkoutReference),
    status: byText((row) => row.status),
  }),
};
