import type { AnalyticsSeries, MetricGroup } from "./types";

/**
 * Business metrics and analytics series, defined as specifications.
 *
 * A metric in an operations panel is only worth displaying if a reviewer can
 * check where it came from. So every figure below declares the record set it
 * is computed from and the arithmetic applied to it — and the overview
 * renders that provenance next to the number.
 *
 * The specifications are real. The *values* are not: with no database and no
 * provider account connected, nothing is computed, and every figure renders
 * an em dash. That is the honest state, and it is more useful to an operator
 * than a plausible-looking zero — a zero is a claim that the number is zero,
 * while a dash says the measurement is not being made yet.
 *
 * **Nothing here is a target, forecast or estimate** unless its label says
 * so. There are no projections on an operations overview.
 */

/** The window used by "active" and by every rolling rate. */
export const ACTIVITY_WINDOW_DAYS = 30;

/**
 * What each metric is derived from. Phase 6 must compute against exactly
 * these record sets; changing the source changes the meaning of the number.
 */
export const METRIC_SOURCE = {
  users: "the `profiles` table with Supabase auth timestamps",
  payments: "settled Dodo Payments records, matched to `purchases`",
  ledger: "`credit_transactions` (immutable, append-only)",
  provider: "ClipSDK job records and their confirmed billable minutes",
  storage: "R2 bucket inventory and billing, where available",
  generations: "`generations` and `clips`",
} as const;

export const BUSINESS_METRICS: MetricGroup[] = [
  {
    id: "business",
    title: "Business",
    description:
      "Counts and revenue taken from the account and payment records. Nothing here is projected.",
    metrics: [
      {
        id: "users_total",
        label: "Registered users",
        value: null,
        hint: "Every account created, including unverified ones.",
        unit: "count",
        source: METRIC_SOURCE.users,
        formula: "COUNT(profiles)",
      },
      {
        id: "users_active",
        label: "Active users",
        value: null,
        hint: `Signed in within the last ${ACTIVITY_WINDOW_DAYS} days.`,
        unit: "count",
        source: METRIC_SOURCE.users,
        formula: `COUNT(profiles WHERE last_sign_in_at > now() - interval '${ACTIVITY_WINDOW_DAYS} days')`,
      },
      {
        id: "payments_successful",
        label: "Successful payments",
        value: null,
        hint: "Count of settled payments only. Excludes pending, failed and refunded.",
        unit: "count",
        source: METRIC_SOURCE.payments,
        formula: "COUNT(purchases WHERE status = 'succeeded')",
      },
      {
        id: "revenue_gross",
        label: "Gross revenue",
        value: null,
        hint: "Sum of settled payment amounts before any fees or refunds.",
        unit: "usd",
        source: METRIC_SOURCE.payments,
        formula: "SUM(amount_usd WHERE status = 'succeeded')",
      },
    ],
  },
  {
    id: "processing",
    title: "Processing",
    description:
      "What Zybble actually ran and what it actually returned, from the generation and clip records.",
    metrics: [
      {
        id: "generations_total",
        label: "Generations run",
        value: null,
        hint: "Every job submitted to the provider, whatever its outcome.",
        unit: "count",
        source: METRIC_SOURCE.generations,
        formula: "COUNT(generations)",
      },
      {
        id: "clips_delivered",
        label: "Clips generated",
        value: null,
        hint: "Clips successfully rendered and copied into storage.",
        unit: "count",
        source: METRIC_SOURCE.generations,
        formula: "COUNT(clips WHERE asset_status = 'copied')",
      },
      {
        id: "generations_failed",
        label: "Failed generations",
        value: null,
        hint: "Jobs that did not produce clips. Their reservations were released.",
        unit: "count",
        source: METRIC_SOURCE.generations,
        formula: "COUNT(generations WHERE status = 'failed')",
      },
    ],
  },
  {
    id: "unit_economics",
    title: "Credit economy",
    description:
      "Credits sold against credits consumed, and what the processing behind them cost.",
    metrics: [
      {
        id: "credits_sold",
        label: "Credits sold",
        value: null,
        hint: "Credits granted through purchases.",
        unit: "credits",
        source: METRIC_SOURCE.ledger,
        formula: "SUM(amount WHERE kind = 'purchase')",
      },
      {
        id: "credits_consumed",
        label: "Credits consumed",
        value: null,
        hint: "Credits settled against completed jobs.",
        unit: "credits",
        source: METRIC_SOURCE.ledger,
        formula: "ABS(SUM(amount WHERE kind = 'settlement'))",
      },
      {
        id: "provider_spend",
        label: "ClipSDK expenditure",
        value: null,
        hint: "Confirmed provider cost, not an estimate.",
        unit: "usd",
        source: METRIC_SOURCE.provider,
        formula:
          "SUM(billable_minutes × per-minute rate) across settled jobs",
      },
      {
        id: "contribution_margin",
        label: "Contribution margin",
        value: null,
        hint: "Gross revenue less provider and storage cost. Payment processing fees are not yet deducted.",
        unit: "usd",
        source: `${METRIC_SOURCE.payments} + ${METRIC_SOURCE.provider} + ${METRIC_SOURCE.storage}`,
        formula:
          "gross revenue − ClipSDK expenditure − storage expenditure",
      },
    ],
  },
];

/**
 * A margin that quietly omits a cost is worse than no margin. Stated on the
 * card, and repeated on the overview.
 */
export const MARGIN_CAVEAT =
  "Contribution margin subtracts provider and storage cost from gross revenue. Payment processing fees, refunds and tax are not yet deducted, so treat it as an upper bound.";

/** Metric ids that cannot be shown honestly without a period of history. */
export const METRICS_NEEDING_HISTORY = [
  "users_active",
  "credits_consumed",
  "contribution_margin",
];

/* ------------------------------------------------------------- analytics */

/**
 * The series the analytics page offers. Each declares its unit, source and
 * formula, and carries an `unavailableReason` until real points exist.
 *
 * A chart with no data renders an explanatory empty state. It does not draw
 * a flat line at zero, and it does not render axes with made-up ticks —
 * both look like evidence of something that did not happen.
 */
export const ANALYTICS_SERIES: AnalyticsSeries[] = [
  {
    id: "daily_revenue",
    title: "Daily revenue",
    description: "Settled payment value per day, over the selected period.",
    unit: "usd",
    points: [],
    source: METRIC_SOURCE.payments,
    formula: "SUM(amount_usd) grouped by DATE(created_at), status = 'succeeded'",
    unavailableReason: "No payment records are connected in this build.",
  },
  {
    id: "revenue_by_package",
    title: "Revenue by package",
    description: "Which credit pack earns what.",
    unit: "usd",
    points: [],
    source: METRIC_SOURCE.payments,
    formula: "SUM(amount_usd) grouped by pack_name",
    unavailableReason: "No payment records are connected in this build.",
  },
  {
    id: "credit_sales",
    title: "Credits sold",
    description: "Credits granted through purchases per day.",
    unit: "credits",
    points: [],
    source: METRIC_SOURCE.ledger,
    formula: "SUM(amount) grouped by day, kind = 'purchase'",
    unavailableReason: "No credit ledger is connected in this build.",
  },
  {
    id: "repeat_purchase_rate",
    title: "Repeat purchase rate",
    description:
      "Share of buying customers who bought more than once, in the selected period.",
    unit: "percent",
    points: [],
    source: METRIC_SOURCE.payments,
    formula:
      "buyers with ≥ 2 succeeded payments ÷ buyers with ≥ 1, grouped by month",
    unavailableReason: "No payment records are connected in this build.",
  },
  {
    id: "average_purchase_value",
    title: "Average purchase value",
    description: "Mean settled payment amount.",
    unit: "usd",
    points: [],
    source: METRIC_SOURCE.payments,
    formula: "AVG(amount_usd) grouped by day, status = 'succeeded'",
    unavailableReason: "No payment records are connected in this build.",
  },
  {
    id: "provider_cost",
    title: "ClipSDK cost",
    description: "Confirmed provider expenditure per day.",
    unit: "usd",
    points: [],
    source: METRIC_SOURCE.provider,
    formula: "SUM(billable_minutes × per-minute rate) grouped by day",
    unavailableReason: "No ClipSDK job records are connected in this build.",
  },
  {
    id: "storage_cost",
    title: "Storage expenditure",
    description: "What R2 is costing. Only shown where the provider reports it.",
    unit: "usd",
    points: [],
    source: METRIC_SOURCE.storage,
    formula: "provider-reported storage billing grouped by day",
    unavailableReason:
      "Storage billing is not reported to this application yet, so no figure is shown rather than an estimate.",
  },
  {
    id: "generation_success_rate",
    title: "Generation success rate",
    description: "Share of jobs that delivered at least one clip.",
    unit: "percent",
    points: [],
    source: METRIC_SOURCE.generations,
    formula: "jobs with clip_count > 0 ÷ jobs, grouped by day",
    unavailableReason: "No generation records are connected in this build.",
  },
  {
    id: "generation_latency",
    title: "Generation latency",
    description:
      "Time from submission to completion. Median and 95th percentile.",
    unit: "duration",
    points: [],
    source: METRIC_SOURCE.generations,
    formula:
      "PERCENTILE_CONT(0.5) and (0.95) of (completed_at − created_at), grouped by day",
    unavailableReason: "No generation records are connected in this build.",
  },
  {
    id: "customer_conversion",
    title: "Customer conversion",
    description: "Share of registered users who completed a purchase.",
    unit: "percent",
    points: [],
    source: `${METRIC_SOURCE.users} + ${METRIC_SOURCE.payments}`,
    formula: "distinct buyers ÷ registered users, grouped by month",
    unavailableReason: "No account or payment records are connected in this build.",
  },
];

/**
 * The one chart shape offered today.
 *
 * Only bar and line shapes are declared because those are the only two a
 * time series needs. A chart type that cannot be filled with real points is
 * not rendered at all — there is no decorative sparkline, no gradient area
 * and no radial gauge anywhere in this application.
 */
export type ChartKind = "bar" | "line" | "horizontal-bar";

export function chartKindFor(series: AnalyticsSeries): ChartKind {
  if (series.id === "revenue_by_package") return "horizontal-bar";
  return series.unit === "percent" || series.unit === "duration"
    ? "line"
    : "bar";
}
