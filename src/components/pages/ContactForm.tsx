"use client";

import { useMemo, useState } from "react";
import { CONTACT, SITE } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { Alert, Check, Mail } from "@/components/ui/Icons";

/**
 * The public contact form.
 *
 * While `CONTACT.endpointReady` is false the form does not pretend to deliver
 * anything: it validates the message, then hands it to the visitor's own
 * email app, addressed to the support inbox, with a copy button as a fallback.
 * When the endpoint is switched on, the same form posts to it.
 */

const TOPICS = [
  "A job that did not work",
  "Credits or billing",
  "A question about the product",
  "A bug report",
  "Procurement or security review",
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

export function ContactForm({ initialSubject = "" }: { initialSubject?: string }) {
  const [values, setValues] = useState({ name: "", email: "", subject: initialSubject, message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [failure, setFailure] = useState<string | null>(null);
  const [composed, setComposed] = useState(false);
  const [copied, setCopied] = useState(false);

  const mailto = useMemo(() => {
    const subject = values.subject.trim() || "Zybble enquiry";
    const body = [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      "",
      values.message.trim(),
    ].join("\n");
    return `mailto:${SITE.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [values]);

  const set = (field: keyof typeof values) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (!CONTACT.endpointReady) {
      setComposed(true);
      return;
    }

    setStatus("sending");
    setFailure(null);
    try {
      const response = await fetch(CONTACT.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
        }),
      });
      if (response.ok) {
        setStatus("sent");
        setValues({ name: "", email: "", subject: "", message: "" });
        return;
      }
      const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
      setFailure(payload?.error?.message ?? "Your message could not be sent. Please try again in a moment.");
      setStatus("failed");
    } catch {
      setFailure("Your message could not be sent. Check your connection and try again.");
      setStatus("failed");
    }
  }

  async function copyMessage() {
    const text = `To: ${SITE.supportEmail}\nSubject: ${values.subject.trim()}\n\n${values.message.trim()}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-tile bg-surface p-7 sm:p-9">
        <span className="flex size-12 items-center justify-center rounded-card bg-success-soft text-success-ink">
          <Check className="size-6" />
        </span>
        <h3 className="mt-5 text-2xl text-ink">Message sent</h3>
        <p className="mt-2.5 text-base leading-relaxed text-body">
          Thank you. We have your message and will reply to the address you gave.
        </p>
        <Button variant="secondary" size="sm" className="mt-6" onClick={() => setStatus("idle")}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-tile bg-surface p-6 sm:p-8">
      {!CONTACT.endpointReady ? (
        <div className="mb-6 flex gap-3 rounded-card bg-white p-4">
          <Alert className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-body">
            <strong className="font-semibold text-ink">This form is not connected to a mailbox yet.</strong>{" "}
            Filling it in will prepare the message and open it in your own email
            app, addressed to {SITE.supportEmail}. Nothing is sent from this page.
          </p>
        </div>
      ) : null}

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

      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-ink">What is it about?</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {TOPICS.map((topic) => {
            const selected = values.subject === topic;
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={selected}
                onClick={() => set("subject")(selected ? "" : topic)}
                className={
                  selected
                    ? "rounded-control bg-violet px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150"
                    : "rounded-control bg-white px-3.5 py-2 text-sm font-medium text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
                }
              >
                {topic}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5">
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
          className={`mt-2 h-11 w-full rounded-control bg-white px-4 text-base text-ink placeholder:text-muted focus:outline-none ${
            errors.subject ? "ring-2 ring-error/40" : "focus:ring-2 focus:ring-violet/40"
          }`}
        />
        {errors.subject ? (
          <p id="contact-subject-error" className="mt-1.5 text-sm text-error-ink">
            {errors.subject}
          </p>
        ) : null}
      </div>

      <div className="mt-5">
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
          className={`mt-2 w-full rounded-control bg-white p-4 text-base leading-relaxed text-ink placeholder:text-muted focus:outline-none ${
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
        <p role="alert" className="mt-5 rounded-card bg-error-soft px-4 py-3 text-sm text-error-ink">
          {failure}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={status === "sending"} withArrow>
          {CONTACT.endpointReady
            ? status === "sending"
              ? "Sending…"
              : "Send message"
            : "Prepare the email"}
        </Button>
        <span className="text-sm text-muted">
          {CONTACT.endpointReady
            ? "We reply to the address you give."
            : `Or write directly to ${SITE.supportEmail}`}
        </span>
      </div>

      {composed && !CONTACT.endpointReady ? (
        <div className="mt-6 rounded-card bg-white p-5">
          <p className="text-base font-medium text-ink">Your message is ready</p>
          <p className="mt-1.5 text-sm leading-relaxed text-body">
            Open it in your email app and press send there — that last step is
            yours, so nothing leaves your machine until you choose to send it.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={mailto}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-control bg-violet px-5 text-[1.125rem] font-semibold text-white transition-colors duration-150 hover:bg-violet-hover"
            >
              <Mail className="size-4" />
              Open in my email app
            </a>
            <Button type="button" variant="secondary" onClick={copyMessage}>
              {copied ? "Copied" : "Copy the message"}
            </Button>
          </div>
        </div>
      ) : null}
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
        className={`mt-2 h-11 w-full rounded-control bg-white px-4 text-base text-ink placeholder:text-muted focus:outline-none ${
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
