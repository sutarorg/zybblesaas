"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Alert, Spinner } from "@/components/ui/Icons";

/**
 * Confirmation for a destructive action.
 *
 * Deliberately not a one-click "Delete" with an undo toast: deleting a
 * project removes uploaded video and rendered clips from storage, which
 * cannot be undone. The dialog states what disappears, and the confirm
 * button stays unavailable until the user types the exact phrase — the
 * friction is the point.
 *
 * Uses the native <dialog> element so focus trapping, Escape and the
 * top-layer backdrop come from the platform rather than a hand-rolled
 * approximation.
 */
export function ConfirmDialog({
  open,
  title,
  intro,
  consequences,
  confirmPhrase,
  confirmLabel,
  onCancel,
  onConfirm,
  result,
}: {
  open: boolean;
  title: string;
  intro: ReactNode;
  consequences: string[];
  /** Typed verbatim before the confirm button becomes available. */
  confirmPhrase: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
  result?: { tone: "warning" | "error"; message: string } | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setTyped("");
      setBusy(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const matches = typed.trim() === confirmPhrase;

  const confirm = async () => {
    if (!matches || busy) return;
    setBusy(true);
    await onConfirm();
    setBusy(false);
  };

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClose={onCancel}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[calc(100vw-2rem)] max-w-[30rem] rounded-panel border border-line bg-white p-0 text-ink shadow-float backdrop:bg-ink/45 open:animate-none"
    >
      <div className="p-6">
        <span className="flex size-11 items-center justify-center rounded-pill bg-error-soft text-error">
          <Alert className="size-5" />
        </span>

        <h2 id={`${id}-title`} className="mt-4 text-lg font-semibold text-ink">
          {title}
        </h2>
        <div className="mt-2 text-base leading-relaxed text-body">{intro}</div>

        <ul className="mt-4 flex flex-col gap-2 rounded-card bg-surface p-4 text-sm leading-relaxed text-body">
          {consequences.map((line) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden="true" className="mt-[0.45rem] size-1 shrink-0 rounded-pill bg-muted" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <label
          htmlFor={`${id}-phrase`}
          className="mt-5 block text-sm font-medium text-ink"
        >
          Type <span className="font-mono text-violet">{confirmPhrase}</span> to
          confirm
        </label>
        <input
          id={`${id}-phrase`}
          type="text"
          value={typed}
          autoComplete="off"
          onChange={(event) => setTyped(event.target.value)}
          className="mt-2 h-11 w-full rounded-control border border-line bg-white px-3.5 text-base text-ink transition-colors duration-150 hover:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        />

        {result ? (
          <p
            role="alert"
            className={cn(
              "mt-4 rounded-card border p-3.5 text-sm leading-relaxed text-ink",
              result.tone === "warning"
                ? "border-warning/40 bg-warning-soft"
                : "border-error/35 bg-error-soft",
            )}
          >
            {result.message}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-11 items-center justify-center rounded-pill border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:bg-surface"
          >
            Keep it
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!matches || busy}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-pill bg-error px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-[#c23b3b] disabled:pointer-events-none disabled:opacity-45"
          >
            {busy ? (
              <Spinner
                className="size-4 animate-spin motion-reduce:animate-none"
                strokeWidth={2}
              />
            ) : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
