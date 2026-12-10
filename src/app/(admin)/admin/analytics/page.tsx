import type { Metadata } from "next";
import { Suspense } from "react";
import { adminData } from "@/lib/admin/data";
import { AnalyticsView } from "@/components/admin/AnalyticsView";
import {
  PageHeader,
  SkeletonRows,
  UnavailableState,
} from "@/components/dashboard/Primitives";
import { QueryView } from "@/components/dashboard/QueryView";

export const metadata: Metadata = { title: "Analytics" };

export default function AdminAnalyticsPage() {
  return (
    <>
      <PageHeader
        title="Analytics"
        description="Revenue, cost, reliability and conversion — every figure traced to the record set it comes from."
      />
      <Suspense fallback={<SkeletonRows rows={6} />}>
        <AnalyticsSection />
      </Suspense>
    </>
  );
}

async function AnalyticsSection() {
  const query = await adminData.analytics();
  return (
    <QueryView
      query={query}
      loading={<SkeletonRows rows={6} />}
      empty={<></>}
      unavailable={
        <UnavailableState
          inset
          title="No figures to show."
          description="Either your role does not include the records these figures come from, or the operational database could not be read. The line below says which."
          reason={query.state === "unavailable" ? query.reason : ""}
        />
      }
    >
      {(bundle) => <AnalyticsView bundle={bundle} />}
    </QueryView>
  );
}
