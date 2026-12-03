import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronRight } from "./Icons";

type Variant = "primary" | "secondary" | "ghost" | "onDark";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-violet text-white hover:bg-violet-hover active:bg-violet-hover",
  secondary:
    "bg-white text-ink border border-line hover:border-line-strong hover:bg-surface",
  ghost: "text-ink hover:bg-surface",
  onDark: "bg-white text-ink hover:bg-violet-light",
};

const sizes: Record<Size, string> = {
  // 40px, 44px and 52px — all comfortably past the 24px WCAG 2.2 minimum and
  // inside the 44–48px range the brand spec calls for on primary actions.
  sm: "h-10 px-4 text-[1.125rem]",
  md: "h-11 px-5 text-[1.125rem]",
  lg: "h-[3.25rem] px-6 text-[1.25rem]",
};

const shared =
  "inline-flex items-center justify-center gap-1.5 rounded-control font-semibold whitespace-nowrap " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "active:translate-y-px disabled:pointer-events-none disabled:opacity-55";

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  /** Adds the reference's trailing chevron affordance. */
  withArrow?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  withArrow,
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(shared, variants[variant], sizes[size], className)}
      {...rest}
    >
      {children}
      {withArrow ? <ChevronRight className="mt-px size-4 opacity-80" /> : null}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  withArrow,
  ...rest
}: CommonProps & { href: string } & Omit<
    React.ComponentProps<typeof Link>,
    "href" | "className" | "children"
  >) {
  return (
    <Link
      href={href}
      className={cn(shared, variants[variant], sizes[size], className)}
      {...rest}
    >
      {children}
      {withArrow ? <ChevronRight className="mt-px size-4 opacity-80" /> : null}
    </Link>
  );
}
