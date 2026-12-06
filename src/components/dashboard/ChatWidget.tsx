"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Close, Messages } from "@/components/ui/Icons";

/**
 * The support launcher in the corner of the application.
 *
 * It is a message box rather than a live chat, and the header says where the
 * answer comes from: a message goes to `POST /api/support`, which records it
 * against the account and emails it to the team, and the reply arrives by
 * email at the address on the account or at one typed here. Nothing here
 * pretends to be an agent typing back.
 *
 * The panel is a dialog: Escape closes it, focus moves into the message box
 * when it opens, and the launcher reports its state. It is bounded by the
 * viewport and scrolls inside itself, so the send button stays reachable on
 * a short window.
 */

const MAX_MESSAGE = 2000;

type Status = "idle" | "sending" | "sent" | "failed";

type Sent = {
  message: string;
  reference: string;
  recorded: boolean;
};

/**
 * The part of a reference worth reading out.
 *
 * A saved message is identified by its row id, which is 36 characters long.
 * Its first eight are enough to find it and short enough to quote. A short
 * reference minted by the server is already in the right shape.
 */
function shortReference(reference: string): string {
  const compact = reference.replace(/-/g, "");
  return /^[0-9a-f]{8,}$/i.test(compact)
    ? compact.slice(0, 8).toUpperCase()
    : reference;
}

export function ChatWidget({
  email,
}: {
  /** The signed-in address, when there is one. */
  email?: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  // What the customer has typed into the reply field. `null` means they have
  // not touched it, so the signed-in address is shown instead — which also
  // covers the account arriving after the widget has mounted.
  const [typedReplyTo, setTypedReplyTo] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const replyTo = typedReplyTo ?? email ?? "";
  const setReplyTo = setTypedReplyTo;

  useEffect(() => {
    if (open) textarea.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const valid =
    message.trim().length >= 10 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(replyTo.trim());

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || status === "sending") return;

    setStatus("sending");
    setFailure(null);

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: message.trim(),
          replyEmail: replyTo.trim(),
          pagePath: pathname,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            ok: true;
            data: {
              message: string;
              reference: string;
              recorded: boolean;
            };
          }
        | { ok: false; error?: { message?: string } }
        | null;

      if (response.ok && payload?.ok) {
        setSent(payload.data);
        setStatus("sent");
        setMessage("");
        return;
      }
      setFailure(
        (!payload?.ok && payload?.error?.message) ||
          "Your message could not be sent.",
      );
      setStatus("failed");
    } catch {
      setFailure("Your message could not be sent. Check your connection.");
      setStatus("failed");
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {open ? (
        <div
          role="dialog"
          aria-label="Message Zybble support"
          className="mb-3 flex max-h-[calc(100dvh-7rem)] w-[min(22rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-panel border border-line bg-white shadow-float"
        >
          <div className="flex items-start justify-between gap-3 bg-violet-deep px-4 py-3.5 text-white">
            <div>
              <p className="text-base font-semibold">
                How can we help you today?
              </p>
              <p className="mt-0.5 text-sm text-white/75">
                Send us a message and we&apos;ll reply by email.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex size-8 shrink-0 items-center justify-center rounded-control text-white/75 transition-colors duration-150 hover:bg-white/10 hover:text-white"
            >
              <span className="sr-only">Close</span>
              <Close className="size-4" />
            </button>
          </div>

          {status === "sent" && sent ? (
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <p className="text-base font-medium text-ink">Message sent</p>
              <p className="mt-1 text-sm leading-relaxed text-body">
                {sent.message} We will reply to {replyTo.trim()}.
              </p>
              <p className="mt-2 text-sm text-muted">
                Reference{" "}
                <span className="font-mono text-body" title={sent.reference}>
                  {shortReference(sent.reference)}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setSent(null);
                }}
                className="mt-3 text-sm font-medium text-violet hover:text-violet-hover"
              >
                Send another
              </button>
            </div>
          ) : (
            <form
              onSubmit={send}
              noValidate
              className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4"
            >
              <div>
                <label
                  htmlFor="chat-reply-to"
                  className="block text-sm font-medium text-ink"
                >
                  Reply to
                </label>
                <input
                  id="chat-reply-to"
                  type="email"
                  value={replyTo}
                  onChange={(event) => setReplyTo(event.target.value)}
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="mt-1.5 h-10 w-full rounded-control bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                />
              </div>

              <div>
                <label
                  htmlFor="chat-message"
                  className="block text-sm font-medium text-ink"
                >
                  Your message
                </label>
                <textarea
                  id="chat-message"
                  ref={textarea}
                  rows={3}
                  maxLength={MAX_MESSAGE}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="What happened, and what did you expect?"
                  className="mt-1.5 w-full resize-none rounded-control bg-surface p-3 text-sm leading-relaxed text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                />
                <p className="mt-1 text-right text-xs tabular-nums text-muted">
                  {message.length} / {MAX_MESSAGE}
                </p>
              </div>

              {failure ? (
                <p
                  role="alert"
                  className="rounded-control bg-error-soft px-3 py-2 text-sm text-error-ink"
                >
                  {failure}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={!valid || status === "sending"}
                className="inline-flex h-10 items-center justify-center rounded-control bg-violet px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
              >
                {status === "sending" ? "Sending…" : "Send message"}
              </button>

              <p className="text-xs leading-relaxed text-muted">
                Answers to the most common problems are in the{" "}
                <Link href="/help-center" className="zy-link">
                  Help Center
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={open ? "Close support message box" : "Message Zybble support"}
        className={cn(
          "flex size-14 items-center justify-center rounded-pill bg-violet text-white shadow-violet",
          "transition-colors duration-150 hover:bg-violet-hover",
          "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
        )}
      >
        {open ? <Close className="size-5" /> : <Messages className="size-5" />}
      </button>
    </div>
  );
}
