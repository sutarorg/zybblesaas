"use client";

import { useCallback, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CLIPSDK, validateSourceFile } from "@/lib/dashboard/clipsdk";
import { formatBytes, formatLongDuration } from "@/lib/dashboard/format";
import { Alert, Close, FileVideo, Upload } from "@/components/ui/Icons";

/**
 * Drag-and-drop source picker.
 *
 * Everything here is genuine client-side work: the file is validated against
 * ClipSDK's documented formats and 5 GB ceiling, and its duration and
 * dimensions are read from a local object URL. That duration is what the
 * credit estimate is calculated from, so the number the user sees comes from
 * their actual file rather than an assumption.
 */

export type SelectedSource = {
  file: File;
  durationSeconds: number | null;
  width: number | null;
  height: number | null;
  /** Local object URL, revoked when the selection is cleared. */
  previewUrl: string;
};

/** Reads duration and dimensions without uploading anything. */
function probe(file: File): Promise<Omit<SelectedSource, "file">> {
  return new Promise((resolve) => {
    const previewUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";

    const finish = (
      durationSeconds: number | null,
      width: number | null,
      height: number | null,
    ) => {
      video.removeAttribute("src");
      resolve({ durationSeconds, width, height, previewUrl });
    };

    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : null;
      finish(duration, video.videoWidth || null, video.videoHeight || null);
    };
    // A container the browser cannot parse still uploads fine — we just lose
    // the local estimate and say so rather than guessing.
    video.onerror = () => finish(null, null, null);
    video.src = previewUrl;
  });
}

export function Dropzone({
  source,
  onSelect,
  onClear,
  disabled = false,
}: {
  source: SelectedSource | null;
  onSelect: (source: SelectedSource) => void;
  onClear: () => void;
  disabled?: boolean;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);

  const accept = async (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const check = validateSourceFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    if (!check.ok) {
      setError(check.reason);
      return;
    }

    setReading(true);
    const meta = await probe(file);
    setReading(false);
    onSelect({ file, ...meta });
  };

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setDragging(false);
      if (disabled) return;
      void accept(event.dataTransfer.files?.[0]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disabled],
  );

  if (source) {
    return (
      <div className="rounded-panel border border-line bg-white p-4 sm:p-5">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-control bg-violet-light text-violet">
            <FileVideo className="size-5" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-medium text-ink">
              {source.file.name}
            </p>
            <dl className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-body">
              <div className="flex gap-1.5">
                <dt className="text-muted">Size</dt>
                <dd className="tabular-nums">{formatBytes(source.file.size)}</dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="text-muted">Length</dt>
                <dd className="tabular-nums">
                  {formatLongDuration(source.durationSeconds)}
                </dd>
              </div>
              {source.width && source.height ? (
                <div className="flex gap-1.5">
                  <dt className="text-muted">Frame</dt>
                  <dd className="tabular-nums">
                    {source.width} × {source.height}
                  </dd>
                </div>
              ) : null}
            </dl>

            {source.durationSeconds === null ? (
              <p className="mt-2 flex items-start gap-1.5 text-sm text-warning-ink">
                <Alert className="mt-0.5 size-3.5 shrink-0" />
                Your browser couldn&apos;t read the length of this file. It can
                still be processed, but the credit estimate below is
                unavailable until the provider measures it.
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClear}
            className="flex size-9 shrink-0 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
          >
            <span className="sr-only">Remove {source.file.name}</span>
            <Close className="size-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-panel border-2 border-dashed px-6 py-12 text-center transition-colors duration-150",
          dragging
            ? "border-violet bg-violet-light/60"
            : "border-line-strong bg-white hover:border-violet hover:bg-violet-tint/40",
          disabled && "pointer-events-none opacity-60",
          error && "border-error",
        )}
      >
        <span className="flex size-14 items-center justify-center rounded-pill bg-violet-light text-violet">
          <Upload className="size-6" />
        </span>

        <span className="mt-5 text-lg font-semibold text-ink">
          {reading ? "Reading your file…" : "Drop a video here"}
        </span>
        <span className="mt-1.5 text-base text-body">
          or{" "}
          <span className="font-medium text-violet underline underline-offset-2">
            browse your files
          </span>
        </span>

        <span className="mt-5 max-w-[46ch] text-sm leading-relaxed text-muted">
          {CLIPSDK.source.extensions.join(", ").toUpperCase()} · up to{" "}
          {CLIPSDK.source.maxBytesLabel} · up to{" "}
          {CLIPSDK.source.maxDurationHours} hours. Beyond{" "}
          {CLIPSDK.source.clippedAfterHours} hours, only the first{" "}
          {CLIPSDK.source.clippedAfterHours} hours are processed — and only
          those are billed.
        </span>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={CLIPSDK.source.extensions.map((e) => `.${e}`).join(",")}
          disabled={disabled}
          onChange={(event) => void accept(event.target.files?.[0])}
          className="sr-only"
        />
      </label>

      {error ? (
        <p role="alert" className="mt-2.5 flex items-start gap-1.5 text-sm text-error-ink">
          <Alert className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
