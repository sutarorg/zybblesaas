"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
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

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pack }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok: true; data: { checkoutUrl: string } }
        | { ok: false; error?: { message?: string } }
        | null;

      if (response.ok && payload?.ok && payload.data.checkoutUrl) {
        // A full navigation: the checkout lives on the provider's domain,
        // and the browser has to leave this page to reach it.
        window.location.assign(payload.data.checkoutUrl);
        return;
      }

      setState({
        phase: "failed",
        message:
          (!payload?.ok && payload?.error?.message) ||
          "Checkout could not be started. Nothing was charged.",
      });
    } catch {
      setState({
        phase: "failed",
        message:
          "Checkout could not be started. Check your connection — nothing was charged.",
      });
    }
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
