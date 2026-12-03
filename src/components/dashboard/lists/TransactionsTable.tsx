"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { TRANSACTION_LABELS, type CreditTransactionKind } from "@/lib/dashboard/credits";
import { formatCredits, formatDateTime } from "@/lib/dashboard/format";
import type { CreditTransaction, Query } from "@/lib/dashboard/types";
import { EmptyState, SkeletonRows } from "../Primitives";
import { QueryView } from "../QueryView";
import { Toolbar } from "../Toolbar";
import { Wallet } from "@/components/ui/Icons";

const KIND_OPTIONS = [
  { value: "all", label: "All activity" },
  ...(Object.keys(TRANSACTION_LABELS) as CreditTransactionKind[]).map((kind) => ({
    value: kind,
    label: TRANSACTION_LABELS[kind],
  })),
];

export function TransactionsTable({
  query,
}: {
  query: Query<CreditTransaction[]>;
}) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("all");

  const source = useMemo(
    () => (query.state === "ready" ? query.data : []),
    [query],
  );

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return source.filter((entry) => {
      if (kind !== "all" && entry.kind !== kind) return false;
      if (!needle) return true;
      return entry.description.toLowerCase().includes(needle);
    });
  }, [search, kind, source]);

  return (
    <>
      <Toolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search the ledger"
        filters={[
          {
            id: "kind",
            label: "Type",
            options: KIND_OPTIONS,
            value: kind,
            onChange: setKind,
          },
        ]}
        resultLabel={
          query.state === "ready"
            ? `${visible.length} of ${source.length} entries`
            : undefined
        }
      />

      <QueryView
        query={query}
        loading={<SkeletonRows rows={5} />}
        empty={
          <EmptyState
            icon={<Wallet className="size-6" />}
            title="No credit activity yet."
            description="Every purchase, reservation, settlement and release is recorded here with the balance it left behind. Nothing moves without a line in this ledger."
            primary={{ label: "Buy credits", href: "/pricing" }}
          />
        }
      >
        {() =>
          visible.length === 0 ? (
            <EmptyState
              icon={<Wallet className="size-6" />}
              title="Nothing matches that filter."
              description="Clear the type filter or search for a different description."
            />
          ) : (
            <div className="overflow-x-auto rounded-tile bg-white">
              <table className="w-full min-w-[46rem] border-collapse text-left">
                <caption className="sr-only">
                  Credit ledger, newest first
                </caption>
                <thead>
                  <tr className="border-b border-line bg-surface">
                    <Th>Date</Th>
                    <Th>Type</Th>
                    <Th>Description</Th>
                    <Th align="right">Change</Th>
                    <Th align="right">Balance after</Th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((entry) => (
                    <tr key={entry.id} className="border-t border-line">
                      <td className="whitespace-nowrap px-4 py-3.5 text-base text-body">
                        {formatDateTime(entry.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="inline-flex rounded-pill bg-surface-2 px-2.5 py-1 text-xs font-medium text-body">
                          {TRANSACTION_LABELS[entry.kind]}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-base text-ink">
                        {entry.generationId ? (
                          <Link
                            href={`/dashboard/generations/${entry.generationId}`}
                            className="zy-link"
                          >
                            {entry.description}
                          </Link>
                        ) : (
                          entry.description
                        )}
                      </td>
                      <td
                        className={cn(
                          "whitespace-nowrap px-4 py-3.5 text-right text-base font-medium tabular-nums",
                          entry.amount >= 0 ? "text-success-ink" : "text-ink",
                        )}
                      >
                        {entry.amount >= 0 ? "+" : "−"}
                        {formatCredits(Math.abs(entry.amount))}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-base tabular-nums text-body">
                        {formatCredits(entry.balanceAfter)}
                      </td>
                    </tr>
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
