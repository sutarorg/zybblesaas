"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import {
  CLIPSDK,
  currentParams,
  validateParams,
} from "@/lib/dashboard/clipsdk";
import { describeParams } from "@/lib/dashboard/settings-summary";
import { dashboardActions } from "@/lib/dashboard/actions";
import { estimateJob } from "@/lib/clipsdk/billing";
import {
  formatBytes,
  formatCredits,
  formatDateTime,
  formatLongDuration,
} from "@/lib/dashboard/format";
import type { Clip, Generation, Query } from "@/lib/dashboard/types";
import { IN_FLIGHT_STATUSES, STATUS_META } from "@/lib/dashboard/types";
import {
  EmptyState,
  PageHeader,
  Panel,
  PanelHeading,
  Skeleton,
  SkeletonCards,
  StatusBadge,
  UnavailableState,
} from "../Primitives";
import { QueryView } from "../QueryView";
import { AutoRefresh } from "../AutoRefresh";
import { ClipCard } from "../Records";
import { GenerationTimeline } from "./GenerationTimeline";
import { ClipLength } from "../upload/GenerationConfigPanel";
import { RangeField } from "../upload/controls";
import {
  Alert,
  Clip as ClipIcon,
  Close,
  Refresh,
  Spinner,
} from "@/components/ui/Icons";

export function GenerationDetail({
  generationId,
  generation,
  clips,
  availableCredits,
}: {
  generationId: string;
  generation: Query<Generation>;
  clips: Query<Clip[]>;
  /** The customer's balance, or null when it could not be read. */
  availableCredits: number | null;
}) {
  // A job that is still moving updates the page by itself. One that has
  // finished is left alone.
  const inFlight =
    generation.state === "ready" &&
    IN_FLIGHT_STATUSES.includes(generation.data.status);

  return (
    <>
      {inFlight ? <AutoRefresh /> : null}
      {generation.state === "loading" ? (
        <div className="mb-7">
          <Skeleton className="h-9 w-72" />
          <Skeleton className="mt-3 h-4 w-52" />
        </div>
      ) : (
        <PageHeader
          title={
            generation.state === "ready"
              ? generation.data.sourceVideo.filename
              : "Generation"
          }
          description={
            generation.state === "ready"
              ? `${generation.data.projectName} · started ${formatDateTime(generation.data.createdAt)}`
              : `Reference ${generationId}`
          }
        />
      )}

      <QueryView
        query={generation}
        loading={<LoadingBody />}
        empty={
          <UnavailableState
            title="This generation isn't available."
            description="It may have been deleted, or it belongs to another account."
            reason="No account data is connected in this build, so no job can be loaded."
            primary={{ label: "Back to generations", href: "/dashboard/generations" }}
          />
        }
      >
        {(data) => (
          <Body data={data} clips={clips} availableCredits={availableCredits} />
        )}
      </QueryView>
    </>
  );
}

function LoadingBody() {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        <Panel>
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-5 h-40 w-full" />
        </Panel>
        <Panel>
          <Skeleton className="h-5 w-28" />
          <SkeletonCards count={5} />
        </Panel>
      </div>
      <Panel>
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-5 h-56 w-full" />
      </Panel>
    </div>
  );
}

/** Failure codes Zybble writes itself, for a job the provider never ran. */
const ZYBBLE_FAILURE_CODES = new Set([
  "NOT_STARTED",
  "NOT_ACCEPTED",
  "PROVIDER_UNAVAILABLE",
  "FOLLOW_UP_REFUSED",
]);

/**
 * What to do about a failure, by its code.
 *
 * The default advice — fix the source — is right when the provider could not
 * use the video. It is wrong for a job that never reached the provider, where
 * the source was never looked at, and for one the provider would not accept
 * as configured, where the source is not the thing to change.
 */
function adviceFor(failure: NonNullable<Generation["failure"]>): string | null {
  switch (failure.code) {
    case "NOT_STARTED":
      return "Nothing was wrong with your video — this job never reached the processing service. Upload it again to start a new one; if it keeps happening, support can see why.";
    case "NOT_ACCEPTED":
      return "The processing service would not accept the settings this job was sent with. Starting it again with different settings is what changes the outcome.";
    case "PROVIDER_UNAVAILABLE":
      return "This is on our side, not yours: nothing was wrong with the video or the settings, and nothing was charged. Try again in a little while; support can see why if it keeps happening.";
    case "FOLLOW_UP_REFUSED":
      return "The processing service keeps a job's video for seven days. Past that, the earlier job cannot be clipped again — and a new job from your own file always works.";
    default:
      return failure.retryable
        ? null
        : "Running this again would fail the same way. Fixing the source — a readable container, audible speech, a link that is still reachable — is what changes the outcome.";
  }
}

function Body({
  data,
  clips,
  availableCredits,
}: {
  data: Generation;
  clips: Query<Clip[]>;
  availableCredits: number | null;
}) {
  const [action, setAction] = useState<
    | { phase: "idle" }
    | { phase: "busy"; kind: "cancel" | "retry" }
    | { phase: "message"; tone: "warning" | "error"; message: string }
  >({ phase: "idle" });

  const running =
    data.status === "pending" ||
    data.status === "queued" ||
    data.status === "processing" ||
    data.status === "copying";

  const run = async (kind: "cancel" | "retry") => {
    setAction({ phase: "busy", kind });
    const outcome =
      kind === "cancel"
        ? await dashboardActions.cancelGeneration()
        : await dashboardActions.retryGeneration();
    if (outcome.status === "ok") {
      setAction({ phase: "idle" });
      return;
    }
    setAction({
      phase: "message",
      tone: outcome.status === "unavailable" ? "warning" : "error",
      message: outcome.message,
    });
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        {/* ---- failure first: it is the only thing that matters ---- */}
        {data.status === "failed" && data.failure ? (
          <div
            role="alert"
            className="rounded-tile bg-error-soft p-5 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-white text-error">
                <Alert className="size-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-ink">
                  This generation failed
                </h2>
                <p className="mt-1.5 max-w-[62ch] text-base leading-relaxed text-body">
                  {data.failure.message}
                </p>
                <p className="mt-2 text-sm text-muted">
                  {ZYBBLE_FAILURE_CODES.has(data.failure.code)
                    ? "Reason"
                    : "Provider code"}{" "}
                  <span className="font-mono text-body">
                    {data.failure.code}
                  </span>{" "}
                  · {formatCredits(data.creditsReserved)} reserved credits were
                  released, and you were charged nothing.
                </p>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  {data.failure.retryable ? (
                    <button
                      type="button"
                      onClick={() => run("retry")}
                      disabled={action.phase === "busy"}
                      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
                    >
                      {action.phase === "busy" && action.kind === "retry" ? (
                        <Spinner
                          className="size-4 animate-spin motion-reduce:animate-none"
                          strokeWidth={2}
                        />
                      ) : (
                        <Refresh className="size-4" />
                      )}
                      Run it again
                    </button>
                  ) : null}
                  {data.failure.code === "FOLLOW_UP_REFUSED" ? (
                    <Link
                      href="/dashboard/projects/new"
                      className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                    >
                      Start a new job
                    </Link>
                  ) : null}
                  <Link
                    href="/contact"
                    className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                  >
                    Contact support
                  </Link>
                </div>

                {adviceFor(data.failure) ? (
                  <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-body">
                    {adviceFor(data.failure)}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {/* ---- timeline ---- */}
        <Panel>
          <PanelHeading
            title="Processing"
            description="The stages this job reached, with the time it reached them. No estimated percentages — the provider reports stages, not progress."
            action={<StatusBadge status={data.status} />}
          />
          <GenerationTimeline generation={data} />

          {running ? (
            <div className="mt-6 border-t border-line pt-5">
              <button
                type="button"
                onClick={() => run("cancel")}
                disabled={action.phase === "busy"}
                className="inline-flex h-10 items-center gap-1.5 rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface disabled:pointer-events-none disabled:opacity-50"
              >
                {action.phase === "busy" && action.kind === "cancel" ? (
                  <Spinner
                    className="size-4 animate-spin motion-reduce:animate-none"
                    strokeWidth={2}
                  />
                ) : (
                  <Close className="size-3.5" />
                )}
                Cancel generation
              </button>
              <p className="mt-2 text-sm text-body">
                Cancelling releases the full reservation of{" "}
                {formatCredits(data.creditsReserved)} credits.
              </p>
            </div>
          ) : null}

          {action.phase === "message" ? (
            <p
              role="alert"
              className={cn(
                "mt-5 rounded-card border p-3.5 text-sm leading-relaxed text-ink",
                action.tone === "warning"
                  ? "border-warning/40 bg-warning-soft"
                  : "border-error/35 bg-error-soft",
              )}
            >
              {action.message}
            </p>
          ) : null}
        </Panel>

        {/* ---- clips ---- */}
        <Panel>
          <PanelHeading
            title="Clips from this job"
            description={`${data.clipCount} returned.`}
          />
          <QueryView
            query={clips}
            loading={<SkeletonCards count={5} />}
            empty={
              <EmptyState
                icon={<ClipIcon className="size-6" />}
                title={
                  data.status === "completed"
                    ? "This job returned no clips."
                    : "No clips yet."
                }
                description={
                  data.status === "completed"
                    ? "ClipSDK found no moments that met the length and quality bounds you set. Widening the duration range usually helps."
                    : "Clips appear here as soon as the job finishes rendering them."
                }
                tone="inset"
              />
            }
          >
            {(rows) => (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {rows.map((clip) => (
                  <ClipCard key={clip.id} clip={clip} />
                ))}
              </div>
            )}
          </QueryView>
        </Panel>

        {data.followUp.available ? (
          <MoreClips generation={data} availableCredits={availableCredits} />
        ) : null}
      </div>

      {/* ---- facts ---- */}
      <div className="flex flex-col gap-5 xl:sticky xl:top-24 xl:self-start">
        <Panel>
          <PanelHeading title="Source" />
          <dl className="flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
            <Row label="File" value={data.sourceVideo.filename} mono />
            <Row
              label="Length"
              value={formatLongDuration(
                data.sourceVideo.durationSeconds ??
                  data.followUp.sourceDurationSeconds,
              )}
            />
            <Row
              label="Size"
              value={
                data.sourceVideo.sizeBytes === null
                  ? "Not known until it is fetched"
                  : formatBytes(data.sourceVideo.sizeBytes)
              }
            />
            <Row
              label="Origin"
              value={
                data.sourceVideo.origin === "url"
                  ? "Imported from a link"
                  : "Uploaded file"
              }
            />
            {data.sourceVideo.sourceUrl ? (
              <Row label="Link" value={data.sourceVideo.sourceUrl} mono />
            ) : null}
            {data.fromGenerationId ? (
              <Row
                label="Video"
                value="Re-used from an earlier job"
                href={`/dashboard/generations/${data.fromGenerationId}`}
              />
            ) : null}
            <Row label="Project" value={data.projectName} />
          </dl>
          <Link
            href={`/dashboard/projects/${data.projectId}`}
            className="mt-4 inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
          >
            Open project
          </Link>
        </Panel>

        <Panel>
          <PanelHeading
            title="Settings used"
            description="Exactly what was sent to the provider."
          />
          <dl className="flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
            {describeParams(data.params).map((row) => (
              <Row key={row.label} label={row.label} value={row.value} />
            ))}
          </dl>
        </Panel>

        <Panel>
          <PanelHeading title="Credits" />
          <dl className="flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
            <Row
              label="Reserved at start"
              value={`${formatCredits(data.creditsReserved)}`}
            />
            <Row
              label="Actually charged"
              value={
                data.creditsCharged === null
                  ? "Not settled yet"
                  : formatCredits(data.creditsCharged)
              }
            />
            <Row
              label="Released back"
              value={
                data.creditsCharged === null
                  ? "—"
                  : formatCredits(
                      Math.max(0, data.creditsReserved - data.creditsCharged),
                    )
              }
            />
            <Row
              label="Completed"
              value={
                data.completedAt ? formatDateTime(data.completedAt) : "—"
              }
            />
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-body">
            {data.creditsCharged === null
              ? `${STATUS_META[data.status].description} Nothing is deducted until the provider confirms the duration it processed.`
              : "Charged on the duration ClipSDK confirmed it processed. Anything held above that was released automatically."}
          </p>
          <Link
            href="/dashboard/credits"
            className="mt-3 inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
          >
            Credit rules and history
          </Link>
        </Panel>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono = false,
  href,
}: {
  label: string;
  value: string;
  mono?: boolean;
  /** Turns the value into a link, for a value that names another record. */
  href?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-base text-body">{label}</dt>
      <dd
        className={cn(
          "min-w-0 break-words text-right text-base font-medium text-ink",
          mono && "font-mono text-sm",
        )}
      >
        {href ? (
          <Link href={href} className="text-violet hover:text-violet-hover">
            {value}
          </Link>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

/* ----------------------------------------------------------- more clips */

/**
 * More clips from the video of a finished job.
 *
 * The processing service keeps a job's video for seven days and will clip it
 * again, skipping the moments that job already clipped — so the video is not
 * sent again and the new clips are new moments rather than the same ones a
 * second time.
 *
 * Only the count and the lengths are asked for. Everything else is the
 * earlier job's, and the figure shown comes from the same function the
 * server reserves with, priced on what the provider reported for that job.
 */
function MoreClips({
  generation,
  availableCredits,
}: {
  generation: Generation;
  availableCredits: number | null;
}) {
  const router = useRouter();
  const [clips, setClips] = useState(generation.params.clips);
  const [minSeconds, setMinSeconds] = useState(generation.params.minSeconds);
  const [maxSeconds, setMaxSeconds] = useState(generation.params.maxSeconds);
  const [state, setState] = useState<
    | { phase: "idle" }
    | { phase: "starting" }
    | { phase: "failed"; message: string }
  >({ phase: "idle" });

  // The current settings only: a job stored before the headline and quality
  // controls were removed carries those keys, and the schema for a new job
  // refuses them.
  const params = useMemo(
    () => ({ ...currentParams(generation.params), clips, minSeconds, maxSeconds }),
    [generation.params, clips, minSeconds, maxSeconds],
  );
  // The same schema the upload form uses. The controls cannot produce a
  // value outside it, so this is a net rather than a gate.
  const errors = useMemo(() => validateParams(params), [params]);
  const firstError = Object.values(errors)[0] ?? null;

  const estimate = useMemo(
    () =>
      estimateJob({
        durationSeconds: generation.followUp.sourceDurationSeconds as number,
        clipCount: clips,
        clipLengthSeconds: maxSeconds,
        elevated: generation.followUp.elevated,
        firstSeconds: generation.params.firstSeconds,
      }),
    [generation, clips, maxSeconds],
  );

  const shortBy =
    availableCredits !== null ? estimate.reservation - availableCredits : 0;
  const starting = state.phase === "starting";

  const start = async () => {
    if (firstError || starting) return;
    setState({ phase: "starting" });
    const started = await dashboardActions.createMoreClips({
      generationId: generation.id,
      clips,
      minSeconds,
      maxSeconds,
    });
    if (started.status === "ok") {
      router.push(`/dashboard/generations/${started.data.generationId}`);
      return;
    }
    setState({ phase: "failed", message: started.message });
  };

  return (
    <Panel>
      <PanelHeading
        title="Make more clips"
        description="Cut new moments from the same video. The processing service still has it, and skips the moments this job already clipped."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <RangeField
          label="How many"
          value={clips}
          min={CLIPSDK.clips.min}
          max={CLIPSDK.clips.max}
          step={1}
          onChange={setClips}
          format={(value) => `Up to ${value}`}
          minLabel={`${CLIPSDK.clips.min}`}
          maxLabel={`${CLIPSDK.clips.max}`}
          disabled={starting}
        />
        <ClipLength
          min={minSeconds}
          max={maxSeconds}
          onChange={(min, max) => {
            setMinSeconds(min);
            setMaxSeconds(max);
          }}
          disabled={starting}
          error={errors.minSeconds ?? errors.maxSeconds}
        />
      </div>

      <p className="mt-5 text-sm leading-relaxed text-body">
        Everything else — framing, captions, language and focus — stays as it
        was
        {generation.params.firstSeconds !== null
          ? `, and so does the part of the video used: the first ${formatLongDuration(
              generation.params.firstSeconds,
            )}`
          : ""}
        .
      </p>

      <div className="mt-5 border-t border-line pt-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-base text-ink">
              This job holds{" "}
              <span className="font-medium tabular-nums">
                {formatCredits(estimate.reservation)}
              </span>{" "}
              {estimate.reservation === 1 ? "credit" : "credits"}.
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-body">
              {availableCredits === null
                ? "You are charged only for what the provider processes; anything held above that is released."
                : shortBy > 0
                  ? `You have ${formatCredits(availableCredits)}. Top up ${formatCredits(shortBy)} more to start it.`
                  : `You have ${formatCredits(availableCredits)}. You are charged only for what the provider processes.`}
            </p>
          </div>
          <button
            type="button"
            onClick={start}
            disabled={Boolean(firstError) || starting || shortBy > 0}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:pointer-events-none disabled:opacity-50"
          >
            {starting ? (
              <Spinner
                className="size-4 animate-spin motion-reduce:animate-none"
                strokeWidth={2}
              />
            ) : null}
            {starting ? "Starting…" : "Make more clips"}
          </button>
        </div>

        {shortBy > 0 ? (
          <Link
            href="/dashboard/credits#top-up"
            className="mt-3 inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
          >
            Top up credits
          </Link>
        ) : null}

        {firstError ? (
          <p role="alert" className="mt-3 text-sm text-error-ink">
            {firstError}
          </p>
        ) : null}

        {state.phase === "failed" ? (
          <p role="alert" className="mt-3 text-sm leading-relaxed text-error-ink">
            {state.message}
          </p>
        ) : null}

        {generation.followUp.until ? (
          <p className="mt-3 text-sm text-muted">
            Available until {formatDateTime(generation.followUp.until)}. A
            failed job is free.
          </p>
        ) : null}
      </div>
    </Panel>
  );
}
