import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronRight, Spinner } from "@/components/ui/Icons";

/**
 * The primary action of an authentication form.
 *
 * Full width, the site's large button, and the same trailing chevron the
 * marketing buttons carry. While the request is in flight the chevron is
 * replaced by a spinner and the label says what is happening — the button
 * keeps its width, so nothing below it jumps.
 */
export function SubmitButton({
  loading,
  loadingLabel,
  disabled,
  children,
}: {
  loading: boolean;
  loadingLabel: string;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      size="lg"
      className="w-full"
      disabled={loading || disabled}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <>
          <Spinner
            className="size-4 animate-spin motion-reduce:animate-none"
            strokeWidth={2}
          />
          {loadingLabel}
        </>
      ) : (
        <>
          {children}
          {/* A disabled button is reporting a wait, not offering to go. */}
          {disabled ? null : (
            <ChevronRight className="mt-px size-4 opacity-80" />
          )}
        </>
      )}
    </Button>
  );
}
