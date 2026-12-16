"use client";

import { useState } from "react";
import { CONTACT } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { Check } from "@/components/ui/Icons";

/**
 * The public contact form.
 *
 * Delivery is handled by Web3Forms: the browser posts the message straight to
 * `CONTACT.endpoint` with the access key, and Web3Forms emails it to the inbox
 * the key is registered to. The key is public by design — it authorises
 * delivery to that one inbox and grants no other access — so it ships in the
 * page rather than being hidden behind a route that would only add a hop.
 *
 * Two things are deliberately not faked: a submission is reported as sent only
 * when Web3Forms confirms it, and a failure says what to do instead rather
 * than showing a success panel.
 */

/** The four kinds of message the page describes, then two that also arrive. */
const TOPICS = [
  "A job that did not work",
  "Credits or billing",
  "A question about the product",
  "Procurement or security review",
  "A bug report",
  "Something else",
];

const MAX_MESSAGE = 5000;

type Errors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

function validate(values: { name: string; email: string; subject: string; message: string }): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
    errors.email = "That does not look like an email address.";
  }
  if (!values.subject.trim()) errors.subject = "Pick a topic or write a subject.";
  if (values.message.trim().length < 10) {
    errors.message = "Give us a little more detail — at least a sentence.";
  } else if (values.message.length > MAX_MESSAGE) {
    errors.message = `That message is too long (${MAX_MESSAGE} characters at most).`;
  }
  return errors;
}

type Web3FormsReply = { success?: boolean; message?: string } | null;

export function ContactForm({ initialSubject = "" }: { initialSubject?: string }) {
  const [values, setValues] = useState({ name: "", email: "", subject: initialSubject, message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [failure, setFailure] = useState<string | null>(null);

  const set = (field: keyof typeof values) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus("sending");
    setFailure(null);

    // A bot fills every field it finds, including the one no person can see.
    const trap = new FormData(event.currentTarget).get("botcheck");

    try {
      const response = await fetch(CONTACT.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: CONTACT.accessKey,
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          from_name: "Zybble contact form",
          botcheck: typeof trap === "string" ? trap : "",
        }),
      });

      const payload = (await response.json().catch(() => null)) as Web3FormsReply;
      if (response.ok && payload?.success) {
        setStatus("sent");
        setValues({ name: "", email: "", subject: "", message: "" });
        return;
      }
      setFailure(
        payload?.message ??
          "Your message could not be sent. Please try again in a moment.",
      );
      setStatus("failed");
    } catch {
      setFailure("Your message could not be sent. Check your connection and try again.");
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-tile bg-white p-7 ring-1 ring-line sm:p-10">
        <span className="flex size-12 items-center justify-center rounded-pill bg-success-soft text-success-ink">
          <Check className="size-6" />
        </span>
        <h3 className="mt-5 text-2xl font-semibold text-ink">Message sent</h3>
        <p className="mt-2.5 max-w-measure text-base leading-relaxed text-body">
          Thank you. We have your message and will reply to the address you gave.
        </p>
        <Button variant="secondary" size="sm" className="mt-6" onClick={() => setStatus("idle")}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-tile bg-white p-6 ring-1 ring-line sm:p-10"
    >
      {/* Spam trap. Hidden from people and from assistive technology; a bot
          that fills it in has its submission dropped by Web3Forms. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-botcheck">Leave this field empty</label>
        <input
          id="contact-botcheck"
          name="botcheck"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="contact-name"
          label="Your name"
          value={values.name}
          error={errors.name}
          autoComplete="name"
          onChange={set("name")}
        />
        <Field
          id="contact-email"
          label="Email address"
          type="email"
          value={values.email}
          error={errors.email}
          autoComplete="email"
          onChange={set("email")}
        />
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-ink">What is it about?</legend>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {TOPICS.map((topic) => (
            <label key={topic} className="cursor-pointer">
              <input
                type="radio"
                name="contact-topic"
                value={topic}
                checked={values.subject === topic}
                onChange={() => set("subject")(topic)}
                className="peer sr-only"
              />
              <span className="flex min-h-11 items-center rounded-control bg-surface px-4 text-sm font-medium text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink peer-checked:bg-violet peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-violet peer-focus-visible:ring-offset-2">
                {topic}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6">
        <label htmlFor="contact-subject" className="block text-sm font-medium text-ink">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          value={values.subject}
          onChange={(event) => set("subject")(event.target.value)}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          placeholder="A one-line summary, or pick a topic above"
          className={`mt-2 h-12 w-full rounded-control bg-surface px-4 text-base text-ink placeholder:text-muted focus:outline-none ${
            errors.subject ? "ring-2 ring-error/40" : "focus:ring-2 focus:ring-violet/40"
          }`}
        />
        {errors.subject ? (
          <p id="contact-subject-error" className="mt-1.5 text-sm text-error-ink">
            {errors.subject}
          </p>
        ) : null}
      </div>

      <div className="mt-6">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="contact-message" className="block text-sm font-medium text-ink">
            Message
          </label>
          <span className="text-xs tabular-nums text-muted">
            {values.message.length} / {MAX_MESSAGE}
          </span>
        </div>
        <textarea
          id="contact-message"
          rows={6}
          value={values.message}
          onChange={(event) => set("message")(event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : "contact-message-hint"}
          placeholder="What happened, what you expected, and anything that would help us reproduce it."
          className={`mt-2 w-full rounded-control bg-surface p-4 text-base leading-relaxed text-ink placeholder:text-muted focus:outline-none ${
            errors.message ? "ring-2 ring-error/40" : "focus:ring-2 focus:ring-violet/40"
          }`}
        />
        {errors.message ? (
          <p id="contact-message-error" className="mt-1.5 text-sm text-error-ink">
            {errors.message}
          </p>
        ) : (
          <p id="contact-message-hint" className="mt-1.5 text-sm text-muted">
            Do not include passwords, payment details or anything private that is
            not needed to answer you.
          </p>
        )}
      </div>

      {failure ? (
        <div role="alert" className="mt-6 rounded-card bg-error-soft px-4 py-3 text-sm text-error-ink">
          <p>{failure}</p>
          <p className="mt-1.5">
            You can also write to{" "}
            <a href={`mailto:${CONTACT.inbox}`} className="zy-link">
              {CONTACT.inbox}
            </a>
            .
          </p>
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={status === "sending"} withArrow>
          {status === "sending" ? "Sending…" : "Send message"}
        </Button>
        <span className="text-sm text-muted">We reply to the address you give.</span>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  value,
  error,
  onChange,
  type = "text",
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-2 h-12 w-full rounded-control bg-surface px-4 text-base text-ink placeholder:text-muted focus:outline-none ${
          error ? "ring-2 ring-error/40" : "focus:ring-2 focus:ring-violet/40"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-error-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
