"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { adminActions } from "@/lib/admin/actions";
import { reorderUpdates, useContentSave } from "./useContentSave";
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
 * The names below were supplied by the owner for a "Trusted by brands"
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
  const { items, busy, result, setResult, commit } = useContentSave(
    records.state === "ready" ? records.data : [],
    adminActions.updateBrandLogo,
  );
  const [publishing, setPublishing] = useState<BrandLogoRecord | null>(null);
  const [attesting, setAttesting] = useState<{
    item: BrandLogoRecord;
    key: "relationshipVerified" | "assetLicensed";
  } | null>(null);
  const [uploading, setUploading] = useState<BrandLogoRecord | null>(null);
  const [pathDraft, setPathDraft] = useState({ assetPath: "", monochromePath: "" });
  const [editingAlt, setEditingAlt] = useState<BrandLogoRecord | null>(null);
  const [altDraft, setAltDraft] = useState("");

  const cleared = items.filter(
    (item) => item.relationshipVerified && item.assetLicensed && item.assetPath,
  );
  const published = items.filter((item) => item.published);

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (busy || target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    const ordered = next.map((item, position) => ({ ...item, order: position }));
    await commit(ordered, reorderUpdates(ordered), "Reordered the brand entries.");
  };

  // A gate is a claim about another company, so it is confirmed with a
  // reason rather than flipped.
  const toggleGate = (
    item: BrandLogoRecord,
    key: "relationshipVerified" | "assetLicensed",
  ) => {
    setResult(null);
    setAttesting({ item, key });
  };

  const ready = (item: BrandLogoRecord) =>
    item.relationshipVerified && item.assetLicensed && item.assetPath !== null;

  const openFile = (item: BrandLogoRecord) => {
    setResult(null);
    setPathDraft({
      assetPath: item.assetPath ?? "",
      monochromePath: item.monochromePath ?? "",
    });
    setUploading(item);
  };

  const togglePublish = (item: BrandLogoRecord) => {
    // Publication rests on two statements about another company and on the
    // file itself. Whichever is missing is recorded first.
    if (!ready(item) && !item.published) {
      setResult(null);
      if (!item.relationshipVerified) {
        setAttesting({ item, key: "relationshipVerified" });
      } else if (!item.assetLicensed) {
        setAttesting({ item, key: "assetLicensed" });
      } else {
        openFile(item);
      }
      return;
    }
    setResult(null);
    setPublishing(item);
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
        satisfiedText="Every published name has a confirmed relationship and a licensed wordmark."
      />

      <Panel>
        <PanelHeading
          title="Brand logos"
          description={`${items.length} names supplied. ${published.length} published, ${cleared.length} cleared.`}
          action={<StatusPill tone="neutral">Exact spelling preserved</StatusPill>}
        />

        <div className="mb-4 flex items-start gap-2.5 rounded-tile bg-white p-4">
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
            <li key={item.id} className="min-w-0 rounded-tile bg-white p-4">
              <div className="flex items-start gap-3">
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
                  <span aria-hidden="true" className="text-xs tabular-nums text-muted">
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
                      "mt-3 flex items-center gap-3 rounded-control p-3",
                      item.assetPath ? "bg-surface" : "border border-dashed border-line-strong",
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
                      onClick={() => openFile(item)}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control border border-line bg-white px-3 text-xs font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                    >
                      <Upload className="size-3" />
                      Record file
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-muted">
                    Alt text: <span className="text-body">{item.altText}</span>{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setResult(null);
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
                      onToggle={() => toggleGate(item, "relationshipVerified")}
                    />
                    <GateToggle
                      checked={item.assetLicensed}
                      label="Wordmark licensed"
                      detail="Written permission to use their own authorised logo file."
                      onToggle={() => toggleGate(item, "assetLicensed")}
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
                      className={cn(
                        "inline-flex h-9 items-center gap-1.5 rounded-control px-3 text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45",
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


      {/* ---- publish / unpublish ---- */}
      <ConfirmAction
        open={publishing !== null}
        title={publishing?.published ? "Unpublish this brand" : "Publish this brand"}
        intro={
          <>
            <strong className="font-medium text-ink">
              {publishing?.displayName ?? "This brand"}
            </strong>{" "}
            {publishing?.published
              ? "is marked as published."
              : "will be marked as published, which claims the relationship and shows the wordmark."}
          </>
        }
        consequences={[
          "The change is recorded against your name with the reason you give.",
          "The previous state is preserved in the audit log.",
          "The public site does not read this table yet, so the live page does not change.",
        ]}
        changes={
          publishing
            ? [
                {
                  label: "Published",
                  from: publishing.published ? "Yes" : "No",
                  to: publishing.published ? "No" : "Yes",
                },
              ]
            : undefined
        }
        typedPhrase={null}
        confirmLabel={publishing?.published ? "Unpublish" : "Publish"}
        reasonLabel="Reason for the change"
        reasonHint="What changed, and who asked for it?"
        onCancel={() => setPublishing(null)}
        onConfirm={async (reason) => {
          if (!publishing) return;
          const next = items.map((entry) =>
            entry.id === publishing.id
              ? { ...entry, published: !entry.published }
              : entry,
          );
          const saved = await commit(
            next,
            [{ id: publishing.id, changes: { published: !publishing.published } }],
            reason,
          );
          if (saved) setPublishing(null);
        }}
        result={result}
      />

      {/* ---- a gate ---- */}
      <ConfirmAction
        open={attesting !== null}
        title={
          attesting?.key === "relationshipVerified"
            ? attesting.item.relationshipVerified
              ? "Withdraw the confirmed relationship"
              : "Record a confirmed relationship"
            : attesting?.item.assetLicensed
              ? "Withdraw the wordmark licence"
              : "Record the wordmark licence"
        }
        intro={
          <>
            This is a claim about{" "}
            <strong className="font-medium text-ink">
              {attesting?.item.displayName ?? "this brand"}
            </strong>
            , and it is what publication rests on. Only record it if you have
            confirmed it.
          </>
        }
        consequences={[
          "The position is recorded against your name with the reason you give.",
          "A brand can be published only while the relationship, the licence and the file are all recorded. Taking one back from a published brand is refused until the brand is unpublished.",
        ]}
        changes={
          attesting
            ? [
                {
                  label:
                    attesting.key === "relationshipVerified"
                      ? "Relationship confirmed"
                      : "Wordmark licensed",
                  from: attesting.item[attesting.key] ? "Yes" : "No",
                  to: attesting.item[attesting.key] ? "No" : "Yes",
                },
              ]
            : undefined
        }
        typedPhrase={null}
        confirmLabel="Record this"
        reasonLabel="How do you know?"
        reasonHint={
          attesting?.key === "relationshipVerified"
            ? "What the relationship is, and how you confirmed it is current."
            : "Who granted permission to use the wordmark, in writing, and where that is filed."
        }
        onCancel={() => setAttesting(null)}
        onConfirm={async (reason) => {
          if (!attesting) return;
          const { item, key } = attesting;
          const value = !item[key];
          const next = items.map((entry) =>
            entry.id === item.id ? { ...entry, [key]: value } : entry,
          );
          const saved = await commit(next, [{ id: item.id, changes: { [key]: value } }], reason);
          if (saved) setAttesting(null);
        }}
        result={result}
      />

      {/* ---- wordmark file ---- */}
      <ConfirmAction
        open={uploading !== null}
        title="Record an authorised wordmark"
        intro={
          <>
            For{" "}
            <strong className="font-medium text-ink">
              {uploading?.name ?? "this brand"}
            </strong>
            . Only the brand&apos;s own authorised file is accepted, and this
            records where that file is — it does not upload it.
          </>
        }
        consequences={[
          "Place the file under the site's public folder, then give its path below.",
          "Supply the original file provided by the brand or their agency.",
          "A monochrome white version is needed for the dark brand strip.",
          "Never record a generated, redrawn or approximated logo.",
        ]}
        fields={
          <div className="flex flex-col gap-3">
            <div>
              <label
                htmlFor="brand-asset-path"
                className="block text-base font-medium text-ink"
              >
                Wordmark file
              </label>
              <input
                id="brand-asset-path"
                type="text"
                value={pathDraft.assetPath}
                onChange={(event) =>
                  setPathDraft((current) => ({
                    ...current,
                    assetPath: event.target.value,
                  }))
                }
                placeholder="/images/brands/example.svg"
                className="mt-1.5 h-11 w-full rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              />
            </div>
            <div>
              <label
                htmlFor="brand-mono-path"
                className="block text-base font-medium text-ink"
              >
                Monochrome version (optional)
              </label>
              <input
                id="brand-mono-path"
                type="text"
                value={pathDraft.monochromePath}
                onChange={(event) =>
                  setPathDraft((current) => ({
                    ...current,
                    monochromePath: event.target.value,
                  }))
                }
                placeholder="/images/brands/example-mono.svg"
                className="mt-1.5 h-11 w-full rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              />
            </div>
          </div>
        }
        fieldsValid={[pathDraft.assetPath, pathDraft.monochromePath].every(
          (value) => value.trim() === "" || value.trim().startsWith("/"),
        )}
        typedPhrase={null}
        confirmLabel="Save the file record"
        reasonLabel="Where did this file come from?"
        reasonHint="Who provided it, and where the written permission is filed."
        onCancel={() => {
          setUploading(null);
          setResult(null);
        }}
        onConfirm={async (reason) => {
          if (!uploading) return;
          const assetPath = pathDraft.assetPath.trim() || null;
          const monochromePath = pathDraft.monochromePath.trim() || null;
          const next = items.map((entry) =>
            entry.id === uploading.id ? { ...entry, assetPath, monochromePath } : entry,
          );
          const saved = await commit(
            next,
            [{ id: uploading.id, changes: { assetPath, monochromePath } }],
            reason,
          );
          if (saved) setUploading(null);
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
              className="mt-2 h-11 w-full rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            />
          </div>
        }
        fieldsValid={altDraft.trim().length > 0}
        typedPhrase={null}
        confirmLabel="Save alt text"
        reasonLabel="Reason for the change"
        onCancel={() => setEditingAlt(null)}
        onConfirm={async (reason) => {
          if (!editingAlt) return;
          const altText = altDraft.trim();
          const next = items.map((entry) =>
            entry.id === editingAlt.id ? { ...entry, altText } : entry,
          );
          const saved = await commit(
            next,
            [{ id: editingAlt.id, changes: { altText } }],
            reason,
          );
          if (saved) setEditingAlt(null);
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
