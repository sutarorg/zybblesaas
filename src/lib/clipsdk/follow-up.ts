/**
 * When an earlier job's video can be clipped again.
 *
 * ClipSDK's `from_job` re-clips "an earlier clips job of this account, under
 * 7 days old", skipping the moments it already clipped. This module is the
 * one place that rule is applied, so the page that offers the action and the
 * endpoint that starts it cannot disagree about whether it is available.
 *
 * Nothing here reads the environment, the network or the database, so the
 * browser can import it too.
 */

/** The provider's own limit, from `from_job` in its OpenAPI document. */
export const FROM_JOB_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * How much of that limit is left unused.
 *
 * A job started a minute before the limit would expire could reach the
 * provider after it. An hour of margin costs a customer one hour of
 * availability in the seventh day and removes the race.
 */
export const FROM_JOB_SAFETY_MARGIN_MS = 60 * 60 * 1000;

export type FollowUp = {
  /** True when a follow-up job can be started on this job's video. */
  available: boolean;
  /** When the provider stops being asked, as an ISO timestamp. Null if never. */
  until: string | null;
  /** Source seconds the provider reported for the earlier job. */
  sourceDurationSeconds: number | null;
  /** True when the earlier job was priced at the higher clip-minute rate. */
  elevated: boolean;
};

/**
 * Whether an earlier job can be followed up, and what to price it from.
 *
 * `jobCreatedAt` is when the *provider* created the earlier job — its own
 * clock is what the limit is measured on — falling back to when we sent it.
 */
export function followUpFor(args: {
  status: string;
  providerJobId: string | null;
  jobCreatedAt: string | null;
  sourceDurationSeconds: number | null;
  elevated: boolean;
  /** Defaults to now. */
  now?: number;
}): FollowUp {
  const now = args.now ?? Date.now();
  const created = args.jobCreatedAt ? Date.parse(args.jobCreatedAt) : NaN;
  const until = Number.isFinite(created)
    ? new Date(created + FROM_JOB_MAX_AGE_MS - FROM_JOB_SAFETY_MARGIN_MS)
    : null;

  return {
    available:
      args.status === "completed" &&
      Boolean(args.providerJobId) &&
      until !== null &&
      until.getTime() > now &&
      args.sourceDurationSeconds !== null &&
      args.sourceDurationSeconds > 0,
    until: until ? until.toISOString() : null,
    sourceDurationSeconds: args.sourceDurationSeconds,
    elevated: args.elevated,
  };
}
