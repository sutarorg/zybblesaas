import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The one container an authentication form lives in.
 *
 * A flat, borderless surface tile with the site's tile radius — the same
 * object the marketing pages use for their cards. Inputs inside it are white,
 * which is the kit's rule for anything nested in a tile, so the form reads as
 * one grey sheet with white fields rather than a box inside a box.
 */
export function AuthPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-tile bg-surface p-6 sm:p-7", className)}>
      {children}
    </div>
  );
}
