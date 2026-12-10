import type {
  AnalyticsPeriodKey,
  AnalyticsPoint,
  AnalyticsSeries,
  MetricGroup,
} from "./types";

/**
 * Business metrics and analytics series.
 *
 * A metric in an operations panel is only worth displaying if a reviewer can
 * check where it came from. So every figure below declares the record set it
 * is computed from and the arithmetic applied to it — and the overview
 * renders that provenance next to the number.
 *
 * This module is pure: it turns counted and summed records into the shapes
 * the pages render. `data.ts` reads the records; nothing here touches the
 * database, which is what lets the arithmetic be tested on its own.
 *
 * **Nothing here is a target, forecast or estimate** unless its label says
 * so. There are no projections on an operations overview.
 */

/** The window used by "active" and by every rolling rate. */
export const ACTIVITY_WINDOW_DAYS = 30;

/** What each metric is derived from. */
export const METRIC_SOURCE = {
  users: "the `profiles` table",
  payments: "`checkout_orders` with status `paid`",
  ledger: "`credit_ledger` (immutable, append-only)",
  provider: "`generations.provider_cost_usd`, written when a job settles",
  storage: "R2 billing, which is not reported to this application",
  generations: "`generations`, `clips` and `clip_assets`",
} as const;

/* ------------------------------------------------------------- the metrics */

/**
 * The counted and summed inputs behind the overview.
 *
 * A `null` sum means the bounded read did not see every record, so the
 * figure is not claimed. A zero means the records were read and the answer
 * was zero. The two must never be shown the same way.
 */
export type MetricInputs = {
  usersTotal: number;
  usersActive: number;
  paymentsSuccessful: number;
  revenueGrossUsd: number | null;
  generationsTotal: number;
  clipsDelivered: number;
  generationsFailed: number;
  creditsSold: number | null;
  creditsConsumed: number | null;
  providerSpendUsd: number | null;
};

const count = (value: number) => value.toLocaleString("en-GB");
const usd = (value: number | null) =>
  value === null
    ? null
    : `$${value.toLocaleString("en-GB", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
const credits = (value: number | null) =>
  value === null ? null : value.toLocaleString("en-GB");

export function businessMetrics(input: MetricInputs): MetricGroup[] {
  const margin =
    input.revenueGrossUsd === null || input.providerSpendUsd === null
      ? null
      : input.revenueGrossUsd - input.providerSpendUsd;

  return [
    {
      id: "business",
      title: "Business",
      description:
        "Counts and revenue taken from the account and payment records. Nothing here is projected.",
      metrics: [
        {
          id: "users_total",
          label: "Registered users",
          value: count(input.usersTotal),
          hint: "Every account created, including unverified ones.",
          unit: "count",
          source: METRIC_SOURCE.users,
          formula: "COUNT(profiles)",
        },
        {
          id: "users_active",
          label: "Active users",
          value: count(input.usersActive),
          hint: `Seen in the product within the last ${ACTIVITY_WINDOW_DAYS} days.`,
          unit: "count",
          source: METRIC_SOURCE.users,
          formula: `COUNT(profiles WHERE last_seen_at > now() - interval '${ACTIVITY_WINDOW_DAYS} days')`,
        },
        {
          id: "payments_successful",
          label: "Successful payments",
          value: count(input.paymentsSuccessful),
          hint: "Count of settled payments only. Excludes pending, failed and refunded.",
          unit: "count",
          source: METRIC_SOURCE.payments,
          formula: "COUNT(checkout_orders WHERE status = 'paid')",
        },
        {
          id: "revenue_gross",
          label: "Gross revenue",
          value: usd(input.revenueGrossUsd),
          hint: "Sum of settled payment amounts before any fees or refunds.",
          unit: "usd",
          source: METRIC_SOURCE.payments,
          formula: "SUM(amount_usd WHERE status = 'paid')",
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
          value: count(input.generationsTotal),
          hint: "Every job submitted to the provider, whatever its outcome.",
          unit: "count",
          source: METRIC_SOURCE.generations,
          formula: "COUNT(generations)",
        },
        {
          id: "clips_delivered",
          label: "Clips delivered",
          value: count(input.clipsDelivered),
          hint: "Rendered clips whose video file has been copied into storage.",
          unit: "count",
          source: METRIC_SOURCE.generations,
          formula:
            "COUNT(clip_assets WHERE kind = 'video' AND copy_status = 'copied')",
        },
        {
          id: "generations_failed",
          label: "Failed generations",
          value: count(input.generationsFailed),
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
          value: credits(input.creditsSold),
          hint: "Credits granted through purchases.",
          unit: "credits",
          source: METRIC_SOURCE.ledger,
          formula: "SUM(amount WHERE kind = 'purchase')",
        },
        {
          id: "credits_consumed",
          label: "Credits consumed",
          value: credits(input.creditsConsumed),
          hint: "Credits settled against completed jobs.",
          unit: "credits",
          source: METRIC_SOURCE.ledger,
          formula: "ABS(SUM(amount WHERE kind = 'settlement'))",
        },
        {
          id: "provider_spend",
          label: "ClipSDK expenditure",
          value: usd(input.providerSpendUsd),
          hint: "Confirmed provider cost, not an estimate.",
          unit: "usd",
          source: METRIC_SOURCE.provider,
          formula: "SUM(provider_cost_usd)",
        },
        {
          id: "contribution_margin",
          label: "Contribution margin",
          value: usd(margin),
          hint: "Gross revenue less provider cost. Storage is not reported and payment fees are not deducted, so this is an upper bound.",
          unit: "usd",
          source: `${METRIC_SOURCE.payments} + ${METRIC_SOURCE.provider}`,
          formula: "gross revenue − ClipSDK expenditure",
        },
      ],
    },
  ];
}

/**
 * A margin that quietly omits a cost is worse than no margin. Stated on the
 * card, and repeated on the overview.
 */
export const MARGIN_CAVEAT =
  "Contribution margin subtracts ClipSDK expenditure from gross revenue. Storage cost is not reported to this application, and payment processing fees, refunds and tax are not deducted, so treat it as an upper bound.";

/* ------------------------------------------------------------- analytics */

export type AnalyticsOrder = {
  createdAt: string;
  amountUsd: number;
  packSlug: string;
  userId: string;
};

export type AnalyticsGeneration = {
  createdAt: string;
  completedAt: string | null;
  status: string;
  clipCount: number;
  providerCostUsd: number | null;
};

/**
 * Every record the series are computed from, read once and bounded.
 *
 * The rows are not pre-filtered by period: the conversion series is
 * cumulative, so it needs the history as well as the window. `truncated`
 * says whether a bounded read left records behind; a series that depends on
 * a truncated set is not drawn rather than drawn from part of the data.
 */
export type AnalyticsInputs = {
  orders: AnalyticsOrder[];
  purchases: Array<{ createdAt: string; amount: number }>;
  generations: AnalyticsGeneration[];
  registeredAt: string[];
  truncated: { orders: boolean; purchases: boolean; generations: boolean; users: boolean };
};

export type AnalyticsPeriod = {
  key: AnalyticsPeriodKey;
  /** Length of the reporting window in days. */
  days: number;
  /** What the selector calls it. */
  label: string;
};

/** The reporting windows, shortest first. */
export const ANALYTICS_PERIODS: AnalyticsPeriod[] = [
  { key: "7d", days: 7, label: "Last 7 days" },
  { key: "30d", days: 30, label: "Last 30 days" },
  { key: "90d", days: 90, label: "Last 90 days" },
  { key: "365d", days: 365, label: "Last 12 months" },
];

const DAY = 24 * 60 * 60 * 1000;

function dayOf(iso: string): string {
  return iso.slice(0, 10);
}

function monthOf(iso: string): string {
  return iso.slice(0, 7);
}

function inPeriod(iso: string, start: number): boolean {
  const at = new Date(iso).getTime();
  return !Number.isNaN(at) && at >= start;
}

/** Sums `value` into the bucket `keyOf` names, skipping records before `start`. */
function sumBy<T>(
  rows: T[],
  dateOf: (row: T) => string,
  keyOf: (row: T) => string,
  valueOf: (row: T) => number | null,
  start: number,
): Map<string, number> {
  const out = new Map<string, number>();
  for (const row of rows) {
    const value = valueOf(row);
    if (value === null || !inPeriod(dateOf(row), start)) continue;
    const key = keyOf(row);
    out.set(key, (out.get(key) ?? 0) + value);
  }
  return out;
}

function points(map: Map<string, number>, round = 2): AnalyticsPoint[] {
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([bucket, value]) => ({ bucket, value: Math.round(value * 10 ** round) / 10 ** round }));
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1));
  return sorted[index] ?? 0;
}

function median(sorted: number[]) {
  return percentile(sorted, 0.5);
}

const TRUNCATED =
  "More records exist than this page reads, so this series is not drawn from part of the data. Narrow the reporting period.";

function noRecords(period: AnalyticsPeriod) {
  return `No records fall in the ${period.label.toLowerCase()}.`;
}

/**
 * The series the analytics page offers, computed from real records.
 *
 * A series with no points in the period carries an `unavailableReason` that
 * says exactly that. It does not draw a flat line at zero, and it does not
 * render axes with made-up ticks — both look like evidence of something
 * that did not happen.
 */
export function analyticsSeries(
  input: AnalyticsInputs,
  period: AnalyticsPeriod,
  now = Date.now(),
): AnalyticsSeries[] {
  const start = now - period.days * DAY;
  const reason = (truncated: boolean, hasRows: boolean) =>
    truncated ? TRUNCATED : hasRows ? null : noRecords(period);

  // ---- payments ----
  const ordersInPeriod = input.orders.filter((order) => inPeriod(order.createdAt, start));
  const revenueByDay = sumBy(input.orders, (o) => o.createdAt, (o) => dayOf(o.createdAt), (o) => o.amountUsd, start);
  const revenueByPack = new Map<string, number>();
  for (const order of ordersInPeriod) {
    revenueByPack.set(order.packSlug, (revenueByPack.get(order.packSlug) ?? 0) + order.amountUsd);
  }

  const ordersPerDay = new Map<string, number>();
  for (const order of ordersInPeriod) {
    const day = dayOf(order.createdAt);
    ordersPerDay.set(day, (ordersPerDay.get(day) ?? 0) + 1);
  }
  const averageByDay = new Map<string, number>();
  for (const [day, total] of revenueByDay) {
    averageByDay.set(day, total / (ordersPerDay.get(day) ?? 1));
  }

  // Buyers per month, and how many of them bought more than once.
  const buyersPerMonth = new Map<string, Map<string, number>>();
  for (const order of ordersInPeriod) {
    const month = monthOf(order.createdAt);
    const buyers = buyersPerMonth.get(month) ?? new Map<string, number>();
    buyers.set(order.userId, (buyers.get(order.userId) ?? 0) + 1);
    buyersPerMonth.set(month, buyers);
  }
  const repeatByMonth = new Map<string, number>();
  for (const [month, buyers] of buyersPerMonth) {
    const repeat = [...buyers.values()].filter((n) => n >= 2).length;
    repeatByMonth.set(month, (repeat / buyers.size) * 100);
  }

  // ---- credits ----
  const creditsByDay = sumBy(
    input.purchases,
    (row) => row.createdAt,
    (row) => dayOf(row.createdAt),
    (row) => row.amount,
    start,
  );

  // ---- processing ----
  const finished = input.generations.filter(
    (row) =>
      inPeriod(row.createdAt, start) &&
      (row.status === "completed" || row.status === "failed" || row.status === "cancelled"),
  );
  const finishedPerDay = new Map<string, number>();
  const deliveredPerDay = new Map<string, number>();
  for (const row of finished) {
    const day = dayOf(row.createdAt);
    finishedPerDay.set(day, (finishedPerDay.get(day) ?? 0) + 1);
    if (row.clipCount > 0) deliveredPerDay.set(day, (deliveredPerDay.get(day) ?? 0) + 1);
  }
  const successByDay = new Map<string, number>();
  for (const [day, total] of finishedPerDay) {
    successByDay.set(day, ((deliveredPerDay.get(day) ?? 0) / total) * 100);
  }

  const providerByDay = sumBy(
    input.generations,
    (row) => row.createdAt,
    (row) => dayOf(row.createdAt),
    (row) => row.providerCostUsd,
    start,
  );

  const latencyByDay = new Map<string, number[]>();
  for (const row of input.generations) {
    if (!row.completedAt || !inPeriod(row.completedAt, start)) continue;
    const seconds = (new Date(row.completedAt).getTime() - new Date(row.createdAt).getTime()) / 1000;
    if (!Number.isFinite(seconds) || seconds < 0) continue;
    const day = dayOf(row.completedAt);
    const list = latencyByDay.get(day) ?? [];
    list.push(seconds);
    latencyByDay.set(day, list);
  }
  const medianByDay = new Map<string, number>();
  const p95ByDay = new Map<string, number>();
  for (const [day, list] of latencyByDay) {
    const sorted = [...list].sort((a, b) => a - b);
    medianByDay.set(day, median(sorted));
    p95ByDay.set(day, percentile(sorted, 0.95));
  }

  // ---- conversion: buyers and accounts, both cumulative, by month ----
  const months = new Set<string>();
  for (const order of input.orders) months.add(monthOf(order.createdAt));
  for (const at of input.registeredAt) months.add(monthOf(at));
  const conversionByMonth = new Map<string, number>();
  for (const month of [...months].sort()) {
    const [year, monthNumber] = month.split("-").map(Number);
    // The first instant of the following month: `monthNumber` is already
    // one past the zero-based index Date.UTC expects.
    const end = Date.UTC(year ?? 1970, monthNumber ?? 1, 1);
    const buyers = new Set(
      input.orders
        .filter((order) => new Date(order.createdAt).getTime() < end)
        .map((order) => order.userId),
    ).size;
    const users = input.registeredAt.filter(
      (at) => new Date(at).getTime() < end,
    ).length;
    if (users > 0) conversionByMonth.set(month, (buyers / users) * 100);
  }

  const packLabel = (slug: string) => slug.charAt(0).toUpperCase() + slug.slice(1);

  return [
    {
      id: "daily_revenue",
      title: "Daily revenue",
      description: "Settled payment value per day, over the selected period.",
      unit: "usd",
      points: points(revenueByDay),
      source: METRIC_SOURCE.payments,
      formula: "SUM(amount_usd) grouped by DATE(created_at), status = 'paid'",
      unavailableReason: reason(input.truncated.orders, ordersInPeriod.length > 0),
    },
    {
      id: "revenue_by_package",
      title: "Revenue by package",
      description: "Which credit pack earns what.",
      unit: "usd",
      points: points(
        new Map([...revenueByPack.entries()].map(([slug, value]) => [packLabel(slug), value])),
      ),
      source: METRIC_SOURCE.payments,
      formula: "SUM(amount_usd) grouped by pack_slug",
      unavailableReason: reason(input.truncated.orders, ordersInPeriod.length > 0),
    },
    {
      id: "credit_sales",
      title: "Credits sold",
      description: "Credits granted through purchases per day.",
      unit: "credits",
      points: points(creditsByDay, 0),
      source: METRIC_SOURCE.ledger,
      formula: "SUM(amount) grouped by day, kind = 'purchase'",
      unavailableReason: reason(
        input.truncated.purchases,
        input.purchases.some((row) => inPeriod(row.createdAt, start)),
      ),
    },
    {
      id: "repeat_purchase_rate",
      title: "Repeat purchase rate",
      description:
        "Share of buying customers who bought more than once, in the selected period.",
      unit: "percent",
      points: points(repeatByMonth, 1),
      source: METRIC_SOURCE.payments,
      formula: "buyers with ≥ 2 paid orders ÷ buyers with ≥ 1, grouped by month",
      unavailableReason: reason(input.truncated.orders, ordersInPeriod.length > 0),
    },
    {
      id: "average_purchase_value",
      title: "Average purchase value",
      description: "Mean settled payment amount.",
      unit: "usd",
      points: points(averageByDay),
      source: METRIC_SOURCE.payments,
      formula: "AVG(amount_usd) grouped by day, status = 'paid'",
      unavailableReason: reason(input.truncated.orders, ordersInPeriod.length > 0),
    },
    {
      id: "provider_cost",
      title: "ClipSDK cost",
      description: "Confirmed provider expenditure per day.",
      unit: "usd",
      points: points(providerByDay, 4),
      source: METRIC_SOURCE.provider,
      formula: "SUM(provider_cost_usd) grouped by day",
      unavailableReason: reason(
        input.truncated.generations,
        input.generations.some((row) => inPeriod(row.createdAt, start)),
      ),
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
        "Storage billing is not reported to this application, so no figure is shown rather than an estimate.",
    },
    {
      id: "generation_success_rate",
      title: "Generation success rate",
      description: "Share of finished jobs that delivered at least one clip.",
      unit: "percent",
      points: points(successByDay, 1),
      source: METRIC_SOURCE.generations,
      formula: "finished jobs with clip_count > 0 ÷ finished jobs, grouped by day",
      unavailableReason: reason(input.truncated.generations, finished.length > 0),
    },
    {
      id: "generation_latency",
      title: "Generation latency (median)",
      description: "Median time from submission to completion.",
      unit: "duration",
      points: points(medianByDay, 1),
      source: METRIC_SOURCE.generations,
      formula: "MEDIAN(completed_at − created_at) grouped by day",
      unavailableReason: reason(input.truncated.generations, latencyByDay.size > 0),
    },
    {
      id: "generation_latency_p95",
      title: "Generation latency (95th percentile)",
      description: "The slowest one job in twenty took this long.",
      unit: "duration",
      points: points(p95ByDay, 1),
      source: METRIC_SOURCE.generations,
      formula: "PERCENTILE_CONT(0.95) of (completed_at − created_at), grouped by day",
      unavailableReason: reason(input.truncated.generations, latencyByDay.size > 0),
    },
    {
      id: "customer_conversion",
      title: "Customer conversion",
      description: "Share of registered users who have completed a purchase.",
      unit: "percent",
      points: points(conversionByMonth, 1),
      source: `${METRIC_SOURCE.users} + ${METRIC_SOURCE.payments}`,
      formula: "distinct buyers to date ÷ accounts registered to date, grouped by month",
      unavailableReason:
        input.truncated.orders || input.truncated.users
          ? TRUNCATED
          : input.registeredAt.length === 0
            ? "No accounts have been registered yet."
            : null,
    },
  ];
}

/**
 * The chart shapes.
 *
 * Only bar, line and horizontal-bar shapes are declared because those are
 * the only ones a time series and a breakdown need. A chart type that cannot
 * be filled with real points is not rendered at all — there is no decorative
 * sparkline, no gradient area and no radial gauge anywhere in this
 * application.
 */
export type ChartKind = "bar" | "line" | "horizontal-bar";

export function chartKindFor(series: AnalyticsSeries): ChartKind {
  if (series.id === "revenue_by_package") return "horizontal-bar";
  return series.unit === "percent" || series.unit === "duration"
    ? "line"
    : "bar";
}
