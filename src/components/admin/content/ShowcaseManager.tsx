"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { actionMessage, adminActions } from "@/lib/admin/actions";
import { reorderUpdates, useContentSave } from "./useContentSave";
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
  const { items, setItems, busy, result, setResult, commit } = useContentSave(
    records.state === "ready" ? records.data : [],
    adminActions.updateShowcaseItem,
  );
  const [publishing, setPublishing] = useState<ShowcaseRecord | null>(null);
  const [clearing, setClearing] = useState<ShowcaseRecord | null>(null);
  const [clearance, setClearance] = useState({
    rightsCleared: false,
    rightsNote: "",
    assetVerified: false,
  });
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    category: "",
    durationSeconds: "",
    width: "",
    height: "",
    src: "",
    poster: "",
    alt: "",
  });

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (busy || target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    const ordered = next.map((item, position) => ({ ...item, order: position }));
    await commit(ordered, reorderUpdates(ordered), "Reordered the showcase carousel.");
  };

  const feature = async (id: string) => {
    if (busy) return;
    const current = items.find((item) => item.featured && item.id !== id);
    const next = items.map((item) => ({ ...item, featured: item.id === id }));
    // One featured clip at a time: the previous one is unfeatured first, or
    // the database's unique index refuses the second write.
    const updates = [
      ...(current ? [{ id: current.id, changes: { featured: false } }] : []),
      { id, changes: { featured: true } },
    ];
    await commit(next, updates, "Changed which showcase clip is featured.");
  };

  const openClearance = (item: ShowcaseRecord) => {
    setResult(null);
    setClearance({
      rightsCleared: item.rightsCleared,
      rightsNote: item.rightsNote,
      assetVerified: item.assetCheck === "verified",
    });
    setClearing(item);
  };

  const togglePublish = (item: ShowcaseRecord) => {
    // Publication rests on the rights position, so a clip without one is
    // sent to the dialog that records it rather than to the publish dialog.
    if (!item.rightsCleared && !item.published) {
      openClearance(item);
      return;
    }
    setResult(null);
    setPublishing(item);
  };

  const publishable = items.filter((item) => item.published);
  const gaps = items.filter((item) => item.published && !item.rightsCleared);

  return (
    <div className="flex flex-col gap-5">
      {gaps.length > 0 ? (
        <GovernanceGate
          satisfied={false}
          title={`${gaps.length} published ${gaps.length === 1 ? "clip has" : "clips have"} no rights clearance`}
          pendingText="These are marked as published, but the licence for the footage has not been recorded. Record the clearance for each one, or unpublish it until you can."
          satisfiedText="Every published clip has recorded rights clearance."
        />
      ) : (
        <GovernanceGate
          satisfied
          title="Every published clip has recorded rights clearance"
          pendingText=""
          satisfiedText="Rights clearance is on file for every clip marked as published."
        />
      )}

      <Panel>
        <PanelHeading
          title="Showcase clips"
          description={`${publishable.length} of ${items.length} marked as published. The order here is the order they are shown in.`}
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
                onClick={() => {
                  setResult(null);
                  setAdding(true);
                }}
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
                    disabled={busy || index === 0}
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
                    disabled={busy || index === items.length - 1}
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
                      {item.published ? "Published" : "Unpublished"}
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
                    disabled={item.featured || busy}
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
                  <button
                    type="button"
                    onClick={() => openClearance(item)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-white px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                  >
                    Record clearance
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
          title="Preview"
          description={`The ${previewMode === "mobile" ? "phone" : "desktop"} carousel layout with the clips marked as published. The public site still renders the clips that ship in this repository, so this is a preview and not the live page.`}
          action={
            <a
              href="/#examples"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-violet hover:text-violet-hover"
            >
              <Eye className="size-3.5" />
              Open the public page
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
                  Nothing is marked as published.
                </p>
                <p className="mx-auto mt-1.5 max-w-[38ch] text-sm leading-relaxed text-body">
                  Publish a clip above once its rights clearance is recorded.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </Panel>


      {/* ---- publish / unpublish ---- */}
      <ConfirmAction
        open={publishing !== null}
        title={publishing?.published ? "Unpublish this clip" : "Publish this clip"}
        intro={
          <>
            <strong className="font-medium text-ink">
              {publishing?.title ?? "This clip"}
            </strong>{" "}
            {publishing?.published
              ? "is marked as published."
              : "will be marked as published."}
          </>
        }
        consequences={[
          "The change is recorded against your name with the reason you give.",
          "The previous state is preserved in the audit log.",
          "The public site still renders the clips that ship in this repository, so the live page does not change yet.",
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

      {/* ---- rights clearance ---- */}
      <ConfirmAction
        open={clearing !== null}
        title="Record the rights position for this clip"
        intro={
          <>
            This is the record that publication rests on for{" "}
            <strong className="font-medium text-ink">
              {clearing?.title ?? "this clip"}
            </strong>
            . Only record clearance you have actually confirmed: publishing
            third-party footage without a licence exposes Zybble to a
            copyright and personality-rights claim.
          </>
        }
        consequences={[
          "The position is recorded against your name with the reason you give.",
          "A clip can be published only while its rights clearance is recorded. Taking clearance back from a published clip is refused until the clip is unpublished.",
        ]}
        fields={
          <div className="flex flex-col gap-3">
            <label className="flex items-start gap-2.5 text-base text-ink">
              <input
                type="checkbox"
                checked={clearance.rightsCleared}
                onChange={(event) =>
                  setClearance((current) => ({
                    ...current,
                    rightsCleared: event.target.checked,
                  }))
                }
                className="mt-1 size-4 accent-[var(--color-violet)]"
              />
              <span>
                Rights cleared
                <span className="block text-sm leading-relaxed text-body">
                  The footage may be shown publicly: a licence, permission or
                  ownership is on file.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-2.5 text-base text-ink">
              <input
                type="checkbox"
                checked={clearance.assetVerified}
                onChange={(event) =>
                  setClearance((current) => ({
                    ...current,
                    assetVerified: event.target.checked,
                  }))
                }
                className="mt-1 size-4 accent-[var(--color-violet)]"
              />
              <span>
                Asset checked
                <span className="block text-sm leading-relaxed text-body">
                  The file itself has been opened and is the clip it claims to
                  be.
                </span>
              </span>
            </label>
            <div>
              <label
                htmlFor="clearance-note"
                className="block text-base font-medium text-ink"
              >
                Rights note
              </label>
              <textarea
                id="clearance-note"
                value={clearance.rightsNote}
                rows={3}
                maxLength={500}
                onChange={(event) =>
                  setClearance((current) => ({
                    ...current,
                    rightsNote: event.target.value,
                  }))
                }
                placeholder="Where the footage came from, and what licence or permission covers it."
                className="mt-2 w-full rounded-control bg-white px-3.5 py-2.5 text-base leading-relaxed text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              />
            </div>
          </div>
        }
        fieldsValid={
          !clearance.rightsCleared || clearance.rightsNote.trim().length > 0
        }
        typedPhrase={null}
        confirmLabel="Save the rights position"
        reasonLabel="How do you know?"
        reasonHint="The source of the footage and the licence or permission that covers it."
        onCancel={() => setClearing(null)}
        onConfirm={async (reason) => {
          if (!clearing) return;
          const next = items.map((entry) =>
            entry.id === clearing.id
              ? {
                  ...entry,
                  rightsCleared: clearance.rightsCleared,
                  rightsNote: clearance.rightsNote.trim(),
                  assetCheck: clearance.assetVerified
                    ? ("verified" as const)
                    : ("unchecked" as const),
                }
              : entry,
          );
          const saved = await commit(
            next,
            [
              {
                id: clearing.id,
                changes: {
                  rightsCleared: clearance.rightsCleared,
                  rightsNote: clearance.rightsNote.trim(),
                  assetVerified: clearance.assetVerified,
                },
              },
            ],
            reason,
          );
          if (saved) setClearing(null);
        }}
        result={result}
      />

      {/* ---- add ---- */}
      <ConfirmAction
        open={adding}
        title="Add a showcase clip"
        intro="This records a clip whose files are already deployed with the site. It does not upload anything."
        consequences={[
          "The video and its poster must already exist under the site's public folder; give their paths below.",
          "The clip is added unpublished, with no rights clearance. Record the clearance before publishing it.",
          "Customer clips are never promoted to the showcase without their owner's permission.",
        ]}
        fields={
          <div className="flex flex-col gap-3">
            {(
              [
                ["title", "Title", "Vertical cut, burned-in captions"],
                ["category", "Category", "Podcast clip"],
                ["src", "Video path", "/videos/example.mp4"],
                ["poster", "Poster path", "/images/posters/example.jpg"],
                ["alt", "Alt text", "What the clip shows, in one sentence"],
              ] as const
            ).map(([field, label, placeholder]) => (
              <div key={field}>
                <label
                  htmlFor={`clip-${field}`}
                  className="block text-base font-medium text-ink"
                >
                  {label}
                </label>
                <input
                  id={`clip-${field}`}
                  type="text"
                  value={draft[field]}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      [field]: event.target.value,
                    }))
                  }
                  placeholder={placeholder}
                  className="mt-1.5 h-11 w-full rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                />
              </div>
            ))}
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  ["durationSeconds", "Seconds"],
                  ["width", "Width"],
                  ["height", "Height"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label
                    htmlFor={`clip-${field}`}
                    className="block text-base font-medium text-ink"
                  >
                    {label}
                  </label>
                  <input
                    id={`clip-${field}`}
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={draft[field]}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        [field]: event.target.value,
                      }))
                    }
                    className="mt-1.5 h-11 w-full rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                  />
                </div>
              ))}
            </div>
          </div>
        }
        fieldsValid={
          draft.title.trim().length > 0 &&
          draft.category.trim().length > 0 &&
          draft.src.trim().startsWith("/") &&
          draft.poster.trim().startsWith("/") &&
          draft.alt.trim().length > 0 &&
          [draft.durationSeconds, draft.width, draft.height].every(
            (value) => Number.isInteger(Number(value)) && Number(value) > 0,
          )
        }
        typedPhrase={null}
        confirmLabel="Add the clip"
        reasonLabel="Source of the footage"
        reasonHint="Where did this recording come from, and who owns it?"
        onCancel={() => {
          setAdding(false);
          setResult(null);
        }}
        onConfirm={async (reason) => {
          const outcome = await adminActions.createShowcaseItem(
            {
              title: draft.title.trim(),
              category: draft.category.trim(),
              durationSeconds: Number(draft.durationSeconds),
              width: Number(draft.width),
              height: Number(draft.height),
              src: draft.src.trim(),
              poster: draft.poster.trim(),
              alt: draft.alt.trim(),
            },
            reason,
          );
          if (outcome.status === "ok") {
            setItems((current) => [
              ...current,
              outcome.data.record as ShowcaseRecord,
            ]);
            setAdding(false);
            setDraft({
              title: "",
              category: "",
              durationSeconds: "",
              width: "",
              height: "",
              src: "",
              poster: "",
              alt: "",
            });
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
