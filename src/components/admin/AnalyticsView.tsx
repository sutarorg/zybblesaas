"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { ANALYTICS_PERIODS, MARGIN_CAVEAT } from "@/lib/admin/metrics";
import type { AnalyticsBundle, AnalyticsPeriodKey } from "@/lib/admin/types";
import { formatDateTime } from "@/lib/dashboard/format";
import { ChartCard } from "./Chart";
import { MetricCard, DataNotice, Timestamp } from "./Primitives";
import { Panel, PanelHeading } from "@/components/dashboard/Primitives";
import { Clock, TrendingUp } from "@/components/ui/Icons";

/** The headline cards, in the order they are shown. */
const HEADLINE = [
  "revenue_gross",
  "payments_successful",
  "provider_spend",
  "contribution_margin",
];

/**
 * The analytics page.
 *
 * Every figure and every point is computed on the server from the records
 * and handed to this component; nothing here reads a database or invents a
 * number. Switching the period only chooses between the series that were
 * computed for it.
 *
 * Every series states its unit, its source and its arithmetic. Two of them
 * are deliberately imperfect and say so: storage expenditure is only
 * available where the provider reports it, and contribution margin excludes
 * payment processing fees. A margin that quietly omits a cost is worse than
 * no margin at all.
 */
export function AnalyticsView({ bundle }: { bundle: AnalyticsBundle }) {
  const [period, setPeriod] = useState<AnalyticsPeriodKey>("30d");
  const selected =
    ANALYTICS_PERIODS.find((entry) => entry.key === period) ?? ANALYTICS_PERIODS[1];
  const series = bundle.series[selected.key];
  const headline = bundle.metrics
    .flatMap((group) => group.metrics)
    .filter((metric) => HEADLINE.includes(metric.id));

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
          {ANALYTICS_PERIODS.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => setPeriod(entry.key)}
              aria-pressed={period === entry.key}
              className={cn(
                "h-9 rounded-[0.4375rem] px-3 text-sm font-medium transition-colors duration-150",
                period === entry.key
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
          {headline.map((metric) => (
            <MetricCard key={metric.id} metric={metric} />
          ))}
        </div>
        <div className="mt-3">
          <Timestamp value={formatDateTime(bundle.readAt)} label="Records read" />
        </div>
      </section>

      <DataNotice>
        <strong className="font-medium">
          Two series are incomplete by design.
        </strong>{" "}
        <span className="text-body">
          {MARGIN_CAVEAT} Storage expenditure is only reported where the
          provider sends it, and repeat purchase rate needs a period with at
          least two purchases from the same customer before it is meaningful.
          Each says so where it appears rather than drawing a line at zero.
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
