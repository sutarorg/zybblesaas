"use client";

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export const authInputClass =
  "h-12 w-full rounded-control border bg-white px-3.5 text-md text-ink " +
  "transition-[border-color,box-shadow] duration-150 " +
  "placeholder:text-muted " +
  "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet " +
  "disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Rendered beneath the label, before the field. */
  hint?: string;
  error?: string;
  /** Right-aligned control on the label row, e.g. a "Forgot?" link. */
  labelAction?: ReactNode;
  /** Slot for an in-field control such as the password visibility toggle. */
  trailing?: ReactNode;
};

/**
 * Text input with a real `<label>`, optional hint, and an error that is
 * wired through `aria-describedby` so screen readers announce it with the
 * field rather than in isolation.
 *
 * Placeholders are never used as labels.
 */
export const AuthInput = forwardRef<HTMLInputElement, Props>(
  function AuthInput(
    { label, hint, error, labelAction, trailing, className, id, ...rest },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    const describedBy =
      [hint ? hintId : null, error ? errorId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={inputId} className="text-base font-medium text-ink">
            {label}
          </label>
          {labelAction}
        </div>

        {hint ? (
          <p id={hintId} className="mt-1 text-sm text-body">
            {hint}
          </p>
        ) : null}

        <div className="relative mt-2">
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              authInputClass,
              error ? "border-error" : "border-line hover:border-line-strong",
              trailing ? "pr-12" : undefined,
              className,
            )}
            {...rest}
          />
          {trailing ? (
            <div className="absolute inset-y-0 right-1.5 flex items-center">
              {trailing}
            </div>
          ) : null}
        </div>

        {error ? (
          <p id={errorId} className="mt-1.5 text-sm text-error-ink">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
