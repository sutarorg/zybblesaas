import { RESERVATION_BUFFER } from "@/lib/clipsdk/billing";

/**
 * Credit policy: estimation, reservation and settlement.
 *
 * A job costs the greater of two figures, which is what ClipSDK charges: one
 * credit for each started minute of source, and the total minutes of the
 * clips the job returns. Inside the standard envelope both are one credit
 * per minute, so the number of clips only matters when the clips add up to
 * more than the source. A source above 1920×1080, above 60 fps or at a high
 * bitrate bills clip minutes at the higher rate. `estimateJob` in
 * `@/lib/clipsdk/billing` is the one implementation; the wording here follows
 * it, because a model that diverges from the provider's billing is one that
 * eventually overcharges or undercharges someone.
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
  reservationBufferPercent: RESERVATION_BUFFER.percent,
  /** The buffer never adds more than this many credits. */
  reservationBufferMaxCredits: RESERVATION_BUFFER.maxCredits,

  /** Owner sign-off on the rate. Null until confirmed. */
  rateConfirmedBy: "ClipSDK published pricing" as string | null,
  rateConfirmedAt: "2026-12-03" as string | null,
} as const;

/**
 * The estimate a customer sees before a job starts, and the amount held
 * while it runs, both come from `estimateJob` in `@/lib/clipsdk/billing` —
 * the same function the endpoint that reserves the credits calls. This
 * module keeps only the published policy and the wording of the rules.
 */

/**
 * The rules the UI promises and the backend must keep.
 *
 * Rendered verbatim on /dashboard/credits and summarised next to the cost
 * estimate, so the two can never drift apart.
 */
export const CREDIT_RULES = [
  {
    id: "estimate",
    title: "The estimate is the source minutes or the clip minutes, whichever is greater",
    body: `One credit per started minute of the video you upload, rounded up, or the total minutes of the clips the job returns — whichever is greater. A 42-minute recording estimates at 42 credits when the clips could add up to no more than 42 minutes, which 20 clips of up to 90 seconds do not; a shorter recording with a larger clip budget estimates at the budget. When a source is higher resolution, a higher frame rate or a high bitrate, clip minutes are estimated at the higher rate so the reservation is never too small.`,
  },
  {
    id: "reservation",
    title: "Credits are reserved, not spent, when a job starts",
    body: `Starting a generation holds the estimate plus a small buffer of up to ${CREDIT_POLICY.reservationBufferMaxCredits} credits. Reserved credits leave your available balance but are not yet charged, so two jobs cannot spend the same credit.`,
  },
  {
    id: "settlement",
    title: "You are charged on confirmed provider usage",
    body: "When the job finishes, Zybble settles against what the provider confirms: the minutes it processed, or the minutes of clips it returned, on whichever basis the provider reports. Anything reserved above that is released back to your balance immediately.",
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
