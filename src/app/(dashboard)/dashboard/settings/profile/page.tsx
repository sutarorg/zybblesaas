import type { Metadata } from "next";
import { Suspense } from "react";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { PageHeader, Panel, Skeleton } from "@/components/dashboard/Primitives";
import { SettingsNav } from "@/components/dashboard/settings/SettingsNav";
import { ProfileForm } from "@/components/dashboard/settings/ProfileForm";

export const metadata: Metadata = { title: "Profile" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

export default async function ProfileSettingsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Profile"
        description="How you appear inside your workspace."
      />
      <SettingsNav />

      <Suspense fallback={<FormSkeleton />}>
        <ProfileSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function FormSkeleton() {
  return (
    <Panel>
      <Skeleton className="h-5 w-32" />
      <Skeleton className="mt-5 h-11 w-full" />
      <Skeleton className="mt-4 h-11 w-full" />
      <Skeleton className="mt-6 h-11 w-36 rounded-pill" />
    </Panel>
  );
}

async function ProfileSection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const account = applyPreview(await dashboardData.account(), preview);
  return <ProfileForm account={account} />;
}
