import type { Metadata } from "next";
import { Suspense } from "react";
import { CREDIT_POLICY, CREDIT_RULES } from "@/lib/dashboard/credits";
import {
  applyPreview,
  dashboardData,
  previewFrom,
} from "@/lib/dashboard/data";
import { formatCredits } from "@/lib/dashboard/format";
import {
  PageHeader,
  Panel,
  PanelHeading,
  SkeletonRows,
  SkeletonStats,
  StatCard,
} from "@/components/dashboard/Primitives";
import { TransactionsTable } from "@/components/dashboard/lists/TransactionsTable";
import { BuyPackButton } from "@/components/dashboard/BuyPackButton";
import { CREDIT_PACKS, pricePerCredit } from "@/content/pricing";
import { Clock, Layers, Receipt, Wallet } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Credits" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = { searchParams: SearchParams };

/**
 * The order is the order of the questions a customer arrives with: what have
 * I got, how do I get more, what happened to the rest, and — last, because it
 * is reference rather than news — what the rules are.
 */
export default async function CreditsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Credits"
        description="Your balance, every movement in and out of it, and the rules that govern both."
        action={
          <a
            href="#top-up"
            className="inline-flex h-11 items-center justify-center rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover"
          >
            Top up
          </a>
        }
      />

      <div className="flex flex-col gap-7">
        <Suspense fallback={<SkeletonStats count={4} />}>
          <BalanceSection searchParams={searchParams} />
        </Suspense>

        {/* ---- packs. `id` is what the sidebar's "Top up" link points at. */}
        <div id="top-up" className="scroll-mt-24">
          <Panel>
            <PanelHeading
              title="Top up"
              description="One-time packs. No subscription, no automatic renewal, and every pack unlocks the same complete product."
            />
            <div className="grid gap-4 sm:grid-cols-3">
              {CREDIT_PACKS.map((pack) => (
                <div
                  key={pack.id}
                  className="flex flex-col rounded-tile bg-white p-5"
                >
                  <p className="text-base font-semibold text-ink">
                    {pack.name}
                  </p>
                  <p className="mt-3 text-[1.75rem] font-semibold leading-none tabular-nums tracking-[-0.02em] text-ink">
                    ${pack.priceUsd}
                  </p>
                  <p className="mt-2 text-base text-body">
                    {formatCredits(pack.credits)} credits
                  </p>
                  <p className="mt-0.5 text-sm text-muted">
                    {pricePerCredit(pack)} per credit
                  </p>
                  <BuyPackButton
                    pack={pack.id}
                    label={`Buy ${pack.name}`}
                    variant={pack.highlighted ? "primary" : "secondary"}
                    className="mt-5"
                  />
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-body">
              Checkout opens on Dodo Payments, the payment provider. Each
              checkout link works once and expires after 24 hours, so a new one
              is created every time you press a button. Credits are added when
              the payment is confirmed, not when you return to this page.
            </p>
          </Panel>
        </div>

        <section>
          <h2 className="mb-4 text-subsection text-ink">Credit activity</h2>
          <Suspense fallback={<SkeletonRows rows={5} />}>
            <LedgerSection searchParams={searchParams} />
          </Suspense>
        </section>

        {/* ---- the rules, verbatim from the module the estimator uses ---- */}
        <Panel>
          <PanelHeading
            title="How credits work"
            description="These are the rules the application follows. The same module generates the estimate you see before every job, so the two cannot drift apart."
          />
          <dl className="grid gap-5 sm:grid-cols-2">
            {CREDIT_RULES.map((rule) => (
              <div key={rule.id}>
                <dt className="text-base font-semibold text-ink">
                  {rule.title}
                </dt>
                <dd className="mt-1.5 text-base leading-relaxed text-body">
                  {rule.body}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-6 flex items-start gap-2 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
            <Clock className="mt-0.5 size-3.5 shrink-0 text-muted" />
            <span>
              The current rate is {CREDIT_POLICY.creditsPerSourceMinute} credit
              per started source minute, with a minimum of{" "}
              {CREDIT_POLICY.minimumCredits} credit per job. If this rate ever
              changes, the change applies to jobs started afterwards — never
              retroactively to credits you have already bought.
            </span>
          </p>
        </Panel>
      </div>
    </>
  );
}

async function BalanceSection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.credits(), preview);

  if (query.state === "loading") return <SkeletonStats count={4} />;

  const balance = query.state === "ready" ? query.data : null;
  const value = (amount: number | undefined) =>
    amount === undefined ? null : formatCredits(amount);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Available"
        value={value(balance?.available)}
        hint={balance ? "Ready to spend" : "Not connected"}
        icon={<Wallet className="size-3.5" />}
      />
      <StatCard
        label="Reserved"
        value={value(balance?.reserved)}
        hint={balance ? "Held by running jobs" : "Not connected"}
        icon={<Clock className="size-3.5" />}
      />
      <StatCard
        label="Lifetime purchased"
        value={value(balance?.lifetimePurchased)}
        hint={balance ? "Across every pack" : "Not connected"}
        icon={<Receipt className="size-3.5" />}
      />
      <StatCard
        label="Lifetime spent"
        value={value(balance?.lifetimeSpent)}
        hint={balance ? "Across every job" : "Not connected"}
        icon={<Layers className="size-3.5" />}
      />
    </div>
  );
}

async function LedgerSection({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await dashboardData.creditTransactions(), preview);
  return <TransactionsTable query={query} />;
}
