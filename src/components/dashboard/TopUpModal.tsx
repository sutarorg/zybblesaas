"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { CREDIT_PACKS, type CreditPack } from "@/content/pricing";
import { formatCredits } from "@/lib/dashboard/format";
import { startCheckout } from "@/lib/dashboard/checkout-client";
import type { CreditBalance } from "@/lib/dashboard/types";
import { Close, Spinner } from "@/components/ui/Icons";

/**
 * The top-up dialog, and the one place that knows how to open it.
 *
 * A customer can need credits from anywhere in the dashboard — the balance
 * card in the rail, a job that is short by a few credits, the credits page —
 * and none of those should have to leave the page they are on. `TopUpProvider`
 * wraps the shell, owns the dialog, and exposes `openTopUp` through context.
 *
 * What the dialog borrows from the reference is layout and interaction only:
 * a centred card over a dimmed backdrop, pack cards with a selected state, a
 * "balance after" line, and a single pay button that names the amount. The
 * packs, prices and wording are Zybble's own.
 */

type TopUpContext = {
  /** Opens the dialog. `shortfall` preselects the smallest pack that covers it. */
  openTopUp: (options?: { shortfall?: number }) => void;
  closeTopUp: () => void;
};

const Context = createContext<TopUpContext | null>(null);

/**
 * Opens the top-up dialog from anywhere inside the dashboard shell.
 *
 * Throws outside the provider rather than silently doing nothing: a buy
 * button that cannot open its dialog is a bug, and a missing provider is the
 * most likely cause.
 */
export function useTopUp(): TopUpContext {
  const value = useContext(Context);
  if (!value) {
    throw new Error("useTopUp must be used inside <TopUpProvider>.");
  }
  return value;
}

export function TopUpProvider({
  balance,
  children,
}: {
  balance: CreditBalance | null;
  children: ReactNode;
}) {
  const [request, setRequest] = useState<{
    open: boolean;
    shortfall: number | null;
  }>({ open: false, shortfall: null });

  const openTopUp = useCallback((options?: { shortfall?: number }) => {
    setRequest({ open: true, shortfall: options?.shortfall ?? null });
  }, []);

  const closeTopUp = useCallback(() => {
    setRequest((current) => ({ ...current, open: false }));
  }, []);

  const value = useMemo(
    () => ({ openTopUp, closeTopUp }),
    [openTopUp, closeTopUp],
  );

  return (
    <Context.Provider value={value}>
      {children}
      {request.open ? (
        <TopUpDialog
          balance={balance}
          shortfall={request.shortfall}
          onClose={closeTopUp}
        />
      ) : null}
    </Context.Provider>
  );
}

/** "About 4 h 10 min of source video" for a number of credits. */
function covers(credits: number): string {
  const hours = Math.floor(credits / 60);
  const minutes = credits % 60;
  if (hours === 0) return `About ${minutes} min of source video`;
  if (minutes === 0) return `About ${hours} h of source video`;
  return `About ${hours} h ${minutes} min of source video`;
}

/** The smallest pack that covers a shortfall, or the highlighted pack. */
function defaultPack(shortfall: number | null): CreditPack {
  if (shortfall !== null && shortfall > 0) {
    const covering = CREDIT_PACKS.filter(
      (pack) => pack.credits >= shortfall,
    ).sort((a, b) => a.credits - b.credits)[0];
    if (covering) return covering;
    // A shortfall larger than every pack: the biggest pack is still the most
    // useful thing to offer, and the "balance after" line shows what remains.
    return [...CREDIT_PACKS].sort((a, b) => b.credits - a.credits)[0];
  }
  return CREDIT_PACKS.find((pack) => pack.highlighted) ?? CREDIT_PACKS[0];
}

function TopUpDialog({
  balance,
  shortfall,
  onClose,
}: {
  balance: CreditBalance | null;
  shortfall: number | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const [selectedId, setSelectedId] = useState(() => defaultPack(shortfall).id);
  const [phase, setPhase] = useState<"idle" | "starting" | "failed">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const selected =
    CREDIT_PACKS.find((pack) => pack.id === selectedId) ?? CREDIT_PACKS[0];
  const available = balance?.available ?? null;
  const after = available === null ? null : available + selected.credits;

  // Focus moves into the dialog when it opens and returns to whatever opened
  // it when it closes, so a keyboard user is not dropped at the top of the
  // page. The page behind is not scrollable while it is open.
  useEffect(() => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    const first = dialog?.querySelector<HTMLElement>(
      '[role="radio"][aria-checked="true"]',
    );
    (first ?? dialog)?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      returnFocusRef.current?.focus?.();
    };
  }, []);

  // Escape closes; Tab stays inside. Both are what a dialog is expected to
  // do, and neither is obvious from the markup.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function pay() {
    if (phase === "starting") return;
    setPhase("starting");
    setMessage(null);

    const result = await startCheckout(selected.id);
    if (result.ok) {
      // A full navigation: the checkout lives on the provider's domain.
      window.location.assign(result.url);
      return;
    }
    setPhase("failed");
    setMessage(result.message);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onMouseDown={(event) => {
        // Only a press that starts and ends on the backdrop closes it, so a
        // drag that begins inside the dialog cannot dismiss it by accident.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-[28rem] overflow-y-auto rounded-[1.125rem] bg-white p-6 shadow-xl outline-none"
      >
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-semibold text-ink">
              Top up your balance
            </h2>
            <p
              id={descriptionId}
              className="mt-1 text-sm leading-snug text-body"
            >
              One credit per started minute of the video you upload.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 shrink-0 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
          >
            <Close className="size-4" />
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label="Credit packs"
          className="mt-5 grid grid-cols-2 gap-3"
        >
          {CREDIT_PACKS.map((pack) => {
            const checked = pack.id === selected.id;
            return (
              <button
                key={pack.id}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => {
                  setSelectedId(pack.id);
                  if (phase === "failed") setPhase("idle");
                }}
                className={cn(
                  "flex flex-col rounded-card border p-3.5 text-left transition-colors duration-150",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                  checked
                    ? "border-violet bg-violet-tint ring-1 ring-violet"
                    : "border-line bg-white hover:border-line-strong",
                )}
              >
                <span className="flex items-center gap-2">
                  <span className="text-base font-semibold text-ink">
                    {pack.name}
                  </span>
                  {pack.badge ? (
                    <span className="rounded-pill bg-violet-light px-2 py-0.5 text-[0.6875rem] font-medium text-violet">
                      {pack.badge}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 text-sm text-body">
                  {formatCredits(pack.credits)} credits
                </span>
                <span className="mt-0.5 text-xs text-muted">
                  {covers(pack.credits)}
                </span>
                <span className="mt-2 text-base font-semibold tabular-nums text-ink">
                  ${pack.priceUsd}
                </span>
              </button>
            );
          })}
        </div>

        <dl className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4">
          <dt className="text-sm text-body">Balance after</dt>
          <dd className="text-right">
            <span className="block text-base font-semibold tabular-nums text-ink">
              {after === null ? "—" : `${formatCredits(after)} credits`}
            </span>
            <span className="block text-xs text-muted">
              {after === null ? "Balance unavailable" : covers(after)}
            </span>
          </dd>
        </dl>

        <p className="mt-3 text-xs leading-relaxed text-muted">
          You pay on Dodo Payments&apos; secure checkout page. Credits are added
          when the payment is confirmed.
        </p>

        {phase === "failed" && message ? (
          <p role="alert" className="mt-3 text-sm leading-snug text-error-ink">
            {message}
          </p>
        ) : null}

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={phase === "starting"}
            className="inline-flex h-10 items-center justify-center rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface disabled:pointer-events-none disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={pay}
            disabled={phase === "starting"}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-150 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:pointer-events-none disabled:opacity-60"
          >
            {phase === "starting" ? (
              <>
                <Spinner
                  className="size-4 animate-spin motion-reduce:animate-none"
                  strokeWidth={2}
                />
                Opening checkout…
              </>
            ) : (
              `Pay $${selected.priceUsd}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
