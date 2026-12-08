"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Icons";
import { startCheckout } from "@/lib/dashboard/checkout-client";

/**
 * A pack's call to action for a signed-in visitor.
 *
 * Pressing it starts a checkout for that pack and sends the browser to the
 * payment provider's own hosted page. It never marks anything paid: credits
 * arrive from the signed webhook, which is why the tab can be closed at any
 * point without losing a purchase.
 *
 * The pack slug is the only thing sent. The product id, the price and the
 * number of credits all come from the server-side catalogue.
 */
export function PackCheckoutButton({
  pack,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  /** The pack slug, as the server's catalogue names it. */
  pack: string;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
}) {
  const [starting, setStarting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function start() {
    if (starting) return;
    setStarting(true);
    setFailure(null);

    const result = await startCheckout(pack);
    if (result.ok) {
      // A full navigation, not a client-side route change: the checkout is
      // on the payment provider's site, not a page of this application.
      window.location.assign(result.url);
      return;
    }

    setStarting(false);
    setFailure(result.message);
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        onClick={() => void start()}
        disabled={starting}
        aria-busy={starting}
      >
        {starting ? (
          <>
            <Spinner
              className="size-4 animate-spin motion-reduce:animate-none"
              strokeWidth={2}
            />
            Starting checkout…
          </>
        ) : (
          children
        )}
      </Button>
      {failure ? (
        <p role="alert" className="mt-2 text-sm leading-snug text-error-ink">
          {failure}
        </p>
      ) : null}
    </>
  );
}
