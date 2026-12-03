"use client";

import { useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CONTACT, SITE } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { Alert, Check } from "@/components/ui/Icons";

type FieldName = "name" | "email" | "subject" | "message";
type Errors = Partial<Record<FieldName, string>>;
type Status = "idle" | "submitting" | "success" | "error" | "unavailable";

const SUBJECTS = [
  "Question about the product",
  "Credits and billing",
  "A generation that failed",
  "Privacy or data request",
  "Something else",
];

const LIMITS = { name: 80, subject: 120, message: 2000 };

function validate(values: Record<FieldName, string>): Errors {
  const errors: Errors = {};

  if (!values.name.trim()) {
    errors.name = "Enter your name so we know who we're replying to.";
  } else if (values.name.trim().length > LIMITS.name) {
    errors.name = `Keep this under ${LIMITS.name} characters.`;
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = "Enter an email address so we can reply.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = "That doesn't look like a complete email address.";
  }

  if (!values.subject) {
    errors.subject = "Choose what your message is about.";
  }

  const message = values.message.trim();
  if (!message) {
    errors.message = "Tell us what you need — a sentence or two is plenty.";
  } else if (message.length < 10) {
    errors.message = "Add a little more detail so we can actually help.";
  } else if (message.length > LIMITS.message) {
    errors.message = `Keep this under ${LIMITS.message} characters.`;
  }

  return errors;
}

export function ContactForm() {
  const formId = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [values, setValues] = useState<Record<FieldName, string>>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const summaryRef = useRef<HTMLDivElement>(null);

  const fieldId = (name: FieldName) => `${formId}-${name}`;
  const errorId = (name: FieldName) => `${formId}-${name}-error`;

  const update = (name: FieldName, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    if (touched[name]) {
      setErrors(validate({ ...values, [name]: value }));
    }
  };

  const blur = (name: FieldName) => {
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors(validate(values));
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched({ name: true, email: true, subject: true, message: true });

    if (Object.keys(nextErrors).length > 0) {
      setStatus("idle");
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setStatus("submitting");

    if (!CONTACT.endpointReady) {
      // Phase 1 is frontend only. No fake success response is produced — the
      // form says plainly that delivery is not connected. Phase 6 flips
      // CONTACT.endpointReady and the branch below takes over.
      await new Promise((resolve) => setTimeout(resolve, 500));
      setStatus("unavailable");
      return;
    }

    try {
      const response = await fetch(CONTACT.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      setStatus(response.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  const invalidFields = (Object.keys(errors) as FieldName[]).filter(
    (name) => touched[name] && errors[name],
  );

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-panel border border-line bg-surface p-7 text-center"
      >
        <span className="mx-auto flex size-11 items-center justify-center rounded-pill bg-success-soft text-success-ink">
          <Check className="size-5" />
        </span>
        <h2 className="mt-4 text-2xl text-ink">Message sent</h2>
        <p className="mx-auto mt-2 max-w-[42ch] text-base leading-relaxed text-body">
          Thanks — we have your message and will reply to the address you gave
          us.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-panel border border-line bg-white p-6 sm:p-8"
    >
      {invalidFields.length > 0 ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-6 rounded-card border border-error/35 bg-error-soft p-4"
        >
          <p className="flex items-center gap-2 text-base font-medium text-ink">
            <Alert className="size-4 text-error" />
            Check {invalidFields.length}{" "}
            {invalidFields.length === 1 ? "field" : "fields"} before sending
          </p>
          <ul className="mt-2 flex flex-col gap-1">
            {invalidFields.map((name) => (
              <li key={name}>
                <a href={`#${fieldId(name)}`} className="zy-link text-sm">
                  {errors[name]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Name"
          name="name"
          id={fieldId("name")}
          errorId={errorId("name")}
          error={touched.name ? errors.name : undefined}
        >
          <input
            id={fieldId("name")}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={LIMITS.name}
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            onBlur={() => blur("name")}
            aria-invalid={Boolean(touched.name && errors.name)}
            aria-describedby={
              touched.name && errors.name ? errorId("name") : undefined
            }
            className={inputClass(Boolean(touched.name && errors.name))}
          />
        </Field>

        <Field
          label="Email"
          name="email"
          id={fieldId("email")}
          errorId={errorId("email")}
          error={touched.email ? errors.email : undefined}
        >
          <input
            id={fieldId("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            onBlur={() => blur("email")}
            aria-invalid={Boolean(touched.email && errors.email)}
            aria-describedby={
              touched.email && errors.email ? errorId("email") : undefined
            }
            className={inputClass(Boolean(touched.email && errors.email))}
          />
        </Field>

        <div className="sm:col-span-2">
          <Field
            label="Subject"
            name="subject"
            id={fieldId("subject")}
            errorId={errorId("subject")}
            error={touched.subject ? errors.subject : undefined}
          >
            <select
              id={fieldId("subject")}
              name="subject"
              value={values.subject}
              onChange={(event) => update("subject", event.target.value)}
              onBlur={() => blur("subject")}
              aria-invalid={Boolean(touched.subject && errors.subject)}
              aria-describedby={
                touched.subject && errors.subject
                  ? errorId("subject")
                  : undefined
              }
              className={cn(
                inputClass(Boolean(touched.subject && errors.subject)),
                "appearance-none bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10",
              )}
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23646174' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m3.5 6 4.5 4.5L12.5 6'/%3E%3C/svg%3E\")",
              }}
            >
              <option value="">Choose a subject…</option>
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field
            label="Message"
            name="message"
            id={fieldId("message")}
            errorId={errorId("message")}
            error={touched.message ? errors.message : undefined}
            hint={`${values.message.length} / ${LIMITS.message}`}
          >
            <textarea
              id={fieldId("message")}
              name="message"
              rows={6}
              maxLength={LIMITS.message}
              value={values.message}
              onChange={(event) => update("message", event.target.value)}
              onBlur={() => blur("message")}
              aria-invalid={Boolean(touched.message && errors.message)}
              aria-describedby={
                touched.message && errors.message
                  ? errorId("message")
                  : undefined
              }
              className={cn(
                inputClass(Boolean(touched.message && errors.message)),
                "h-auto min-h-[8.5rem] resize-y py-3",
              )}
            />
          </Field>
        </div>
      </div>

      {status === "unavailable" ? (
        <div
          role="alert"
          className="mt-6 rounded-card border border-warning/40 bg-warning-soft p-4"
        >
          <p className="flex items-start gap-2 text-base text-ink">
            <Alert className="mt-0.5 size-4 shrink-0 text-warning" />
            <span>
              <strong className="font-medium">
                Message delivery isn&apos;t connected yet.
              </strong>{" "}
              Your details are valid and the form works, but the sending
              endpoint is wired up in a later build phase. Nothing was sent and
              nothing was stored — please email{" "}
              <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
                {SITE.supportEmail}
              </a>{" "}
              in the meantime.
            </span>
          </p>
        </div>
      ) : null}

      {status === "error" ? (
        <div
          role="alert"
          className="mt-6 rounded-card border border-error/35 bg-error-soft p-4"
        >
          <p className="flex items-start gap-2 text-base text-ink">
            <Alert className="mt-0.5 size-4 shrink-0 text-error" />
            <span>
              <strong className="font-medium">
                That didn&apos;t send.
              </strong>{" "}
              Something went wrong on our side. Try again in a moment, or email{" "}
              <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
                {SITE.supportEmail}
              </a>{" "}
              directly — your message is still in the form.
            </span>
          </p>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="submit"
          size="lg"
          disabled={status === "submitting"}
          className="w-full sm:w-auto"
        >
          {status === "submitting" ? "Sending…" : "Send message"}
        </Button>
        <p className="text-sm text-body">
          We reply to the address you give us. Nothing else.
        </p>
      </div>
      <p aria-live="polite" className="sr-only">
        {status === "submitting" ? "Sending your message" : ""}
      </p>
    </form>
  );
}

function inputClass(invalid: boolean) {
  return cn(
    "h-11 w-full rounded-control border bg-white px-3.5 text-base text-ink",
    "transition-[border-color,box-shadow] duration-150",
    "placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
    invalid ? "border-error" : "border-line hover:border-line-strong",
  );
}

function Field({
  label,
  id,
  errorId,
  error,
  hint,
  children,
}: {
  label: string;
  name: FieldName;
  id: string;
  errorId: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-base font-medium text-ink">
          {label}
        </label>
        {hint ? (
          <span className="text-xs tabular-nums text-muted">{hint}</span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm text-error-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
