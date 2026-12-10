"use client";

import { useCallback, useRef, useState } from "react";
import type { z } from "zod";
import type { AuthOutcome } from "./types";

/**
 * Shared form state for the authentication forms.
 *
 * Quiet until a field has been engaged with, then validating on blur and on
 * every change, so the site has one form feel rather than two. Validation
 * itself comes from a Zod schema, which Phase 6 reuses on the server.
 *
 * Two rules exist to stop validation from moving the page under the user's
 * cursor:
 *
 *  1. Blurring a field the user never typed into does not raise an error.
 *     Tabbing or clicking away from an empty field is not a mistake yet, and
 *     flagging it turns a focused-but-empty form red the moment attention
 *     moves.
 *  2. The error summary only appears after a submit attempt. Without this,
 *     blurring the autofocused first field injected a summary above the form
 *     between mousedown and mouseup — which moved whatever link the user was
 *     clicking and swallowed the click entirely.
 *
 * The submit status is driven entirely by the real promise: `submitting` is
 * only ever true while a request is genuinely in flight.
 */

export type FormStatus =
  | "idle"
  | "submitting"
  | "success"
  | "error"
  | "unavailable";

type Options<TSchema extends z.ZodType, TData> = {
  schema: TSchema;
  initialValues: z.input<TSchema>;
  onSubmit: (values: z.output<TSchema>) => Promise<AuthOutcome<TData>>;
  onSuccess?: (data: TData) => void;
};

type Values = Record<string, unknown>;

export function useAuthForm<TSchema extends z.ZodType, TData = undefined>({
  schema,
  initialValues,
  onSubmit,
  onSuccess,
}: Options<TSchema, TData>) {
  const [values, setValues] = useState<Values>(initialValues as Values);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const validate = useCallback(
    (next: Values): Record<string, string> => {
      const result = schema.safeParse(next);
      if (result.success) return {};

      const found: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "form");
        // Keep the first message per field: later ones are usually
        // consequences of the first.
        if (!found[key]) found[key] = issue.message;
      }
      return found;
    },
    [schema],
  );

  const setValue = useCallback(
    (name: string, value: unknown) => {
      setValues((current) => {
        const next = { ...current, [name]: value };
        setErrors((currentErrors) =>
          touched[name] ? validate(next) : currentErrors,
        );
        return next;
      });
      // Any edit clears a previous submission result — the message no longer
      // describes what is on screen.
      setStatus((current) =>
        current === "error" || current === "unavailable" ? "idle" : current,
      );
    },
    [touched, validate],
  );

  const blurField = useCallback(
    (name: string) => {
      const value = values[name];
      const isEmpty =
        value === "" || value === undefined || value === null || value === false;

      // Leaving a field the user never filled in is not an error yet.
      if (isEmpty && !submitAttempted) return;

      setTouched((current) => ({ ...current, [name]: true }));
      setErrors(validate(values));
    },
    [submitAttempted, validate, values],
  );

  /**
   * Marks a field as engaged with and validates, without a blur.
   *
   * For a control that is not a text field the user can "leave": when a
   * button outside the form needs the checkbox ticked first, the checkbox
   * has to be able to show why it is being asked.
   */
  const touchField = useCallback(
    (name: string) => {
      setTouched((current) => ({ ...current, [name]: true }));
      setErrors(validate(values));
    },
    [validate, values],
  );
  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      setSubmitAttempted(true);
      const nextErrors = validate(values);
      setErrors(nextErrors);
      setTouched(
        Object.keys(values).reduce<Record<string, boolean>>((all, key) => {
          all[key] = true;
          return all;
        }, {}),
      );

      if (Object.keys(nextErrors).length > 0) {
        setStatus("idle");
        setFormMessage(null);
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }

      setStatus("submitting");
      setFormMessage(null);

      const parsed = schema.safeParse(values);
      if (!parsed.success) {
        setStatus("idle");
        return;
      }

      try {
        const outcome = await onSubmit(parsed.data as z.output<TSchema>);

        if (outcome.status === "ok") {
          setStatus("success");
          onSuccess?.(outcome.data);
          return;
        }

        if (outcome.status === "not-implemented") {
          setStatus("unavailable");
          setFormMessage(outcome.message);
          return;
        }

        setStatus("error");
        setFormMessage(outcome.message);
      } catch {
        // A thrown error must never reach the user as a stack or a provider
        // string. It becomes the generic network message.
        setStatus("error");
        setFormMessage(
          "We couldn't reach the server. Check your connection and try again.",
        );
      }
    },
    [onSubmit, onSuccess, schema, validate, values],
  );

  const fieldError = useCallback(
    (name: string) => (touched[name] ? errors[name] : undefined),
    [errors, touched],
  );

  // The summary is a post-submit device only — see the note at the top.
  const invalidFields = submitAttempted
    ? Object.keys(errors).filter((name) => touched[name])
    : [];

  return {
    values: values as z.input<TSchema>,
    setValue,
    blurField,
    touchField,
    fieldError,
    invalidFields,
    errors,
    status,
    formMessage,
    summaryRef,
    handleSubmit,
    isSubmitting: status === "submitting",
    reset: () => {
      setValues(initialValues as Values);
      setErrors({});
      setTouched({});
      setSubmitAttempted(false);
      setStatus("idle");
      setFormMessage(null);
    },
  };
}
