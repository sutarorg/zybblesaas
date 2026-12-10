import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { BusinessMetric, MetricGroup } from "@/lib/admin/types";
import type { Query } from "@/lib/dashboard/types";
import { Alert, Clock, ExternalLink, ShieldCheck } from "@/components/ui/Icons";

/**
 * Shared pieces of the administration interface.
 *
 * The interesting one is `MetricCard`. An operations figure that cannot be
 * checked is decoration, so every card carries the record set it is computed
 * from and the arithmetic applied. An operator can look at a number and
 * immediately say where it came from — which is the only thing that makes a
 * business dashboard worth having.
 */

/* ------------------------------------------------------------- metric card */

export function MetricCard({ metric }: { metric: BusinessMetric }) {
  return (
    <div className="flex flex-col rounded-tile bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-body">{metric.label}</p>
        <UnitTag unit={metric.unit} />
      </div>

      <p
        data-metric-value
        className="mt-3 text-[1.75rem] font-semibold tabular-nums leading-none tracking-[-0.02em] text-ink"
      >
        {metric.value ?? "—"}
      </p>

      <p className="mt-2 text-sm leading-relaxed text-muted">{metric.hint}</p>

      <Provenance source={metric.source} formula={metric.formula} />
    </div>
  );
}

function UnitTag({ unit }: { unit: BusinessMetric["unit"] }) {
  const label = {
    count: "count",
    usd: "USD",
    credits: "credits",
    percent: "%",
    duration: "time",
  }[unit];

  return (
    <span className="shrink-0 rounded-pill bg-surface-2 px-2 py-0.5 text-[0.625rem] font-medium uppercase tracking-[0.06em] text-body">
      {label}
    </span>
  );
}

/**
 * Where a number came from.
 *
 * Shown on every financial figure rather than hidden in documentation.
 * `formula` is rendered as code because it is meant to be checked, not read
 * as prose.
 */
export function Provenance({
  source,
  formula,
  className,
}: {
  source: string;
  formula: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted",
        className,
      )}
    >
      <p>
        <span className="font-medium text-body">From</span> {source}
      </p>
      <p className="mt-1 font-mono text-[0.6875rem] text-muted">{formula}</p>
    </div>
  );
}

export function MetricGroupPanel({ group }: { group: MetricGroup }) {
  return (
    <section>
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-ink">{group.title}</h2>
        <p className="mt-0.5 max-w-[70ch] text-base leading-relaxed text-body">
          {group.description}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {group.metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- status pill */

const PILL_TONES = {
  success: "bg-success-soft text-success-ink",
  error: "bg-error-soft text-error-ink",
  warning: "bg-warning-soft text-warning-ink",
  neutral: "bg-surface-2 text-body",
  info: "bg-violet-light text-violet",
} as const;

export type PillTone = keyof typeof PILL_TONES;

export function StatusPill({
  tone = "neutral",
  children,
  spinner = false,
  className,
}: {
  tone?: PillTone;
  children: ReactNode;
  spinner?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        PILL_TONES[tone],
        className,
      )}
    >
      {spinner ? (
        <span
          aria-hidden="true"
          className="size-1.5 animate-pulse rounded-pill bg-current motion-reduce:animate-none"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 rounded-pill bg-current",
            tone === "neutral" && "opacity-60",
          )}
        />
      )}
      {children}
    </span>
  );
}

/* ----------------------------------------------------------------- notices */

/**
 * The one notice that explains why the numbers are missing.
 *
 * Placed once per page rather than hedged into every card, because the
 * reason is structural: it applies to all of the operational data at once.
 */
export function DataNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-tile bg-warning-soft p-4">
      <Alert className="mt-0.5 size-4 shrink-0 text-warning" />
      <div className="min-w-0 text-base leading-relaxed text-ink">{children}</div>
    </div>
  );
}

/**
 * The sentence to show under a panel that has nothing to render.
 *
 * A panel that falls back to "No record." when the read actually failed
 * hides the failure; this names the cause for each state instead.
 */
export function reasonFor(query: Query<unknown>): string {
  switch (query.state) {
    case "unavailable":
      return query.reason;
    case "error":
      return query.message;
    case "loading":
      return "Still loading.";
    default:
      return "No record.";
  }
}

/** Explains a governance gate that is not yet satisfied. */
export function GovernanceGate({
  satisfied,
  title,
  pendingText,
  satisfiedText,
}: {
  satisfied: boolean;
  title: string;
  pendingText: string;
  satisfiedText: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-control border p-3",
        satisfied
          ? "border-success/30 bg-success-soft"
          : "border-warning/40 bg-warning-soft",
      )}
    >
      {satisfied ? (
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-ink" />
      ) : (
        <Alert className="mt-0.5 size-4 shrink-0 text-warning-ink" />
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-body">
          {satisfied ? satisfiedText : pendingText}
        </p>
      </div>
    </div>
  );
}

/** A timestamp plus the fact that it is the last known one. */
export function Timestamp({
  value,
  label,
}: {
  value: string | null;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <Clock className="size-3.5 shrink-0" />
      <span>
        {label}
        {value ? ` · ${value}` : ""}
      </span>
    </span>
  );
}

/* ------------------------------------------------------- table empty states */

/**
 * Empty table states answer a question, so they name the question.
 *
 * `title` says what is missing, `description` says why that might be and
 * what would make it appear. A bare "no data" leaves an operator with
 * nothing to do.
 */
export function TableEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="px-6 py-14 text-center">
      <h3 className="text-subsection text-ink">{title}</h3>
      <p className="mx-auto mt-2.5 max-w-[52ch] text-base leading-relaxed text-body">
        {description}
      </p>
      {action ? (
        <a
          href={action.href}
          className="mt-6 inline-flex h-11 items-center justify-center gap-1.5 rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
        >
          {action.label}
          <ExternalLink className="size-3.5" />
        </a>
      ) : null}
    </div>
  );
}

/** The filter version of the above: the set is not empty, the filters are. */
export function NoResultsState({
  onClear,
  noun = "records",
}: {
  onClear?: () => void;
  noun?: string;
}) {
  return (
    <div className="px-6 py-14 text-center">
      <h3 className="text-subsection text-ink">
        Nothing matches those filters.
      </h3>
      <p className="mx-auto mt-2.5 max-w-[48ch] text-base leading-relaxed text-body">
        {onClear
          ? `Try widening the search or clearing a filter to see ${noun} again.`
          : `Try widening the search or clearing a filter to see ${noun}.`}
      </p>
      {onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
        >
          Clear all filters
        </button>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------ small pieces */

export function KeyRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3 py-2.5">
      <dt className="shrink-0 text-base text-body">{label}</dt>
      <dd
        className={cn(
          "min-w-0 break-words text-right text-base font-medium text-ink",
          mono && "font-mono text-sm",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

export function KeyList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "flex flex-col divide-y divide-[var(--color-line)] border-y border-line",
        className,
      )}
    >
      {children}
    </dl>
  );
}
