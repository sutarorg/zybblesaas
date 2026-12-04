import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { GenerationStatus } from "@/lib/dashboard/types";
import { STATUS_META } from "@/lib/dashboard/types";
import { Alert, Plus, Spinner } from "@/components/ui/Icons";

/* ------------------------------------------------------------ page header */

export function PageHeader({
  title,
  description,
  action,
  meta,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.025em] text-ink sm:text-[2rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-[62ch] text-base leading-relaxed text-body">
            {description}
          </p>
        ) : null}
        {meta ? <div className="mt-3">{meta}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/* ----------------------------------------------------------------- surface */

export function Panel({
  children,
  className,
  padded = true,
  tone = "default",
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  /** Border colour is a variant, not an override — see EMPTY_TONES. */
  tone?: "default" | "danger";
}) {
  return (
    <section
      className={cn(
        "rounded-tile",
        tone === "danger" ? "bg-error-soft" : "bg-surface",
        padded && "p-5 sm:p-6",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PanelHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-base leading-relaxed text-body">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/* -------------------------------------------------------------- stat card */

/**
 * A single number.
 *
 * `value` is deliberately `string | null`: a null renders an em dash, never
 * a zero. "0 credits" is a claim about an account; "—" is the absence of
 * one, and the two must not look the same.
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  href,
}: {
  label: string;
  value: string | null;
  hint?: string;
  icon?: ReactNode;
  href?: string;
}) {
  const body = (
    <>
      <div className="flex items-center gap-2">
        {icon ? (
          <span className="flex size-7 items-center justify-center rounded-control bg-violet-light text-violet">
            {icon}
          </span>
        ) : null}
        <span className="text-sm font-medium text-body">{label}</span>
      </div>
      <p
        data-stat-value
        className="mt-3 text-[1.75rem] font-semibold tabular-nums leading-none tracking-[-0.02em] text-ink"
      >
        {value ?? "—"}
      </p>
      {hint ? <p className="mt-1.5 text-sm text-muted">{hint}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="rounded-tile bg-surface p-5 transition-colors duration-150"
      >
        {body}
      </Link>
    );
  }

  return (
    <div className="rounded-tile bg-surface p-5">{body}</div>
  );
}

/* ----------------------------------------------------------- status badge */

export function StatusBadge({
  status,
  className,
}: {
  status: GenerationStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  const tones = {
    neutral: "bg-surface-2 text-body",
    info: "bg-violet-light text-violet",
    active: "bg-violet-light text-violet",
    success: "bg-success-soft text-success-ink",
    error: "bg-error-soft text-error-ink",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-medium",
        tones[meta.tone],
        className,
      )}
    >
      {meta.tone === "active" ? (
        <Spinner
          className="size-3 animate-spin motion-reduce:animate-none"
          strokeWidth={2}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 rounded-pill",
            meta.tone === "success" && "bg-success",
            meta.tone === "error" && "bg-error",
            meta.tone === "info" && "bg-violet",
            meta.tone === "neutral" && "bg-muted",
          )}
        />
      )}
      {meta.label}
    </span>
  );
}

/* ------------------------------------------------------------ empty state */

/**
 * Surrounds are chosen with `tone`, not by appending classes.
 *
 * `cn` is a plain joiner with no conflict resolution, so passing `py-6`
 * alongside the base `py-14` leaves both in the class list and lets CSS
 * source order decide — which silently kept the larger value. Variants
 * replace the padding instead of competing with it.
 */
const EMPTY_TONES = {
  /** Standalone, fills the page. */
  panel:
    "rounded-tile bg-surface px-6 py-14",
  /** Inside a panel that already has its own frame. */
  inset: "rounded-card bg-surface-2 px-6 py-10",
  /** Inside a panel with no inner frame at all. */
  bare: "px-0 py-6",
} as const;

export function EmptyState({
  icon,
  title,
  description,
  primary,
  secondary,
  action,
  tone = "panel",
  className,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  /** `icon: false` for labels where a plus sign would be wrong. */
  primary?: { label: string; href: string; icon?: false };
  secondary?: { label: string; href: string };
  /** A control rather than a link — "Clear filters", for instance. */
  action?: ReactNode;
  tone?: keyof typeof EMPTY_TONES;
  className?: string;
}) {
  return (
    <div className={cn(EMPTY_TONES[tone], "text-center", className)}>
      {icon ? (
        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-pill bg-violet-light text-violet">
          {icon}
        </span>
      ) : null}
      <h2 className="text-subsection text-ink">{title}</h2>
      <p className="mx-auto mt-2.5 max-w-[46ch] text-base leading-relaxed text-body">
        {description}
      </p>
      {primary || secondary || action ? (
        <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          {primary ? (
            <Link
              href={primary.href}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover"
            >
              {primary.icon === false ? null : <Plus className="size-4" />}
              {primary.label}
            </Link>
          ) : null}
          {secondary ? (
            <Link
              href={secondary.href}
              className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
            >
              {secondary.label}
            </Link>
          ) : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------- error states */

export function ErrorState({
  message,
  retryHref,
}: {
  message: string;
  retryHref?: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-tile bg-error-soft px-6 py-10 text-center"
    >
      <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-pill bg-white text-error-ink">
        <Alert className="size-5" />
      </span>
      <h2 className="text-lg font-semibold text-ink">
        We couldn&apos;t load this
      </h2>
      <p className="mx-auto mt-2 max-w-[44ch] text-base leading-relaxed text-body">
        {message}
      </p>
      {retryHref ? (
        <Link
          href={retryHref}
          className="mt-5 inline-flex h-10 items-center rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
        >
          Try again
        </Link>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------- skeletons */

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-control bg-surface-2 motion-reduce:animate-none",
        className,
      )}
    />
  );
}

export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-tile bg-surface p-5"
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-4 h-8 w-16" />
          <Skeleton className="mt-2 h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-tile bg-surface">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-line p-4 last:border-0"
        >
          <Skeleton className="size-10 shrink-0 rounded-control" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="mt-2 h-3 w-1/4" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-pill sm:block" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonCards({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-tile bg-surface"
        >
          <Skeleton className="aspect-[9/16] w-full rounded-none" />
          <div className="p-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="mt-2 h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------- not connected */

/**
 * Per-surface version of the shell's notice.
 *
 * Shown instead of a list when the data source is unavailable, so a page
 * never implies "you have nothing" when the truth is "we cannot look".
 */
export function UnavailableState({
  title,
  description,
  reason,
  primary,
  inset = false,
}: {
  title: string;
  description: string;
  reason: string;
  primary?: { label: string; href: string };
  /** Use inside a panel, where the panel itself is already the tile. */
  inset?: boolean;
}) {
  return (
    <div
      className={cn(
        "px-6 py-12 text-center",
        inset ? "rounded-card bg-surface-2" : "rounded-tile bg-surface",
      )}
    >
      <h2 className="text-subsection text-ink">{title}</h2>
      <p className="mx-auto mt-2.5 max-w-[48ch] text-base leading-relaxed text-body">
        {description}
      </p>
      <p className="mx-auto mt-4 max-w-[52ch] rounded-control bg-white px-4 py-3 text-sm leading-relaxed text-body">
        {reason}
      </p>
      {primary ? (
        <Link
          href={primary.href}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover"
        >
          {primary.label}
        </Link>
      ) : null}
    </div>
  );
}
