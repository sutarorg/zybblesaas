import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("container-site", className)}>{children}</div>;
}

/**
 * The reference's small dash-plus-label section marker. Rendered as plain text
 * with a decorative rule so it never competes with the real heading.
 */
export function Eyebrow({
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
        "flex items-center gap-2 text-eyebrow font-medium tracking-[0.01em]",
        tone === "onDark" ? "text-white/70" : "text-body",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-[3px] w-3.5 rounded-pill",
          tone === "onDark" ? "bg-white/45" : "bg-violet",
        )}
      />
      {children}
    </p>
  );
}

/**
 * Two-tone section heading from the reference: the first line carries the
 * point in ink, the second line continues it in a lighter weight of colour.
 */
export function SectionHeading({
  eyebrow,
  lead,
  trail,
  align = "center",
  as: Tag = "h2",
  tone = "default",
  id,
  className,
}: {
  eyebrow?: string;
  lead: string;
  trail?: string;
  align?: "center" | "left";
  as?: "h1" | "h2" | "h3";
  tone?: "default" | "onDark";
  id?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" ? "items-center text-center" : "items-start",
        className,
      )}
    >
      {eyebrow ? <Eyebrow tone={tone}>{eyebrow}</Eyebrow> : null}
      <Tag
        id={id}
        className={cn(
          "text-section max-w-[18ch] sm:max-w-none",
          tone === "onDark" ? "text-white" : "text-ink",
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
      </Tag>
    </div>
  );
}

export function SectionLede({
  children,
  align = "center",
  className,
}: {
  children: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "max-w-[58ch] text-lg leading-relaxed text-body",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {children}
    </p>
  );
}
