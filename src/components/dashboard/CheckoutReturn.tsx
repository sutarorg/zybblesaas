"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { formatCredits, pluralise } from "@/lib/dashboard/format";
import { Alert, Check, Spinner } from "@/components/ui/Icons";

/**
 * What a customer sees when they come back from checkout.
 *
 * The redirect says a browser arrived; it does not say money moved. So this
 * panel asks the server what the order's state is and keeps asking for a
 * short while, because the signed webhook that grants the credits can land
 * a few seconds after the redirect. Nothing here grants anything, and
 * nothing here can be made to grant anything by editing the URL.
 *
 * `status` in the address is Dodo's own: `succeeded`, `failed`, `cancelled`
 * or `processing`. It is used only to choose what to say while waiting.
 */

type OrderState =
  | { phase: "checking" }
  | { phase: "pending"; attempts: number }
  | { phase: "paid"; credits: number }
  | { phase: "failed" }
  | { phase: "unknown" };

/** How long to keep checking before telling the customer to wait for email. */
const MAX_ATTEMPTS = 15;
const INTERVAL_MS = 2000;

export function CheckoutReturn({
  orderId,
  providerStatus,
}: {
  orderId: string;
  providerStatus: string | null;
}) {
  const router = useRouter();
  const [state, setState] = useState<OrderState>({ phase: "checking" });

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function check(attempt: number) {
      try {
        const response = await fetch(`/api/checkout/${orderId}`, {
          cache: "no-store",
        });
        const payload = (await response.json().catch(() => null)) as
          | {
              ok: true;
              data: { status: string; fulfilledAt: string | null; credits: number };
            }
          | { ok: false }
          | null;

        if (cancelled) return;

        if (!response.ok || !payload?.ok) {
          setState({ phase: "unknown" });
          return;
        }

        if (payload.data.fulfilledAt) {
          setState({ phase: "paid", credits: payload.data.credits });
          // The purchases table below was rendered before the payment was
          // confirmed, so it is re-read now that the order has changed.
          router.refresh();
          return;
        }

        if (payload.data.status === "failed") {
          setState({ phase: "failed" });
          return;
        }

        if (attempt >= MAX_ATTEMPTS) {
          setState({ phase: "pending", attempts: attempt });
          return;
        }

        setState({ phase: "pending", attempts: attempt });
        timer = setTimeout(() => void check(attempt + 1), INTERVAL_MS);
      } catch {
        if (!cancelled) setState({ phase: "pending", attempts: attempt });
        if (!cancelled && attempt < MAX_ATTEMPTS) {
          timer = setTimeout(() => void check(attempt + 1), INTERVAL_MS);
        }
      }
    }

    void check(1);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [orderId, router]);

  // The provider already said the payment did not go through, and the order
  // has not been marked paid, so there is nothing to wait for.
  const declined =
    state.phase === "failed" ||
    (state.phase !== "paid" &&
      (providerStatus === "failed" || providerStatus === "cancelled"));

  if (declined) {
    return (
      <div
        role="alert"
        className="mb-5 flex items-start gap-3 rounded-tile border border-error/35 bg-error-soft p-4 sm:p-5"
      >
        <Alert className="mt-0.5 size-4 shrink-0 text-error" />
        <div>
          <p className="text-base font-medium text-ink">
            That payment did not go through.
          </p>
          <p className="mt-1 text-sm leading-relaxed text-body">
            Nothing was charged and no credits were added. You can start a new
            checkout whenever you are ready.
          </p>
          <Link
            href="/dashboard/credits#top-up"
            className="mt-3 inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
          >
            Back to credit packs
          </Link>
        </div>
      </div>
    );
  }

  if (state.phase === "paid") {
    return (
      <div
        role="status"
        className="mb-5 flex items-start gap-3 rounded-tile bg-success-soft p-4 sm:p-5"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-white text-success-ink">
          <Check className="size-4" />
        </span>
        <div>
          <p className="text-base font-medium text-ink">Payment confirmed.</p>
          <p className="mt-1 text-sm leading-relaxed text-body">
            {formatCredits(state.credits)}{" "}
            {pluralise(state.credits, "credit")} added to your balance. A
            receipt is on its way by email.
          </p>
          <Link
            href="/dashboard/credits"
            className="mt-3 inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
          >
            See your balance
          </Link>
        </div>
      </div>
    );
  }

  if (state.phase === "unknown") {
    return (
      <div
        role="alert"
        className="mb-5 flex items-start gap-3 rounded-tile bg-warning-soft p-4 sm:p-5"
      >
        <Alert className="mt-0.5 size-4 shrink-0 text-warning" />
        <div>
          <p className="text-base font-medium text-ink">
            We could not find that order on this account.
          </p>
          <p className="mt-1 text-sm leading-relaxed text-body">
            If you were charged, write to us from the button in the corner and
            we will trace the payment.
          </p>
        </div>
      </div>
    );
  }

  const timedOut = state.phase === "pending" && state.attempts >= MAX_ATTEMPTS;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "mb-5 flex items-start gap-3 rounded-tile bg-surface p-4 sm:p-5",
      )}
    >
      {timedOut ? (
        <Alert className="mt-0.5 size-4 shrink-0 text-muted" />
      ) : (
        <Spinner
          className="mt-0.5 size-4 shrink-0 animate-spin text-violet motion-reduce:animate-none"
          strokeWidth={2}
        />
      )}
      <div>
        <p className="text-base font-medium text-ink">
          {timedOut ? "Still confirming your payment." : "Confirming your payment…"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-body">
          {timedOut
            ? "This can take a few minutes. Credits are added as soon as the payment provider confirms the payment, and we will email you when they are — you can close this page."
            : "Credits are added when the payment provider confirms the payment, which usually takes a few seconds. Do not refresh or close this page just yet."}
        </p>
      </div>
    </div>
  );
}
