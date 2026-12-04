"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import {
  CLIPSDK,
  DEFAULT_PARAMS,
  URL_IMPORT,
  validateParams,
  type GenerationParams,
} from "@/lib/dashboard/clipsdk";
import { dashboardActions } from "@/lib/dashboard/actions";
import {
  estimateJob,
  preflight,
  RESERVATION_BUFFER,
  type SourceCharacteristics,
} from "@/lib/clipsdk/billing";
import {
  formatBytes,
  formatCredits,
  formatLongDuration,
  pluralise,
} from "@/lib/dashboard/format";
import { Panel, PanelHeading } from "../Primitives";
import { Dropzone, type SelectedSource } from "./Dropzone";
import { GenerationConfigPanel } from "./GenerationConfigPanel";
import {
  Alert,
  Check,
  ChevronDown,
  Close,
  ExternalLink,
  Spinner,
  Upload,
  Wallet,
} from "@/components/ui/Icons";

/**
 * The upload and generation workflow.
 *
 * Two steps, in the order the money moves:
 *
 *   1. **Upload.** The browser asks for a destination, sends the file
 *      straight to storage with real progress, and the server checks it
 *      arrived and measures it.
 *   2. **Generate.** The cost shown is calculated from the measured file by
 *      the same function the server uses to reserve the credits, so the
 *      figure confirmed here is the figure held. Nothing is charged for
 *      step one, and step two is never started by step one.
 *
 * The progress, failure and measured states are real; in development they
 * can be opened for review with `?__upload=`.
 */

type Mode = "upload" | "url";

type UploadState =
  | { phase: "idle" }
  | { phase: "preparing" }
  | { phase: "uploading"; sentBytes: number; totalBytes: number }
  | { phase: "confirming" }
  | {
      phase: "failed";
      stage: "prepare" | "upload" | "confirm";
      message: string;
    };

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

type SubmitState =
  | { phase: "idle" }
  | { phase: "submitting" }
  | { phase: "failed"; message: string };

export function UploadWorkspace({
  availableCredits,
  forcedUploadPhase,
}: {
  /** The customer's balance, or null when it could not be read. */
  availableCredits: number | null;
  forcedUploadPhase?: UploadState["phase"];
}) {
  const router = useRouter();
  const request = useRef<XMLHttpRequest | null>(null);

  const [mode, setMode] = useState<Mode>("upload");
  const [source, setSource] = useState<SelectedSource | null>(null);
  const [projectName, setProjectName] = useState("");
  const [params, setParams] = useState<GenerationParams>(DEFAULT_PARAMS);

  const [upload, setUpload] = useState<UploadState>(
    forcedUploadPhase
      ? previewUploadState(forcedUploadPhase)
      : { phase: "idle" },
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

  const estimate = useMemo(
    () =>
      durationSeconds && durationSeconds > 0
        ? estimateJob({
            durationSeconds,
            clipCount: params.clips,
            clipLengthSeconds: params.maxSeconds,
            elevated: !verdict.standardRate,
          })
        : null,
    [durationSeconds, params.clips, params.maxSeconds, verdict.standardRate],
  );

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
  };

  /** Sends the bytes, then asks the server to check and measure them. */
  const send = async (to: Destination, file: File) => {
    setUpload({ phase: "uploading", sentBytes: 0, totalBytes: file.size });

    try {
      await putFile({
        to,
        file,
        onProgress: (sentBytes) =>
          setUpload({ phase: "uploading", sentBytes, totalBytes: file.size }),
        register: (xhr) => {
          request.current = xhr;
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
        message:
          "The file did not finish uploading. Check your connection and try again — nothing was charged.",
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
        message: confirmed.message,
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
        message: prepared.message,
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
    if (!measured || hasErrors || submit.phase === "submitting") return;
    setSubmit({ phase: "submitting" });

    const started = await dashboardActions.createGeneration({
      sourceVideoId: destination?.sourceVideoId ?? "",
      clips: params.clips,
      minSeconds: params.minSeconds,
      maxSeconds: params.maxSeconds,
      // The form is validated against CLIPSDK's documented unions; these
      // narrow to the API's own types so a change in one is caught here.
      aspect: params.aspect as "9:16" | "1:1" | "4:5" | "16:9",
      reframe: params.reframe as "auto" | "center" | "none",
      captions: params.captions as "bold" | "karaoke" | "minimal" | "none",
      language: params.language || undefined,
      prompt: params.prompt.trim() || undefined,
    });

    if (started.status === "ok") {
      router.push(`/dashboard/generations/${started.data.generationId}`);
      return;
    }

    setSubmit({ phase: "failed", message: started.message });
  };

  const projectLabel =
    projectName.trim() ||
    (source ? source.file.name.replace(/\.[^.]+$/, "") : "");

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        {/* ---- 1. source ---- */}
        <Panel>
          <PanelHeading
            title="1. Choose your source"
            description="A podcast, interview, webinar or talk. Upload the whole recording — trimming first removes the context the model uses."
          />

          <div className="mb-4 inline-flex rounded-control bg-white p-0.5">
            {(
              [
                ["upload", "Upload a file"],
                ["url", "Import from a link"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                aria-pressed={mode === value}
                className={cn(
                  "h-9 rounded-[0.4375rem] px-3.5 text-sm font-medium transition-colors duration-150",
                  mode === value
                    ? "bg-violet-light text-violet"
                    : "text-body hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>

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
            <UrlImport onBack={() => setMode("upload")} />
          )}
        </Panel>

        {/* ---- 2. project ---- */}
        <Panel>
          <PanelHeading
            title="2. Name the project"
            description={
              measured
                ? "The project was created when the video was uploaded."
                : "Optional. Leave it blank and the filename is used."
            }
          />
          <label htmlFor="project-name" className="sr-only">
            Project name
          </label>
          <input
            id="project-name"
            type="text"
            value={measured ? projectLabel : projectName}
            maxLength={120}
            disabled={Boolean(measured)}
            onChange={(event) => setProjectName(event.target.value)}
            placeholder="Season 4 — Episode 12"
            className="h-11 w-full rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:bg-surface-2 disabled:text-body"
          />
        </Panel>

        {/* ---- 3. settings ---- */}
        <Panel>
          <PanelHeading
            title="3. Generation settings"
            description={`Every range below is ClipSDK's documented limit, verified ${CLIPSDK.verifiedOn}.`}
          />
          <GenerationConfigPanel
            params={params}
            errors={errors}
            onChange={updateParams}
            disabled={submit.phase === "submitting"}
          />
        </Panel>
      </div>

      {/* ---- cost + the one action ---- */}
      <div className="xl:sticky xl:top-24 xl:self-start">
        <CostPanel
          estimate={estimate}
          verdict={verdict.explanation}
          measured={Boolean(measured?.measured)}
          hasSource={source !== null}
          durationKnown={durationSeconds !== null}
          uploaded={measured !== null}
          availableCredits={availableCredits}
          shortBy={shortBy}
          clips={params.clips}
          hasErrors={hasErrors}
          upload={upload}
          submit={submit}
          onUpload={startUpload}
          onGenerate={startGeneration}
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
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Storage answered ${xhr.status}.`));
    };
    xhr.onerror = () => reject(new Error("The connection failed."));
    xhr.onabort = () => reject(new DOMException("Aborted", "AbortError"));

    xhr.send(args.file);
  });
}

function previewUploadState(phase: UploadState["phase"]): UploadState {
  switch (phase) {
    case "uploading":
      return {
        phase: "uploading",
        sentBytes: 148_000_000,
        totalBytes: 402_000_000,
      };
    case "confirming":
      return { phase: "confirming" };
    case "failed":
      return {
        phase: "failed",
        stage: "upload",
        message:
          "The file did not finish uploading. Check your connection and try again — nothing was charged.",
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
      <p
        role="status"
        className="mt-4 flex items-center gap-2 text-base text-body"
      >
        <Spinner
          className="size-4 animate-spin motion-reduce:animate-none"
          strokeWidth={2}
        />
        {state.phase === "preparing"
          ? "Preparing the upload…"
          : "Checking the file and measuring it…"}
      </p>
    );
  }

  if (state.phase === "uploading") {
    const percent = Math.round((state.sentBytes / state.totalBytes) * 100);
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

  return (
    <div
      role="alert"
      className="mt-4 flex items-start gap-2.5 rounded-card border border-error/35 bg-error-soft p-4"
    >
      <Alert className="mt-0.5 size-4 shrink-0 text-error" />
      <div className="min-w-0">
        <p className="text-base text-ink">
          <strong className="font-medium">
            The upload didn&apos;t finish.
          </strong>{" "}
          <span className="text-body">{state.message}</span>
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex h-9 items-center rounded-control border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
        >
          Try again
        </button>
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
            <Fact
              label="Length"
              value={formatLongDuration(measured.durationSeconds)}
            />
            {frame ? <Fact label="Frame" value={frame} /> : null}
            {measured.frameRate ? (
              <Fact label="Frame rate" value={`${measured.frameRate} fps`} />
            ) : null}
            {measured.codec ? (
              <Fact label="Codec" value={measured.codec} />
            ) : null}
            {source ? (
              <Fact label="Size" value={formatBytes(source.file.size)} />
            ) : null}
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
 * ClipSDK can fetch a video from a link, but Zybble cannot price one yet:
 * the length is unknown until the provider has fetched it, and a job that
 * starts without an estimate would have to be reserved at a guess. So the
 * tab says what is accepted and that it is not switched on, rather than
 * accepting a link and failing later.
 */
function UrlImport({ onBack }: { onBack: () => void }) {
  return (
    <div className="rounded-card bg-white p-4 sm:p-5">
      <p className="text-base font-medium text-ink">
        Link import isn&apos;t available yet.
      </p>
      <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-body">
        The processing service can fetch a video from{" "}
        {URL_IMPORT.platforms.map((platform) => platform.label).join(", ")} or a
        direct link to a video file. Zybble does not offer it yet, because the
        length of a linked video is not known until it has been fetched, and a
        job is never started without a price. Upload the file instead.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-4 inline-flex h-9 items-center rounded-control border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
      >
        Upload a file
      </button>
      <p className="mt-4 flex items-start gap-1.5 text-sm leading-relaxed text-muted">
        <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
        When it is available, the video will be fetched on the provider&apos;s
        servers. You need the right to use the recording — a public link is not
        permission.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------- the cost */

function CostPanel({
  estimate,
  verdict,
  measured,
  hasSource,
  durationKnown,
  uploaded,
  availableCredits,
  shortBy,
  clips,
  hasErrors,
  upload,
  submit,
  onUpload,
  onGenerate,
}: {
  estimate: ReturnType<typeof estimateJob> | null;
  verdict: string;
  measured: boolean;
  hasSource: boolean;
  durationKnown: boolean;
  uploaded: boolean;
  availableCredits: number | null;
  shortBy: number;
  clips: number;
  hasErrors: boolean;
  upload: UploadState;
  submit: SubmitState;
  onUpload: () => void;
  onGenerate: () => void;
}) {
  const busy =
    upload.phase === "preparing" ||
    upload.phase === "uploading" ||
    upload.phase === "confirming" ||
    submit.phase === "submitting";

  const needsCredits = uploaded && shortBy > 0;
  // The same shortfall said earlier: before the upload the figure is an
  // estimate, so this only warns — but it saves sending a large file that
  // cannot be turned into clips.
  const shortBeforeUpload = !uploaded && shortBy > 0;
  const canUpload = hasSource && !uploaded && !busy;
  const canGenerate = uploaded && !hasErrors && !busy && !needsCredits;

  return (
    <Panel>
      <PanelHeading
        title={uploaded ? "Cost" : "Estimated cost"}
        action={
          estimate ? (
            <span
              className={cn(
                "inline-flex h-6 items-center rounded-pill px-2.5 text-xs font-medium",
                measured
                  ? "bg-success-soft text-success-ink"
                  : "bg-white text-muted",
              )}
            >
              {measured ? "Measured" : "Estimated"}
            </span>
          ) : null
        }
      />

      {estimate ? (
        <>
          <p className="flex items-baseline gap-2">
            <span className="text-[2.25rem] font-semibold leading-none tabular-nums tracking-[-0.03em] text-ink">
              {formatCredits(estimate.estimate)}
            </span>
            <span className="text-base text-body">
              {pluralise(estimate.estimate, "credit")}
            </span>
          </p>

          <dl className="mt-5 flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
            <Row
              label="Source length"
              value={formatLongDuration(estimate.billableSourceSeconds)}
            />
            <Row
              label="Priced on"
              value={
                estimate.basis === "source_minutes"
                  ? "Source minutes"
                  : "Clip minutes"
              }
            />
            <Row
              label="Held while running"
              value={`${formatCredits(estimate.reservation)} ${pluralise(estimate.reservation, "credit")}`}
            />
            <Row
              label="Your balance"
              value={
                availableCredits === null
                  ? "—"
                  : `${formatCredits(availableCredits)} ${pluralise(availableCredits, "credit")}`
              }
            />
          </dl>

          <p className="mt-4 text-sm leading-relaxed text-body">{verdict}</p>

          {estimate.truncated ? (
            <p className="mt-3 flex items-start gap-1.5 rounded-tile bg-warning-soft p-3 text-sm leading-relaxed text-ink">
              <Alert className="mt-0.5 size-3.5 shrink-0 text-warning" />
              Only the first three hours are processed, and only those are
              billed.
            </p>
          ) : null}

          {needsCredits || shortBeforeUpload ? (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-tile bg-warning-soft p-3 text-sm leading-relaxed text-ink"
            >
              <Alert className="mt-0.5 size-3.5 shrink-0 text-warning" />
              <span>
                {needsCredits
                  ? "This job holds"
                  : "This job is expected to hold"}{" "}
                {formatCredits(estimate.reservation)} credits and you have{" "}
                {formatCredits(availableCredits)}.{" "}
                <Link href="/dashboard/credits#top-up" className="zy-link">
                  Top up {formatCredits(shortBy)} more
                </Link>{" "}
                to start it.
              </span>
            </div>
          ) : null}
        </>
      ) : (
        <div className="rounded-card bg-surface-2 px-4 py-8 text-center">
          <span className="mx-auto flex size-10 items-center justify-center rounded-pill bg-white text-muted">
            <Wallet className="size-4" />
          </span>
          <p className="mt-3 text-base font-medium text-ink">
            {hasSource && !durationKnown
              ? "We need the length first"
              : "Choose a video to see the cost"}
          </p>
          <p className="mx-auto mt-1.5 max-w-[32ch] text-sm leading-relaxed text-body">
            {hasSource && !durationKnown
              ? "Neither your browser nor the server could read the length of this file, so there is nothing to price. Try an MP4 or MOV."
              : "The cost comes from the length of the video, so it appears once you choose one."}
          </p>
        </div>
      )}

      {/* How the number is produced. It sits next to the number itself, but
          closed, so the action underneath stays in view on a laptop screen. */}
      <details className="group mt-5 rounded-card bg-white">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-card px-4 py-3 text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet [&::-webkit-details-marker]:hidden">
          How this is calculated
          <ChevronDown
            aria-hidden="true"
            className="size-4 shrink-0 text-muted transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
          />
        </summary>
        <div className="px-4 pb-4">
          <ul className="flex flex-col gap-1.5 text-sm leading-relaxed text-body">
            <li>
              One credit per started minute of source video, or the clip budget
              at the rate for this file if that is more. Requesting {clips}{" "}
              clips costs the same as requesting one whenever the source is the
              longer side of that comparison.
            </li>
            <li>
              Starting the job holds the estimate plus a buffer of up to{" "}
              {RESERVATION_BUFFER.maxCredits} credits. Held credits are not
              spent.
            </li>
            <li>
              You are charged for what the provider confirms it processed.
              Anything held above that is released straight back.
            </li>
            <li>
              If the job fails or is cancelled, the whole hold is released and
              you are charged nothing.
            </li>
          </ul>
          <Link
            href="/dashboard/credits"
            className="mt-3 inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
          >
            Read the full credit rules
          </Link>
        </div>
      </details>

      {submit.phase === "failed" ? (
        <div
          role="alert"
          className="mt-5 rounded-card border border-error/35 bg-error-soft p-4"
        >
          <p className="flex items-start gap-2 text-base text-ink">
            <Alert className="mt-0.5 size-4 shrink-0 text-error" />
            <span>
              <strong className="font-medium">That didn&apos;t start.</strong>{" "}
              <span className="text-body">{submit.message}</span>
            </span>
          </p>
        </div>
      ) : null}

      {/* One action, so there is never a question about what happens next. */}
      {uploaded ? (
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate}
          className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-control bg-violet text-md font-medium text-white transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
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
            "Generate Clips"
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={onUpload}
          disabled={!canUpload}
          className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-control bg-violet text-md font-medium text-white transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
        >
          {upload.phase === "uploading" || upload.phase === "preparing" ? (
            <>
              <Spinner
                className="size-4 animate-spin motion-reduce:animate-none"
                strokeWidth={2}
              />
              Uploading…
            </>
          ) : upload.phase === "confirming" ? (
            <>
              <Spinner
                className="size-4 animate-spin motion-reduce:animate-none"
                strokeWidth={2}
              />
              Checking…
            </>
          ) : (
            <>
              <Upload className="size-4" />
              Upload video
            </>
          )}
        </button>
      )}

      <p className="mt-2 text-center text-sm text-muted">
        {!hasSource
          ? "Choose a video to continue."
          : !uploaded
            ? "Uploading costs nothing. You see the measured cost before anything is generated."
            : needsCredits
              ? "You need more credits to start this job."
              : hasErrors
                ? "Fix the highlighted settings to continue."
                : estimate
                  ? `${formatCredits(estimate.reservation)} credits will be held when the job starts.`
                  : "The length of this file could not be read, so it cannot be priced."}
      </p>
    </Panel>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-base text-body">{label}</dt>
      <dd className="text-base font-medium tabular-nums text-ink">{value}</dd>
    </div>
  );
}
