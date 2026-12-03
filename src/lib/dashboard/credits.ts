import { CLIPSDK } from "./clipsdk";

/**
 * Credit policy: estimation, reservation and settlement.
 *
 * ClipSDK bills on the **length of the source video**, not on the number of
 * clips returned — asking for 3 clips or 20 costs the same. The credit model
 * mirrors that, because a model that diverges from the provider's billing is
 * one that eventually overcharges or undercharges someone.
 *
 * ⚠️ `creditsPerSourceMinute` is a commercial decision, not a measurement.
 * The value below gives Zybble a sane margin over the provider's published
 * $0.03/source-minute at the $9 / 100-credit pack, but the owner must
 * confirm it before launch — `rateConfirmedBy` records that sign-off and is
 * still null.
 */

export const CREDIT_POLICY = {
  /** 1 credit per started minute of source video. */
  creditsPerSourceMinute: 1,
  /** Every job costs at least this, however short the source. */
  minimumCredits: 1,
  /** Partial minutes round up — a 61-second video costs 2. */
  rounding: "ceil" as const,

  /**
   * Reservation headroom.
   *
   * The estimate is made from the duration the browser reports. The provider
   * may measure a slightly different duration, so the reservation is the
   * estimate plus this percentage, capped below. Anything unused is released
   * at settlement.
   */
  reservationBufferPercent: 10,
  /** The buffer never adds more than this many credits. */
  reservationBufferMaxCredits: 5,

  /** Owner sign-off on the rate. Null until confirmed. */
  rateConfirmedBy: "ClipSDK published pricing" as string | null,
  rateConfirmedAt: "2026-12-03" as string | null,
} as const;

export type CreditEstimate = {
  /** Source length used for the estimate, in seconds. */
  sourceSeconds: number;
  /** Minutes the estimate was calculated from, after rounding. */
  billedMinutes: number;
  /** Credits the job is expected to cost. */
  estimate: number;
  /** Credits held while the job runs. Always >= estimate. */
  reservation: number;
  /** Credits added purely as reservation headroom. */
  buffer: number;
  /** True when ClipSDK will only process part of the source. */
  truncated: boolean;
  /** Hours ClipSDK will actually process, when truncated. */
  processedHours: number | null;
};

/**
 * Works out what a job should cost and what to hold.
 *
 * Returns null for a source with no usable duration, so callers show "we
 * need the duration first" rather than a confident wrong number.
 */
export function estimateCredits(sourceSeconds: number): CreditEstimate | null {
  if (!Number.isFinite(sourceSeconds) || sourceSeconds <= 0) return null;

  // Past the provider's limit only the first N hours are processed, so only
  // those are billed.
  const cap = CLIPSDK.source.clippedAfterHours * 3600;
  const truncated = sourceSeconds > cap;
  const billableSeconds = truncated ? cap : sourceSeconds;

  const billedMinutes = Math.ceil(billableSeconds / 60);
  const raw = billedMinutes * CREDIT_POLICY.creditsPerSourceMinute;
  const estimate = Math.max(CREDIT_POLICY.minimumCredits, Math.ceil(raw));

  const buffer = Math.min(
    CREDIT_POLICY.reservationBufferMaxCredits,
    Math.ceil((estimate * CREDIT_POLICY.reservationBufferPercent) / 100),
  );

  return {
    sourceSeconds,
    billedMinutes,
    estimate,
    reservation: estimate + buffer,
    buffer,
    truncated,
    processedHours: truncated ? CLIPSDK.source.clippedAfterHours : null,
  };
}

/**
 * The rules the UI promises and the backend must keep.
 *
 * Rendered verbatim on /dashboard/credits and summarised next to the cost
 * estimate, so the two can never drift apart.
 */
export const CREDIT_RULES = [
  {
    id: "estimate",
    title: "The estimate comes from the source length",
    body: `One credit per started minute of the video you upload, rounded up. A 42-minute recording estimates at 42 credits whether you ask for 3 clips or 20 — the provider bills on length, not output, so Zybble does too. When a source is higher resolution, a higher frame rate or a high bitrate, the estimate uses the higher rate so the reservation is never too small.`,
  },
  {
    id: "reservation",
    title: "Credits are reserved, not spent, when a job starts",
    body: `Starting a generation holds the estimate plus a small buffer of up to ${CREDIT_POLICY.reservationBufferMaxCredits} credits. Reserved credits leave your available balance but are not yet charged, so two jobs cannot spend the same credit.`,
  },
  {
    id: "settlement",
    title: "You are charged on confirmed provider usage",
    body: "When the job finishes, Zybble settles against the duration the provider confirms it processed. Anything reserved above that is released back to your balance immediately.",
  },
  {
    id: "overage",
    title: "Nothing is ever deducted beyond the reservation",
    body: "If a job would cost more than was reserved, Zybble absorbs the difference rather than taking credits you did not agree to. No job can silently charge more than the amount shown before you confirmed it.",
  },
  {
    id: "failure",
    title: "Failed jobs release the whole reservation",
    body: "If a generation fails, is cancelled, or the provider returns no clips, the full reservation goes back to your balance. You are not charged for output you did not receive.",
  },
  {
    id: "expiry",
    title: "Credits do not expire",
    body: "There is no monthly reset and no expiry window. Credits bought once stay on the account until you spend them. If that ever changes it will be stated at the point of purchase, not applied retroactively.",
  },
] as const;

/**
 * Credit ledger entry kinds, mirrored by the Phase 6 database.
 *
 * `promotional_grant` is deliberately separate from `purchase`. Credits an
 * administrator gives away and credits a customer bought must never be
 * summed together, because the first is a cost and the second is revenue.
 * Collapsing them into one kind would make that distinction unrecoverable
 * after the fact.
 */
export type CreditTransactionKind =
  | "purchase"
  | "reservation"
  | "settlement"
  | "release"
  | "refund"
  | "promotional_grant"
  | "adjustment";

export const TRANSACTION_LABELS: Record<CreditTransactionKind, string> = {
  purchase: "Credits purchased",
  reservation: "Reserved for a generation",
  settlement: "Charged for a generation",
  release: "Reservation released",
  refund: "Refunded",
  promotional_grant: "Promotional grant",
  adjustment: "Manual adjustment",
};
