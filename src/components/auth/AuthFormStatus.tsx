"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { SITE } from "@/content/site";
import { AuthErrorMessage } from "./AuthMessages";
import type { FormStatus } from "@/lib/auth/useAuthForm";

/**
 * Renders whichever submission-level message applies, in one place, so every
 * auth form reports the same way.
 *
 * `unavailable` is the Phase 3 state: the backend is not connected. It is
 * presented honestly rather than as a success, and it is visually distinct
 * from a real failure so nobody mistakes one for the other.
 */
export function AuthFormStatus({
  status,
  message,
  summaryRef,
  invalidFields,
  errors,
  fieldLabels,
}: {
  status: FormStatus;
  message: string | null;
  summaryRef: RefObject<HTMLDivElement | null>;
  invalidFields: string[];
  errors: Record<string, string>;
  fieldLabels: Record<string, string>;
}) {
  if (invalidFields.length > 0) {
    return (
      <AuthErrorMessage
        ref={summaryRef}
        title={`Check ${invalidFields.length} ${invalidFields.length === 1 ? "field" : "fields"} before continuing`}
      >
        <ul className="flex flex-col gap-1">
          {invalidFields.map((name) => (
            <li key={name}>
              <span className="font-medium text-ink">
                {fieldLabels[name] ?? name}:
              </span>{" "}
              {errors[name]}
            </li>
          ))}
        </ul>
      </AuthErrorMessage>
    );
  }

  if (status === "unavailable" && message) {
    return (
      <AuthErrorMessage
        ref={summaryRef}
        tone="warning"
        title="Authentication isn't connected yet"
      >
        <p>{message}</p>
        <p className="mt-2">
          Everything you entered is valid. If you need to reach us in the
          meantime, email{" "}
          <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
            {SITE.supportEmail}
          </a>{" "}
          or use the{" "}
          <Link href="/contact" className="zy-link">
            contact form
          </Link>
          .
        </p>
      </AuthErrorMessage>
    );
  }

  if (status === "error" && message) {
    return (
      <AuthErrorMessage ref={summaryRef}>
        <p>{message}</p>
      </AuthErrorMessage>
    );
  }

  return null;
}
