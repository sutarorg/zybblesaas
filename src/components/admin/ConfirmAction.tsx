"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Alert, Check, Spinner, Trash } from "@/components/ui/Icons";

/**
 * Confirmation for an administrative action that changes something.
 *
 * Three things are non-negotiable here, and each comes from the same place:
 * an operations panel is used under time pressure by people who are often
 * tired, and the cost of a mis-click lands on a customer.
 *
 * 1. **A written reason is mandatory.** Not "optional context". Every
 *    sensitive action produces an audit entry, and an audit entry without a
 *    reason is not evidence of anything. The button stays unavailable until
 *    the reason is long enough to be worth reading.
 * 2. **The consequence is spelled out in the dialog**, not implied by the
 *    button label.
 * 3. **The change is previewed as a diff** where there is one — who gains
 *    what, who loses what — because a diff is the only way to see the blast
 *    radius before the fact rather than after.
 *
 * The typed phrase is reserved for the destructive end: deletion and
 * anything that breaks a customer's download links. Routine actions use
 * `typedPhrase: null` and rely on the reason field, so the confirmation
 * stays proportional to the risk.
 */
export function ConfirmAction({
  open,
  tone = "default",
  title,
  intro,
  consequences,
  changes,
  fields,
  fieldsValid = true,
  typedPhrase,
  confirmLabel,
  reasonLabel = "Reason",
  reasonHint = "Recorded in the audit log against your name. Write it for whoever reviews this later.",
  onCancel,
  onConfirm,
  result,
}: {
  open: boolean;
  tone?: "default" | "destructive";
  title: string;
  intro: ReactNode;
  consequences: string[];
  /** Before → after pairs, shown when the action changes a known value. */
  changes?: Array<{ label: string; from: string; to: string }>;
  /**
   * Extra inputs the action needs — a credit amount, for instance. Rendered
   * above the reason field so the operator fills the specifics in before
   * justifying them. The caller owns the field state.
   */
  fields?: ReactNode;
  /** False while `fields` is incomplete; confirm stays unavailable. */
  fieldsValid?: boolean;
  /** Typed verbatim before confirm unlocks. `null` = reason only. */
  typedPhrase: string | null;
  confirmLabel: string;
  reasonLabel?: string;
  reasonHint?: string;
  onCancel: () => void;
  onConfirm: (reason: string) => void | Promise<void>;
  result?: { tone: "warning" | "error"; message: string } | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [typed, setTyped] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setTyped("");
      setReason("");
      setTouched(false);
      setBusy(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const reasonOk = reason.trim().length >= 12;
  const phraseOk = typedPhrase === null || typed.trim() === typedPhrase;
  const canConfirm = reasonOk && phraseOk && fieldsValid && !busy;

  const confirm = async () => {
    if (!canConfirm) return;
    setBusy(true);
    await onConfirm(reason.trim());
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
      className="m-auto w-[calc(100vw-2rem)] max-w-[32rem] rounded-panel border border-line bg-white p-0 text-ink shadow-float backdrop:bg-ink/45"
    >
      <div className="max-h-[85vh] overflow-y-auto p-6">
        <span
          className={cn(
            "flex size-11 items-center justify-center rounded-pill",
            tone === "destructive"
              ? "bg-error-soft text-error"
              : "bg-violet-light text-violet",
          )}
        >
          {tone === "destructive" ? (
            <Trash className="size-5" />
          ) : (
            <Alert className="size-5" />
          )}
        </span>

        <h2 id={`${id}-title`} className="mt-4 text-lg font-semibold text-ink">
          {title}
        </h2>
        <div className="mt-2 text-base leading-relaxed text-body">{intro}</div>

        {consequences.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-2 rounded-card bg-surface p-4 text-sm leading-relaxed text-body">
            {consequences.map((line) => (
              <li key={line} className="flex gap-2">
                <span
                  aria-hidden="true"
                  className="mt-[0.45rem] size-1 shrink-0 rounded-pill bg-muted"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {changes && changes.length > 0 ? (
          <div className="mt-4 overflow-hidden rounded-card border border-line">
            <div className="bg-surface px-4 py-2">
              <p className="text-xs font-medium uppercase tracking-[0.06em] text-muted">
                What changes
              </p>
            </div>
            <ul className="divide-y divide-[var(--color-line)]">
              {changes.map((change) => (
                <li key={change.label} className="px-4 py-2.5">
                  <p className="text-sm font-medium text-ink">{change.label}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                    <span className="rounded-control bg-surface-2 px-2 py-0.5 font-mono text-xs text-body line-through decoration-error/60">
                      {change.from}
                    </span>
                    <span aria-hidden="true" className="text-muted">
                      →
                    </span>
                    <span className="rounded-control bg-violet-light px-2 py-0.5 font-mono text-xs text-violet">
                      {change.to}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {fields ? (
          <div className="mt-5" data-confirm-fields>
            {fields}
          </div>
        ) : null}

        {/* ---- mandatory reason ---- */}
        <div className="mt-5">
          <label
            htmlFor={`${id}-reason`}
            className="block text-base font-medium text-ink"
          >
            {reasonLabel} <span className="text-error-ink">required</span>
          </label>
          <p className="mt-0.5 text-sm leading-relaxed text-body">{reasonHint}</p>
          <textarea
            id={`${id}-reason`}
            value={reason}
            rows={3}
            maxLength={300}
            onChange={(event) => setReason(event.target.value)}
            onBlur={() => setTouched(true)}
            aria-invalid={touched && !reasonOk ? true : undefined}
            aria-describedby={`${id}-reason-hint`}
            placeholder="Why is this being done?"
            className={cn(
              "mt-2 w-full rounded-control border bg-white px-3.5 py-2.5 text-base text-ink transition-colors duration-150",
              "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
              touched && !reasonOk
                ? "border-error"
                : "border-line hover:border-line-strong",
            )}
          />
          <p
            id={`${id}-reason-hint`}
            className={cn(
              "mt-1.5 text-sm",
              touched && !reasonOk ? "text-error-ink" : "text-muted",
            )}
          >
            {touched && !reasonOk
              ? "Give at least a few words. This becomes the audit record."
              : "At least 12 characters."}
          </p>
        </div>

        {typedPhrase !== null ? (
          <div className="mt-5">
            <label
              htmlFor={`${id}-phrase`}
              className="block text-base font-medium text-ink"
            >
              Type{" "}
              <span className="font-mono text-error-ink">{typedPhrase}</span> to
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
          </div>
        ) : null}

        {result ? (
          <p
            role="alert"
            className={cn(
              "mt-5 rounded-card border p-3.5 text-sm leading-relaxed text-ink",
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
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!canConfirm}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-2 rounded-pill px-5 text-base font-medium text-white transition-colors duration-200 disabled:pointer-events-none disabled:opacity-45",
              tone === "destructive"
                ? "bg-error hover:bg-[#c23b3b]"
                : "bg-violet shadow-violet hover:bg-violet-hover",
            )}
          >
            {busy ? (
              <Spinner
                className="size-4 animate-spin motion-reduce:animate-none"
                strokeWidth={2}
              />
            ) : tone === "destructive" ? null : (
              <Check className="size-4" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
