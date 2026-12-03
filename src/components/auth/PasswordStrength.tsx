"use client";

import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { PASSWORD_RULES, assessPassword } from "@/lib/auth/password";
import { Check } from "@/components/ui/Icons";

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
 * Strength meter and requirement checklist.
 *
 * The score comes from a real heuristic in `lib/auth/password.ts` — length,
 * character variety, and penalties for sequences, repeats and passwords built
 * from the email address. It is not a character-count bar dressed up as
 * analysis.
 *
 * Strength is advisory above the minimum, which is the NIST position: length
 * matters more than forced composition, so the meter persuades rather than
 * blocks.
 */
export function PasswordStrength({
  password,
  email,
  id,
}: {
  password: string;
  email?: string;
  id?: string;
}) {
  const assessment = useMemo(
    () => assessPassword(password, email),
    [password, email],
  );

  const showMeter = password.length > 0;

  return (
    <div id={id} className="mt-3">
      <div className="flex items-center gap-3">
        <div
          className="flex h-1.5 flex-1 gap-1"
          role="img"
          aria-label={
            showMeter
              ? `Password strength: ${assessment.label}`
              : "Password strength not yet assessed"
          }
        >
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={cn(
                "h-full flex-1 rounded-pill transition-colors duration-200",
                showMeter && assessment.score >= step
                  ? BAR_TONE[assessment.score]
                  : "bg-surface-2",
              )}
            />
          ))}
        </div>
        <span
          className={cn(
            "w-16 shrink-0 text-right text-sm font-medium",
            showMeter ? LABEL_TONE[assessment.score] : "text-muted",
          )}
        >
          {showMeter ? assessment.label : "—"}
        </span>
      </div>

      <ul className="mt-3 flex flex-col gap-1.5">
        {PASSWORD_RULES.map((rule) => {
          const met = assessment.rules[rule.id];
          return (
            <li key={rule.id} className="flex items-center gap-2 text-sm">
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-pill border",
                  met
                    ? "border-success bg-success text-white"
                    : "border-line-strong bg-white",
                )}
              >
                {met ? <Check className="size-2.5" /> : null}
              </span>
              <span className={met ? "text-body" : "text-muted"}>
                {rule.label}
              </span>
              <span className="sr-only">{met ? " — met" : " — not met"}</span>
            </li>
          );
        })}
      </ul>

      {assessment.suggestions.length > 0 ? (
        <ul className="mt-2.5 flex flex-col gap-1">
          {assessment.suggestions.map((suggestion) => (
            <li key={suggestion} className="text-sm leading-snug text-body">
              {suggestion}
            </li>
          ))}
        </ul>
      ) : null}

      {/* Announced only when the band changes, not on every keystroke. */}
      <p aria-live="polite" className="sr-only">
        {showMeter ? `Password strength: ${assessment.label}` : ""}
      </p>
    </div>
  );
}
