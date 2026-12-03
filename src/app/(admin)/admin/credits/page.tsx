import type { Metadata } from "next";
import Link from "next/link";
import { CREDIT_POLICY, CREDIT_RULES } from "@/lib/dashboard/credits";
import { CreditAdjustTool } from "@/components/admin/CreditAdjustTool";
import { DataNotice } from "@/components/admin/Primitives";
import {
  PageHeader,
  Panel,
  PanelHeading,
} from "@/components/dashboard/Primitives";
import { ChevronRight, Receipt } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Credit Ledger" };

/**
 * The credit workspace: adjust a balance, and reach the full ledger.
 *
 * The rules rendered at the bottom come from the same module the customer
 * dashboard reads (`lib/dashboard/credits.ts`), so the promises made to a
 * customer and the behaviour an operator can produce cannot drift apart. If
 * the rules change, both surfaces change in the same commit or neither does.
 */
export default function AdminCreditsPage() {
  return (
    <>
      <PageHeader
        title="Credit Ledger"
        description="Adjust a customer balance through an auditable transaction, and read the full history of every movement."
        action={
          <Link
            href="/admin/transactions"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
          >
            <Receipt className="size-4" />
            All transactions
          </Link>
        }
      />

      <div className="flex flex-col gap-6">
        <DataNotice>
          <strong className="font-medium">
            There is no silent balance edit anywhere in this interface.
          </strong>{" "}
          <span className="text-body">
            Every change posts an immutable ledger transaction with your name
            and a written reason. The previous balance is preserved in that
            record, and nothing writes to a balance column directly. If a
            change cannot be justified, it cannot be made here.
          </span>
        </DataNotice>

        <CreditAdjustTool />

        {/* ---- the rules, from the shared module ---- */}
        <Panel>
          <PanelHeading
            title="How credits behave"
            description="Written into the product, not into this page. The customer dashboard reads the same source, so these are the rules customers are shown."
          />
          <dl className="grid gap-5 sm:grid-cols-2">
            {CREDIT_RULES.map((rule) => (
              <div key={rule.id}>
                <dt className="text-base font-semibold text-ink">{rule.title}</dt>
                <dd className="mt-1.5 text-base leading-relaxed text-body">
                  {rule.body}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 rounded-card bg-surface p-4">
            <p className="text-sm font-medium text-ink">Transaction kinds</p>
            <ul className="mt-2.5 grid gap-2 text-sm leading-relaxed text-body sm:grid-cols-2">
              {(
                [
                  ["Purchase", "Credits granted through a successful payment."],
                  ["Reservation", "Credits held while a job runs."],
                  ["Settlement", "The final charge, settled against confirmed provider usage."],
                  ["Release", "Reserved credits returned after a job ends."],
                  ["Promotional grant", "Credits added outside a purchase, excluded from revenue."],
                  ["Adjustment", "A correction, always with a recorded reason."],
                  ["Refund reversal", "Credits returned when a payment is refunded or charged back."],
                ] as const
              ).map(([title, detail]) => (
                <li key={title} className="flex gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-[0.45rem] size-1 shrink-0 rounded-pill bg-muted"
                  />
                  <span>
                    <strong className="font-medium text-ink">{title}:</strong>{" "}
                    {detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-6 flex items-start gap-2 rounded-card border border-line p-4 text-sm leading-relaxed text-body">
            <ChevronRight className="mt-0.5 size-3.5 shrink-0 text-muted" />
            <span>
              The current rate is {CREDIT_POLICY.creditsPerSourceMinute} credit
              per started source minute, with a minimum of{" "}
              {CREDIT_POLICY.minimumCredits} per job. The rate has not been
              confirmed by the owner yet — see{" "}
              <span className="font-mono text-ink">
                CREDIT_POLICY.rateConfirmedBy
              </span>
              , which is still null.
            </span>
          </p>
        </Panel>
      </div>
    </>
  );
}
