"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { SITE } from "@/content/site";
import type { FormStatus as SubmissionStatus } from "@/lib/auth/useAuthForm";
import { Notice } from "./Notice";

/**
 * Whichever submission-level message applies, in one place, so every
 * authentication form reports the same way.
 *
 * Three things can be true after a submit: the form itself was wrong (the
 * summary, which lists what to fix), the request failed (an error), or the
 * request could not be made because this deployment has no authentication
 * provider configured (a warning, never a success). The last one is shown
 * honestly rather than dressed up as a completed sign-in.
 */
export function FormStatus({
  status,
  message,
  summaryRef,
  invalidFields,
  errors,
  fieldLabels,
}: {
  status: SubmissionStatus;
  message: string | null;
  summaryRef: RefObject<HTMLDivElement | null>;
  invalidFields: string[];
  errors: Record<string, string>;
  fieldLabels: Record<string, string>;
}) {
  if (invalidFields.length > 0) {
    return (
      <Notice
        ref={summaryRef}
        title={`Check ${invalidFields.length} ${
          invalidFields.length === 1 ? "field" : "fields"
        } before continuing`}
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
      </Notice>
    );
  }

  if (status === "unavailable" && message) {
    return (
      <Notice
        ref={summaryRef}
        tone="warning"
        title="Authentication isn't connected on this deployment"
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
      </Notice>
    );
  }

  if (status === "error" && message) {
    return (
      <Notice ref={summaryRef}>
        <p>{message}</p>
      </Notice>
    );
  }

  return null;
}
