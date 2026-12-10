import type { Metadata } from "next";
import { Suspense } from "react";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { PageHeader, Panel, Skeleton } from "@/components/dashboard/Primitives";
import { SettingsNav } from "@/components/dashboard/settings/SettingsNav";
import { SecurityPanels } from "@/components/dashboard/settings/SecurityPanels";

export const metadata: Metadata = { title: "Security" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

export default async function SecuritySettingsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Security"
        description="Your password, your sessions, and the controls that permanently remove data."
      />
      <SettingsNav />

      <Suspense fallback={<SecuritySkeleton />}>
        <SecuritySection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function SecuritySkeleton() {
  return (
    <Panel>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-5 h-11 w-full" />
      <Skeleton className="mt-4 h-11 w-full" />
      <Skeleton className="mt-4 h-11 w-full" />
      <Skeleton className="mt-6 h-11 w-40 rounded-pill" />
    </Panel>
  );
}

async function SecuritySection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  // Two independent reads, so a failure in one does not hide the other:
  // the profile row says who the customer is, and the verified user record
  // says which sign-in methods the account has.
  const [account, authMethods] = await Promise.all([
    dashboardData.account(),
    dashboardData.authMethods(),
  ]);
  return (
    <SecurityPanels
      account={applyPreview(account, preview)}
      authMethods={applyPreview(authMethods, preview)}
    />
  );
}
