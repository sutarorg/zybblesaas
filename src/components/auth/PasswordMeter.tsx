"use client";

import { useMemo } from "react";
import { Check } from "@/components/ui/Icons";
import { PASSWORD_RULES, assessPassword } from "@/lib/auth/password";
import { cn } from "@/lib/cn";

const BAR_TONE: Record<number, string> = {
  0: "bg-line-strong",
  1: "bg-error",
  2: "bg-warning",
  3: "bg-violet",
  4: "bg-success",
};

const LABEL_TONE: Record<number, string> = {
  0: "text-muted",
  1: "text-error-ink",
  2: "text-warning-ink",
  3: "text-violet",
  4: "text-success-ink",
};

/**
 * Password strength, shown while the password is being chosen.
 *
 * The score is computed by `lib/auth/password.ts` — length bands, character
 * variety, and penalties for runs, repeats and passwords built from the email
 * address — so the meter reflects a real assessment rather than a character
 * count. Above the minimum it advises; it never blocks.
 *
 * The layout is one bar with a word beside it and the three rules on a single
 * wrapping row, because this sits inside a form that already has four fields
 * and the meter should not make the submit button fall off the screen.
 */
export function PasswordMeter({
  password,
  email,
  id,
  className,
}: {
  password: string;
  email?: string;
  id?: string;
  className?: string;
}) {
  const assessment = useMemo(
    () => assessPassword(password, email),
    [password, email],
  );
  const started = password.length > 0;

  return (
    <div id={id} className={cn("mt-2.5", className)}>
      <div className="flex items-center gap-3">
        <div
          className="flex h-1.5 flex-1 gap-1"
          role="img"
          aria-label={
            started
              ? `Password strength: ${assessment.label}`
              : "Password strength not yet assessed"
          }
        >
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={cn(
                "h-full flex-1 rounded-pill transition-colors duration-200",
                started && assessment.score >= step
                  ? BAR_TONE[assessment.score]
                  : "bg-surface-2",
              )}
            />
          ))}
        </div>
        <span
          className={cn(
            "w-16 shrink-0 text-right text-sm font-medium transition-colors duration-200",
            started ? LABEL_TONE[assessment.score] : "text-muted",
          )}
        >
          {started ? assessment.label : "Strength"}
        </span>
      </div>

      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5">
        {PASSWORD_RULES.map((rule) => {
          const met = assessment.rules[rule.id];
          return (
            <li key={rule.id} className="flex items-center gap-1.5 text-sm">
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-pill transition-colors duration-150",
                  met
                    ? "bg-success text-white"
                    : "bg-white ring-1 ring-line-strong",
                )}
              >
                {met ? <Check className="size-2.5" strokeWidth={2.5} /> : null}
              </span>
              <span className={met ? "text-body" : "text-muted"}>
                {rule.label}
              </span>
              <span className="sr-only">{met ? " — met" : " — not met"}</span>
            </li>
          );
        })}
      </ul>

      {started && assessment.suggestions.length > 0 ? (
        <ul className="mt-2 flex flex-col gap-1">
          {assessment.suggestions.map((suggestion) => (
            <li key={suggestion} className="text-sm leading-snug text-body">
              {suggestion}
            </li>
          ))}
        </ul>
      ) : null}

      {/* Announced when the band changes, not on every keystroke. */}
      <p aria-live="polite" className="sr-only">
        {started ? `Password strength: ${assessment.label}` : ""}
      </p>
    </div>
  );
}
