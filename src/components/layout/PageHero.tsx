import type { ReactNode } from "react";
import { Container, Eyebrow } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

/**
 * Shared hero for every page below the homepage. Keeps the H1, the lede and
 * the spacing identical across the site so each page is recognisably part of
 * the same system (Jakob's Law applies inside a site, not only across the web).
 */
export function PageHero({
  eyebrow,
  title,
  lede,
  actions,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  actions?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <section
      className={cn(
        "border-b border-line bg-surface py-14 lg:py-18",
        className,
      )}
    >
      <Container>
        <div
          className={cn(
            "flex flex-col gap-4",
            align === "center"
              ? "mx-auto max-w-[44rem] items-center text-center"
              : "max-w-[46rem]",
          )}
        >
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="text-section text-ink">{title}</h1>
          <p className="max-w-[56ch] text-lg leading-relaxed text-body">
            {lede}
          </p>
          {actions ? (
            <div
              className={cn(
                "mt-3 flex flex-col gap-2.5 sm:flex-row",
                align === "center" && "justify-center",
              )}
            >
              {actions}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

/** Long-form page wrapper used by the legal and resource pages. */
export function ProsePage({
  children,
  aside,
}: {
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="section-y">
      <Container>
        <div
          className={cn(
            "grid gap-12",
            aside ? "lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16" : "",
          )}
        >
          <div className="zy-prose max-w-[72ch]">{children}</div>
          {aside ? (
            <div className="lg:sticky lg:top-28 lg:self-start">{aside}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
