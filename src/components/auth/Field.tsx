import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string;
  /** Quiet helper text under the field. Hidden while an error is showing. */
  hint?: string;
  error?: string;
  /** Sits on the label row, right-aligned — "Forgot password?" lives here. */
  labelAction?: ReactNode;
  /** Control rendered inside the field, at the trailing edge. */
  trailing?: ReactNode;
  className?: string;
};

/**
 * A labelled text field.
 *
 * The field is white on the grey panel, with no border: the surface change is
 * the boundary, which is how every other nested object on the site is drawn.
 * Focus is a solid violet ring rather than the global outline so the ring
 * hugs the field's own radius.
 *
 * Text is set at 16px. The site runs at an 80% root scale, so this is the one
 * place the scale is deliberately broken: below 16px, mobile Safari zooms the
 * viewport when a field is focused and never zooms back out.
 *
 * Error text replaces the hint rather than stacking under it, so a field with
 * a mistake in it does not grow and push the rest of the form down.
 */
export function Field({
  id,
  label,
  hint,
  error,
  labelAction,
  trailing,
  className,
  "aria-describedby": describedBy,
  ...rest
}: FieldProps) {
  const hintId = hint && !error ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={cn(className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-base font-medium text-ink">
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative mt-1.5">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [describedBy, errorId, hintId].filter(Boolean).join(" ") ||
            undefined
          }
          className={cn(
            "h-[3.25rem] w-full rounded-control bg-white px-4 text-[1.25rem] text-ink shadow-xs transition-shadow duration-150 placeholder:text-muted focus:outline-none focus:ring-2",
            error ? "ring-2 ring-error/45 focus:ring-error" : "focus:ring-violet",
            trailing ? "pr-14" : undefined,
          )}
          {...rest}
        />
        {trailing ? (
          <div className="absolute top-1/2 right-2 -translate-y-1/2">
            {trailing}
          </div>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} className="mt-1.5 text-base text-error-ink">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
