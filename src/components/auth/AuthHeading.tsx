import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "@/components/ui/Section";

/**
 * The heading block above every authentication form.
 *
 * It is the same three-part composition the inner marketing pages open with —
 * the dash-and-label eyebrow, the display heading, the lede — centred, because
 * these pages have one column and nothing to align to.
 *
 * `icon` is for the screens that report a state rather than collect input
 * (verifying, verified, dead link). It sits above the eyebrow so the state is
 * the first thing read, and the colour carries it for people who do not read
 * the words.
 */
export function AuthHeading({
  eyebrow,
  title,
  lede,
  icon,
  className,
}: {
  eyebrow: string;
  title: string;
  lede?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      {icon ? <div className="mb-5">{icon}</div> : null}
      <Eyebrow className="justify-center">{eyebrow}</Eyebrow>
      <h1 className="text-section mt-4 text-ink">{title}</h1>
      {lede ? (
        <p className="text-copy mt-3 max-w-[26rem] text-body">{lede}</p>
      ) : null}
    </div>
  );
}

/** The line under a form that points at the other authentication page. */
export function AuthSwitch({
  prompt,
  linkLabel,
  href,
}: {
  prompt: string;
  linkLabel: string;
  href: string;
}) {
  return (
    <p className="mt-6 text-center text-md text-body">
      {prompt}{" "}
      <Link
        href={href}
        className="rounded-sm font-medium text-violet transition-colors duration-150 hover:text-violet-hover"
      >
        {linkLabel}
      </Link>
    </p>
  );
}
