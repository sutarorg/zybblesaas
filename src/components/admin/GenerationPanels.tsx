"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { adminActions } from "@/lib/admin/actions";
import { STATUS_META, STAGE_ORDER } from "@/lib/dashboard/types";
import type {
  AdminAsset,
  AdminGenerationDetail,
  AdminWebhookEvent,
  Query,
} from "@/lib/admin/types";
import {
  formatBytes,
  formatCredits,
  formatDateTime,
  formatLongDuration,
  formatUsd,
} from "@/lib/dashboard/format";
import { ConfirmAction } from "./ConfirmAction";
import {
  KeyList,
  KeyRow,
  StatusPill,
  TableEmptyState,
  type PillTone,
} from "./Primitives";
import { DataTable, type DataTableColumn } from "./DataTable";
import {
  Panel,
  PanelHeading,
  Skeleton,
  SkeletonRows,
  UnavailableState,
} from "@/components/dashboard/Primitives";
import {
  Alert,
  Check,
  Clock,
  ExternalLink,
  Lock,
  Refresh,
  Upload,
} from "@/components/ui/Icons";

/**
 * One provider job, seen from the operator's side.
 *
 * The two panels that matter most are cost and failure: is what we are
 * charging consistent with what we are paying, and if this did not work,
 * what is the safe way to make it work.
 *
 * **Recovery UI is deliberately narrow.** Only two operations are offered,
 * and only because both are safe by construction:
 *
 *  - *Retry* submits an identical job. It cannot modify an existing one, and
 *    it is billed exactly as the original would have been.
 *  - *Reconcile* re-reads the provider's own record and corrects our copy.
 *    It writes only to fields the provider is authoritative for.
 *
 * Two other operations exist in the backend design and are **not** given
 * controls here: replaying a webhook (which can double-process an event if
 * idempotency is wrong) and deleting a stored asset (which breaks a
 * customer's download links). Exposing them in an interface that cannot
 * enforce who may use them would be reckless, so they are documented and
 * left out of the UI until server-side authorization exists.
 */
export function GenerationPanels({
  generationId,
  generation,
  webhooks,
  assets,
}: {
  generationId: string;
  generation: Query<AdminGenerationDetail>;
  webhooks: Query<AdminWebhookEvent[]>;
  assets: Query<AdminAsset[]>;
}) {
  const [pending, setPending] = useState<"retry" | "reconcile" | null>(null);
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const data = generation.state === "ready" ? generation.data : null;
  const retryable = data?.status === "failed" || data?.status === "cancelled";

  const run = async (action: () => Promise<{ status: string; message?: string }>) => {
    const outcome = await action();
    if (outcome.status === "ok") {
      setPending(null);
      setResult(null);
      return;
    }
    setResult({
      tone: outcome.status === "unavailable" ? "warning" : "error",
      message:
        outcome.message ??
        "That did not go through. Nothing was changed and no audit entry was written.",
    });
  };

  return (
    <>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <CostPanel generation={generation} />
          <TimelinePanel generation={generation} />
          <FailurePanel generation={generation} />
          <WebhookPanel webhooks={webhooks} />
          <AssetPanel assets={assets} />
        </div>

        <div className="flex flex-col gap-5 xl:sticky xl:top-24 xl:self-start">
          <ProviderPanel generation={generation} generationId={generationId} />
          <RecoveryPanel
            retryable={retryable}
            onRetry={() => setPending("retry")}
            onReconcile={() => setPending("reconcile")}
            result={result}
          />
          <OutputCopyPanel generation={generation} />
        </div>
      </div>

      <ConfirmAction
        open={pending === "retry"}
        title="Retry this generation?"
        intro={
          <>
            Submits an identical job to the provider. The original is left
            untouched — a retry is a new job, not a modification of an old one.
          </>
        }
        consequences={[
          "A new provider job is created with the same parameters.",
          "Credits are reserved and settled exactly as the original would have been.",
          "The original job keeps its failure record for comparison.",
          "If the source video has since been deleted, the retry cannot run.",
        ]}
        changes={
          data
            ? [
                {
                  label: "Jobs for this source",
                  from: "1",
                  to: "2",
                },
              ]
            : undefined
        }
        typedPhrase={null}
        confirmLabel="Submit retry"
        reasonLabel="Reason for the retry"
        onCancel={() => {
          setPending(null);
          setResult(null);
        }}
        onConfirm={(reason) => run(() => adminActions.retryGeneration(generationId, reason))}
        result={result}
      />

      <ConfirmAction
        open={pending === "reconcile"}
        title="Reconcile against the provider?"
        intro="Re-reads the provider's own record for this job and corrects our copy to match it."
        consequences={[
          "Cost and status are overwritten with the provider's values.",
          "Only fields the provider is authoritative for change.",
          "Credit ledger entries are not altered — use a credit adjustment for those.",
          "The previous values are written to the audit log first.",
        ]}
        typedPhrase={null}
        confirmLabel="Reconcile"
        reasonLabel="Reason for reconciling"
        onCancel={() => {
          setPending(null);
          setResult(null);
        }}
        onConfirm={(reason) =>
          run(() => adminActions.reconcileGeneration(generationId, reason))
        }
        result={result}
      />
    </>
  );
}

/* ------------------------------------------------------------------- cost */

function CostPanel({ generation }: { generation: Query<AdminGenerationDetail> }) {
  const data = generation.state === "ready" ? generation.data : null;

  return (
    <Panel>
      <PanelHeading
        title="Cost"
        description="What was estimated, what the provider confirmed, and what the customer was charged."
      />

      {generation.state === "loading" ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : (
        <KeyList>
          <KeyRow
            label="Estimated cost"
            value={data ? formatUsd(data.estimatedCostUsd) : "—"}
          />
          <KeyRow
            label="Actual billable cost"
            value={data?.actualCostUsd != null ? formatUsd(data.actualCostUsd) : "—"}
          />
          <KeyRow
            label="Billable source minutes"
            value={
              data?.billableMinutes != null
                ? `${data.billableMinutes.toLocaleString()} min`
                : "—"
            }
          />
          <KeyRow
            label="Source length"
            value={formatLongDuration(data?.sourceDurationSeconds ?? null)}
          />
          <KeyRow
            label="Credits reserved"
            value={data ? formatCredits(data.creditsReserved) : "—"}
          />
          <KeyRow
            label="Credits settled"
            value={data?.creditsSettled != null ? formatCredits(data.creditsSettled) : "—"}
          />
        </KeyList>
      )}

      {data && data.actualCostUsd !== null ? (
        <div
          className={cn(
            "mt-4 flex items-start gap-2 rounded-card border p-3.5 text-sm leading-relaxed",
            Math.abs(data.actualCostUsd - data.estimatedCostUsd) > 0.01
              ? "border-warning/40 bg-warning-soft text-ink"
              : "border-success/30 bg-success-soft text-ink",
          )}
        >
          {Math.abs(data.actualCostUsd - data.estimatedCostUsd) > 0.01 ? (
            <Alert className="mt-0.5 size-3.5 shrink-0 text-warning-ink" />
          ) : (
            <Check className="mt-0.5 size-3.5 shrink-0 text-success-ink" />
          )}
          <span>
            {Math.abs(data.actualCostUsd - data.estimatedCostUsd) > 0.01 ? (
              <>
                Actual cost differs from the estimate by{" "}
                <span className="font-medium tabular-nums">
                  {formatUsd(Math.abs(data.actualCostUsd - data.estimatedCostUsd))}
                </span>
                . Zybble absorbs any difference rather than charging the
                customer more than was reserved.
              </>
            ) : (
              <>Actual cost matches the estimate. Nothing to review.</>
            )}
          </span>
        </div>
      ) : null}

      <p className="mt-4 text-sm leading-relaxed text-body">
        Provider cost is what Zybble paid, not a price charged to the customer.
        The customer is billed in credits against the reservation shown above.
      </p>
    </Panel>
  );
}

/* ---------------------------------------------------------------- timeline */

function TimelinePanel({ generation }: { generation: Query<AdminGenerationDetail> }) {
  const data = generation.state === "ready" ? generation.data : null;
  const reached = new Map(
    (data?.timeline ?? []).map((entry) => [entry.status, entry]),
  );
  const currentIndex = data ? STAGE_ORDER.indexOf(data.status) : -1;
  const terminal = data?.status === "failed" || data?.status === "cancelled";

  return (
    <Panel>
      <PanelHeading
        title="Status timeline"
        description="The stages the job reached and when. No percentages — the provider reports stages, not progress."
      />

      {generation.state === "loading" ? (
        <SkeletonRows rows={4} />
      ) : data ? (
        <ol className="flex flex-col">
          {STAGE_ORDER.map((status, index) => {
            const meta = STATUS_META[status];
            const entry = reached.get(status);
            const done = currentIndex > index || data.status === "completed";
            const active = !terminal && currentIndex === index;

            return (
              <li key={status} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border",
                      done && "border-success bg-success text-white",
                      active && "border-violet bg-violet-light text-violet",
                      !done && !active && "border-line bg-white text-muted",
                    )}
                  >
                    {done ? (
                      <Check className="size-3.5" />
                    ) : active ? (
                      <Clock className="size-3.5" />
                    ) : (
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                    )}
                  </span>
                  {index < STAGE_ORDER.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className={cn("w-px flex-1", done ? "bg-success/40" : "bg-line")}
                    />
                  ) : null}
                </div>

                <div className={cn("min-w-0", index < STAGE_ORDER.length - 1 ? "pb-6" : "pb-0")}>
                  <p
                    className={cn(
                      "text-base font-medium",
                      done || active ? "text-ink" : "text-muted",
                    )}
                  >
                    {meta.label}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-body">
                    {entry?.note ?? meta.description}
                  </p>
                  <p className="mt-0.5 text-sm tabular-nums text-muted">
                    {entry ? formatDateTime(entry.enteredAt) : "Not reached"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <UnavailableState
          title="No timeline to show."
          description="Stage history is recorded by the processing service, which is not connected in this build."
          reason={
            generation.state === "unavailable" ? generation.reason : "No record."
          }
        />
      )}
    </Panel>
  );
}

/* ---------------------------------------------------------------- failure */

function FailurePanel({ generation }: { generation: Query<AdminGenerationDetail> }) {
  const data = generation.state === "ready" ? generation.data : null;
  if (!data?.failureCode) return null;

  return (
    <div
      role="alert"
      className="rounded-panel border border-error/30 bg-error-soft p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-error">
          <Alert className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-ink">
            This job did not complete
          </h2>
          <p className="mt-1.5 max-w-[62ch] text-base leading-relaxed text-body">
            {data.failureMessage ?? "The provider did not return a reason."}
          </p>
          <p className="mt-2 text-sm text-muted">
            Provider error code{" "}
            <span className="font-mono text-body">{data.failureCode}</span>
          </p>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-body">
            The credit reservation was released in full. The customer was not
            charged for output they did not receive.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- webhooks */

const WEBHOOK_COLUMNS: DataTableColumn<AdminWebhookEvent>[] = [
  {
    key: "event",
    header: "Event",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="truncate text-ink">{row.eventType}</span>
        <span className="truncate font-mono text-sm text-muted">{row.eventId}</span>
      </span>
    ),
  },
  {
    key: "signature",
    header: "Signature",
    render: (row) => (
      <StatusPill
        tone={
          row.signatureStatus === "verified"
            ? "success"
            : row.signatureStatus === "failed"
              ? "error"
              : row.signatureStatus === "missing"
                ? "warning"
                : "neutral"
        }
      >
        {row.signatureStatus.replace(/_/g, " ")}
      </StatusPill>
    ),
  },
  {
    key: "processing",
    header: "Processing",
    render: (row) => (
      <StatusPill
        tone={
          row.processingStatus === "processed"
            ? "success"
            : row.processingStatus === "failed"
              ? "error"
              : row.processingStatus === "retrying"
                ? "warning"
                : "neutral"
        }
      >
        {row.processingStatus.replace(/_/g, " ")}
      </StatusPill>
    ),
    secondary: true,
  },
  {
    key: "retries",
    header: "Retries",
    align: "right",
    secondary: true,
    render: (row) => row.retryCount.toLocaleString(),
  },
  {
    key: "received",
    header: "Received",
    align: "right",
    render: (row) => formatDateTime(row.receivedAt),
  },
];

function WebhookPanel({ webhooks }: { webhooks: Query<AdminWebhookEvent[]> }) {
  return (
    <Panel padded={false}>
      <div className="p-5 sm:p-6">
        <PanelHeading
          title="Webhook history"
          description="Events the provider sent for this job. Signing secrets are never shown — only whether the signature checked out."
        />
      </div>

      <div className="border-t border-line">
        {webhooks.state === "loading" ? (
          <div className="p-5">
            <SkeletonRows rows={3} />
          </div>
        ) : webhooks.state === "ready" ? (
          <DataTable
            caption="Webhook events for this generation"
            columns={WEBHOOK_COLUMNS}
            rows={webhooks.data}
            rowKey={(row) => row.id}
            empty={
              <TableEmptyState
                title="No webhook events for this job."
                description="Either the provider has not sent one yet, or this job predates webhook delivery."
              />
            }
            noResults={
              <TableEmptyState
                title="No webhook events for this job."
                description="Nothing has been received from the provider for this job."
              />
            }
          />
        ) : (
          <UnavailableState
            title="No webhook history to show."
            description="Incoming provider events are recorded by the webhook service, which is not connected in this build."
            reason={
              webhooks.state === "unavailable" ? webhooks.reason : "No record."
            }
          />
        )}
      </div>
    </Panel>
  );
}

/* ----------------------------------------------------------------- assets */

const ASSET_COLUMNS: DataTableColumn<AdminAsset>[] = [
  {
    key: "kind",
    header: "Asset",
    primary: true,
    render: (row) => (
      <span className="flex flex-col">
        <span className="text-ink capitalize">{row.kind}</span>
        <span className="truncate font-mono text-sm text-muted">{row.storageKey}</span>
      </span>
    ),
  },
  {
    key: "size",
    header: "Size",
    align: "right",
    render: (row) => (row.sizeBytes != null ? formatBytes(row.sizeBytes) : "—"),
    secondary: true,
  },
  {
    key: "type",
    header: "Content type",
    secondary: true,
    render: (row) => <span className="font-mono text-sm">{row.contentType ?? "—"}</span>,
  },
  {
    key: "copy",
    header: "Copy status",
    render: (row) => (
      <StatusPill
        tone={
          row.copyStatus === "copied"
            ? "success"
            : row.copyStatus === "failed"
              ? "error"
              : "neutral"
        }
      >
        {row.copyStatus}
      </StatusPill>
    ),
  },
  {
    key: "checksum",
    header: "Checksum",
    align: "right",
    secondary: true,
    render: (row) =>
      row.checksum ? (
        <span className="font-mono text-xs text-muted">{row.checksum.slice(0, 12)}…</span>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
];

function AssetPanel({ assets }: { assets: Query<AdminAsset[]> }) {
  return (
    <Panel padded={false}>
      <div className="p-5 sm:p-6">
        <PanelHeading
          title="Asset records"
          description="Files in storage for this job, with integrity checksums. Deleting one breaks the customer's download link, so no delete control is offered here."
        />
      </div>

      <div className="border-t border-line">
        {assets.state === "loading" ? (
          <div className="p-5">
            <SkeletonRows rows={3} />
          </div>
        ) : assets.state === "ready" ? (
          <DataTable
            caption="Storage assets for this generation"
            columns={ASSET_COLUMNS}
            rows={assets.data}
            rowKey={(row) => row.id}
            empty={
              <TableEmptyState
                title="No assets recorded."
                description="Assets appear as the source is stored and the outputs are rendered."
              />
            }
            noResults={
              <TableEmptyState
                title="No assets recorded."
                description="Nothing has been written to storage for this job."
              />
            }
          />
        ) : (
          <UnavailableState
            title="No asset records to show."
            description="Storage metadata comes from R2, which is not connected in this build."
            reason={
              assets.state === "unavailable" ? assets.reason : "No record."
            }
          />
        )}
      </div>
    </Panel>
  );
}

/* --------------------------------------------------------------- provider */

function ProviderPanel({
  generation,
  generationId,
}: {
  generation: Query<AdminGenerationDetail>;
  generationId: string;
}) {
  const data = generation.state === "ready" ? generation.data : null;

  return (
    <Panel>
      <PanelHeading
        title="Provider metadata"
        description="What the provider recorded for this job. Reproduced verbatim."
      />
      <KeyList>
        <KeyRow label="Internal id" value={generationId} mono />
        <KeyRow
          label="Provider job id"
          value={data?.providerJobId ?? "—"}
          mono
        />
      </KeyList>

      {data ? (
        Object.keys(data.providerMeta).length > 0 ? (
          <div className="mt-4">
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-muted">
              Provider payload
            </p>
            <dl className="mt-2 flex flex-col divide-y divide-[var(--color-line)] border-y border-line">
              {Object.entries(data.providerMeta).map(([key, value]) => (
                <KeyRow
                  key={key}
                  label={key}
                  value={value === null ? "—" : String(value)}
                  mono
                />
              ))}
            </dl>
          </div>
        ) : (
          <p className="mt-4 rounded-card bg-surface p-3.5 text-sm leading-relaxed text-body">
            No provider payload recorded for this job.
          </p>
        )
      ) : (
        <p className="mt-4 rounded-card bg-surface p-3.5 text-sm leading-relaxed text-body">
          Provider metadata loads from the processing service. It is not
          connected in this build.
        </p>
      )}
    </Panel>
  );
}

/* --------------------------------------------------------------- recovery */

function RecoveryPanel({
  retryable,
  onRetry,
  onReconcile,
  result,
}: {
  retryable: boolean;
  onRetry: () => void;
  onReconcile: () => void;
  result: { tone: "warning" | "error"; message: string } | null;
}) {
  return (
    <Panel>
      <PanelHeading
        title="Recovery actions"
        description="Only operations that are safe by construction are offered here."
      />

      <ul className="flex flex-col gap-2.5">
        <li>
          <button
            type="button"
            onClick={onRetry}
            disabled={!retryable}
            className="flex w-full items-start gap-3 rounded-control border border-line bg-white p-3.5 text-left transition-colors duration-150 hover:border-line-strong hover:bg-surface disabled:pointer-events-none disabled:opacity-45"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-violet-light text-violet">
              <Refresh className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-medium text-ink">
                Retry this job
              </span>
              <span className="mt-0.5 block text-sm leading-relaxed text-body">
                {retryable
                  ? "Submits an identical job. Cannot modify the original."
                  : "Only failed or cancelled jobs can be retried."}
              </span>
            </span>
          </button>
        </li>

        <li>
          <button
            type="button"
            onClick={onReconcile}
            className="flex w-full items-start gap-3 rounded-control border border-line bg-white p-3.5 text-left transition-colors duration-150 hover:border-line-strong hover:bg-surface"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-violet-light text-violet">
              <Upload className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-medium text-ink">
                Reconcile against the provider
              </span>
              <span className="mt-0.5 block text-sm leading-relaxed text-body">
                Corrects cost and status to match the provider&apos;s record.
                Reads before it writes.
              </span>
            </span>
          </button>
        </li>
      </ul>

      {/* Deliberately not controls. */}
      <div className="mt-5 rounded-card border border-dashed border-line-strong p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <Lock className="size-3.5 shrink-0 text-muted" />
          Not offered in this interface
        </p>
        <ul className="mt-2.5 flex flex-col gap-2 text-sm leading-relaxed text-body">
          <li className="flex gap-2">
            <span aria-hidden="true" className="mt-[0.45rem] size-1 shrink-0 rounded-pill bg-muted" />
            <span>
              <strong className="font-medium text-ink">Replaying a webhook</strong>{" "}
              can double-process an event if idempotency is not exact. It
              becomes available once server-side authorization can restrict it
              to the owner role.
            </span>
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true" className="mt-[0.45rem] size-1 shrink-0 rounded-pill bg-muted" />
            <span>
              <strong className="font-medium text-ink">Deleting a stored asset</strong>{" "}
              breaks a customer&apos;s download links. There is no undo, so it
              is gated behind authorization that this phase cannot enforce.
            </span>
          </li>
        </ul>
      </div>

      {result ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-card border border-warning/40 bg-warning-soft p-3.5 text-sm leading-relaxed text-ink"
        >
          <Alert className="mt-0.5 size-3.5 shrink-0 text-warning-ink" />
          {result.message}
        </p>
      ) : null}
    </Panel>
  );
}

/* ---------------------------------------------------------- output copying */

function OutputCopyPanel({ generation }: { generation: Query<AdminGenerationDetail> }) {
  const data = generation.state === "ready" ? generation.data : null;
  const status = data?.outputCopyStatus;

  const tone =
    status === "complete"
      ? "success"
      : status === "failed"
        ? "error"
        : status === "copying"
          ? "info"
          : "neutral";

  return (
    <Panel>
      <PanelHeading
        title="Output copy"
        description="Whether rendered clips have been moved into Zybble's own storage."
      />

      {status ? (
        <StatusPill tone={tone as PillTone} spinner={status === "copying"}>
          {status === "pending"
            ? "Not started"
            : status === "copying"
              ? "Copying"
              : status === "complete"
                ? "Complete"
                : "Copy failed"}
        </StatusPill>
      ) : (
        <p className="text-base text-muted">—</p>
      )}

      <p className="mt-4 text-sm leading-relaxed text-body">
        Clips are rendered by the provider and then copied into Zybble storage
        so they stay available after the provider&apos;s own retention window.
        A copy that fails leaves the clip download unavailable until it is
        retried.
      </p>

      <Link
        href="/admin/clips"
        className="mt-4 inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-violet hover:text-violet-hover"
      >
        Review clip assets
        <ExternalLink className="size-3.5" />
      </Link>
    </Panel>
  );
}
