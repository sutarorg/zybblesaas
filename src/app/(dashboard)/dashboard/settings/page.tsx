import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { formatDate } from "@/lib/dashboard/format";
import {
  PageHeader,
  Panel,
  PanelHeading,
  Skeleton,
} from "@/components/dashboard/Primitives";
import { SettingsNav } from "@/components/dashboard/settings/SettingsNav";
import { ChevronRight, Lock, User, Wallet } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Settings" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

const SECTIONS = [
  {
    href: "/dashboard/settings/profile",
    title: "Profile",
    description: "Your name and the email address on the account.",
    icon: <User className="size-[18px]" />,
  },
  {
    href: "/dashboard/settings/security",
    title: "Security",
    description: "Password, sessions and account deletion.",
    icon: <Lock className="size-[18px]" />,
  },
  {
    href: "/dashboard/credits",
    title: "Credits and billing",
    description: "Balance, the credit ledger and your purchases.",
    icon: <Wallet className="size-[18px]" />,
  },
];

export default async function SettingsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Everything about your account in one place."
      />
      <SettingsNav />

      <div className="flex flex-col gap-5">
        <Suspense fallback={<AccountSkeleton />}>
          <AccountSummary searchParams={searchParams} />
        </Suspense>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="group flex flex-col rounded-panel border border-line bg-white p-5 transition-colors duration-150 hover:border-line-strong"
            >
              <span className="flex size-9 items-center justify-center rounded-control bg-violet-light text-violet">
                {section.icon}
              </span>
              <span className="mt-4 flex items-center gap-1 text-base font-semibold text-ink">
                {section.title}
                <ChevronRight className="size-4 text-muted transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
              <span className="mt-1 text-base leading-relaxed text-body">
                {section.description}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

function AccountSkeleton() {
  return (
    <Panel>
      <Skeleton className="h-5 w-36" />
      <Skeleton className="mt-5 h-14 w-full" />
    </Panel>
  );
}

async function AccountSummary({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.account(), preview);
  if (query.state === "loading") return <AccountSkeleton />;

  const account = query.state === "ready" ? query.data : null;

  return (
    <Panel>
      <PanelHeading title="Account" />
      <div className="flex items-center gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-pill bg-violet-light text-violet">
          <User className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-medium text-ink">
            {account?.fullName ?? "Not signed in"}
          </p>
          <p className="truncate text-sm text-muted">
            {account
              ? `${account.email} · member since ${formatDate(account.createdAt)}`
              : "No account is connected in this build, so there are no details to show."}
          </p>
        </div>
      </div>
    </Panel>
  );
}
