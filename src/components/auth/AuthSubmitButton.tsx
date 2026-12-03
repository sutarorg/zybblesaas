"use client";

import { cn } from "@/lib/cn";
import { Spinner } from "@/components/ui/Icons";

/**
 * Primary submit for the auth forms.
 *
 * Built on the same pill/height/colour tokens as the site's `Button` rather
 * than a second button style. It is disabled while a request is genuinely in
 * flight, or while an explicit cooldown applies — never pre-emptively on an
 * invalid form, because a disabled submit gives the user nothing to act on
 * and hides the reason.
 */
export function AuthSubmitButton({
  children,
  loading = false,
  loadingLabel = "Working…",
  disabled = false,
  className,
}: {
  children: React.ReactNode;
  loading?: boolean;
  loadingLabel?: string;
  /** Non-loading disabled state, e.g. a rate-limit cooldown. */
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 rounded-pill",
        "bg-violet text-md font-medium text-white shadow-violet",
        "transition-[background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:bg-violet-hover active:translate-y-px",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
        "disabled:pointer-events-none disabled:opacity-70",
        className,
      )}
    >
      {loading ? (
        <Spinner
          className="size-4 animate-spin motion-reduce:animate-none"
          strokeWidth={2}
        />
      ) : null}
      {loading ? loadingLabel : children}
    </button>
  );
}
