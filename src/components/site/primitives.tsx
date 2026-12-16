import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Check, ChevronRight, Close, Plus } from "@/components/ui/Icons";
import { Container, Eyebrow } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

/**
 * Building blocks for the inner pages.
 *
 * These are deliberately small: a page composes its own opening and its own
 * sections from them, so no two pages are forced into the same template.
 * They share the homepage's materials — the near-white canvas, flat grey
 * sheets, hairlines, one violet accent — and nothing else.
 */

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export function Trail({
  items,
  className,
}: {
  items: Array<{ label: string; href?: string }>;
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-2">
              {index > 0 ? (
                <ChevronRight className="size-3.5 text-muted/70" />
              ) : null}
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="transition-colors duration-150 hover:text-ink"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={last ? "text-ink" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Page structure                                                      */
/* ------------------------------------------------------------------ */

type BandTone = "canvas" | "surface" | "ink" | "tint";

const BAND_TONES: Record<BandTone, string> = {
  canvas: "bg-canvas text-body",
  surface: "bg-surface text-body",
  ink: "bg-ink text-white",
  tint: "bg-violet-tint text-body",
};

const BAND_PADS = {
  none: "",
  tight: "py-10 sm:py-14 lg:py-16",
  default: "py-14 sm:py-20 lg:py-24",
  loose: "py-16 sm:py-24 lg:py-32",
} as const;

/** A full-width band with the site's content column inside it. */
export function Band({
  id,
  tone = "canvas",
  pad = "default",
  as: Tag = "section",
  className,
  innerClassName,
  ariaLabel,
  ariaLabelledBy,
  children,
}: {
  id?: string;
  tone?: BandTone;
  pad?: keyof typeof BAND_PADS;
  as?: "section" | "div" | "header" | "footer";
  className?: string;
  innerClassName?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={cn(BAND_TONES[tone], BAND_PADS[pad], className)}
    >
      <Container className={innerClassName}>{children}</Container>
    </Tag>
  );
}

/** The one H1 of a page. `trail` is the lighter second line. */
export function PageTitle({
  lead,
  trail,
  id,
  tone = "default",
  className,
}: {
  lead: ReactNode;
  trail?: ReactNode;
  id?: string;
  tone?: "default" | "onDark";
  className?: string;
}) {
  return (
    <h1
      id={id}
      className={cn(
        "text-[clamp(2.125rem,1.3rem+3vw,4.25rem)] leading-[1.03] font-semibold tracking-[-0.036em]",
        tone === "onDark" ? "text-white" : "text-ink",
        className,
      )}
    >
      {lead}
      {trail ? (
        <>
          <br />
          <span
            className={cn(
              "font-normal",
              tone === "onDark" ? "text-white/70" : "text-body",
            )}
          >
            {trail}
          </span>
        </>
      ) : null}
    </h1>
  );
}

export function Standfirst({
  children,
  tone = "default",
  className,
}: {
  children: ReactNode;
  tone?: "default" | "onDark";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-lede max-w-[44rem]",
        tone === "onDark" ? "text-white/75" : "text-body",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** A left-aligned section heading: dash label, title, optional lede. */
export function Head({
  kicker,
  title,
  lede,
  id,
  as: Tag = "h2",
  tone = "default",
  className,
  children,
}: {
  kicker?: string;
  title: ReactNode;
  lede?: ReactNode;
  id?: string;
  as?: "h2" | "h3";
  tone?: "default" | "onDark";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("max-w-[46rem]", className)}>
      {kicker ? <Eyebrow tone={tone}>{kicker}</Eyebrow> : null}
      <Tag
        id={id}
        className={cn(
          "text-feature",
          kicker && "mt-4",
          tone === "onDark" ? "text-white" : "text-ink",
        )}
      >
        {title}
      </Tag>
      {lede ? (
        <p
          className={cn(
            "text-copy mt-4",
            tone === "onDark" ? "text-white/75" : "text-body",
          )}
        >
          {lede}
        </p>
      ) : null}
      {children}
    </div>
  );
}

/** A text link with the homepage's trailing chevron. */
export function ArrowLink({
  href,
  children,
  tone = "default",
  className,
}: {
  href: string;
  children: ReactNode;
  tone?: "default" | "onDark";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center gap-1.5 font-semibold transition-colors duration-150",
        tone === "onDark"
          ? "text-white hover:text-white/80"
          : "text-violet hover:text-violet-hover",
        className,
      )}
    >
      {children}
      <ChevronRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Surfaces and lists                                                  */
/* ------------------------------------------------------------------ */

type SheetTone = "surface" | "white" | "tint" | "ink";

const SHEET_TONES: Record<SheetTone, string> = {
  surface: "bg-surface text-body",
  white: "bg-white text-body ring-1 ring-line",
  tint: "bg-violet-tint text-body",
  ink: "bg-ink text-white",
};

/** A flat sheet. No border and no shadow unless the tone says so. */
export function Sheet({
  tone = "surface",
  as: Tag = "div",
  pad = true,
  className,
  children,
}: {
  tone?: SheetTone;
  as?: "div" | "article" | "aside" | "li" | "section";
  pad?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={cn(
        "rounded-tile",
        SHEET_TONES[tone],
        pad && "p-6 sm:p-8",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Label and value rows on hairlines. */
export function Ledger({
  rows,
  className,
}: {
  rows: Array<{ label: string; value: ReactNode }>;
  className?: string;
}) {
  return (
    <dl className={cn("border-y border-line", className)}>
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex flex-col gap-1 border-t border-line py-3.5 first:border-t-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
        >
          <dt className="text-sm text-muted">{row.label}</dt>
          <dd className="text-base text-ink sm:text-right">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A list marked with ticks, crosses or plain dots. */
export function Marks({
  items,
  tone = "tick",
  className,
}: {
  items: ReactNode[];
  tone?: "tick" | "cross" | "dot";
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-3">
          {tone === "dot" ? (
            <span
              aria-hidden="true"
              className="mt-[0.7em] size-1.5 shrink-0 rounded-pill bg-violet"
            />
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill",
                tone === "tick"
                  ? "bg-violet-light text-violet"
                  : "bg-surface-2 text-muted",
              )}
            >
              {tone === "tick" ? (
                <Check className="size-3" />
              ) : (
                <Close className="size-3" />
              )}
            </span>
          )}
          <span className="text-base leading-relaxed text-body">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** A numbered list: big numeral on the left, content on the right. */
export function Steps({
  items,
  className,
}: {
  items: ReactNode[];
  className?: string;
}) {
  return (
    <ol className={cn("border-b border-line", className)}>
      {items.map((item, index) => (
        <li
          key={index}
          className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4 border-t border-line py-5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6"
        >
          <span
            aria-hidden="true"
            className="text-2xl leading-snug font-semibold tabular-nums text-violet"
          >
            {index + 1}
          </span>
          <div className="min-w-0">{item}</div>
        </li>
      ))}
    </ol>
  );
}

/** A quiet note on a coloured rule. */
export function Note({
  label,
  tone = "default",
  className,
  children,
}: {
  label?: string;
  tone?: "default" | "warn";
  className?: string;
  children: ReactNode;
}) {
  return (
    <aside
      className={cn(
        "border-l-2 pl-5",
        tone === "warn" ? "border-warning" : "border-violet",
        className,
      )}
    >
      {label ? <p className="text-sm font-semibold text-ink">{label}</p> : null}
      <div className="text-base leading-relaxed text-body [&>p+p]:mt-3">
        {children}
      </div>
    </aside>
  );
}

/**
 * A table that stays a table on a phone: below `sm` every row becomes a block
 * and each cell carries its column name. One copy of the content, so nothing
 * is duplicated for search engines or screen readers.
 */
export function SpecTable({
  caption,
  columns,
  rows,
  className,
}: {
  caption: string;
  columns: string[];
  rows: ReactNode[][];
  className?: string;
}) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-left">
        <caption className="mb-3 text-left text-sm font-semibold text-ink">
          {caption}
        </caption>
        <thead className="hidden sm:table-header-group">
          <tr role="row">
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                role="columnheader"
                className="border-b border-line-strong pr-6 pb-3 text-xs font-semibold tracking-[0.1em] text-muted uppercase"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              role="row"
              className="block border-b border-line py-3 sm:table-row sm:py-0"
            >
              {row.map((cell, cellIndex) => {
                const classes = cn(
                  "block sm:table-cell sm:py-4 sm:pr-6 sm:align-top",
                  cellIndex === 0
                    ? "text-base font-semibold text-ink"
                    : "mt-1 text-base text-body sm:mt-0",
                );
                if (cellIndex === 0) {
                  return (
                    <th key={cellIndex} scope="row" role="rowheader" className={classes}>
                      {cell}
                    </th>
                  );
                }
                return (
                  <td key={cellIndex} role="cell" className={classes}>
                    <span className="font-medium text-muted sm:hidden">
                      {columns[cellIndex]}:{" "}
                    </span>
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Questions on hairlines, each opening in place. */
export function FaqList({
  id,
  title,
  lede,
  items,
  className,
}: {
  id?: string;
  title: string;
  lede?: string;
  items: Array<{ id?: string; question: string; answer: ReactNode }>;
  className?: string;
}) {
  return (
    <div className={cn("max-w-[52rem]", className)}>
      <h2 id={id} className="text-feature text-ink">
        {title}
      </h2>
      {lede ? <p className="text-copy mt-4 text-body">{lede}</p> : null}
      <div className="mt-8 border-b border-line">
        {items.map((item) => (
          <details key={item.id ?? item.question} className="group border-t border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-left text-xl leading-snug font-medium text-ink [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-surface text-muted transition-transform duration-200 group-open:rotate-45 group-open:bg-violet-light group-open:text-violet"
              >
                <Plus className="size-4" />
              </span>
            </summary>
            <div className="max-w-measure pb-5 text-base leading-relaxed text-body [&>p+p]:mt-3">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

/** Where to go next: a list of destinations with a line on each. */
export function NextLinks({
  title = "Where to go next",
  links,
  className,
}: {
  title?: string;
  links: Array<{ label: string; href: string; description: string }>;
  className?: string;
}) {
  return (
    <nav aria-label={title} className={cn("max-w-[64rem]", className)}>
      <h2 className="text-feature text-ink">{title}</h2>
      <ul className="mt-6 border-b border-line">
        {links.map((link) => (
          <li key={link.href} className="border-t border-line">
            <Link
              href={link.href}
              className="group grid gap-1 py-5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
            >
              <span className="text-lg font-semibold text-ink transition-colors duration-150 group-hover:text-violet">
                {link.label}
              </span>
              <span className="text-base leading-relaxed text-body">
                {link.description}
              </span>
              <ChevronRight
                aria-hidden="true"
                className="hidden size-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5 sm:block"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Closings                                                            */
/* ------------------------------------------------------------------ */

/** The dark closing band: a statement and its actions. */
export function ClosingBand({
  kicker,
  title,
  body,
  primary,
  secondary,
}: {
  kicker?: string;
  title: ReactNode;
  body: ReactNode;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <Band tone="ink" pad="default">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-16">
        <div>
          {kicker ? <Eyebrow tone="onDark">{kicker}</Eyebrow> : null}
          <h2 className={cn("text-section text-white", kicker && "mt-5")}>
            {title}
          </h2>
          <p className="text-copy mt-5 max-w-[38rem] text-white/75">{body}</p>
        </div>
        <div className="flex flex-col items-start gap-3 lg:items-end">
          <ButtonLink href={primary.href} variant="onDark" size="lg" withArrow>
            {primary.label}
          </ButtonLink>
          {secondary ? (
            <ArrowLink href={secondary.href} tone="onDark">
              {secondary.label}
            </ArrowLink>
          ) : null}
        </div>
      </div>
    </Band>
  );
}

/** The quiet closing: one sentence and two links on the canvas. */
export function ClosingLine({
  title,
  body,
  primary,
  secondary,
}: {
  title: ReactNode;
  body?: ReactNode;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <Band tone="canvas" pad="tight">
      <div className="max-w-[52rem] border-t border-line pt-10 sm:pt-12">
        <h2 className="text-feature text-ink">{title}</h2>
        {body ? <p className="text-copy mt-4 text-body">{body}</p> : null}
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2">
          <ArrowLink href={primary.href}>{primary.label}</ArrowLink>
          {secondary ? (
            <ArrowLink href={secondary.href}>{secondary.label}</ArrowLink>
          ) : null}
        </div>
      </div>
    </Band>
  );
}
