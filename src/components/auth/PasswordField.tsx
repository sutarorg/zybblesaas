"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff } from "@/components/ui/Icons";
import { Field } from "./Field";

type PasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "className"
> & {
  label: string;
  hint?: string;
  error?: string;
  labelAction?: ReactNode;
  className?: string;
};

/**
 * A password field with a visibility toggle.
 *
 * Masked by default; revealing is always an explicit act. The toggle is a
 * real button — reachable by keyboard, carrying `aria-pressed` so its state is
 * announced — and a live region says what changed, because the difference
 * between a row of dots and a row of characters is invisible to a screen
 * reader.
 */
export function PasswordField({
  label,
  hint,
  error,
  labelAction,
  className,
  ...rest
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Field
        {...rest}
        type={visible ? "text" : "password"}
        label={label}
        hint={hint}
        error={error}
        labelAction={labelAction}
        className={className}
        // Password managers and browsers key off these; never disable them.
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        trailing={
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-pressed={visible}
            aria-controls={rest.id}
            className="flex size-10 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
          >
            {visible ? (
              <EyeOff className="size-[1.125rem]" />
            ) : (
              <Eye className="size-[1.125rem]" />
            )}
            <span className="sr-only">
              {visible ? "Hide password" : "Show password"}
            </span>
          </button>
        }
      />
      <p aria-live="polite" className="sr-only">
        {visible ? "Password is visible" : "Password is hidden"}
      </p>
    </>
  );
}
