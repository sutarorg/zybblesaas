import type { ReactNode } from "react";
import { Spinner } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

const TONES = {
  violet: "bg-violet-light text-violet",
  success: "bg-success-soft text-success-ink",
  warning: "bg-warning-soft text-warning-ink",
  error: "bg-error-soft text-error-ink",
} as const;

/**
 * The badge above a result heading.
 *
 * Result screens — verifying a link, a verified link, a dead link — have no
 * form to show, so the state is carried by one mark and one sentence. The
 * badge is the site's icon tile at a size that can hold a 20px glyph.
 */
export function StatusMark({
  tone = "violet",
  children,
  className,
}: {
  tone?: keyof typeof TONES;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-12 items-center justify-center rounded-card",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * What a page shows while the part that reads the URL is loading.
 *
 * The screens that depend on a query string — the callback, the reset form,
 * the verification resend — are wrapped in Suspense, and this is the fallback
 * they share: the same spinner the submit buttons use, centred where the
 * result will appear.
 */
export function AuthFallback() {
  return (
    <div role="status" className="flex flex-col items-center py-20">
      <Spinner
        className="size-6 animate-spin text-violet motion-reduce:animate-none"
        strokeWidth={2}
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}
