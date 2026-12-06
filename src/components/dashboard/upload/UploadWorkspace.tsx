"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import {
  CLIPSDK,
  DEFAULT_PARAMS,
  URL_IMPORT,
  sourceFormatLabel,
  validateParams,
  validateSourceUrl,
  type GenerationParams,
} from "@/lib/dashboard/clipsdk";
import { dashboardActions } from "@/lib/dashboard/actions";
import {
  estimateJob,
  estimateLinkedJob,
  preflight,
  preflightLinkedSource,
  RESERVATION_BUFFER,
  type SourceCharacteristics,
} from "@/lib/clipsdk/billing";
import { describeRequest } from "@/lib/clipsdk/request";
import {
  formatBytes,
  formatCredits,
  formatLongDuration,
  pluralise,
} from "@/lib/dashboard/format";
import {
  describeConfirmFailure,
  describePrepareFailure,
  describeTransferFailure,
  type UploadFailure,
} from "@/lib/dashboard/upload-errors";
import { Panel } from "../Primitives";
import { Dropzone, type SelectedSource } from "./Dropzone";
import { GenerationConfigPanel, creditsPerMinute } from "./GenerationConfigPanel";
import { ClipPreview } from "./preview";
import {
  Alert,
  Check,
  ChevronDown,
  Close,
  Spinner,
  Upload,
} from "@/components/ui/Icons";

/**
 * The new-project page: source, settings, and the one button that starts a
 * job.
 *
 * The order follows the money, and the two steps are kept apart on purpose:
 *
 *   1. **Upload.** The browser asks the server for a destination, sends the
 *      file straight to storage with real progress, and the server checks it
 *      arrived and measures it. Nothing is charged for this, and it never
 *      starts a job.
 *   2. **Generate.** The figure shown is produced by the same function the
 *      server uses to reserve the credits, so the number confirmed here is
 *      the number held.
 *
 * Each of the three stages of an upload fails in its own way, and each gets
 * its own state and its own advice — see `lib/dashboard/upload-errors.ts`.
 * In development the states can be opened for review with `?__upload=`.
 */

type Mode = "upload" | "url";

type UploadState =
  | { phase: "idle" }
  | { phase: "preparing" }
  | { phase: "uploading"; sentBytes: number; totalBytes: number }
  | { phase: "confirming" }
  | { phase: "failed"; stage: "prepare" | "upload" | "confirm"; failure: UploadFailure };

/** A destination the server issued for this file. */
type Destination = {
  uploadUrl: string;
  sourceVideoId: string;
  objectKey: string;
  contentType: string;
};

/** What the server read from the uploaded bytes. */
type Measured = {
  durationSeconds: number | null;
  measured: boolean;
  width: number | null;
  height: number | null;
  frameRate: number | null;
  bitrate: number | null;
  codec: string | null;
};

/** A video the processing service will fetch from a link. */
type LinkedSource = {
  sourceVideoId: string;
  /** What the video is called in the customer's lists. */
  label: string;
  kind: "platform" | "file";
  platform: string | null;
};

type LinkState =
  | { phase: "idle" }
  | { phase: "importing" }
  | { phase: "failed"; message: string };

type SubmitState =
  | { phase: "idle" }
  | { phase: "submitting" }
  | { phase: "failed"; message: string };

/** Stages the development preview can force. */
export type ForcedUploadPhase =
  | "preparing"
  | "uploading"
  | "confirming"
  | "failed_prepare"
  | "failed_upload"
  | "failed_confirm";

export function UploadWorkspace({
  availableCredits,
  forcedUploadPhase,
}: {
  /** The customer's balance, or null when it could not be read. */
  availableCredits: number | null;
  forcedUploadPhase?: ForcedUploadPhase;
}) {
  const router = useRouter();
  const request = useRef<XMLHttpRequest | null>(null);

  const [mode, setMode] = useState<Mode>("upload");
  const [source, setSource] = useState<SelectedSource | null>(null);
  const [projectName, setProjectName] = useState("");
  const [params, setParams] = useState<GenerationParams>(DEFAULT_PARAMS);
  const [videoUrl, setVideoUrl] = useState("");
  const [linked, setLinked] = useState<LinkedSource | null>(null);
  const [link, setLink] = useState<LinkState>({ phase: "idle" });

  const [upload, setUpload] = useState<UploadState>(
    forcedUploadPhase ? previewUploadState(forcedUploadPhase) : { phase: "idle" },
  );
  const [destination, setDestination] = useState<Destination | null>(null);
  const [measured, setMeasured] = useState<Measured | null>(null);
  const [submit, setSubmit] = useState<SubmitState>({ phase: "idle" });

  const errors = useMemo(() => validateParams(params), [params]);
  const hasErrors = Object.keys(errors).length > 0;

  const updateParams = useCallback((next: Partial<GenerationParams>) => {
    setParams((current) => ({ ...current, ...next }));
  }, []);

  const busy =
    upload.phase === "preparing" ||
    upload.phase === "uploading" ||
    upload.phase === "confirming";

  /** True once the source of the open tab is ready for a job. */
  const sourceReady = mode === "url" ? linked !== null : measured !== null;
  const hasSource = mode === "url" ? linked !== null : source !== null;

  /* ------------------------------------------------------------ the cost */

  const durationSeconds =
    measured?.durationSeconds ?? source?.durationSeconds ?? null;

  /**
   * What is known about the file.
   *
   * Before the upload the browser knows the frame size and can average the
   * bitrate from the file size, but not the frame rate or the codec — so an
   * estimate made then uses the stricter bitrate ceiling and says it is an
   * estimate. After the upload the server's measurements replace these.
   */
  const characteristics: SourceCharacteristics = useMemo(() => {
    if (measured?.measured) {
      return {
        width: measured.width,
        height: measured.height,
        frameRate: measured.frameRate,
        bitrate: measured.bitrate,
        codec: measured.codec,
      };
    }
    const browserBitrate =
      source && source.durationSeconds && source.durationSeconds > 0
        ? (source.file.size * 8) / source.durationSeconds
        : null;
    return {
      width: source?.width ?? null,
      height: source?.height ?? null,
      frameRate: null,
      bitrate: browserBitrate,
      codec: null,
    };
  }, [measured, source]);

  const verdict = useMemo(
    () => preflight(characteristics, durationSeconds),
    [characteristics, durationSeconds],
  );

  const estimate = useMemo(() => {
    if (mode === "url") {
      // A linked video is not measured before it is fetched, so the figure
      // is the most the job can cost. `estimateLinkedJob` is what the
      // server calls too, so the number shown is the number held.
      return linked
        ? estimateLinkedJob({
            clipCount: params.clips,
            clipLengthSeconds: params.maxSeconds,
            quality: params.quality,
            firstSeconds: params.firstSeconds,
          })
        : null;
    }
    return durationSeconds && durationSeconds > 0
      ? estimateJob({
          durationSeconds,
          clipCount: params.clips,
          clipLengthSeconds: params.maxSeconds,
          elevated: !verdict.standardRate,
          // `high` quality bills at 1.5×, and the figure shown has to be
          // the figure the server will reserve.
          quality: params.quality,
          // Asking for only the opening of the video bills only that part.
          firstSeconds: params.firstSeconds,
        })
      : null;
  }, [
    mode,
    linked,
    durationSeconds,
    params.clips,
    params.maxSeconds,
    params.quality,
    params.firstSeconds,
    verdict.standardRate,
  ]);

  const shortBy =
    availableCredits !== null && estimate
      ? estimate.reservation - availableCredits
      : 0;

  /* --------------------------------------------------------- the upload */

  const reset = () => {
    request.current?.abort();
    request.current = null;
    if (source) URL.revokeObjectURL(source.previewUrl);
    setSource(null);
    setDestination(null);
    setMeasured(null);
    setUpload({ phase: "idle" });
    setSubmit({ phase: "idle" });
    // The control is not shown for a short file, so a window chosen for the
    // last one must not travel with this one.
    updateParams({ firstSeconds: null });
  };

  /** Forgets the link that was added, keeping what was typed to edit. */
  const resetLink = () => {
    setLinked(null);
    setLink({ phase: "idle" });
    setSubmit({ phase: "idle" });
    updateParams({ firstSeconds: null });
  };

  /**
   * Asks the server to record the link.
   *
   * The server re-checks it against the provider's list. This call only
   * saves a round trip when the link is obviously not one of them.
   */
  const useLink = async () => {
    const check = validateSourceUrl(videoUrl);
    if (!check.ok || link.phase === "importing") return;
    setLink({ phase: "importing" });

    const imported = await dashboardActions.importLink({
      url: videoUrl.trim(),
      projectName: projectName.trim() || undefined,
    });

    if (imported.status !== "ok") {
      setLink({ phase: "failed", message: imported.message });
      return;
    }

    setLinked(imported.data);
    setLink({ phase: "idle" });
    // A window chosen for the last video says nothing about this one.
    updateParams({ firstSeconds: null });
  };

  /** Sends the bytes, then asks the server to check and measure them. */
  const send = async (to: Destination, file: File) => {
    setUpload({ phase: "uploading", sentBytes: 0, totalBytes: file.size });

    let status = 0;
    try {
      await putFile({
        to,
        file,
        onProgress: (sentBytes) =>
          setUpload({ phase: "uploading", sentBytes, totalBytes: file.size }),
        register: (xhr) => {
          request.current = xhr;
        },
        onStatus: (value) => {
          status = value;
        },
      });
    } catch (error) {
      request.current = null;
      if (error instanceof DOMException && error.name === "AbortError") {
        setUpload({ phase: "idle" });
        return;
      }
      setUpload({
        phase: "failed",
        stage: "upload",
        failure: describeTransferFailure(status),
      });
      return;
    }

    request.current = null;
    setUpload({ phase: "confirming" });

    const confirmed = await dashboardActions.completeUpload({
      sourceVideoId: to.sourceVideoId,
      objectKey: to.objectKey,
      durationSeconds: source?.durationSeconds ?? null,
    });

    if (confirmed.status !== "ok") {
      setUpload({
        phase: "failed",
        stage: "confirm",
        failure: describeConfirmFailure(
          confirmed.status === "error" ? confirmed.code : undefined,
          confirmed.message,
          confirmed.status === "error" ? confirmed.reference : undefined,
        ),
      });
      return;
    }

    setMeasured(confirmed.data.source);
    setUpload({ phase: "idle" });
  };

  const startUpload = async () => {
    if (!source || busy) return;
    setSubmit({ phase: "idle" });

    // A destination that was issued for this exact file is still good — the
    // URL is valid for half an hour — so a failed transfer is retried
    // against it rather than creating a second project and a second record.
    if (destination) {
      await send(destination, source.file);
      return;
    }

    setUpload({ phase: "preparing" });
    const prepared = await dashboardActions.startUpload({
      filename: source.file.name,
      contentType: source.file.type || "application/octet-stream",
      sizeBytes: source.file.size,
      projectName: projectName.trim() || undefined,
    });

    if (prepared.status !== "ok") {
      setUpload({
        phase: "failed",
        stage: "prepare",
        failure: describePrepareFailure(
          prepared.status === "error" ? prepared.code : undefined,
          prepared.message,
          prepared.status === "error" ? prepared.reference : undefined,
        ),
      });
      return;
    }

    const to: Destination = {
      uploadUrl: prepared.data.uploadUrl,
      sourceVideoId: prepared.data.sourceVideoId,
      objectKey: prepared.data.objectKey,
      contentType: prepared.data.contentType,
    };
    setDestination(to);
    await send(to, source.file);
  };

  /* ------------------------------------------------------- the generation */

  const startGeneration = async () => {
    const sourceVideoId =
      mode === "url" ? linked?.sourceVideoId : destination?.sourceVideoId;
    if (!sourceReady || !sourceVideoId || hasErrors || submit.phase === "submitting") {
      return;
    }
    setSubmit({ phase: "submitting" });

    const started = await dashboardActions.createGeneration({
      sourceVideoId,
      params,
    });

    if (started.status === "ok") {
      router.push(`/dashboard/generations/${started.data.generationId}`);
      return;
    }

    setSubmit({ phase: "failed", message: started.message });
  };

  const projectLabel =
    projectName.trim() ||
    (mode === "url"
      ? (linked?.label ?? "")
      : source
        ? source.file.name.replace(/\.[^.]+$/, "")
        : "");

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        {/* ---- video ---- */}
        <Panel className="p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-ink">Video</h2>
            <p className="mt-1 text-sm leading-snug text-body">
              {sourceFormatLabel()} files, up to{" "}
              {formatBytes(CLIPSDK.source.maxBytes)}. The whole recording, not
              a trimmed piece.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Where the video comes from"
            className="mb-4 inline-flex rounded-control bg-surface-2 p-1"
          >
            {(
              [
                ["url", "Paste a link"],
                ["upload", "Upload a file"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                id={`source-tab-${value}`}
                type="button"
                role="tab"
                aria-selected={mode === value}
                aria-controls={`source-panel-${value}`}
                onClick={() => setMode(value)}
                className={cn(
                  "h-9 rounded-[0.5rem] px-3.5 text-sm font-medium transition-colors duration-150",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                  mode === value
                    ? "bg-white text-ink shadow-xs"
                    : "text-body hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            id={`source-panel-${mode}`}
            role="tabpanel"
            aria-labelledby={`source-tab-${mode}`}
          >
            {mode === "upload" ? (
              measured ? (
                <UploadedFile
                  source={source}
                  measured={measured}
                  projectLabel={projectLabel}
                  onStartOver={reset}
                />
              ) : (
                <>
                  <Dropzone
                    source={source}
                    onSelect={(next) => {
                      setSource(next);
                      setDestination(null);
                      setUpload({ phase: "idle" });
                      if (
                        next.durationSeconds === null ||
                        next.durationSeconds <= 600
                      ) {
                        updateParams({ firstSeconds: null });
                      }
                    }}
                    onClear={reset}
                    disabled={busy}
                  />
                  {/* `forcedUploadPhase` is a development-only preview, shown
                      without a file so the states can be reviewed. */}
                  {source || forcedUploadPhase ? (
                    <UploadStatus
                      state={upload}
                      onRetry={startUpload}
                      onCancel={() => request.current?.abort()}
                    />
                  ) : null}
                </>
              )
            ) : (
              <UrlImport
                value={videoUrl}
                onChange={(next) => {
                  setVideoUrl(next);
                  setLink({ phase: "idle" });
                }}
                linked={linked}
                state={link}
                onUse={useLink}
                onStartOver={resetLink}
              />
            )}
          </div>
        </Panel>

        {/* ---- name ---- */}
        <Panel className="p-5 sm:p-6">
          <div className="mb-3">
            <label htmlFor="project-name" className="block text-lg font-semibold text-ink">
              Project name
            </label>
            <p className="mt-1 text-sm leading-snug text-body">
              {sourceReady
                ? mode === "url"
                  ? "The project was created when the link was added."
                  : "The project was created when the video was uploaded."
                : "Optional. Leave it blank and the video is named for you."}
            </p>
          </div>
          <input
            id="project-name"
            type="text"
            value={sourceReady ? projectLabel : projectName}
            maxLength={120}
            disabled={sourceReady}
            onChange={(event) => setProjectName(event.target.value)}
            placeholder="Season 4 — Episode 12"
            className="h-11 w-full rounded-control bg-white px-3.5 text-base text-ink ring-1 ring-inset ring-line transition-colors duration-150 placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:bg-surface-2 disabled:text-body"
          />
        </Panel>

        {/* ---- settings ---- */}
        <Panel className="p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-ink">Clips</h2>
            <p className="mt-1 text-sm leading-snug text-body">
              How many to cut, and how long each can be. Every range is the
              provider&apos;s documented limit, verified {CLIPSDK.verifiedOn}.
            </p>
          </div>
          <GenerationConfigPanel
            params={params}
            errors={errors}
            onChange={updateParams}
            disabled={submit.phase === "submitting"}
          />
        </Panel>

        {/* ---- extras ---- */}
        <Panel className="p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-ink">Extras</h2>
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="focus" className="text-base font-medium text-ink">
                  Focus{" "}
                  <span className="font-normal text-muted">(optional)</span>
                </label>
                <span className="text-sm tabular-nums text-muted">
                  {params.prompt.length}/{CLIPSDK.promptMaxLength}
                </span>
              </div>
              <textarea
                id="focus"
                rows={3}
                maxLength={CLIPSDK.promptMaxLength}
                value={params.prompt}
                disabled={submit.phase === "submitting"}
                onChange={(event) => updateParams({ prompt: event.target.value })}
                placeholder="Moments about hiring your first engineer"
                aria-describedby="focus-help"
                aria-invalid={errors.prompt ? true : undefined}
                className="mt-1.5 w-full resize-y rounded-control bg-white px-3.5 py-2.5 text-base text-ink ring-1 ring-inset ring-line transition-colors duration-150 placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              />
              <p id="focus-help" className="mt-1.5 text-sm leading-relaxed text-body">
                Describe the moments to look for, in plain words. Leave it blank
                and the model chooses.
              </p>
              {errors.prompt ? (
                <p role="alert" className="mt-1.5 text-sm text-error-ink">
                  {errors.prompt}
                </p>
              ) : null}
            </div>

            {/* Only worth offering for a recording long enough to have a
                part worth leaving out — and always for a link, whose length
                is not known until it is fetched. */}
            {(mode === "url"
              ? linked !== null
              : durationSeconds !== null && durationSeconds > 600) ? (
              <div className="sm:max-w-[20rem]">
                <label
                  htmlFor="first-seconds"
                  className="block text-base font-medium text-ink"
                >
                  Part of the video to use
                </label>
                <select
                  id="first-seconds"
                  value={params.firstSeconds ?? ""}
                  disabled={submit.phase === "submitting"}
                  onChange={(event) =>
                    updateParams({
                      firstSeconds: event.target.value
                        ? Number(event.target.value)
                        : null,
                    })
                  }
                  aria-describedby="first-seconds-help"
                  className="mt-1.5 h-11 w-full rounded-control bg-white px-3 text-base text-ink ring-1 ring-inset ring-line transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                >
                  {CLIPSDK.firstSecondsOptions.map((option) => (
                    <option
                      key={option.value ?? "all"}
                      value={option.value ?? ""}
                    >
                      {option.value === null && mode === "url"
                        ? "The whole video (up to 3 hours)"
                        : option.label}
                    </option>
                  ))}
                </select>
                <p
                  id="first-seconds-help"
                  className="mt-1.5 text-sm leading-relaxed text-body"
                >
                  {mode === "url"
                    ? "We cannot know how long a linked video is until it is fetched, so the hold is measured on the part you choose here. Anything not used is released."
                    : params.firstSeconds !== null &&
                        durationSeconds !== null &&
                        params.firstSeconds >= durationSeconds
                      ? "This video is shorter than that, so the whole video is used."
                      : "Only that part is transcribed and billed. A shorter run costs less."}
                </p>
                {errors.firstSeconds ? (
                  <p role="alert" className="mt-1.5 text-sm text-error-ink">
                    {errors.firstSeconds}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="sm:max-w-[20rem]">
              <label htmlFor="language" className="block text-base font-medium text-ink">
                Language
              </label>
              <select
                id="language"
                value={params.language}
                disabled={submit.phase === "submitting"}
                onChange={(event) => updateParams({ language: event.target.value })}
                aria-describedby="language-help"
                className="mt-1.5 h-11 w-full rounded-control bg-white px-3 text-base text-ink ring-1 ring-inset ring-line transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              >
                {CLIPSDK.languages.map((language) => (
                  <option key={language.value} value={language.value}>
                    {language.label}
                  </option>
                ))}
              </select>
              <p id="language-help" className="mt-1.5 text-sm leading-relaxed text-body">
                The language of the speech. Auto-detect is right for most videos.
              </p>
              {errors.language ? (
                <p role="alert" className="mt-1.5 text-sm text-error-ink">
                  {errors.language}
                </p>
              ) : null}
            </div>
          </div>
        </Panel>

        {/* ---- developers ---- */}
        <Panel className="p-5 sm:p-6">
          <details className="group">
            <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet [&::-webkit-details-marker]:hidden">
              For developers
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="mt-3">
              <p className="text-sm leading-relaxed text-body">
                The request this page sends for these settings. The video URL
                and the callback address are filled in by the server when the
                job starts.
              </p>
              <pre
                tabIndex={0}
                aria-label="The request body these settings produce"
                className="mt-3 max-h-96 overflow-auto rounded-card bg-rail p-4 font-mono text-xs leading-relaxed text-rail-text"
              >
                {describeRequest(params)}
              </pre>
            </div>
          </details>
        </Panel>
      </div>

      {/* ---- the sample, the cost and the one action ---- */}
      <div className="xl:sticky xl:top-24 xl:self-start">
        <SampleClipPanel
          params={params}
          mode={mode}
          sourceName={mode === "url" ? (linked?.label ?? null) : (source?.file.name ?? null)}
          estimate={estimate}
          verdict={
            mode === "url"
              ? preflightLinkedSource().explanation
              : verdict.explanation
          }
          linked={mode === "url" && linked !== null}
          measured={mode === "upload" && Boolean(measured?.measured)}
          hasSource={hasSource}
          durationKnown={mode === "url" || durationSeconds !== null}
          sourceReady={sourceReady}
          windowed={
            params.firstSeconds !== null &&
            (mode === "url" ||
              (durationSeconds !== null &&
                params.firstSeconds < durationSeconds))
          }
          availableCredits={availableCredits}
          shortBy={shortBy}
          hasErrors={hasErrors}
          upload={upload}
          submit={submit}
          onUpload={startUpload}
          onGenerate={startGeneration}
          onCancel={() => request.current?.abort()}
        />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- upload */

/**
 * PUTs the file straight to storage.
 *
 * `XMLHttpRequest` rather than `fetch` because only the former reports
 * upload progress, and a multi-gigabyte transfer with no progress is a
 * support ticket waiting to happen.
 */
function putFile(args: {
  to: Destination;
  file: File;
  onProgress: (sentBytes: number) => void;
  register: (xhr: XMLHttpRequest) => void;
  /** Receives the HTTP status, or 0 when the request never completed. */
  onStatus: (status: number) => void;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    args.register(xhr);

    xhr.open("PUT", args.to.uploadUrl, true);
    // Part of the signature: the file cannot be uploaded as one type and
    // stored as another.
    xhr.setRequestHeader("Content-Type", args.to.contentType);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) args.onProgress(event.loaded);
    };
    xhr.onload = () => {
      args.onStatus(xhr.status);
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Storage answered ${xhr.status}.`));
    };
    xhr.onerror = () => {
      args.onStatus(0);
      reject(new Error("The connection failed."));
    };
    xhr.onabort = () => {
      args.onStatus(0);
      reject(new DOMException("Aborted", "AbortError"));
    };

    xhr.send(args.file);
  });
}

function previewUploadState(phase: ForcedUploadPhase): UploadState {
  switch (phase) {
    case "uploading":
      return { phase: "uploading", sentBytes: 148_000_000, totalBytes: 402_000_000 };
    case "confirming":
      return { phase: "confirming" };
    case "failed_prepare":
      return {
        phase: "failed",
        stage: "prepare",
        failure: describePrepareFailure(
          "store_unavailable",
          "This part of the service is not set up yet, so the upload could not be saved. Nothing was charged.",
        ),
      };
    case "failed_upload":
      return {
        phase: "failed",
        stage: "upload",
        failure: describeTransferFailure(0),
      };
    case "failed_confirm":
      return {
        phase: "failed",
        stage: "confirm",
        failure: describeConfirmFailure("size_mismatch", ""),
      };
    case "preparing":
      return { phase: "preparing" };
    default:
      return { phase: "idle" };
  }
}

function UploadStatus({
  state,
  onRetry,
  onCancel,
}: {
  state: UploadState;
  onRetry: () => void;
  onCancel: () => void;
}) {
  if (state.phase === "idle") return null;

  if (state.phase === "preparing" || state.phase === "confirming") {
    return (
      <p role="status" className="mt-4 flex items-center gap-2 text-base text-body">
        <Spinner className="size-4 animate-spin motion-reduce:animate-none" strokeWidth={2} />
        {state.phase === "preparing"
          ? "Preparing the upload…"
          : "Checking the file and measuring it…"}
      </p>
    );
  }

  if (state.phase === "uploading") {
    const percent = Math.min(
      100,
      Math.round((state.sentBytes / state.totalBytes) * 100),
    );
    return (
      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-base font-medium text-ink">Uploading</p>
          <p className="text-sm tabular-nums text-body">
            {percent}% · {formatBytes(state.sentBytes)} of{" "}
            {formatBytes(state.totalBytes)}
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Upload progress"
          className="mt-2 h-2 overflow-hidden rounded-pill bg-surface-2"
        >
          <div
            className="h-full rounded-pill bg-violet transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
        >
          <Close className="size-3.5" />
          Cancel upload
        </button>
      </div>
    );
  }

  const { failure } = state;
  return (
    <div
      role="alert"
      className="mt-4 flex items-start gap-2.5 rounded-card border border-error/35 bg-error-soft p-4"
    >
      <Alert className="mt-0.5 size-4 shrink-0 text-error" />
      <div className="min-w-0">
        <p className="text-base font-medium text-ink">{failure.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-body">{failure.detail}</p>
        {failure.reference ? (
          <p className="mt-1.5 text-sm text-muted">
            Reference{" "}
            <span className="font-mono text-body">{failure.reference}</span>
          </p>
        ) : null}
        {failure.retryable ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex h-9 items-center rounded-control border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
          >
            Try again
          </button>
        ) : (
          <p className="mt-3 text-sm text-muted">
            Trying again will not change this.
          </p>
        )}
      </div>
    </div>
  );
}

/** The file after the server has checked and measured it. */
function UploadedFile({
  source,
  measured,
  projectLabel,
  onStartOver,
}: {
  source: SelectedSource | null;
  measured: Measured;
  projectLabel: string;
  onStartOver: () => void;
}) {
  const frame =
    measured.width && measured.height
      ? `${measured.width} × ${measured.height}`
      : source?.width && source?.height
        ? `${source.width} × ${source.height}`
        : null;

  return (
    <div className="rounded-tile bg-surface p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-success-soft text-success-ink">
          <Check className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-medium text-ink">
            Uploaded.{" "}
            <span className="font-normal text-body">
              {source?.file.name} is in {projectLabel}.
            </span>
          </p>
          <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-body">
            <Fact label="Length" value={formatLongDuration(measured.durationSeconds)} />
            {frame ? <Fact label="Frame" value={frame} /> : null}
            {measured.frameRate ? (
              <Fact label="Frame rate" value={`${measured.frameRate} fps`} />
            ) : null}
            {measured.codec ? <Fact label="Codec" value={measured.codec} /> : null}
            {source ? <Fact label="Size" value={formatBytes(source.file.size)} /> : null}
          </dl>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {measured.measured
              ? "These figures were read from the uploaded file, and the cost is calculated from them."
              : "This container could not be measured, so the cost uses the length your browser read. The provider confirms the final figure."}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onStartOver}
        className="mt-4 inline-flex h-9 items-center rounded-control border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
      >
        Upload a different file
      </button>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1.5">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

/* ------------------------------------------------------------ url import */

/**
 * Link import.
 *
 * The processing service fetches the video itself, so nothing is uploaded
 * and nothing can be measured here. What this tab does is check the link
 * against the provider's own list, have the server record it, and say
 * plainly what the hold will be when a job starts.
 */
function UrlImport({
  value,
  onChange,
  linked,
  state,
  onUse,
  onStartOver,
}: {
  value: string;
  onChange: (next: string) => void;
  linked: LinkedSource | null;
  state: LinkState;
  onUse: () => void;
  onStartOver: () => void;
}) {
  const check = value.trim() ? validateSourceUrl(value) : null;
  const platforms = URL_IMPORT.platforms.map((platform) => platform.label).join(", ");
  const importing = state.phase === "importing";

  if (linked) {
    return (
      <div className="rounded-tile bg-surface p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-success-soft text-success-ink">
            <Check className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-medium text-ink">
              Ready.{" "}
              <span className="font-normal text-body">
                {linked.label} is fetched by the processing service when the
                job starts.
              </span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Its length, resolution and frame rate are not known until then,
              so the hold covers the most a job can cost. You are charged only
              for what is processed.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onStartOver}
          className="mt-4 inline-flex h-9 items-center rounded-control border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
        >
          Use a different link
        </button>
      </div>
    );
  }

  return (
    <div>
      <label htmlFor="video-url" className="block text-sm font-medium text-ink">
        Video link
      </label>
      <input
        id="video-url"
        type="url"
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        value={value}
        disabled={importing}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://www.youtube.com/watch?v=…"
        aria-describedby="video-url-help"
        aria-invalid={check && !check.ok ? true : undefined}
        className="mt-1.5 h-11 w-full rounded-control bg-white px-3.5 text-base text-ink ring-1 ring-inset ring-line transition-colors duration-150 placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:bg-surface-2 disabled:text-body"
      />

      {check && !check.ok ? (
        <p role="alert" className="mt-2 text-sm text-error-ink">
          {check.reason}
        </p>
      ) : (
        <p id="video-url-help" className="mt-2 text-sm leading-relaxed text-body">
          A {platforms} video, or a direct link to a {sourceFormatLabel()}{" "}
          file.
        </p>
      )}

      <div className="mt-4 flex items-start gap-2 rounded-tile bg-surface p-3 text-sm leading-relaxed text-body">
        <Alert className="mt-0.5 size-3.5 shrink-0 text-muted" />
        <p>
          <span className="font-medium text-ink">
            You need the right to use the recording.
          </span>{" "}
          A public link is not permission. The processing service fetches the
          video from the link; if it cannot, the job fails and nothing is
          charged.
        </p>
      </div>

      {state.phase === "failed" ? (
        <p role="alert" className="mt-3 text-sm leading-relaxed text-error-ink">
          {state.message}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onUse}
        disabled={!check?.ok || importing}
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:pointer-events-none disabled:opacity-50"
      >
        {importing ? (
          <>
            <Spinner
              className="size-4 animate-spin motion-reduce:animate-none"
              strokeWidth={2}
            />
            Adding the link…
          </>
        ) : (
          "Use this link"
        )}
      </button>
    </div>
  );
}

/* --------------------------------------------------------- the right rail */

/**
 * The picture the "Sample clip" panel draws the chosen styles on.
 *
 * A generated still of a podcast recording: it belongs to nobody, it is not
 * a customer's footage and it is not a clip the service produced, which is
 * why the panel says so underneath. It is 16:9 — the shape of the source
 * video a clip is cut from.
 */
const SAMPLE_FRAME = {
  src: "/images/sample-clip.jpg",
  alt: "A sample frame from a podcast recording",
} as const;

function SampleClipPanel({
  params,
  mode,
  sourceName,
  estimate,
  verdict,
  linked,
  measured,
  hasSource,
  durationKnown,
  sourceReady,
  windowed,
  availableCredits,
  shortBy,
  hasErrors,
  upload,
  submit,
  onUpload,
  onGenerate,
  onCancel,
}: {
  params: GenerationParams;
  /** Which tab is open: the rail shows the action for that source. */
  mode: Mode;
  /** The chosen file's name, or null when nothing has been chosen. */
  sourceName: string | null;
  estimate: ReturnType<typeof estimateJob> | null;
  verdict: string;
  /** True when the source is a link, whose cost is a maximum rather than an estimate. */
  linked: boolean;
  measured: boolean;
  hasSource: boolean;
  durationKnown: boolean;
  /** True once there is a source a job can start from. */
  sourceReady: boolean;
  /** True when only the opening of the video is being asked for. */
  windowed: boolean;
  availableCredits: number | null;
  shortBy: number;
  hasErrors: boolean;
  upload: UploadState;
  submit: SubmitState;
  onUpload: () => void;
  onGenerate: () => void;
  onCancel: () => void;
}) {
  const busy =
    upload.phase === "preparing" ||
    upload.phase === "uploading" ||
    upload.phase === "confirming" ||
    submit.phase === "submitting";

  const needsCredits = sourceReady && shortBy > 0;
  // The same shortfall said earlier: before the upload the figure is an
  // estimate, so this only warns — but it saves sending a large file that
  // cannot be turned into clips.
  const shortBeforeUpload = !sourceReady && shortBy > 0;
  const canUpload = hasSource && !sourceReady && !busy;
  const canGenerate = sourceReady && !hasErrors && !busy && !needsCredits;

  const quality = CLIPSDK.qualities.find((entry) => entry.value === params.quality);
  const rate = creditsPerMinute(params.quality);

  return (
    <div className="overflow-hidden rounded-card bg-rail text-rail-text shadow-sm">
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-rail-muted">
            Sample clip
          </h2>
          {estimate ? (
            <span
              className={cn(
                "inline-flex h-6 items-center rounded-pill px-2.5 text-xs font-medium",
                measured
                  ? "bg-white/14 text-rail-text"
                  : "bg-white/8 text-rail-muted",
              )}
            >
              {linked ? "Maximum" : measured ? "Measured" : "Estimated"}
            </span>
          ) : null}
        </div>

        <ClipPreview
          aspect="16:9"
          backdrop={SAMPLE_FRAME.src}
          backdropAlt={SAMPLE_FRAME.alt}
          caption={params.captions}
          captionPreset={params.captionPreset}
          captionStyle={params.captionStyle}
          hook={params.hook}
          hookStyle={params.hookStyle}
          className="mt-4 w-full"
        />
        <p className="mt-2 text-xs leading-snug text-rail-muted">
          A sample frame with your styles on it, not your finished clip. Your
          clips are cut to {params.aspect}.
        </p>

        <dl className="mt-4 flex flex-col gap-3">
          <Row
            label="Video"
            value={sourceName ?? "Not chosen yet"}
            title={sourceName}
          />
          <Row
            label="Length"
            value={`${params.minSeconds}–${params.maxSeconds} s`}
          />
          <Row
            label="Rate"
            value={`${formatCredits(rate)}/min${
              quality?.value === "high" ? " · High" : ""
            }`}
          />
          <Row
            label={linked ? "Hold" : "Estimate"}
            value={
              estimate
                ? `${formatCredits(estimate.reservation)} ${pluralise(
                    estimate.reservation,
                    "credit",
                  )}`
                : "—"
            }
            strong
          />
        </dl>

        <p className="mt-4 text-sm leading-relaxed text-rail-muted">
          {sourceReady
            ? verdict
            : !hasSource
              ? "The cost comes from the length of the video, so it appears once you choose one."
              : !durationKnown
                ? "Your browser could not read the length of this file, so there is no estimate yet. Uploading measures it, and the figure is confirmed before anything runs."
                : "An estimate from the file in your browser. Uploading measures it, and the figure is confirmed before anything runs."}
        </p>

        {windowed ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-tile bg-white/8 p-3 text-sm leading-relaxed text-rail-text">
            <Alert className="mt-0.5 size-3.5 shrink-0 text-rail-muted" />
            Only the first {formatLongDuration(params.firstSeconds)} are
            processed, and only those are billed.
          </p>
        ) : estimate?.truncated ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-tile bg-white/8 p-3 text-sm leading-relaxed text-rail-text">
            <Alert className="mt-0.5 size-3.5 shrink-0 text-rail-muted" />
            Only the first three hours are processed, and only those are billed.
          </p>
        ) : null}

        {needsCredits || shortBeforeUpload ? (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-tile bg-white/8 p-3 text-sm leading-relaxed text-rail-text"
          >
            <Alert className="mt-0.5 size-3.5 shrink-0 text-rail-muted" />
            <span>
              {needsCredits ? "This job holds" : "This job is expected to hold"}{" "}
              {formatCredits(estimate?.reservation)} credits and you have{" "}
              {formatCredits(availableCredits)}.{" "}
              <Link
                href="/dashboard/credits#top-up"
                className="font-medium underline underline-offset-2"
              >
                Top up {formatCredits(shortBy)} more
              </Link>{" "}
              to start it.
            </span>
          </div>
        ) : null}

        {/* How the number is produced, closed by default so the action below
            stays in view on a laptop screen. */}
        <details className="group mt-4">
          <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1 rounded-control text-sm font-medium text-rail-muted transition-colors duration-150 hover:text-rail-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
            How this is calculated
            <ChevronDown
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm leading-relaxed text-rail-muted">
            {linked ? (
              <li>
                A linked video cannot be measured before it is fetched, so the
                hold is the most the job can cost: three hours at the higher
                rate, or the part you choose.
              </li>
            ) : null}
            <li>
              One credit per started minute of source video, or the clip budget
              at the rate for this file if that is more. Requesting{" "}
              {params.clips} clips costs the same as requesting one whenever the
              source is the longer side of that comparison.
            </li>
            {params.firstSeconds !== null ? (
              <li>
                Only the first {formatLongDuration(params.firstSeconds)} of the
                video are transcribed and billed, so the source side of that
                comparison is measured on that part.
              </li>
            ) : null}
            <li>
              High quality bills at 1.5×, and it is included in the figure above.
            </li>
            <li>
              Starting the job holds the estimate plus a buffer of up to{" "}
              {RESERVATION_BUFFER.maxCredits} credits. Held credits are not spent.
            </li>
            <li>
              You are charged for what the provider confirms it processed.
              Anything held above that is released straight back.
            </li>
          </ul>
        </details>

        {submit.phase === "failed" ? (
          <div
            role="alert"
            className="mt-4 rounded-tile bg-white/10 p-3 text-sm leading-relaxed text-rail-text"
          >
            <strong className="font-medium">That didn&apos;t start.</strong>{" "}
            {submit.message}
          </div>
        ) : null}

        {upload.phase === "failed" && sourceReady ? (
          <div
            role="alert"
            className="mt-4 rounded-tile bg-white/10 p-3 text-sm leading-relaxed text-rail-text"
          >
            <strong className="font-medium">{upload.failure.title}</strong>{" "}
            {upload.failure.detail}
          </div>
        ) : null}
      </div>

      {/* One action, so there is never a question about what happens next. */}
      <div className="border-t border-rail-line bg-rail-raised p-5">
        {sourceReady ? (
          <button
            type="button"
            onClick={onGenerate}
            disabled={!canGenerate}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-control bg-violet text-md font-medium text-white transition-colors duration-200 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-50"
          >
            {submit.phase === "submitting" ? (
              <>
                <Spinner
                  className="size-4 animate-spin motion-reduce:animate-none"
                  strokeWidth={2}
                />
                Starting…
              </>
            ) : (
              "Make clips"
            )}
          </button>
        ) : upload.phase === "uploading" ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-control border border-rail-line bg-transparent text-md font-medium text-rail-text transition-colors duration-200 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Close className="size-4" />
            Cancel upload
          </button>
        ) : mode === "url" ? null : (
          <button
            type="button"
            onClick={onUpload}
            disabled={!canUpload}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-control bg-violet text-md font-medium text-white transition-colors duration-200 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-50"
          >
            {upload.phase === "preparing" || upload.phase === "confirming" ? (
              <>
                <Spinner
                  className="size-4 animate-spin motion-reduce:animate-none"
                  strokeWidth={2}
                />
                {upload.phase === "preparing" ? "Preparing…" : "Checking…"}
              </>
            ) : (
              <>
                <Upload className="size-4" />
                Upload video
              </>
            )}
          </button>
        )}

        <p className="mt-2.5 text-center text-sm text-rail-muted">
          {!hasSource
            ? mode === "url"
              ? "Add a link to continue."
              : "Choose a video to continue."
            : !sourceReady
              ? "Uploading costs nothing. You see the measured cost before anything is generated."
              : needsCredits
                ? "You need more credits to start this job."
                : estimate
                  ? linked
                    ? `${formatCredits(estimate.reservation)} credits will be held; you are charged only for what is processed.`
                    : `${formatCredits(estimate.reservation)} credits will be held when the job starts.`
                  : !durationKnown
                    ? "The length of this file could not be read, so it cannot be priced."
                    : "Fix the highlighted settings to continue."}
        </p>
        <p className="mt-1 text-center text-sm text-rail-muted">
          Failed videos are free.
        </p>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  title,
  strong = false,
}: {
  label: string;
  value: string;
  /** The full value, when the visible one is cut short. */
  title?: string | null;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-sm text-rail-muted">{label}</dt>
      <dd
        title={title ?? undefined}
        className={cn(
          "min-w-0 truncate text-sm tabular-nums",
          strong ? "font-semibold text-rail-text" : "text-rail-text",
        )}
      >
        {value}
      </dd>
    </div>
  );
}
