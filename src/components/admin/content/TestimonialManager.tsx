"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { actionMessage, adminActions } from "@/lib/admin/actions";
import type { Query, TestimonialRecord } from "@/lib/admin/types";
import { formatDateTime } from "@/lib/dashboard/format";
import { ConfirmAction } from "../ConfirmAction";
import { GovernanceGate, StatusPill } from "../Primitives";
import { Panel, PanelHeading } from "@/components/dashboard/Primitives";
import {
  Alert,
  Check,
  ChevronDown,
  Close,
  History,
  Quote,
  ShieldAlert,
} from "@/components/ui/Icons";

/**
 * The testimonial manager.
 *
 * A testimonial published on a marketing site is a factual claim that a real
 * person said a real thing and is happy to be named for it. Two separate
 * facts, and both have to be true:
 *
 *   **verifiedGenuine** — the quote is genuinely what they said.
 *   **authorisedByAuthor** — they have agreed to their name being used.
 *
 * Publication is gated on both. A quote that is real but unauthorised is
 * still a problem; an authorised quote that is not genuine is a worse one.
 *
 * ### What this interface deliberately does not have
 *
 * No job-title field. No employer field. No photograph upload. No star
 * rating. No location, handle or company logo. None of those were supplied
 * and inventing any of them would turn a real quote into a fabricated
 * endorsement. The only editable fields are the name and the quote itself,
 * and the quote is a correction field, not a creative one — it exists so a
 * customer's own words can be fixed if they were transcribed wrongly, not so
 * a better sentence can be written.
 */
export function TestimonialManager({ records }: { records: Query<TestimonialRecord[]> }) {
  const [items, setItems] = useState<TestimonialRecord[]>(
    records.state === "ready" ? records.data : [],
  );
  const [editing, setEditing] = useState<TestimonialRecord | null>(null);
  const [draftQuote, setDraftQuote] = useState("");
  const [gating, setGating] = useState<TestimonialRecord | null>(null);
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const unverified = items.filter(
    (item) => item.published && !(item.verifiedGenuine && item.authorisedByAuthor),
  );
  const verifiedCount = items.filter(
    (item) => item.verifiedGenuine && item.authorisedByAuthor,
  ).length;

  const move = (index: number, direction: -1 | 1) => {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
  };

  const toggleGate = (id: string, key: "verifiedGenuine" | "authorisedByAuthor") => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, [key]: !item[key] } : item)),
    );
  };

  const togglePublish = (item: TestimonialRecord) => {
    const ready = item.verifiedGenuine && item.authorisedByAuthor;
    if (!ready && !item.published) {
      setGating(item);
      return;
    }
    setItems((current) =>
      current.map((entry) =>
        entry.id === item.id ? { ...entry, published: !entry.published } : entry,
      ),
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <GovernanceGate
        satisfied={unverified.length === 0}
        title={
          unverified.length === 0
            ? "Every published testimonial is verified and authorised"
            : `${unverified.length} of ${items.length} are published without full verification`
        }
        pendingText="These are live claims about real people. Confirm each quote is genuinely theirs and that they agreed to be named, or unpublish until you can."
        satisfiedText="Both the authenticity and the consent of every published quote are on record."
      />

      <Panel>
        <PanelHeading
          title="Testimonials"
          description={`${items.length} supplied, ${verifiedCount} fully verified. The order here is the order on the public page.`}
          action={<StatusPill tone="neutral">Verbatim quotes</StatusPill>}
        />

        <div className="mb-4 flex items-start gap-2.5 rounded-tile bg-white p-4">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted" />
          <p className="text-sm leading-relaxed text-body">
            <strong className="font-medium text-ink">
              This manager will not add anything to a testimonial.
            </strong>{" "}
            There are no fields for job titles, employers, photographs, star
            ratings, locations or handles, because none were supplied and
            inventing one would make the quote a fabrication. Only the name
            and the quote are editable, and the quote is for correcting a
            transcription, not for improving the prose.
            <br />
            <br />
            <strong className="font-medium text-ink">
              The avatar is an illustration, not a photograph.
            </strong>{" "}
            It is a generated vector avatar shown decoratively — the site
            never presents it as a picture of the person named. Replacing it
            requires that person&apos;s own photograph and their permission to
            use it, recorded on the consent gate below.
          </p>
        </div>

        <ol className="flex flex-col gap-3">
          {items.map((item, index) => {
            const ready = item.verifiedGenuine && item.authorisedByAuthor;
            return (
              <li
                key={item.id}
                className="rounded-tile bg-white p-4"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  {/* order */}
                  <div className="flex items-center gap-2 lg:flex-col lg:gap-1">
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${item.name} earlier`}
                      className="flex size-8 items-center justify-center rounded-control border border-line bg-white text-body transition-colors duration-150 hover:border-line-strong hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                    >
                      <ChevronDown className="size-3.5 rotate-180" />
                    </button>
                    <span
                      aria-hidden="true"
                      className="text-xs tabular-nums text-muted"
                    >
                      {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === items.length - 1}
                      aria-label={`Move ${item.name} later`}
                      className="flex size-8 items-center justify-center rounded-control border border-line bg-white text-body transition-colors duration-150 hover:border-line-strong hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                    >
                      <ChevronDown className="size-3.5" />
                    </button>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2.5 text-base font-medium text-ink">
                          <span className="relative size-9 shrink-0 overflow-hidden rounded-pill bg-violet-light">
                            <Image
                              src={item.avatar}
                              alt=""
                              width={36}
                              height={36}
                              sizes="36px"
                              className="size-full object-cover"
                            />
                          </span>
                          {item.name}
                          <Quote className="size-4 shrink-0 text-violet" />
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Avatar is an illustrated placeholder, not a
                          photograph of this person.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill tone={ready ? "success" : "warning"}>
                          {ready ? "Approved" : "Not approved"}
                        </StatusPill>
                        <StatusPill tone={item.published ? "success" : "neutral"}>
                          {item.published ? "Live" : "Unpublished"}
                        </StatusPill>
                      </div>
                    </div>

                    <blockquote className="mt-3 rounded-control bg-surface p-4">
                      <p className="text-base leading-relaxed text-ink">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                      <footer className="mt-2 text-sm text-muted">
                        — {item.name}, as supplied
                      </footer>
                    </blockquote>

                    {/* ---- the two gates ---- */}
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <GateToggle
                        checked={item.verifiedGenuine}
                        label="Quote is genuine"
                        detail="Confirmed as something this person actually said."
                        onToggle={() => toggleGate(item.id, "verifiedGenuine")}
                      />
                      <GateToggle
                        checked={item.authorisedByAuthor}
                        label="Named with permission"
                        detail="They have agreed to their name being published beside it."
                        onToggle={() => toggleGate(item.id, "authorisedByAuthor")}
                      />
                    </div>

                    <p className="mt-2 text-xs text-muted">
                      {item.approvedBy
                        ? `Approved by ${item.approvedBy} on ${
                            item.approvedAt ? formatDateTime(item.approvedAt) : "an unknown date"
                          }.`
                        : "Not yet approved by an administrator."}
                      {item.editHistory.length > 0
                        ? ` ${item.editHistory.length} recorded ${item.editHistory.length === 1 ? "edit" : "edits"}.`
                        : " No edits recorded."}
                    </p>

                    {/* ---- actions ---- */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(item);
                          setDraftQuote(item.quote);
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-white px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                      >
                        <History className="size-3.5" />
                        Edit quote
                      </button>

                      <button
                        type="button"
                        onClick={() => togglePublish(item)}
                        aria-pressed={item.published}
                        className={cn(
                          "inline-flex h-9 items-center gap-1.5 rounded-control px-3 text-sm font-medium transition-colors duration-150",
                          item.published
                            ? "bg-error-soft text-error-ink hover:bg-error hover:text-white"
                            : "border border-line bg-white text-ink hover:border-line-strong hover:bg-surface",
                        )}
                      >
                        {item.published ? (
                          <>
                            <Close className="size-3.5" />
                            Unpublish
                          </>
                        ) : (
                          <>
                            <Check className="size-3.5" />
                            Publish
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </Panel>

      {/* ---- edit: correction only ---- */}
      <ConfirmAction
        open={editing !== null}
        title="Correct this quotation"
        intro={
          <>
            You are editing the words attributed to{" "}
            <strong className="font-medium text-ink">
              {editing?.name ?? "this person"}
            </strong>
            . This field exists to fix a transcription error — the quote
            should always be something they actually said.
          </>
        }
        consequences={[
          "The previous wording is preserved in the edit history.",
          "The change is recorded against your name with the reason you give.",
          "Do not rewrite the quote to make it read better or to add a benefit it does not claim.",
          "If the words are no longer wanted at all, unpublish rather than edit.",
        ]}
        fields={
          <div>
            <label
              htmlFor="testimonial-quote"
              className="block text-base font-medium text-ink"
            >
              Quotation
            </label>
            <p className="mt-0.5 text-sm leading-relaxed text-body">
              Verbatim. Only the name and this sentence are editable.
            </p>
            <textarea
              id="testimonial-quote"
              value={draftQuote}
              rows={5}
              maxLength={600}
              onChange={(event) => setDraftQuote(event.target.value)}
              className="mt-2 w-full rounded-control bg-white px-3.5 py-2.5 text-base leading-relaxed text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            />
          </div>
        }
        fieldsValid={draftQuote.trim().length > 0}
        typedPhrase={null}
        confirmLabel="Save correction"
        reasonLabel="Reason for the correction"
        reasonHint="Usually: what the person actually said, and how you know."
        onCancel={() => setEditing(null)}
        onConfirm={async () => {
          const outcome = await adminActions.updateTestimonial();
          if (outcome.status === "ok") {
            setEditing(null);
            setResult(null);
            return;
          }
          setResult({
            tone: outcome.status === "unavailable" ? "warning" : "error",
            message: actionMessage(outcome),
          });
        }}
        result={result}
      />

      {/* ---- publish gate ---- */}
      <ConfirmAction
        open={gating !== null}
        title="This testimonial is not ready to publish"
        intro={
          <>
            Publishing the quote from{" "}
            <strong className="font-medium text-ink">
              {gating?.name ?? "this person"}
            </strong>{" "}
            would claim both that they said it and that they agreed to be
            named.
          </>
        }
        consequences={[
          "Confirm the quote is genuinely theirs before publishing.",
          "Confirm they are happy to have their name published beside it.",
          "A real quote used without permission is still a problem.",
          "If either is uncertain, leave it unpublished.",
        ]}
        typedPhrase={null}
        confirmLabel="I understand"
        reasonLabel="What is the verification position?"
        reasonHint="Recorded so the next administrator does not have to ask again."
        onCancel={() => setGating(null)}
        onConfirm={() => setGating(null)}
      />
    </div>
  );
}

function GateToggle({
  checked,
  label,
  detail,
  onToggle,
}: {
  checked: boolean;
  label: string;
  detail: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={checked}
      className={cn(
        "flex items-start gap-2.5 rounded-control border p-3 text-left transition-colors duration-150",
        checked
          ? "border-success/35 bg-success-soft"
          : "border-warning/40 bg-warning-soft hover:border-warning/60",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-control border",
          checked
            ? "border-success bg-success text-white"
            : "border-warning bg-white text-warning-ink",
        )}
      >
        {checked ? (
          <Check className="size-3" />
        ) : (
          <Alert className="size-3" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-body">
          {detail}
        </span>
      </span>
    </button>
  );
}
