"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { actionMessage, adminActions } from "@/lib/admin/actions";
import type { Query, ShowcaseRecord } from "@/lib/admin/types";
import { formatDuration } from "@/lib/dashboard/format";
import { ConfirmAction } from "../ConfirmAction";
import { GovernanceGate, StatusPill } from "../Primitives";
import { Panel, PanelHeading } from "@/components/dashboard/Primitives";
import {
  Alert,
  Check,
  ChevronLeft,
  ChevronRight,
  Close,
  Eye,
  Plus,
  Sparkle,
  Star,
} from "@/components/ui/Icons";

type PreviewMode = "mobile" | "desktop";

/**
 * The showcase manager.
 *
 * This is the only place where content becomes a public claim. A clip
 * published here appears on the marketing site as an example of what Zybble
 * makes, which is a statement about real footage owned by someone. So the
 * workflow is gated rather than open: an asset cannot reach the public
 * carousel until its rights clearance is recorded.
 *
 * That gate is doing real work today. Every clip currently in the
 * showcase is third-party footage whose licence has not been confirmed —
 * the manager shows that plainly instead of presenting a tidy list, because
 * closing the gap is the job.
 *
 * **Reordering is done with buttons, not drag-and-drop.** Drag is a mouse
 * interaction with no keyboard equivalent and a poor screen-reader story.
 * Up and down buttons are reachable, announced and obvious, and they move an
 * item one place at a time where a mistake is easy to undo.
 */
export function ShowcaseManager({
  records,
}: {
  records: Query<ShowcaseRecord[]>;
}) {
  // Preview width is real state owned here: the toggle has to change what is
  // on screen, or it is a control that lies about being a control.
  const [previewMode, setPreviewMode] = useState<PreviewMode>("desktop");
  const [items, setItems] = useState<ShowcaseRecord[]>(
    records.state === "ready" ? records.data : [],
  );
  const [gating, setGating] = useState<ShowcaseRecord | null>(null);
  const [adding, setAdding] = useState(false);
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const move = (index: number, direction: -1 | 1) => {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
  };

  const feature = (id: string) => {
    setItems((current) =>
      current.map((item) => ({ ...item, featured: item.id === id })),
    );
  };

  const togglePublish = (item: ShowcaseRecord) => {
    if (!item.rightsCleared && !item.published) {
      setGating(item);
      return;
    }
    setItems((current) =>
      current.map((entry) =>
        entry.id === item.id ? { ...entry, published: !entry.published } : entry,
      ),
    );
  };

  const publishable = items.filter((item) => item.published);
  const gaps = items.filter((item) => !item.rightsCleared);

  return (
    <div className="flex flex-col gap-5">
      {gaps.length > 0 ? (
        <GovernanceGate
          satisfied={false}
          title={`${gaps.length} of ${items.length} clips are published without rights clearance`}
          pendingText="These files are third-party footage whose licence has not been confirmed. They are currently on the public site. Confirm a licence for each one, or unpublish it until you can."
          satisfiedText="Every published clip has recorded rights clearance."
        />
      ) : (
        <GovernanceGate
          satisfied
          title="Every published clip has recorded rights clearance"
          pendingText=""
          satisfiedText="Rights clearance is on file for everything on the public site."
        />
      )}

      <Panel>
        <PanelHeading
          title="Showcase clips"
          description={`${publishable.length} of ${items.length} currently on the public carousel. Order here is the order there.`}
          action={
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Preview width"
                className="flex rounded-control bg-white p-0.5"
              >
                {(["mobile", "desktop"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPreviewMode(mode)}
                    aria-pressed={previewMode === mode}
                    className={cn(
                      "h-9 rounded-[0.4375rem] px-3 text-sm font-medium capitalize transition-colors duration-150",
                      previewMode === mode
                        ? "bg-violet-light text-violet"
                        : "text-body hover:text-ink",
                    )}
                  >
                    {mode === "mobile" ? "Phone" : "Desktop"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-control bg-violet px-3.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-violet-hover"
              >
                <Plus className="size-3.5" />
                Add clip
              </button>
            </div>
          }
        />

        <ol data-showcase-list className="flex flex-col gap-3">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="flex flex-col gap-4 rounded-tile bg-white p-4 lg:flex-row lg:items-start"
            >
              {/* ---- order + thumbnail ---- */}
              <div className="flex items-start gap-3">
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${item.title} earlier`}
                    className="flex size-8 items-center justify-center rounded-control border border-line bg-white text-body transition-colors duration-150 hover:border-line-strong hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronLeft className="size-3.5 -rotate-90" />
                  </button>
                  <span
                    aria-hidden="true"
                    className="text-center text-xs tabular-nums text-muted"
                  >
                    {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === items.length - 1}
                    aria-label={`Move ${item.title} later`}
                    className="flex size-8 items-center justify-center rounded-control border border-line bg-white text-body transition-colors duration-150 hover:border-line-strong hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronRight className="size-3.5 -rotate-90" />
                  </button>
                </div>

                <div className="relative aspect-[9/16] w-[4.5rem] shrink-0 overflow-hidden rounded-control bg-surface-2">
                  <Image
                    src={item.poster}
                    alt=""
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* ---- detail ---- */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-medium text-ink">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-sm text-muted">
                      {item.category} · {formatDuration(item.durationSeconds)} ·{" "}
                      {item.width}×{item.height}
                    </p>
                    <p className="mt-1 truncate font-mono text-xs text-muted">
                      {item.src}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.featured ? (
                      <StatusPill tone="info">
                        <Star className="size-3" />
                        Featured
                      </StatusPill>
                    ) : null}
                    <StatusPill tone={item.published ? "success" : "neutral"}>
                      {item.published ? "On the site" : "Unpublished"}
                    </StatusPill>
                    <StatusPill tone={item.assetCheck === "verified" ? "success" : "warning"}>
                      Asset {item.assetCheck}
                    </StatusPill>
                  </div>
                </div>

                <div className="mt-3 rounded-control bg-surface p-3">
                  <p className="text-sm text-body">
                    <span className="font-medium text-ink">Alt text:</span>{" "}
                    {item.alt}
                  </p>
                  <p className="mt-1.5 flex items-start gap-1.5 text-sm leading-relaxed">
                    {item.rightsCleared ? (
                      <Check className="mt-0.5 size-3.5 shrink-0 text-success-ink" />
                    ) : (
                      <Alert className="mt-0.5 size-3.5 shrink-0 text-warning-ink" />
                    )}
                    <span
                      className={
                        item.rightsCleared ? "text-success-ink" : "text-warning-ink"
                      }
                    >
                      {item.rightsNote}
                    </span>
                  </p>
                </div>

                {/* ---- per-item actions ---- */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => feature(item.id)}
                    disabled={item.featured}
                    className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-white px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface disabled:pointer-events-none disabled:opacity-45"
                  >
                    <Sparkle className="size-3.5" />
                    {item.featured ? "Featured" : "Feature this"}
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
            </li>
          ))}
        </ol>
      </Panel>

      {/* ---- live preview of the public layout ---- */}
      <Panel>
        <PanelHeading
          title="How this looks publicly"
          description={`The ${previewMode === "mobile" ? "phone" : "desktop"} carousel, built from the same component the homepage uses. Order and featuring above change what appears here.`}
          action={
            <a
              href="/#examples"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-violet hover:text-violet-hover"
            >
              <Eye className="size-3.5" />
              Open the live page
            </a>
          }
        />

        <div className="overflow-hidden rounded-tile bg-white p-5">
          <div
            className={cn(
              "mx-auto overflow-hidden",
              previewMode === "mobile" ? "max-w-[22rem]" : "w-full",
            )}
          >
            <ul
              className={cn(
                "flex gap-4 overflow-hidden",
                previewMode === "mobile" ? "pl-2" : "pl-0",
              )}
            >
              {publishable.slice(0, previewMode === "mobile" ? 2 : 4).map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    "shrink-0",
                    previewMode === "mobile" ? "w-[8.5rem]" : "w-[13rem]",
                  )}
                >
                  <div className="relative aspect-[9/16] overflow-hidden rounded-card bg-surface">
                    <Image
                      src={item.poster}
                      alt={item.alt}
                      fill
                      sizes={previewMode === "mobile" ? "136px" : "208px"}
                      className="object-cover"
                    />
                    {item.featured ? (
                      <span className="absolute left-2 top-2 rounded-control bg-violet px-2 py-0.5 text-[0.625rem] font-medium text-white">
                        Featured
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 truncate text-xs font-medium text-ink">
                    {item.title}
                  </p>
                  <p className="truncate text-[0.6875rem] text-muted">
                    {item.category} · {formatDuration(item.durationSeconds)}
                  </p>
                </li>
              ))}
            </ul>

            {publishable.length === 0 ? (
              <div className="rounded-card bg-surface-2 px-5 py-10 text-center">
                <p className="text-base font-medium text-ink">
                  Nothing is published.
                </p>
                <p className="mx-auto mt-1.5 max-w-[38ch] text-sm leading-relaxed text-body">
                  The carousel on the public site shows approved clips only.
                  Publish one above once its rights clearance is recorded.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </Panel>

      {/* ---- governance dialog ---- */}
      <ConfirmAction
        open={gating !== null}
        title="This clip has no rights clearance"
        intro={
          <>
            <strong className="font-medium text-ink">
              {gating?.title ?? "This clip"}
            </strong>{" "}
            cannot be published yet. Publishing third-party footage without a
            licence puts Zybble at risk of a copyright and personality-rights
            claim.
          </>
        }
        consequences={[
          "Confirm a licence for the footage, then record it in docs/ASSET_REGISTER.md.",
          "Or keep the clip unpublished until licensed footage is available.",
          "Publishing without clearance is not something this interface will do.",
        ]}
        typedPhrase={null}
        confirmLabel="I understand"
        reasonLabel="What is the clearance position?"
        reasonHint="Recorded against this asset so the next administrator does not have to re-research it."
        onCancel={() => setGating(null)}
        onConfirm={() => setGating(null)}
      />

      <ConfirmAction
        open={adding}
        title="Add a showcase clip"
        intro="New showcase entries are added from assets that already exist and have been reviewed."
        consequences={[
          "The asset must come from the approved showcase bucket — not from customer media.",
          "Rights clearance is recorded before the clip can be published.",
          "Title, category, duration, thumbnail and alt text are all required.",
          "Customer clips are never promoted to the showcase without their owner's permission.",
        ]}
        typedPhrase={null}
        confirmLabel="Continue to the asset picker"
        reasonLabel="Source of the footage"
        reasonHint="Where did this recording come from, and who owns it?"
        onCancel={() => {
          setAdding(false);
          setResult(null);
        }}
        onConfirm={async () => {
          const outcome = await adminActions.updateShowcaseItem();
          if (outcome.status === "ok") {
            setAdding(false);
            setResult(null);
            return;
          }
          // Failure leaves the dialog open so the explanation is readable.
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
