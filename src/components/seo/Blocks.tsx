import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container, SectionHeading, SectionLede } from "@/components/ui/Section";
import { Check, ChevronRight, Alert } from "@/components/ui/Icons";

/* ==========================================================================
   Generic composition blocks shared by the SEO landing pages.
   Pages combine these in different orders with different content — the
   blocks are a kit, not a template that stamps out near-identical pages.
   ========================================================================== */

export function Section({
  id,
  tone = "default",
  className,
  children,
}: {
  id?: string;
  tone?: "default" | "surface";
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "section-y scroll-mt-24",
        tone === "surface" && "bg-surface",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}

export function Heading({
  eyebrow,
  lead,
  trail,
  lede,
  align = "center",
  id,
}: {
  eyebrow?: string;
  lead: string;
  trail?: string;
  lede?: string;
  align?: "center" | "left";
  id?: string;
}) {
  return (
    <>
      <SectionHeading
        eyebrow={eyebrow}
        lead={lead}
        trail={trail}
        align={align}
        id={id}
      />
      {lede ? (
        <SectionLede align={align} className={cn("mt-4", align === "left" && "mx-0")}>
          {lede}
        </SectionLede>
      ) : null}
    </>
  );
}

/** Icon-free benefit cards. Used where a grid reads better than prose. */
export function BenefitGrid({
  items,
  columns = 3,
  className,
}: {
  items: Array<{ title: string; body: string }>;
  columns?: 2 | 3;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "grid gap-4 sm:grid-cols-2 lg:gap-5",
        columns === 3 && "lg:grid-cols-3",
        className,
      )}
    >
      {items.map((item) => (
        <li
          key={item.title}
          className="rounded-card border border-line bg-white p-6"
        >
          <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
          <p className="mt-2 text-base leading-relaxed text-body">
            {item.body}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function NumberedSteps({
  items,
  className,
}: {
  items: Array<{ title: string; body: string }>;
  className?: string;
}) {
  return (
    <ol className={cn("flex flex-col gap-4", className)}>
      {items.map((item, index) => (
        <li
          key={item.title}
          className="flex gap-4 rounded-card border border-line bg-white p-5 sm:p-6"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-violet-light text-sm font-semibold tabular-nums text-violet">
            {index + 1}
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
            <p className="mt-1.5 max-w-[64ch] text-base leading-relaxed text-body">
              {item.body}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Checklist({
  items,
  columns = 2,
  className,
}: {
  items: string[];
  columns?: 1 | 2;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "grid gap-x-8 gap-y-3",
        columns === 2 && "sm:grid-cols-2",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-base leading-relaxed text-body">
          <Check className="mt-[0.35rem] size-3.5 shrink-0 text-violet" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function DataTable({
  caption,
  columns,
  rows,
  firstColumnHeader = true,
  className,
}: {
  caption: string;
  columns: string[];
  rows: string[][];
  firstColumnHeader?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-panel border border-line",
        className,
      )}
    >
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-surface">
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="whitespace-nowrap px-5 py-3.5 text-sm font-semibold text-ink"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-line bg-white">
              {row.map((cell, index) =>
                index === 0 && firstColumnHeader ? (
                  <th
                    key={cell}
                    scope="row"
                    className="px-5 py-4 text-base font-medium text-ink"
                  >
                    {cell}
                  </th>
                ) : (
                  <td
                    key={`${row[0]}-${index}`}
                    className="px-5 py-4 text-base text-body"
                  >
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "warning";
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-card border p-5",
        tone === "warning"
          ? "border-warning/40 bg-warning-soft"
          : "border-line bg-surface",
      )}
    >
      <p className="flex items-center gap-2 text-base font-semibold text-ink">
        {tone === "warning" ? (
          <Alert className="size-4 shrink-0 text-warning" />
        ) : null}
        {title}
      </p>
      <div className="mt-2 max-w-[70ch] text-base leading-relaxed text-body">
        {children}
      </div>
    </div>
  );
}

/** Two-column prose with a pull-out panel. Keeps long explanations readable. */
export function ProseSplit({
  children,
  aside,
}: {
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid gap-10",
        aside ? "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-14" : "",
      )}
    >
      <div className="zy-prose max-w-[68ch]">{children}</div>
      {aside ? <div className="lg:pt-1">{aside}</div> : null}
    </div>
  );
}

/**
 * Internal linking block. Every SEO page carries one so crawlers and readers
 * can move through the cluster, and so no page is a dead end.
 */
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
    <Section tone="surface" id="related">
      <div className="flex flex-col gap-3">
        <h2 className="text-subsection text-ink">{title}</h2>
        {lede ? (
          <p className="max-w-[62ch] text-base leading-relaxed text-body">
            {lede}
          </p>
        ) : null}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group flex h-full flex-col rounded-card border border-line bg-white p-5 transition-colors duration-150 hover:border-line-strong"
            >
              <span className="flex items-center gap-1.5 text-base font-semibold text-ink">
                {link.label}
                <ChevronRight className="size-3.5 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
              <span className="mt-1.5 text-base leading-relaxed text-body">
                {link.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
