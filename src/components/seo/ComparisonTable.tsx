import { cn } from "@/lib/cn";
import {
  COMPARISON_ROWS,
  COMPETITOR_VERIFIED_ON,
  type Competitor,
} from "@/content/competitors";

/**
 * Head-to-head capability table.
 *
 * Two rules that must survive any edit:
 *
 *  1. The Zybble column carries an honest availability label. A capability
 *     that is planned but not yet shipped is labelled "planned", never
 *     presented as parity.
 *  2. Competitor cells describe published capabilities only. Nothing here is
 *     an inference about quality, and no weakness is invented.
 */

const STATUS_LABEL: Record<string, { text: string; className: string }> = {
  available: {
    text: "Available",
    className: "bg-success-soft text-success-ink",
  },
  planned: {
    text: "Planned",
    className: "bg-warning-soft text-warning-ink",
  },
  "not-offered": {
    text: "Not offered",
    className: "bg-surface-2 text-body",
  },
};

function ZybbleCell({
  value,
  status,
}: {
  value: string;
  status: keyof typeof STATUS_LABEL;
}) {
  const label = STATUS_LABEL[status];
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-base text-ink">{value}</span>
      <span
        className={cn(
          "w-fit rounded-pill px-2 py-0.5 text-xs font-medium",
          label.className,
        )}
      >
        {label.text}
      </span>
    </div>
  );
}

export function ComparisonTable({
  competitors,
  className,
}: {
  competitors: Competitor[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-panel border border-line",
        className,
      )}
    >
      <table className="w-full min-w-[46rem] border-collapse text-left">
        <caption className="sr-only">
          Zybble compared with {competitors.map((c) => c.name).join(", ")} on
          published pricing and capabilities, verified{" "}
          {COMPETITOR_VERIFIED_ON}
        </caption>
        <thead>
          <tr className="bg-surface">
            <th
              scope="col"
              className="w-[13rem] px-5 py-3.5 text-sm font-semibold text-ink"
            >
              <span className="sr-only">Capability</span>
            </th>
            <th
              scope="col"
              className="px-5 py-3.5 text-sm font-semibold text-violet"
            >
              Zybble
            </th>
            {competitors.map((competitor) => (
              <th
                key={competitor.slug}
                scope="col"
                className="px-5 py-3.5 text-sm font-semibold text-ink"
              >
                {competitor.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON_ROWS.map((row) => (
            <tr key={row.label} className="border-t border-line bg-white">
              <th
                scope="row"
                className="px-5 py-4 align-top text-base font-medium text-ink"
              >
                {row.label}
              </th>
              <td className="bg-violet-tint/60 px-5 py-4 align-top">
                <ZybbleCell value={row.zybble} status={row.status} />
              </td>
              {competitors.map((competitor) => (
                <td
                  key={competitor.slug}
                  className="px-5 py-4 align-top text-base text-body"
                >
                  {row.values[competitor.slug] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Pricing table for a single competitor, from their published plans. */
export function CompetitorPricingTable({
  competitor,
  className,
}: {
  competitor: Competitor;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-panel border border-line",
        className,
      )}
    >
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <caption className="sr-only">
          {competitor.name} published plans and prices, verified{" "}
          {COMPETITOR_VERIFIED_ON}
        </caption>
        <thead>
          <tr className="bg-surface">
            <th scope="col" className="px-5 py-3.5 text-sm font-semibold text-ink">
              Plan
            </th>
            <th scope="col" className="px-5 py-3.5 text-sm font-semibold text-ink">
              Month to month
            </th>
            <th scope="col" className="px-5 py-3.5 text-sm font-semibold text-ink">
              Billed yearly
            </th>
            <th scope="col" className="px-5 py-3.5 text-sm font-semibold text-ink">
              Allowance
            </th>
            <th scope="col" className="px-5 py-3.5 text-sm font-semibold text-ink">
              Notes
            </th>
          </tr>
        </thead>
        <tbody>
          {competitor.plans.map((plan) => (
            <tr key={plan.name} className="border-t border-line bg-white">
              <th
                scope="row"
                className="whitespace-nowrap px-5 py-4 align-top text-base font-medium text-ink"
              >
                {plan.name}
              </th>
              <td className="whitespace-nowrap px-5 py-4 align-top text-base text-body">
                {plan.monthlyUsd === null
                  ? "Custom"
                  : plan.monthlyUsd === 0
                    ? "$0"
                    : `$${plan.monthlyUsd}/mo`}
              </td>
              <td className="whitespace-nowrap px-5 py-4 align-top text-base text-body">
                {plan.annualMonthlyUsd === null
                  ? "—"
                  : `$${plan.annualMonthlyUsd}/mo ($${plan.annualTotalUsd}/yr)`}
              </td>
              <td className="px-5 py-4 align-top text-base text-body">
                {plan.allowance}
              </td>
              <td className="px-5 py-4 align-top text-base text-body">
                {plan.notes}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Provenance block. Every comparison page carries one — a competitor table
 * without a verification date and a source list is not trustworthy.
 */
export function VerificationNote({
  competitors,
}: {
  competitors: Competitor[];
}) {
  return (
    <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
      <h2 className="text-base font-semibold text-ink">
        How this comparison was put together
      </h2>
      <p className="mt-2 max-w-[78ch] text-base leading-relaxed text-body">
        Pricing and capabilities were verified on{" "}
        <strong className="font-medium text-ink">
          {COMPETITOR_VERIFIED_ON}
        </strong>{" "}
        from each vendor&apos;s own published pricing page and documentation.
        Zybble has not purchased, benchmarked or stress-tested any of these
        products, so nothing here is a claim about output quality — only about
        published prices, billing units and advertised capabilities.
      </p>
      <p className="mt-3 max-w-[78ch] text-base leading-relaxed text-body">
        Prices in this category change often, and at least one vendor changed
        its billing unit during 2026. Check the vendor&apos;s own page before
        making a decision on these numbers.
      </p>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {competitors.flatMap((competitor) =>
          competitor.sources.map((source) => (
            <a
              key={source.url}
              href={source.url}
              rel="nofollow noopener noreferrer"
              target="_blank"
              className="zy-link text-sm"
            >
              {source.label}
            </a>
          )),
        )}
      </div>
    </div>
  );
}
