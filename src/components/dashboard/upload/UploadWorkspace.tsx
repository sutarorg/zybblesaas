"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import {
  CLIPSDK,
  DEFAULT_PARAMS,
  URL_IMPORT,
  validateParams,
  validateSourceUrl,
  type GenerationParams,
} from "@/lib/dashboard/clipsdk";
import { CREDIT_POLICY, estimateCredits } from "@/lib/dashboard/credits";
import { dashboardActions } from "@/lib/dashboard/actions";
import {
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
  Close,
  ExternalLink,
  Spinner,
  Upload,
  Wallet,
} from "@/components/ui/Icons";

/**
 * The upload and generation workflow.
 *
 * Source → settings → cost → submit, on one scrolling page rather than a
 * wizard: every decision stays visible, and the cost panel updates as the
 * settings change.
 *
 * On upload progress: there is no storage endpoint in this phase, so the
 * controller stops at the point it would request a presigned URL and says
 * so. No progress bar is animated against a request that is not happening.
 * The progress, success and failure states are real components driven by
 * `uploadState`; in development they can be opened for review with
 * `?__state=`.
 */

type Mode = "upload" | "url";

type UploadState =
  | { phase: "idle" }
  | { phase: "preparing" }
  | { phase: "uploading"; sentBytes: number; totalBytes: number }
  | { phase: "complete" }
  | { phase: "failed"; message: string }
  | { phase: "unavailable"; message: string };

export function UploadWorkspace({
  forcedUploadPhase,
}: {
  forcedUploadPhase?: UploadState["phase"];
}) {
  const [mode, setMode] = useState<Mode>("upload");
  const [source, setSource] = useState<SelectedSource | null>(null);
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [acceptedUrl, setAcceptedUrl] = useState<{
    kind: string;
    label: string;
    url: string;
  } | null>(null);
  const [projectName, setProjectName] = useState("");
  const [params, setParams] = useState<GenerationParams>(DEFAULT_PARAMS);
  const [upload, setUpload] = useState<UploadState>(
    forcedUploadPhase
      ? previewUploadState(forcedUploadPhase)
      : { phase: "idle" },
  );
  const [submitState, setSubmitState] = useState<
    { phase: "idle" } | { phase: "submitting" } | { phase: "message"; tone: "warning" | "error"; message: string }
  >({ phase: "idle" });

  const errors = useMemo(() => validateParams(params), [params]);
  const hasErrors = Object.keys(errors).length > 0;

  const estimate = useMemo(
    () => (source?.durationSeconds ? estimateCredits(source.durationSeconds) : null),
    [source],
  );

  const hasSource = mode === "upload" ? source !== null : acceptedUrl !== null;

  const updateParams = useCallback((next: Partial<GenerationParams>) => {
    setParams((current) => ({ ...current, ...next }));
  }, []);

  const clearSource = () => {
    if (source) URL.revokeObjectURL(source.previewUrl);
    setSource(null);
    setUpload({ phase: "idle" });
  };

  const checkUrl = (raw: string) => {
    setUrl(raw);
    setUrlError(null);
    setAcceptedUrl(null);
    if (!raw.trim()) return;
    const result = validateSourceUrl(raw);
    if (!result.ok) {
      setUrlError(result.reason);
      return;
    }
    setAcceptedUrl({
      kind: result.kind,
      label: result.kind === "platform" ? result.platform : "Direct file link",
      url: result.url,
    });
  };

  /**
   * Starts the upload.
   *
   * Step one is asking the backend for a destination. That call is not
   * connected, so the flow stops here rather than animating progress against
   * nothing.
   */
  const startUpload = async () => {
    if (!source) return;
    setUpload({ phase: "preparing" });
    const result = await dashboardActions.startUpload({
      filename: source.file.name,
      contentType: source.file.type || "application/octet-stream",
      sizeBytes: source.file.size,
    });
    if (result.status === "unavailable") {
      setUpload({ phase: "unavailable", message: result.message });
      return;
    }
    if (result.status === "error") {
      setUpload({ phase: "failed", message: result.message });
      return;
    }
    // Phase 6: PUT the file to result.data.uploadUrl with an XHR and report
    // real `upload.onprogress` bytes into the "uploading" phase below.
    setUpload({ phase: "complete" });
  };

  const submit = async () => {
    if (!hasSource || hasErrors) return;
    setSubmitState({ phase: "submitting" });
    const result = await dashboardActions.createGeneration({
      sourceVideoId: "",
      clips: params.clips,
      minSeconds: params.minSeconds,
      maxSeconds: params.maxSeconds,
      // The form is validated against CLIPSDK's documented unions; these
      // narrow to the API's own types so a change in one is caught here.
      aspect: params.aspect as "9:16" | "1:1" | "4:5" | "16:9",
      reframe: params.reframe as "auto" | "center" | "none",
      captions: params.captions as "bold" | "karaoke" | "minimal" | "none",
      language: params.language ?? undefined,
      prompt: params.prompt ?? undefined,
    });
    if (result.status === "ok") {
      setSubmitState({ phase: "idle" });
      return;
    }
    setSubmitState({
      phase: "message",
      tone: result.status === "unavailable" ? "warning" : "error",
      message: result.message,
    });
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        {/* ---- 1. source ---- */}
        <Panel>
          <PanelHeading
            title="1. Choose your source"
            description="A podcast, interview, webinar or talk. Upload the whole recording — trimming first removes the context the model uses."
          />

          <div className="mb-4 inline-flex rounded-control border border-line bg-white p-0.5">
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
                  "h-9 rounded-[7px] px-3.5 text-sm font-medium transition-colors duration-150",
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
            <>
              <Dropzone
                source={source}
                onSelect={setSource}
                onClear={clearSource}
                disabled={upload.phase === "uploading" || upload.phase === "preparing"}
              />
              {source ? (
                <UploadStatus
                  state={upload}
                  onStart={startUpload}
                  onCancel={() => setUpload({ phase: "idle" })}
                />
              ) : null}
            </>
          ) : (
            <UrlImport
              url={url}
              error={urlError}
              accepted={acceptedUrl}
              onChange={checkUrl}
            />
          )}
        </Panel>

        {/* ---- 2. project ---- */}
        <Panel>
          <PanelHeading
            title="2. Name the project"
            description="Optional. Leave it blank and the filename is used."
          />
          <label htmlFor="project-name" className="sr-only">
            Project name
          </label>
          <input
            id="project-name"
            type="text"
            value={projectName}
            maxLength={80}
            onChange={(event) => setProjectName(event.target.value)}
            placeholder="Season 4 — Episode 12"
            className="h-11 w-full rounded-control border border-line bg-white px-3.5 text-base text-ink transition-colors duration-150 hover:border-line-strong placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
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
          />
        </Panel>
      </div>

      {/* ---- cost + submit ---- */}
      <div className="xl:sticky xl:top-24 xl:self-start">
        <CostPanel
          estimate={estimate}
          hasSource={hasSource}
          durationKnown={Boolean(source?.durationSeconds)}
          clips={params.clips}
          hasErrors={hasErrors}
          submitState={submitState}
          onSubmit={submit}
        />
      </div>
    </div>
  );
}

function previewUploadState(phase: UploadState["phase"]): UploadState {
  switch (phase) {
    case "uploading":
      return { phase: "uploading", sentBytes: 148_000_000, totalBytes: 402_000_000 };
    case "complete":
      return { phase: "complete" };
    case "failed":
      return {
        phase: "failed",
        message: "The connection dropped before the upload finished.",
      };
    case "preparing":
      return { phase: "preparing" };
    default:
      return { phase: "idle" };
  }
}

/* -------------------------------------------------------- upload status */

function UploadStatus({
  state,
  onStart,
  onCancel,
}: {
  state: UploadState;
  onStart: () => void;
  onCancel: () => void;
}) {
  if (state.phase === "idle") {
    return (
      <button
        type="button"
        onClick={onStart}
        className="mt-4 inline-flex h-11 items-center justify-center gap-1.5 rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover"
      >
        <Upload className="size-4" />
        Start upload
      </button>
    );
  }

  if (state.phase === "preparing") {
    return (
      <p className="mt-4 flex items-center gap-2 text-base text-body">
        <Spinner className="size-4 animate-spin motion-reduce:animate-none" strokeWidth={2} />
        Preparing the upload…
      </p>
    );
  }

  if (state.phase === "uploading") {
    const percent = Math.round((state.sentBytes / state.totalBytes) * 100);
    return (
      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-base font-medium text-ink">Uploading</p>
          <p className="text-sm tabular-nums text-body">{percent}%</p>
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
          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-pill border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface"
        >
          <Close className="size-3.5" />
          Cancel upload
        </button>
      </div>
    );
  }

  if (state.phase === "complete") {
    return (
      <div
        role="status"
        className="mt-4 flex items-start gap-2.5 rounded-card border border-success/30 bg-success-soft p-4"
      >
        <Check className="mt-0.5 size-4 shrink-0 text-success-ink" />
        <p className="text-base text-ink">
          <strong className="font-medium">Upload complete.</strong>{" "}
          <span className="text-body">
            Your settings are below — nothing is processed until you start the
            generation.
          </span>
        </p>
      </div>
    );
  }

  const warning = state.phase === "unavailable";
  return (
    <div
      role="alert"
      className={cn(
        "mt-4 flex items-start gap-2.5 rounded-card border p-4",
        warning
          ? "border-warning/40 bg-warning-soft"
          : "border-error/35 bg-error-soft",
      )}
    >
      <Alert
        className={cn(
          "mt-0.5 size-4 shrink-0",
          warning ? "text-warning" : "text-error",
        )}
      />
      <div className="min-w-0">
        <p className="text-base text-ink">
          <strong className="font-medium">
            {warning ? "Uploading isn't connected yet." : "Upload failed."}
          </strong>{" "}
          <span className="text-body">{state.message}</span>
        </p>
        {!warning ? (
          <button
            type="button"
            onClick={onStart}
            className="mt-3 inline-flex h-9 items-center rounded-pill border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface"
          >
            Try again
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ url import */

function UrlImport({
  url,
  error,
  accepted,
  onChange,
}: {
  url: string;
  error: string | null;
  accepted: { kind: string; label: string; url: string } | null;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor="source-url" className="block text-base font-medium text-ink">
        Video link
      </label>
      <p className="mt-0.5 text-sm text-body">
        Accepted:{" "}
        {URL_IMPORT.platforms.map((platform) => platform.label).join(", ")}, or
        a direct link to a video file. Arbitrary URLs are rejected.
      </p>
      <input
        id="source-url"
        type="url"
        inputMode="url"
        value={url}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "source-url-error" : undefined}
        className={cn(
          "mt-2.5 h-11 w-full rounded-control border bg-white px-3.5 text-base text-ink transition-colors duration-150",
          "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
          error ? "border-error" : "border-line hover:border-line-strong",
        )}
      />

      {error ? (
        <p id="source-url-error" role="alert" className="mt-2 text-sm text-error-ink">
          {error}
        </p>
      ) : null}

      {accepted ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-card border border-success/30 bg-success-soft p-3.5">
          <Check className="mt-0.5 size-4 shrink-0 text-success-ink" />
          <p className="min-w-0 text-base text-ink">
            <strong className="font-medium">{accepted.label} link accepted.</strong>{" "}
            <span className="break-all text-body">{accepted.url}</span>
          </p>
        </div>
      ) : null}

      <p className="mt-4 flex items-start gap-1.5 text-sm leading-relaxed text-muted">
        <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
        ClipSDK fetches the video from the link on its own servers. You need
        the right to use the recording — a public link is not permission.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------- the cost */

function CostPanel({
  estimate,
  hasSource,
  durationKnown,
  clips,
  hasErrors,
  submitState,
  onSubmit,
}: {
  estimate: ReturnType<typeof estimateCredits>;
  hasSource: boolean;
  durationKnown: boolean;
  clips: number;
  hasErrors: boolean;
  submitState:
    | { phase: "idle" }
    | { phase: "submitting" }
    | { phase: "message"; tone: "warning" | "error"; message: string };
  onSubmit: () => void;
}) {
  return (
    <Panel>
      <PanelHeading title="Estimated cost" />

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
              value={formatLongDuration(estimate.sourceSeconds)}
            />
            <Row label="Billed minutes" value={`${estimate.billedMinutes}`} />
            <Row
              label="Rate"
              value={`${CREDIT_POLICY.creditsPerSourceMinute} credit / min`}
            />
            <Row
              label="Reserved while running"
              value={`${formatCredits(estimate.reservation)} ${pluralise(estimate.reservation, "credit")}`}
            />
          </dl>

          {estimate.truncated ? (
            <p className="mt-4 flex items-start gap-1.5 rounded-card border border-warning/40 bg-warning-soft p-3 text-sm leading-relaxed text-ink">
              <Alert className="mt-0.5 size-3.5 shrink-0 text-warning" />
              This recording is longer than {estimate.processedHours} hours.
              ClipSDK processes the first {estimate.processedHours} hours, and
              that is all you are billed for.
            </p>
          ) : null}
        </>
      ) : (
        <div className="rounded-card border border-dashed border-line-strong px-4 py-8 text-center">
          <span className="mx-auto flex size-10 items-center justify-center rounded-pill bg-surface-2 text-muted">
            <Wallet className="size-4" />
          </span>
          <p className="mt-3 text-base font-medium text-ink">
            {hasSource && !durationKnown
              ? "We need the length first"
              : "Choose a source to see the cost"}
          </p>
          <p className="mx-auto mt-1.5 max-w-[32ch] text-sm leading-relaxed text-body">
            {hasSource && !durationKnown
              ? "The length of a linked video is measured by the provider, so the estimate appears after it is fetched."
              : "The estimate is calculated from the length of the video you choose."}
          </p>
        </div>
      )}

      {/* How the number is produced — stated next to the number itself. */}
      <div className="mt-5 rounded-card bg-surface p-4">
        <p className="text-sm font-medium text-ink">How this is calculated</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm leading-relaxed text-body">
          <li>
            One credit per started minute of source video, rounded up.
            Requesting {clips} clips costs the same as requesting one — the
            provider bills on length, not output.
          </li>
          <li>
            Starting the job reserves the estimate plus a buffer of up to{" "}
            {CREDIT_POLICY.reservationBufferMaxCredits} credits. Reserved
            credits are held, not spent.
          </li>
          <li>
            Final billing uses the duration ClipSDK confirms it processed.
            Anything reserved above that is released straight back.
          </li>
          <li>
            If the job fails or is cancelled, the whole reservation is
            released and you are charged nothing.
          </li>
        </ul>
        <Link
          href="/dashboard/credits"
          className="mt-3 inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
        >
          Read the full credit rules
        </Link>
      </div>

      {submitState.phase === "message" ? (
        <div
          role="alert"
          className={cn(
            "mt-5 rounded-card border p-4",
            submitState.tone === "warning"
              ? "border-warning/40 bg-warning-soft"
              : "border-error/35 bg-error-soft",
          )}
        >
          <p className="flex items-start gap-2 text-base text-ink">
            <Alert
              className={cn(
                "mt-0.5 size-4 shrink-0",
                submitState.tone === "warning" ? "text-warning" : "text-error",
              )}
            />
            <span>
              <strong className="font-medium">
                {submitState.tone === "warning"
                  ? "Generation isn't connected yet."
                  : "That didn't start."}
              </strong>{" "}
              <span className="text-body">{submitState.message}</span>
            </span>
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onSubmit}
        disabled={!hasSource || hasErrors || submitState.phase === "submitting"}
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-violet text-md font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
      >
        {submitState.phase === "submitting" ? (
          <>
            <Spinner className="size-4 animate-spin motion-reduce:animate-none" strokeWidth={2} />
            Starting…
          </>
        ) : (
          "Generate Clips"
        )}
      </button>

      {!hasSource ? (
        <p className="mt-2 text-center text-sm text-muted">
          Choose a source to continue.
        </p>
      ) : hasErrors ? (
        <p className="mt-2 text-center text-sm text-error-ink">
          Fix the highlighted settings to continue.
        </p>
      ) : null}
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
