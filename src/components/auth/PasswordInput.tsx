"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AuthInput } from "./AuthInput";
import { Eye, EyeOff } from "@/components/ui/Icons";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  hint?: string;
  error?: string;
  labelAction?: ReactNode;
};

/**
 * Password field with a visibility toggle.
 *
 * Hidden by default — revealing is always an explicit choice. The toggle is a
 * real button so it is reachable by keyboard, carries `aria-pressed` so its
 * state is announced, and a live region tells screen reader users what
 * changed, because the visual change is invisible to them.
 */
export function PasswordInput({ label, hint, error, labelAction, ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  const statusId = useId();

  return (
    <>
      <AuthInput
        {...rest}
        type={visible ? "text" : "password"}
        label={label}
        hint={hint}
        error={error}
        labelAction={labelAction}
        // Browsers and password managers rely on this; never disable it.
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        trailing={
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-pressed={visible}
            aria-controls={rest.id}
            className="flex size-9 items-center justify-center rounded-control text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            <span className="sr-only">
              {visible ? "Hide password" : "Show password"}
            </span>
            {visible ? (
              <EyeOff className="size-[1.125rem]" />
            ) : (
              <Eye className="size-[1.125rem]" />
            )}
          </button>
        }
      />
      <p id={statusId} aria-live="polite" className="sr-only">
        {visible ? "Password is visible" : "Password is hidden"}
      </p>
    </>
  );
}
