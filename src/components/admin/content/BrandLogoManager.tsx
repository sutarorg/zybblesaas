"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { actionMessage, adminActions } from "@/lib/admin/actions";
import type { BrandLogoRecord, Query } from "@/lib/admin/types";
import { formatDateTime } from "@/lib/dashboard/format";
import { ConfirmAction } from "../ConfirmAction";
import { GovernanceGate, StatusPill } from "../Primitives";
import { Panel, PanelHeading } from "@/components/dashboard/Primitives";
import {
  Alert,
  Badge,
  Check,
  ChevronDown,
  Close,
  ImageIcon,
  ShieldAlert,
  Upload,
} from "@/components/ui/Icons";

/**
 * The brand logo manager.
 *
 * The seven names below were supplied by the owner for a "Trusted by brands"
 * strip. Listing a company there is not decoration — it is a public claim
 * that they are a Zybble customer, client or partner. Reproducing their
 * wordmark is a separate claim: that we hold a licence to use it.
 *
 * Both must be true before anything goes on the public site, so both are
 * gates rather than fields:
 *
 *   **relationshipVerified** — there is a real, current relationship.
 *   **assetLicensed** — the brand's own authorised file is on disk with
 *   written permission to use it.
 *
 * ### Never generate a logo
 *
 * There is no "create a logo" control here and there must never be one. A
 * generated approximation of a company's wordmark is a fabricated trade mark
 * and a fabricated endorsement at the same time. The only accepted asset is
 * the brand's own authorised file, uploaded and recorded.
 */
export function BrandLogoManager({ records }: { records: Query<BrandLogoRecord[]> }) {
  const [items, setItems] = useState<BrandLogoRecord[]>(
    records.state === "ready" ? records.data : [],
  );
  const [gating, setGating] = useState<BrandLogoRecord | null>(null);
  const [uploading, setUploading] = useState<BrandLogoRecord | null>(null);
  const [editingAlt, setEditingAlt] = useState<BrandLogoRecord | null>(null);
  const [altDraft, setAltDraft] = useState("");
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const cleared = items.filter(
    (item) => item.relationshipVerified && item.assetLicensed && item.assetPath,
  );
  const published = items.filter((item) => item.published);

  const move = (index: number, direction: -1 | 1) => {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
  };

  const toggleGate = (id: string, key: "relationshipVerified" | "assetLicensed") => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, [key]: !item[key] } : item)),
    );
  };

  const ready = (item: BrandLogoRecord) =>
    item.relationshipVerified && item.assetLicensed && item.assetPath !== null;

  const togglePublish = (item: BrandLogoRecord) => {
    if (!ready(item) && !item.published) {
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
        satisfied={published.length === 0 || cleared.length === published.length}
        title={
          cleared.length === 0
            ? "No brand is cleared for publication"
            : `${cleared.length} of ${items.length} are cleared for publication`
        }
        pendingText="A brand strip is a claim about real relationships and real trade marks. Both the relationship and the licence must be confirmed for a name to appear there."
        satisfiedText="Every name shown publicly has a confirmed relationship and a licensed wordmark."
      />

      <Panel>
        <PanelHeading
          title="Brand logos"
          description={`${items.length} names supplied. ${published.length} published, ${cleared.length} cleared.`}
          action={<StatusPill tone="neutral">Exact spelling preserved</StatusPill>}
        />

        <div className="mb-4 flex items-start gap-2.5 rounded-card border border-dashed border-line-strong p-4">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted" />
          <p className="text-sm leading-relaxed text-body">
            <strong className="font-medium text-ink">
              This manager will never generate a logo.
            </strong>{" "}
            The only accepted asset is the brand&apos;s own authorised wordmark
            file. A generated or redrawn approximation is a fabricated trade
            mark and a fabricated endorsement at once. If no authorised file
            exists, the name stays unpublished — that is the correct outcome,
            not a problem to work around. Names and spellings are kept exactly
            as supplied.
          </p>
        </div>

        <ul data-brand-list className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {items.map((item, index) => (
            <li key={item.id} className="min-w-0 rounded-card border border-line p-4">
              <div className="flex items-start gap-3">
                <div className="flex items-center gap-2 lg:flex-col lg:gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${item.name} earlier`}
                    className="flex size-8 items-center justify-center rounded-control border border-line text-body transition-colors duration-150 hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronDown className="size-3.5 rotate-180" />
                  </button>
                  <span aria-hidden="true" className="text-xs tabular-nums text-muted">
                    {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === items.length - 1}
                    aria-label={`Move ${item.name} later`}
                    className="flex size-8 items-center justify-center rounded-control border border-line text-body transition-colors duration-150 hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronDown className="size-3.5" />
                  </button>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-base font-medium text-ink">
                        <Badge className="size-4 shrink-0 text-violet" />
                        {item.name}
                      </p>
                      <p className="mt-0.5 truncate text-sm text-muted">
                        Displayed as &ldquo;{item.displayName}&rdquo;
                      </p>
                    </div>
                    <StatusPill tone={item.published ? "success" : "neutral"}>
                      {item.published ? "Live" : "Unpublished"}
                    </StatusPill>
                  </div>

                  {/* ---- asset slot ---- */}
                  <div
                    className={cn(
                      "mt-3 flex items-center gap-3 rounded-control border p-3",
                      item.assetPath ? "border-line bg-white" : "border-dashed border-line-strong bg-surface",
                    )}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-surface-2 text-muted">
                      <ImageIcon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {item.assetPath ?? "No authorised wordmark on file"}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {item.monochromePath
                          ? `Monochrome version: ${item.monochromePath}`
                          : "No monochrome white version uploaded"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUploading(item)}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control border border-line bg-white px-3 text-xs font-medium text-ink transition-colors duration-150 hover:bg-surface"
                    >
                      <Upload className="size-3" />
                      Upload
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-muted">
                    Alt text: <span className="text-body">{item.altText}</span>{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAlt(item);
                        setAltDraft(item.altText);
                      }}
                      className="zy-link inline-flex min-h-6 items-center px-1.5 text-xs"
                    >
                      Edit
                    </button>
                  </p>

                  {/* ---- the two gates ---- */}
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <GateToggle
                      checked={item.relationshipVerified}
                      label="Relationship confirmed"
                      detail="A real, current customer, client or partner relationship exists."
                      onToggle={() => toggleGate(item.id, "relationshipVerified")}
                    />
                    <GateToggle
                      checked={item.assetLicensed}
                      label="Wordmark licensed"
                      detail="Written permission to use their own authorised logo file."
                      onToggle={() => toggleGate(item.id, "assetLicensed")}
                    />
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {item.note}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => togglePublish(item)}
                      aria-pressed={item.published}
                      disabled={!ready(item) && !item.published}
                      className={cn(
                        "inline-flex h-9 items-center gap-1.5 rounded-control border px-3 text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45",
                        item.published
                          ? "border-error/30 bg-error-soft text-error-ink hover:bg-error hover:text-white"
                          : "border-line bg-white text-ink hover:bg-surface",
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
                    {!ready(item) && !item.published ? (
                      <span className="inline-flex items-center text-xs text-muted">
                        Both gates must be satisfied first
                      </span>
                    ) : null}
                  </div>

                  {item.approvedBy ? (
                    <p className="mt-2 text-xs text-muted">
                      Approved by {item.approvedBy} on{" "}
                      {item.approvedAt ? formatDateTime(item.approvedAt) : "an unknown date"}.
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      {/* ---- gates ---- */}
      <ConfirmAction
        open={gating !== null}
        title="This brand is not cleared for publication"
        intro={
          <>
            Publishing{" "}
            <strong className="font-medium text-ink">
              {gating?.name ?? "this name"}
            </strong>{" "}
            would claim a customer relationship and reproduce a trade mark.
            Neither has been confirmed.
          </>
        }
        consequences={[
          "Confirm the relationship is real and current before claiming it.",
          "Obtain written permission to use their own authorised wordmark file.",
          "A generated or redrawn logo is never an acceptable substitute.",
          "If either is uncertain, leave the name unpublished.",
        ]}
        typedPhrase={null}
        confirmLabel="I understand"
        reasonLabel="What is the clearance position?"
        reasonHint="Recorded against this brand so the next administrator does not repeat the research."
        onCancel={() => setGating(null)}
        onConfirm={() => setGating(null)}
      />

      {/* ---- asset upload ---- */}
      <ConfirmAction
        open={uploading !== null}
        title="Upload an authorised wordmark"
        intro={
          <>
            For{" "}
            <strong className="font-medium text-ink">
              {uploading?.name ?? "this brand"}
            </strong>
            . Only the brand&apos;s own authorised file is accepted.
          </>
        }
        consequences={[
          "Supply the original file provided by the brand or their agency.",
          "A monochrome white version is needed for the dark brand strip.",
          "Record the written permission alongside the file.",
          "Never upload a generated, redrawn or approximated logo.",
        ]}
        typedPhrase={null}
        confirmLabel="Choose file"
        reasonLabel="Where did this file come from?"
        reasonHint="Who provided it, and where the written permission is filed."
        onCancel={() => {
          setUploading(null);
          setResult(null);
        }}
        onConfirm={async () => {
          const outcome = await adminActions.updateBrandLogo();
          if (outcome.status === "ok") {
            setUploading(null);
            setResult(null);
            return;
          }
          // Failure leaves the dialog open: a message shown inside a dialog
          // that closes on the same tick is a message nobody reads.
          setResult({
            tone: outcome.status === "unavailable" ? "warning" : "error",
            message: actionMessage(outcome),
          });
        }}
        result={result}
      />

      {/* ---- alt text ---- */}
      <ConfirmAction
        open={editingAlt !== null}
        title="Edit the alt text"
        intro="Alt text describes the wordmark for people using a screen reader. It should name the company and nothing more."
        consequences={[
          "Keep it factual: the company name, and 'wordmark' or 'logo'.",
          "Do not describe it as a customer or partner here — that claim lives in the relationship gate.",
        ]}
        fields={
          <div>
            <label htmlFor="brand-alt" className="block text-base font-medium text-ink">
              Alt text
            </label>
            <input
              id="brand-alt"
              type="text"
              value={altDraft}
              maxLength={120}
              onChange={(event) => setAltDraft(event.target.value)}
              className="mt-2 h-11 w-full rounded-control border border-line bg-white px-3.5 text-base text-ink transition-colors duration-150 hover:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            />
          </div>
        }
        fieldsValid={altDraft.trim().length > 0}
        typedPhrase={null}
        confirmLabel="Save alt text"
        reasonLabel="Reason for the change"
        onCancel={() => setEditingAlt(null)}
        onConfirm={async () => {
          const outcome = await adminActions.updateBrandLogo();
          if (outcome.status === "ok") {
            setEditingAlt(null);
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
        {checked ? <Check className="size-3" /> : <Alert className="size-3" />}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-body">{detail}</span>
      </span>
    </button>
  );
}
