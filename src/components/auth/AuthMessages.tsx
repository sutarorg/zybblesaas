"use client";

import { forwardRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Alert, Check } from "@/components/ui/Icons";

/**
 * Submission-level feedback.
 *
 * `role="alert"` so it is announced the moment it appears, and the error
 * variant is focusable so the submit handler can move focus to it — a
 * message nobody notices is not a message.
 */

export const AuthErrorMessage = forwardRef<
  HTMLDivElement,
  { children: ReactNode; tone?: "error" | "warning"; title?: string }
>(function AuthErrorMessage({ children, tone = "error", title }, ref) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className={cn(
        "rounded-card border p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
        tone === "error"
          ? "border-error/35 bg-error-soft"
          : "border-warning/40 bg-warning-soft",
      )}
    >
      <div className="flex items-start gap-2.5">
        <Alert
          className={cn(
            "mt-0.5 size-4 shrink-0",
            tone === "error" ? "text-error" : "text-warning",
          )}
        />
        <div className="min-w-0 text-base leading-relaxed text-ink">
          {title ? (
            <p className="font-medium">{title}</p>
          ) : null}
          <div className={cn(title && "mt-1 text-body")}>{children}</div>
        </div>
      </div>
    </div>
  );
});

export function AuthSuccessMessage({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div
      role="status"
      className="rounded-card border border-success/30 bg-success-soft p-4"
    >
      <div className="flex items-start gap-2.5">
        <Check className="mt-0.5 size-4 shrink-0 text-success-ink" />
        <div className="min-w-0">
          <p className="text-base font-medium text-ink">{title}</p>
          {children ? (
            <div className="mt-1 text-base leading-relaxed text-body">
              {children}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
