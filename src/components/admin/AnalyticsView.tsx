"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { ANALYTICS_SERIES, BUSINESS_METRICS, MARGIN_CAVEAT } from "@/lib/admin/metrics";
import type { AnalyticsSeries } from "@/lib/admin/types";
import { ChartCard } from "./Chart";
import { MetricCard, DataNotice } from "./Primitives";
import { Panel, PanelHeading } from "@/components/dashboard/Primitives";
import { Clock, TrendingUp } from "@/components/ui/Icons";

const PERIODS = [
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 90 days", days: 90 },
  { value: "365d", label: "Last 12 months", days: 365 },
] as const;

type PeriodValue = (typeof PERIODS)[number]["value"];

/**
 * The analytics view.
 *
 * The period selector is real state: it changes what the page says it is
 * showing, and it will change the query in Phase 6. It is visible in the
 * empty states as well as the charts, so choosing a window is not a gesture
 * that only matters once data arrives.
 *
 * Every series below states its unit, its source and its arithmetic. Two of
 * them are deliberately imperfect and say so: storage expenditure is only
 * available where the provider reports it, and contribution margin excludes
 * payment processing fees. A margin that quietly omits a cost is worse than
 * no margin at all.
 */
export function AnalyticsView() {
  const [period, setPeriod] = useState<PeriodValue>("30d");
  const selected = PERIODS.find((entry) => entry.value === period) ?? PERIODS[1];

  // Phase 6 filters by this window. Today every series is empty, so the
  // window is expressed in the empty states rather than in the data.
  const series = useMemo<AnalyticsSeries[]>(
    () =>
      ANALYTICS_SERIES.map((entry) => ({
        ...entry,
        unavailableReason: `${entry.unavailableReason} No points exist for the ${selected.label.toLowerCase()}.`,
      })),
    [selected.label],
  );

  return (
    <div className="flex flex-col gap-7">
      {/* ---- period ---- */}
      <div className="flex flex-col gap-3 rounded-tile bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-base font-medium text-ink">Reporting period</p>
          <p className="mt-0.5 text-sm text-muted">
            Applies to every series below. Showing{" "}
            <span className="text-body">{selected.label.toLowerCase()}</span>.
          </p>
        </div>

        <div
          role="group"
          aria-label="Reporting period"
          className="flex flex-wrap rounded-control bg-white p-0.5"
        >
          {PERIODS.map((entry) => (
            <button
              key={entry.value}
              type="button"
              onClick={() => setPeriod(entry.value)}
              aria-pressed={period === entry.value}
              className={cn(
                "h-9 rounded-[0.4375rem] px-3 text-sm font-medium transition-colors duration-150",
                period === entry.value
                  ? "bg-violet-light text-violet"
                  : "text-body hover:text-ink",
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---- headline figures, same provenance as the overview ---- */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <TrendingUp className="size-4 text-violet" />
          <h2 className="text-lg font-semibold text-ink">Headline figures</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {BUSINESS_METRICS.flatMap((group) => group.metrics)
            .filter((metric) =>
              ["revenue_gross", "payments_successful", "provider_spend", "contribution_margin"].includes(
                metric.id,
              ),
            )
            .map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))}
        </div>
      </section>

      <DataNotice>
        <strong className="font-medium">
          No series below has been plotted.
        </strong>{" "}
        <span className="text-body">
          {MARGIN_CAVEAT} Two series are incomplete by design and say so where
          they appear: storage expenditure is only reported where the provider
          sends it, and repeat purchase rate needs a period with at least two
          purchases from the same customer before it is meaningful.
        </span>
      </DataNotice>

      {/* ---- the series ---- */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <Clock className="size-4 text-violet" />
          <h2 className="text-lg font-semibold text-ink">Series</h2>
          <span className="text-sm text-muted">
            {series.length} charts · {selected.label.toLowerCase()}
          </span>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          {series.map((entry) => (
            <ChartCard key={entry.id} series={entry} />
          ))}
        </div>
      </section>

      <Panel>
        <PanelHeading
          title="What is not charted, and why"
          description="Some things an operations panel is expected to show cannot be shown honestly here."
        />
        <ul className="flex flex-col gap-2.5">
          {[
            [
              "Revenue forecast",
              "A projection is a guess wearing a chart's clothes. Nothing is forecast anywhere in this panel.",
            ],
            [
              "Market share or competitor benchmarks",
              "No data source exists for these. Inventing a comparison is worse than omitting it.",
            ],
            [
              "Customer lifetime value",
              "Needs a purchase history long enough to be meaningful. With one-time credit packs there is no recurring revenue to extrapolate from.",
            ],
            [
              "Processing cost per clip",
              "The provider bills a job on the greater of its source minutes and its clip minutes, so a per-clip figure would be a derived number presented as a measurement.",
            ],
          ].map(([title, detail]) => (
            <li key={title} className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-[0.5rem] size-1 shrink-0 rounded-pill bg-muted"
              />
              <span className="text-base leading-relaxed text-body">
                <strong className="font-medium text-ink">{title}:</strong>{" "}
                {detail}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
