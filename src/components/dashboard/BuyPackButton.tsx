"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { startCheckout } from "@/lib/dashboard/checkout-client";
import { Spinner } from "@/components/ui/Icons";

/**
 * Starts a purchase.
 *
 * The button asks the server for a checkout session and then leaves for the
 * provider's hosted page. It never marks anything paid: credits arrive from
 * the signed webhook, which is why the page this button sits on can be
 * closed at any point without losing a purchase.
 *
 * A session is created on every press. Dodo's checkout links are single-use
 * and expire after 24 hours, so an old link is never offered again.
 */
export function BuyPackButton({
  pack,
  label,
  variant = "secondary",
  className,
}: {
  /** The pack slug. Price, product and credits are decided on the server. */
  pack: string;
  label: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const [state, setState] = useState<
    | { phase: "idle" }
    | { phase: "starting" }
    | { phase: "failed"; message: string }
  >({ phase: "idle" });

  async function start() {
    if (state.phase === "starting") return;
    setState({ phase: "starting" });

    const result = await startCheckout(pack);
    if (result.ok) {
      // A full navigation: the checkout lives on the provider's domain,
      // and the browser has to leave this page to reach it.
      window.location.assign(result.url);
      return;
    }
    setState({ phase: "failed", message: result.message });
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={start}
        disabled={state.phase === "starting"}
        className={cn(
          "inline-flex h-10 w-full items-center justify-center gap-2 rounded-control px-4 text-base font-medium transition-colors duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:pointer-events-none disabled:opacity-60",
          variant === "primary"
            ? "bg-violet text-white hover:bg-violet-hover"
            : "border border-line bg-white text-ink hover:border-line-strong hover:bg-surface",
        )}
      >
        {state.phase === "starting" ? (
          <>
            <Spinner
              className="size-4 animate-spin motion-reduce:animate-none"
              strokeWidth={2}
            />
            Opening checkout…
          </>
        ) : (
          label
        )}
      </button>
      {state.phase === "failed" ? (
        <p role="alert" className="mt-2 text-sm leading-snug text-error-ink">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
