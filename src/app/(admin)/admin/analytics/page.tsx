import type { Metadata } from "next";
import { AnalyticsView } from "@/components/admin/AnalyticsView";
import { PageHeader } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Analytics" };

/**
 * Financial and usage analytics.
 *
 * Every series here is derived from payment, ledger and provider records.
 * None of those are connected in this build, so every chart draws nothing —
 * which is the honest state and the only one that does not put a fabricated
 * number in front of a person making decisions with it.
 */
export default function AdminAnalyticsPage() {
  return (
    <>
      <PageHeader
        title="Analytics"
        description="Revenue, cost, reliability and conversion — every figure traced to the record set it comes from."
      />
      <AnalyticsView />
    </>
  );
}
