import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/Section";
import { Check, ChevronRight, Close } from "@/components/ui/Icons";

/**
 * Page kit for the public marketing pages.
 *
 * Every page is its own composition — these are the shared parts that keep
 * the family recognisable: the hero, the section frame, the tile, the inset,
 * the table, the accordion and the closing band. Nothing here decides what a
 * page says; that lives in `src/content/pages`.
 *
 * Colour rules, applied everywhere:
 *   canvas  — the page itself; sections sit directly on it
 *   surface — a tile
 *   white   — anything nested inside a tile
 *   surface-2 — hover, and inset empty states
 */

/* --------------------------------------------------------------- hero ---- */

export function Crumb({
  trail,
}: {
  trail: Array<{ label: string; href?: string }>;
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        {trail.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {index > 0 ? (
              <ChevronRight aria-hidden="true" className="size-3 text-muted" />
            ) : null}
            {item.href ? (
              <Link
                href={item.href}
                className="inline-flex min-h-6 items-center rounded-control transition-colors duration-150 hover:text-ink"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-body">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

type Action = { label: string; href: string };

export function PageHero({
  eyebrow,
  title,
  accent,
  lede,
  actions = [],
  aside,
  crumb,
  meta,
  align = "split",
}: {
  eyebrow: string;
  title: string;
  /** Second line of the heading, set in the lighter weight. */
  accent?: string;
  lede: string;
  actions?: Action[];
  /** Illustration or preview panel. Omit for a centred hero. */
  aside?: ReactNode;
  crumb?: Array<{ label: string; href?: string }>;
  /** Small facts under the actions: "5 min read", "Updated 3 Dec 2026". */
  meta?: ReactNode;
  align?: "split" | "center";
}) {
  const centered = align === "center" || !aside;

  return (
    // A centred hero has no panel beside it, so the space under it is all
    // that separates it from the first section. It gets less.
    <section
      className={cn(
        "pt-8 pb-12 lg:pt-14",
        centered ? "lg:pb-12" : "lg:pb-20",
      )}
    >
      <Container>
        {crumb ? <Crumb trail={crumb} /> : null}
        <div
          className={cn(
            "grid gap-10 lg:gap-14",
            centered
              ? "mx-auto max-w-[54rem] text-center"
              : "lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center",
          )}
        >
          <div className={cn(centered && "flex flex-col items-center")}>
            <Eyebrow className={cn(centered && "justify-center")}>{eyebrow}</Eyebrow>
            <h1 className="text-section mt-5 text-ink">
              {title}
              {accent ? (
                <>
                  <br />
                  <span className="font-normal text-body">{accent}</span>
                </>
              ) : null}
            </h1>
            <p
              className={cn(
                "text-lede mt-6 max-w-[40rem] text-body",
                centered && "mx-auto",
              )}
            >
              {lede}
            </p>
            {actions.length > 0 ? (
              <div
                className={cn(
                  "mt-8 flex flex-wrap gap-3",
                  centered && "justify-center",
                )}
              >
                {actions.map((action, index) => (
                  <ButtonLink
                    key={action.href}
                    href={action.href}
                    variant={index === 0 ? "primary" : "secondary"}
                    withArrow={index === 0}
                  >
                    {action.label}
                  </ButtonLink>
                ))}
              </div>
            ) : null}
            {meta ? (
              <div
                className={cn(
                  "mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted",
                  centered && "justify-center",
                )}
              >
                {meta}
              </div>
            ) : null}
          </div>
          {aside ? (
            <div className="rounded-tile bg-surface p-5 sm:p-7">{aside}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------ section ---- */

export function Section({
  id,
  eyebrow,
  title,
  accent,
  lede,
  align = "left",
  children,
  className,
  tight = false,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  accent?: string;
  lede?: string;
  align?: "left" | "center";
  children: ReactNode;
  className?: string;
  tight?: boolean;
}) {
  return (
    <section className={cn(tight ? "section-y-tight" : "section-y", className)}>
      <Container>
        {/*
          The fragment id is on the heading block, not on the section. A
          section carries 4.5–8.5rem of top padding, so `#id` on the section
          itself lands the reader that far above the heading — the better part
          of a screen of nothing. `scroll-padding-top` on the root keeps this
          clear of the sticky header.
        */}
        <header
          id={id}
          className={cn(
            "flex flex-col gap-4",
            align === "center" ? "mx-auto max-w-[52rem] items-center text-center" : "max-w-[46rem] items-start",
          )}
        >
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          <h2 className="text-section text-ink">
            {title}
            {accent ? (
              <>
                <br />
                <span className="font-normal text-body">{accent}</span>
              </>
            ) : null}
          </h2>
          {lede ? (
            <p className="text-lede max-w-[44rem] text-body">{lede}</p>
          ) : null}
        </header>
        <div className="mt-10 lg:mt-14">{children}</div>
      </Container>
    </section>
  );
}

/** A sub-heading inside a section, with optional lede. */
export function SubHead({
  title,
  lede,
  className,
}: {
  title: string;
  lede?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-[44rem]", className)}>
      <h3 className="text-subsection text-ink">{title}</h3>
      {lede ? <p className="mt-2.5 text-copy text-body">{lede}</p> : null}
    </div>
  );
}

/* -------------------------------------------------------------- tiles ---- */

export function Tile({
  children,
  className,
  tone = "surface",
}: {
  children: ReactNode;
  className?: string;
  tone?: "surface" | "white" | "violet";
}) {
  return (
    <div
      className={cn(
        "tile rounded-tile p-6 sm:p-7",
        tone === "surface" && "bg-surface",
        tone === "white" && "bg-white",
        tone === "violet" && "bg-violet-tint",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Anything nested inside a tile. */
export function Inset({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("rounded-card bg-white p-5", className)}>{children}</div>;
}

export function IconBadge({
  children,
  tone = "violet",
}: {
  children: ReactNode;
  tone?: "violet" | "neutral" | "success" | "warning";
}) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-card",
        tone === "violet" && "bg-violet-light text-violet",
        tone === "neutral" && "bg-surface-2 text-body",
        tone === "success" && "bg-success-soft text-success-ink",
        tone === "warning" && "bg-warning-soft text-warning-ink",
      )}
    >
      {children}
    </span>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "violet" | "success" | "warning" | "error";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-medium",
        tone === "neutral" && "bg-surface-2 text-body",
        tone === "violet" && "bg-violet-light text-violet",
        tone === "success" && "bg-success-soft text-success-ink",
        tone === "warning" && "bg-warning-soft text-warning-ink",
        tone === "error" && "bg-error-soft text-error-ink",
      )}
    >
      {children}
    </span>
  );
}

/** A feature card: icon, title, body, optional list of specifics. */
export function FeatureCard({
  icon,
  title,
  body,
  points,
  tone = "surface",
  className,
}: {
  icon?: ReactNode;
  title: string;
  body: string;
  points?: string[];
  tone?: "surface" | "white";
  className?: string;
}) {
  return (
    <Tile tone={tone} className={cn("flex flex-col", className)}>
      {icon ? <IconBadge>{icon}</IconBadge> : null}
      <h3 className={cn("text-xl text-ink", icon ? "mt-5" : null)}>{title}</h3>
      <p className="mt-2.5 text-base leading-relaxed text-body">{body}</p>
      {points && points.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-2">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-sm text-body">
              <Check className="mt-0.5 size-3.5 shrink-0 text-violet" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </Tile>
  );
}

export function CardGrid({
  children,
  columns = 3,
  className,
}: {
  children: ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-4 lg:gap-5",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        columns === 4 && "sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------- facts ---- */

export function StatRow({
  items,
  className,
}: {
  items: Array<{ value: string; label: string; note?: string }>;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="rounded-tile bg-surface p-6">
          <dd className="text-3xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
            {item.value}
          </dd>
          <dt className="mt-2 text-base font-medium text-ink">{item.label}</dt>
          {item.note ? (
            <p className="mt-1.5 text-sm leading-relaxed text-body">{item.note}</p>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

/** Key/value rows for specs and settings. */
export function SpecList({
  items,
  className,
}: {
  items: Array<{ label: string; value: ReactNode }>;
  className?: string;
}) {
  return (
    <dl className={cn("divide-y divide-line", className)}>
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col gap-1 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
        >
          <dt className="text-sm text-muted">{item.label}</dt>
          <dd className="text-base font-medium text-ink sm:text-right">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------- tables ---- */

export function DataTable({
  caption,
  columns,
  rows,
  align,
  className,
}: {
  caption: string;
  columns: string[];
  rows: Array<Array<ReactNode>>;
  /** Per-column alignment; defaults to left. */
  align?: Array<"left" | "center" | "right">;
  className?: string;
}) {
  return (
    // Below 640px a three- or four-column table squeezed into a phone either
    // wraps every cell to two words or hides its last column off the right
    // edge. There each row is a card instead: the first cell is the card's
    // title and every other cell is a label/value line, labelled from the
    // column head through `data-label`. The markup is one table throughout, so
    // the header row stays in the accessibility tree.
    <div
      className={cn(
        "overflow-x-auto rounded-tile bg-white max-sm:overflow-visible max-sm:bg-transparent",
        className,
      )}
    >
      <table className="w-full border-collapse text-left max-sm:block">
        <caption className="sr-only">{caption}</caption>
        <thead className="max-sm:sr-only">
          <tr className="border-b border-line bg-surface">
            {columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                className={cn(
                  "whitespace-nowrap px-5 py-3.5 text-sm font-semibold text-ink",
                  align?.[index] === "center" && "text-center",
                  align?.[index] === "right" && "text-right",
                )}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:flex max-sm:flex-col max-sm:gap-3">
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="border-t border-line max-sm:block max-sm:rounded-tile max-sm:border-0 max-sm:bg-white max-sm:p-5"
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  data-label={columns[cellIndex]}
                  className={cn(
                    "px-5 py-4 align-top text-base text-body",
                    cellIndex === 0 && "font-medium text-ink",
                    align?.[cellIndex] === "center" && "text-center",
                    align?.[cellIndex] === "right" && "text-right tabular-nums",
                    cellIndex === 0
                      ? "max-sm:block max-sm:p-0 max-sm:pb-2 max-sm:text-lg max-sm:font-semibold"
                      : "max-sm:flex max-sm:flex-wrap max-sm:items-baseline max-sm:justify-between max-sm:gap-x-4 max-sm:gap-y-1 max-sm:border-t max-sm:border-line max-sm:p-0 max-sm:py-2.5 max-sm:text-left max-sm:before:shrink-0 max-sm:before:text-sm max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------------------------------------------------- accordions ---- */

export type QA = { id?: string; question: string; answer: ReactNode };

export function Accordion({
  items,
  className,
}: {
  items: QA[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {items.map((item, index) => (
        <li key={item.id ?? item.question}>
          <details
            id={item.id}
            className="group rounded-tile bg-surface"
            open={index === 0}
          >
            <summary className="flex min-h-[4.25rem] cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-lg font-medium leading-snug text-ink [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-pill text-muted transition-transform duration-200 group-open:rotate-45 group-open:text-violet"
              >
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M8 3v10M3 8h10" strokeLinecap="round" />
                </svg>
              </span>
            </summary>
            <div className="px-6 pb-6">
              <div className="max-w-measure text-base leading-relaxed text-body [&_a]:zy-link [&_p+p]:mt-3">
                {item.answer}
              </div>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

/**
 * A page's questions, as a split: the heading on the left, the accordion on
 * the right.
 *
 * The accordion on its own leaves the right third of a wide screen empty and
 * the heading stranded above it. Split, the heading stays beside the questions
 * it introduces, and from `xl` it follows the reader down the list. Below
 * `xl` there is not enough width for both, so it stacks.
 */
export function FaqSection({
  id = "faq",
  eyebrow = "FAQ",
  title,
  lede = "If the answer you need is not here, send us the question. A person reads every message.",
  items,
  action = { label: "Ask a question", href: "/contact" },
  tight = false,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  lede?: string | null;
  items: QA[];
  /** The way out for a question the list does not answer. `null` on /contact. */
  action?: Action | null;
  tight?: boolean;
  className?: string;
}) {
  const headingId = `${id}-heading`;
  return (
    <section
      className={cn(tight ? "section-y-tight" : "section-y", className)}
      aria-labelledby={headingId}
    >
      <Container>
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,44rem)] xl:items-start xl:gap-16">
          <div id={id} className="xl:sticky xl:top-[7.75rem]">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 id={headingId} className="text-section mt-4 text-ink">
              {title}
            </h2>
            {lede ? (
              <p className="text-lede mt-5 max-w-[26rem] text-body">{lede}</p>
            ) : null}
            {action ? (
              <div className="mt-7">
                <ButtonLink href={action.href} variant="secondary" withArrow>
                  {action.label}
                </ButtonLink>
              </div>
            ) : null}
          </div>
          <Accordion items={items} />
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------- notes ---- */

export function Callout({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "warning" | "success";
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-tile p-6",
        tone === "info" && "bg-surface",
        tone === "warning" && "bg-warning-soft",
        tone === "success" && "bg-success-soft",
        className,
      )}
    >
      <p className="text-lg font-semibold text-ink">{title}</p>
      <div className="mt-2 max-w-measure text-base leading-relaxed text-body [&_a]:zy-link [&_p+p]:mt-3">
        {children}
      </div>
    </div>
  );
}

export function CheckList({
  items,
  columns = 1,
  className,
}: {
  items: ReactNode[];
  columns?: 1 | 2;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "grid gap-3",
        columns === 2 && "sm:grid-cols-2",
        className,
      )}
    >
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-3 text-base leading-relaxed text-body">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-violet-light text-violet">
            <Check className="size-3" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function CrossList({
  items,
  className,
}: {
  items: ReactNode[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-3 text-base leading-relaxed text-body">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-muted">
            <Close className="size-3" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Two columns: what works, what does not. */
export function DoDont({
  doesTitle = "Works well",
  dontTitle = "Does not work",
  does,
  donts,
}: {
  doesTitle?: string;
  dontTitle?: string;
  does: ReactNode[];
  donts: ReactNode[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
      <Tile>
        <h3 className="text-xl text-ink">{doesTitle}</h3>
        <CheckList items={does} className="mt-4" />
      </Tile>
      <Tile>
        <h3 className="text-xl text-ink">{dontTitle}</h3>
        <CrossList items={donts} className="mt-4" />
      </Tile>
    </div>
  );
}

/* ------------------------------------------------------------- steps ---- */

export function NumberedSteps({
  items,
  className,
}: {
  items: Array<{ title: string; body: ReactNode; meta?: string }>;
  className?: string;
}) {
  return (
    /* Two columns once there is room: five or six full-width steps leave the
       right half of a desktop screen empty. */
    <ol
      className={cn(
        "grid gap-4 md:grid-cols-2 lg:gap-5",
        items.length % 2 === 1 && "md:[&>li:last-child]:col-span-2",
        className,
      )}
    >
      {items.map((item, index) => (
        <li key={item.title} className="flex gap-4 rounded-tile bg-surface p-5 sm:p-6">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-violet text-sm font-semibold tabular-nums text-white">
            {index + 1}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="text-lg text-ink">{item.title}</h3>
              {item.meta ? <span className="text-sm text-muted">{item.meta}</span> : null}
            </div>
            <div className="mt-1.5 max-w-measure text-base leading-relaxed text-body [&_a]:zy-link [&_p+p]:mt-3">
              {item.body}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------ closing ---- */

/**
 * The closing band. A dark violet panel so the end of a page is a change of
 * pace rather than one more grey tile.
 */
export function CtaBand({
  eyebrow = "Next step",
  title,
  accent,
  body,
  primary = { label: "See the packs", href: "/pricing" },
  secondary,
  className,
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
  body: string;
  primary?: Action;
  secondary?: Action | null;
  className?: string;
}) {
  return (
    <section className={cn("section-y", className)}>
      <Container>
        <div className="overflow-hidden rounded-tile bg-violet-deep px-6 py-12 sm:px-10 lg:px-16 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-center">
            <div>
              <Eyebrow tone="onDark">{eyebrow}</Eyebrow>
              <h2 className="text-section mt-4 text-white">
                {title}
                {accent ? (
                  <>
                    <br />
                    <span className="font-normal text-white/70">{accent}</span>
                  </>
                ) : null}
              </h2>
              <p className="text-copy mt-5 max-w-[36rem] text-white/75">{body}</p>
            </div>
            {/* Full width on a phone, where a wide button is the easier
                target; its own width from `sm` up, where it sits beside the
                copy rather than under it. */}
            <div className="flex flex-col gap-3 sm:items-start lg:items-end">
              <ButtonLink href={primary.href} variant="onDark" size="lg" withArrow>
                {primary.label}
              </ButtonLink>
              {secondary ? (
                <Link
                  href={secondary.href}
                  className="inline-flex min-h-11 items-center justify-center rounded-control px-4 text-base font-semibold text-white/80 transition-colors duration-150 hover:text-white"
                >
                  {secondary.label}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------ related ---- */

export function RelatedLinks({
  title = "Keep reading",
  lede,
  links,
}: {
  title?: string;
  lede?: string;
  links: Array<{ label: string; href: string; description: string }>;
}) {
  return (
    <Section title={title} lede={lede} align="left" tight>
      <CardGrid columns={3}>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex h-full flex-col rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2"
          >
            <span className="flex items-center gap-1.5 text-lg font-semibold text-ink">
              {link.label}
              <ChevronRight className="size-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
            <span className="mt-2 text-base leading-relaxed text-body">
              {link.description}
            </span>
          </Link>
        ))}
      </CardGrid>
    </Section>
  );
}
