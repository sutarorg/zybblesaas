"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import {
  PURCHASE_STATUS_META,
  type Purchase,
  type PurchaseStatus,
  type Query,
} from "@/lib/dashboard/types";
import { EmptyState, SkeletonRows } from "../Primitives";
import { QueryView } from "../QueryView";
import { PurchaseRow } from "../Records";
import { Toolbar } from "../Toolbar";
import { Receipt } from "@/components/ui/Icons";

const STATUS_OPTIONS: Array<{ value: PurchaseStatus | "all"; label: string }> = [
  { value: "all", label: "All payments" },
  ...(Object.keys(PURCHASE_STATUS_META) as PurchaseStatus[]).map((value) => ({
    value,
    label: PURCHASE_STATUS_META[value].label,
  })),
];

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount", label: "Largest amount" },
];

export function PurchasesTable({ query }: { query: Query<Purchase[]> }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");

  const source = useMemo(
    () => (query.state === "ready" ? query.data : []),
    [query],
  );

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const filtered = source.filter((purchase) => {
      if (status !== "all" && purchase.status !== status) return false;
      if (!needle) return true;
      return (
        purchase.orderReference.toLowerCase().includes(needle) ||
        purchase.packName.toLowerCase().includes(needle)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sort === "oldest") {
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);
      }
      if (sort === "amount") return b.amountUsd - a.amountUsd;
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
  }, [search, status, sort, source]);

  return (
    <>
      <Toolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search order reference or pack"
        filters={[
          {
            id: "status",
            label: "Payment status",
            options: STATUS_OPTIONS,
            value: status,
            onChange: setStatus,
          },
        ]}
        sort={{
          id: "sort",
          label: "Sort by",
          options: SORTS,
          value: sort,
          onChange: setSort,
        }}
        resultLabel={
          query.state === "ready"
            ? `${visible.length} of ${source.length} purchases`
            : undefined
        }
      />

      <QueryView
        query={query}
        loading={<SkeletonRows rows={4} />}
        empty={
          <EmptyState
            icon={<Receipt className="size-6" />}
            title="No purchases yet."
            description="Credit packs you buy appear here with the order reference, the amount charged and a receipt from the payment provider."
            primary={{ label: "See credit packs", href: "/pricing", icon: false }}
          />
        }
      >
        {() =>
          visible.length === 0 ? (
            <EmptyState
              icon={<Receipt className="size-6" />}
              title="Nothing matches that filter."
              description="Clear the status filter or search for a different order reference."
            />
          ) : (
            <div className="overflow-x-auto rounded-tile bg-white">
              <table className="w-full min-w-[52rem] border-collapse text-left">
                <caption className="sr-only">Purchase history</caption>
                <thead>
                  <tr className="border-b border-line bg-surface">
                    <Th>Date</Th>
                    <Th>Order reference</Th>
                    <Th>Package</Th>
                    <Th>Amount</Th>
                    <Th>Credits granted</Th>
                    <Th>Payment status</Th>
                    <Th align="right">Receipt</Th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((purchase) => (
                    <PurchaseRow key={purchase.id} purchase={purchase} />
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </QueryView>
    </>
  );
}

function Th({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      scope="col"
      className={cn(
        "whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-[0.06em] text-muted",
        align === "right" ? "text-right" : "text-left",
      )}
    >
      {children}
    </th>
  );
}
