import Image from "next/image";
import { cn } from "@/lib/cn";
import { AppFrame } from "./AppFrame";
import { SAMPLE_CLIPS, clipDuration } from "@/content/clips";
import {
  Captions,
  Check,
  Crop,
  Download,
  Sparkle,
  Upload,
} from "@/components/ui/Icons";

/* ==========================================================================
   Small building blocks shared by the previews
   ========================================================================== */

function ClipThumb({
  index,
  label,
  className,
}: {
  index: number;
  label?: string;
  className?: string;
}) {
  const clip = SAMPLE_CLIPS[index % SAMPLE_CLIPS.length];
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[0.5rem] border border-line bg-surface",
        className,
      )}
    >
      <Image
        src={clip.poster}
        alt=""
        width={clip.width}
        height={clip.height}
        className="h-full w-full object-cover"
        sizes="200px"
      />
      <span className="absolute bottom-1 right-1 rounded-[0.25rem] bg-ink/75 px-1 py-px text-[0.625rem] font-medium text-white">
        {clipDuration(clip.durationSeconds)}
      </span>
      {label ? (
        <span className="absolute left-1 top-1 rounded-[0.25rem] bg-white/90 px-1 py-px text-[0.625rem] font-medium text-ink">
          {label}
        </span>
      ) : null}
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-[0.4375rem]">
      <span className="text-[0.6875rem] text-body">{label}</span>
      <span className="text-[0.6875rem] font-medium text-ink">{value}</span>
    </div>
  );
}

/* ==========================================================================
   Hero — the Clips workspace
   ========================================================================== */

export function ClipsWorkspacePreview({ className }: { className?: string }) {
  return (
    <AppFrame
      title="Clips"
      subtitle="Generated from “Season 4 — Episode 12.mp4”"
      action="New project"
      className={className}
    >
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        <span className="rounded-pill bg-surface-2 px-2 py-[0.1875rem] text-[0.65625rem] font-medium text-ink">
          All clips
        </span>
        <span className="rounded-pill px-2 py-[0.1875rem] text-[0.65625rem] text-body">
          Captioned
        </span>
        <span className="rounded-pill px-2 py-[0.1875rem] text-[0.65625rem] text-body">
          9:16
        </span>
        <span className="ml-auto hidden items-center gap-1 rounded-pill border border-line px-2 py-[0.1875rem] text-[0.65625rem] text-body sm:flex">
          <Sparkle className="size-2.5 text-violet" />
          Highlights
        </span>
      </div>

      {/* Five columns of slightly cropped vertical clips on wide screens, so
          all ten fit in two rows. Below `lg` there are four columns and the
          last two clips are dropped, which keeps the window to two full rows
          on a phone instead of an orphan row. */}
      <div className="grid grid-cols-4 gap-2 lg:grid-cols-5">
        {SAMPLE_CLIPS.map((clip, index) => (
          <figure
            key={clip.id}
            className={cn("min-w-0", index > 7 && "max-lg:hidden")}
          >
            <ClipThumb index={index} className="aspect-[9/16] lg:aspect-[9/14]" />
            <figcaption className="mt-1.5">
              <p className="truncate text-[0.6875rem] font-medium text-ink">
                Clip {String(index + 1).padStart(2, "0")}
              </p>
              <p className="truncate text-[0.625rem] text-muted">{clip.category}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </AppFrame>
  );
}

/* ==========================================================================
   Workflow step cards
   ========================================================================== */

export function UploadStepPreview() {
  return (
    <div
      className="w-full max-w-[17.5rem] rounded-[0.75rem] border border-line bg-white p-3 shadow-float"
      // Decorative: the step or feature text beside it carries the meaning.
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <p className="text-[0.6875rem] font-semibold text-ink">Upload</p>
        <span className="rounded-pill bg-violet-light px-1.5 py-px text-[0.625rem] font-medium text-violet">
          Step 01
        </span>
      </div>

      <div className="mt-2.5 flex flex-col items-center justify-center gap-1.5 rounded-[0.5625rem] border border-dashed border-line-strong bg-surface px-3 py-5 text-center">
        <Upload className="size-4 text-violet" />
        <p className="text-[0.6875rem] font-medium text-ink">
          Drop a video, or browse
        </p>
        <p className="text-[0.65625rem] text-muted">
          Podcast, interview or long-form recording
        </p>
      </div>

      <div className="mt-2.5 rounded-[0.5625rem] border border-line px-2.5 py-2">
        <div className="flex items-center justify-between">
          <span className="truncate text-[0.6875rem] font-medium text-ink">
            episode-12.mp4
          </span>
          <span className="text-[0.65625rem] text-muted">68%</span>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-pill bg-surface-2">
          <div className="h-full w-[68%] rounded-pill bg-violet" />
        </div>
      </div>
    </div>
  );
}

export function GenerateStepPreview() {
  return (
    <div
      className="w-full max-w-[17.5rem] rounded-[0.75rem] border border-line bg-white p-3 shadow-float"
      // Decorative: the step or feature text beside it carries the meaning.
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <p className="text-[0.6875rem] font-semibold text-ink">Generate</p>
        <span className="rounded-pill bg-violet-light px-1.5 py-px text-[0.625rem] font-medium text-violet">
          Step 02
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 rounded-[0.5625rem] bg-violet-light px-2.5 py-2">
        <Sparkle className="size-3.5 shrink-0 text-violet" />
        <p className="text-[0.6875rem] font-medium text-violet">
          Finding the moments worth cutting
        </p>
      </div>

      <ul className="mt-2.5 flex flex-col divide-y divide-[var(--color-line)]">
        {[
          ["Transcribing audio", "done"],
          ["Scoring highlights", "done"],
          ["Cutting clips", "active"],
          ["Adding captions", "queued"],
        ].map(([label, state]) => (
          <li key={label} className="flex items-center gap-2 py-[0.4375rem]">
            <span
              className={cn(
                "flex size-3.5 shrink-0 items-center justify-center rounded-pill border",
                state === "done" && "border-success bg-success text-white",
                state === "active" && "border-violet bg-violet text-white",
                state === "queued" && "border-line-strong bg-white",
              )}
            >
              {state === "done" ? <Check className="size-2.5" /> : null}
              {state === "active" ? (
                <span className="size-1.5 rounded-pill bg-white" />
              ) : null}
            </span>
            <span
              className={cn(
                "text-[0.6875rem]",
                state === "queued" ? "text-muted" : "text-ink",
              )}
            >
              {label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DownloadStepPreview() {
  return (
    <div
      className="w-full max-w-[17.5rem] rounded-[0.75rem] border border-line bg-white p-3 shadow-float"
      // Decorative: the step or feature text beside it carries the meaning.
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <p className="text-[0.6875rem] font-semibold text-ink">Download</p>
        <span className="rounded-pill bg-violet-light px-1.5 py-px text-[0.625rem] font-medium text-violet">
          Step 03
        </span>
      </div>

      <div className="mt-2.5 flex gap-2">
        <ClipThumb index={3} className="w-[4rem] shrink-0 aspect-[9/16]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.6875rem] font-medium text-ink">
            Clip 04 — ready
          </p>
          <p className="mt-0.5 text-[0.65625rem] text-muted">
            1080 × 1920 · captions burned in
          </p>
          <div className="mt-2 flex flex-col gap-1.5">
            <span className="flex h-6 items-center justify-center gap-1 rounded-pill bg-violet text-[0.65625rem] font-medium text-white">
              <Download className="size-2.5" />
              Download MP4
            </span>
            <div className="flex gap-1.5">
              <span className="flex h-6 flex-1 items-center justify-center rounded-pill border border-line text-[0.65625rem] text-body">
                .SRT
              </span>
              <span className="flex h-6 flex-1 items-center justify-center rounded-pill border border-line text-[0.65625rem] text-body">
                .VTT
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   Feature panel cards
   ========================================================================== */

export function MultiClipPreview() {
  return (
    <div
      className="w-full max-w-[20.625rem] rounded-[0.75rem] border border-line bg-white p-3 shadow-float"
      // Decorative: the step or feature text beside it carries the meaning.
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <p className="text-[0.6875rem] font-semibold text-ink">
          One source · four clips
        </p>
        <span className="rounded-pill bg-surface-2 px-1.5 py-px text-[0.625rem] font-medium text-body">
          9:16
        </span>
      </div>

      <div className="mt-2 rounded-[0.5rem] border border-line bg-surface px-2 py-1.5">
        <div className="flex items-center justify-between text-[0.625rem] text-muted">
          <span>episode-12.mp4</span>
          <span>1:04:22</span>
        </div>
        <div className="relative mt-1.5 h-2.5 overflow-hidden rounded-[0.1875rem] bg-white">
          {[6, 28, 52, 78].map((left, index) => (
            <span
              key={left}
              className="absolute top-0 h-full rounded-[0.1875rem] bg-violet/85"
              style={{ left: `${left}%`, width: index === 1 ? "13%" : "9%" }}
            />
          ))}
        </div>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {SAMPLE_CLIPS.slice(0, 4).map((clip, index) => (
          <ClipThumb
            key={clip.id}
            index={index}
            className="aspect-[9/16]"
            label={`0${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export function CaptionStudioPreview() {
  return (
    <div
      className="w-full max-w-[20.625rem] rounded-[0.75rem] border border-line bg-white p-3 shadow-float"
      // Decorative: the step or feature text beside it carries the meaning.
      aria-hidden="true"
    >
      <div className="flex items-center gap-1.5">
        <Captions className="size-3.5 text-violet" />
        <p className="text-[0.6875rem] font-semibold text-ink">Captions</p>
        <span className="ml-auto rounded-pill bg-success-soft px-1.5 py-px text-[0.625rem] font-medium text-success-ink">
          Auto-generated
        </span>
      </div>

      <div className="mt-2.5 flex gap-2.5">
        <div className="relative w-[4.875rem] shrink-0 overflow-hidden rounded-[0.5rem] border border-line">
          <Image
            src={SAMPLE_CLIPS[1].poster}
            alt=""
            width={480}
            height={854}
            className="aspect-[9/16] w-full object-cover"
            sizes="120px"
          />
          <span className="absolute inset-x-1 bottom-2 rounded-[0.25rem] bg-ink/80 px-1 py-0.5 text-center text-[0.625rem] font-semibold leading-tight text-white">
            THAT CHANGED
            <br />
            EVERYTHING
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col divide-y divide-[var(--color-line)]">
            <MetaRow label="Style" value="Bold" />
            <MetaRow label="Position" value="Lower third" />
            <MetaRow label="Highlight" value="Violet" />
          </div>
          <div className="mt-1.5 flex gap-1">
            {["#171525", "#6745F5", "#FFFFFF"].map((swatch) => (
              <span
                key={swatch}
                className="size-4 rounded-[0.3125rem] border border-line"
                style={{ background: swatch }}
              />
            ))}
            <span className="ml-auto rounded-pill border border-line px-1.5 py-px text-[0.625rem] text-body">
              .SRT
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExportPreview() {
  return (
    <div
      className="w-full max-w-[20.625rem] rounded-[0.75rem] border border-line bg-white p-3 shadow-float"
      // Decorative: the step or feature text beside it carries the meaning.
      aria-hidden="true"
    >
      <div className="flex items-center gap-1.5">
        <Crop className="size-3.5 text-violet" />
        <p className="text-[0.6875rem] font-semibold text-ink">Preview and export</p>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        {["9:16", "1:1", "4:5", "16:9"].map((ratio, index) => (
          <span
            key={ratio}
            className={cn(
              "rounded-pill px-2 py-[0.1875rem] text-[0.65625rem]",
              index === 0
                ? "bg-violet-light font-medium text-violet"
                : "border border-line text-body",
            )}
          >
            {ratio}
          </span>
        ))}
      </div>

      <div className="mt-2.5 flex flex-col divide-y divide-[var(--color-line)] rounded-[0.5rem] border border-line px-2.5">
        <MetaRow label="Resolution" value="1080 × 1920" />
        <MetaRow label="Format" value="MP4 (H.264)" />
        <MetaRow label="Captions" value="Burned in + .SRT" />
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        <span className="flex h-7 flex-1 items-center justify-center gap-1 rounded-pill bg-violet text-[0.6875rem] font-medium text-white">
          <Download className="size-3" />
          Download clip
        </span>
        <span className="flex h-7 items-center justify-center rounded-pill border border-line px-2.5 text-[0.6875rem] text-body">
          Preview
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   Final CTA — compact project card
   ========================================================================== */

export function ProjectReadyPreview() {
  return (
    <div
      className="w-full max-w-[18.75rem] rounded-[0.75rem] border border-line bg-white p-3 shadow-float"
      // Decorative: the step or feature text beside it carries the meaning.
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <p className="text-[0.6875rem] font-semibold text-ink">Season 4 — Ep. 12</p>
        <span className="rounded-pill bg-success-soft px-1.5 py-px text-[0.625rem] font-medium text-success-ink">
          Ready
        </span>
      </div>
      <p className="mt-0.5 text-[0.65625rem] text-muted">
        4 clips generated · captions included
      </p>

      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {SAMPLE_CLIPS.slice(0, 4).map((clip, index) => (
          <ClipThumb key={clip.id} index={index} className="aspect-[9/16]" />
        ))}
      </div>

      <div className="mt-2.5 flex items-center justify-between rounded-[0.5rem] bg-surface px-2.5 py-1.5">
        <span className="text-[0.65625rem] text-body">Aspect ratio</span>
        <span className="text-[0.65625rem] font-medium text-ink">9:16</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   Generation settings — used on the AI clip generator page
   ========================================================================== */

export function GenerationSettingsPreview() {
  return (
    <div
      className="w-full max-w-[21.25rem] rounded-[0.75rem] border border-line bg-white p-3.5 shadow-float"
      // Decorative: the step or feature text beside it carries the meaning.
      aria-hidden="true"
    >
      <div className="flex items-center gap-1.5">
        <Sparkle className="size-3.5 text-violet" />
        <p className="text-[0.6875rem] font-semibold text-ink">Generate clips</p>
        <span className="ml-auto text-[0.65625rem] text-muted">episode-12.mp4</span>
      </div>

      <div className="mt-3 flex flex-col gap-2.5">
        <div>
          <p className="text-[0.65625rem] font-medium uppercase tracking-[0.07em] text-muted">
            Number of clips
          </p>
          <div className="mt-1 flex gap-1">
            {["4", "8", "12", "Max"].map((option, index) => (
              <span
                key={option}
                className={cn(
                  "flex h-6 flex-1 items-center justify-center rounded-[0.375rem] text-[0.6875rem]",
                  index === 1
                    ? "bg-violet font-medium text-white"
                    : "border border-line text-body",
                )}
              >
                {option}
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[0.65625rem] font-medium uppercase tracking-[0.07em] text-muted">
            Aspect ratio
          </p>
          <div className="mt-1 flex gap-1">
            {["9:16", "1:1", "4:5", "16:9"].map((option, index) => (
              <span
                key={option}
                className={cn(
                  "flex h-6 flex-1 items-center justify-center rounded-[0.375rem] text-[0.6875rem]",
                  index === 0
                    ? "bg-violet-light font-medium text-violet"
                    : "border border-line text-body",
                )}
              >
                {option}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-[0.5rem] border border-line px-2.5 py-2">
          <span className="text-[0.6875rem] text-ink">Automatic captions</span>
          <span className="flex h-4 w-7 items-center rounded-pill bg-violet px-0.5">
            <span className="ml-auto size-3 rounded-pill bg-white" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-[0.5rem] bg-surface px-2.5 py-2">
          <span className="text-[0.6875rem] text-body">Estimated cost</span>
          <span className="text-[0.6875rem] font-medium text-ink">
            Shown before you confirm
          </span>
        </div>
      </div>

      <span className="mt-3 flex h-7 items-center justify-center rounded-pill bg-violet text-[0.6875rem] font-medium text-white">
        Generate 8 clips
      </span>
    </div>
  );
}
