"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { describeParams } from "@/lib/dashboard/settings-summary";
import { dashboardActions } from "@/lib/dashboard/actions";
import {
  formatBytes,
  formatCredits,
  formatDateTime,
  formatLongDuration,
} from "@/lib/dashboard/format";
import type { Clip, Generation, Query } from "@/lib/dashboard/types";
import { STATUS_META } from "@/lib/dashboard/types";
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
import { ClipCard } from "../Records";
import { GenerationTimeline } from "./GenerationTimeline";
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
}: {
  generationId: string;
  generation: Query<Generation>;
  clips: Query<Clip[]>;
}) {
  return (
    <>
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
        {(data) => <Body data={data} clips={clips} />}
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
    default:
      return failure.retryable
        ? null
        : "Running this again would fail the same way. Fixing the source — a readable container, audible speech, a link that is still reachable — is what changes the outcome.";
  }
}

function Body({ data, clips }: { data: Generation; clips: Query<Clip[]> }) {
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
      </div>

      {/* ---- facts ---- */}
      <div className="flex flex-col gap-5 xl:sticky xl:top-24 xl:self-start">
        <Panel>
          <PanelHeading title="Source" />
          <dl className="flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
            <Row label="File" value={data.sourceVideo.filename} mono />
            <Row
              label="Length"
              value={formatLongDuration(data.sourceVideo.durationSeconds)}
            />
            <Row label="Size" value={formatBytes(data.sourceVideo.sizeBytes)} />
            <Row
              label="Origin"
              value={
                data.sourceVideo.origin === "url"
                  ? "Imported from a link"
                  : "Uploaded file"
              }
            />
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
}: {
  label: string;
  value: string;
  mono?: boolean;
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
        {value}
      </dd>
    </div>
  );
}
