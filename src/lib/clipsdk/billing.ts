/**
 * ClipSDK pricing and the credit conversion.
 *
 * This is the financially critical module. The rule it encodes is not
 * "charge for the length of the video" — ClipSDK's published pricing is
 * subtler than that, and getting it wrong undercharges real money.
 *
 * ## What ClipSDK actually charges
 *
 * A job costs **whichever is greater** of two figures:
 *
 *   source cost  =  source minutes × $0.03   (every clip included)
 *   clip cost    =  clip minutes   × rate
 *
 * where `rate` is $0.03 per clip minute normally, and **$0.08** when the
 * source's decoded frame exceeds 1920×1080, runs above 60 fps, or averages
 * more than 55 Mb/s for H.264 (20 Mb/s for other codecs). HDR on its own
 * never triggers it.
 *
 * ClipSDK does not return a dollar amount. It returns `pricing.basis`
 * (`source_minutes` or `clip_minutes`) and `pricing.reason`, which is how it
 * decided. So cost is derived from those fields plus this rate table — never
 * from a guessed formula and never from `ceil(source_minutes)` alone.
 *
 * A separate volume rate applies to source minutes past 2,000 in a UTC
 * month ($0.02). Clip minutes have no volume rate.
 *
 * `quality: "high"` multiplies the whole job by 1.5 — source minutes and
 * clip minutes alike — and the provider reports that as
 * `pricing.quality_multiplier` on the finished job.
 *
 * Verified against https://clipsdk.com/pricing/ and
 * https://clipsdk.com/docs/jobs on 3 December 2026. Re-verify before launch;
 * `RATE_TABLE.verifiedOn` records the date so a stale rate is visible.
 */

export const RATE_TABLE = {
  verifiedOn: "3 December 2026",

  /** Per minute of source video. Every clip is included at this rate. */
  sourceMinuteUsd: 0.03,

  /** Per clip minute, for sources within the standard envelope. */
  clipMinuteUsd: 0.03,

  /** Per clip minute for high-resolution, high-frame-rate or high-bitrate sources. */
  elevatedClipMinuteUsd: 0.08,

  /** Source minutes past this in a UTC month bill at the lower rate. */
  volumeThresholdMinutesPerMonth: 2000,
  volumeSourceMinuteUsd: 0.02,

  /** `quality: "high"` bills 1.5× the job's price. */
  highQualityMultiplier: 1.5,

  /**
   * The value of one Zybble credit in provider cost.
   *
   * This is the number the customer-facing model is built on: one credit is
   * one billable processing minute at the baseline rate.
   */
  usdPerCredit: 0.03,
} as const;

/**
 * ClipSDK clips and bills only the first three hours of a longer source.
 *
 * Declared here, before anything that derives a value from it at module
 * load: a constant read before its own declaration is a ReferenceError, not
 * a number.
 */
export const PROVIDER_TRUNCATION_HOURS = 3;
/** Hard limit on source length. */
export const PROVIDER_MAX_DURATION_HOURS = 48;
export const PROVIDER_MAX_BYTES = 5 * 1024 * 1024 * 1024;

export type PricingBasis = "source_minutes" | "clip_minutes";
export type PricingReason =
  | "above_1080p"
  | "above_60fps"
  | "high_bitrate"
  | "volume_floor"
  /** The provider's own free first job. It bills nothing, so neither do we. */
  | "free_video";

export type Quality = "standard" | "high";

/** The multiplier a quality setting applies to the whole job. */
export function qualityMultiplier(quality: Quality): number {
  return quality === "high" ? RATE_TABLE.highQualityMultiplier : 1;
}

export type JobUsage = {
  /** Provider-reported source minutes. Zero on a failed job. */
  sourceMinutes: number;
  /** Number of clips delivered. */
  clips: number;
  /** Total length of all delivered clips, in seconds. */
  outputSeconds: number;
};

export type JobPricing = {
  basis: PricingBasis;
  reason: PricingReason | null;
  /** Reported by the provider on a finished job. 1 unless `quality: "high"`. */
  qualityMultiplier?: number;
};

export type ProviderCost = {
  /** The figure we will be billed, in USD. */
  costUsd: number;
  basis: PricingBasis;
  reason: PricingReason | null;
  /** Whichever quantity the charge is built from. */
  billableUnits: number;
  /** True when the clip-minute branch won and the source was elevated. */
  elevatedRateApplied: boolean;
  /** The multiplier the figure was multiplied by. */
  qualityMultiplier: number;
};

/** Clip minutes in a job, from the provider's total output seconds. */
export function clipMinutes(usage: JobUsage): number {
  return usage.outputSeconds / 60;
}

/**
 * The clip-minute rate for a job.
 *
 * `reason` is ClipSDK's own explanation of why clip minutes applied. When it
 * names a quality cause, the elevated rate applies; `volume_floor` is about
 * the monthly source volume and does not raise the clip rate.
 */
export function clipMinuteRate(reason: PricingReason | null): number {
  return reason === "above_1080p" ||
    reason === "above_60fps" ||
    reason === "high_bitrate"
    ? RATE_TABLE.elevatedClipMinuteUsd
    : RATE_TABLE.clipMinuteUsd;
}

/**
 * What this job costs in provider spend.
 *
 * The provider's `basis` decides which rate table applies. We do not second
 * it: ClipSDK knows how it is billing, and recomputing the comparison here
 * would risk disagreeing with the invoice. What we do instead is calculate
 * the amount from the basis it reports, so a pricing change on their side
 * that also changes `basis` is picked up rather than silently ignored.
 *
 * `sourceMinutesThisUtcMonth` feeds the volume rate. When the caller cannot
 * supply it, the conservative `$0.03` is used — never the discounted rate,
 * because undercharging is unrecoverable once a customer has spent the
 * credits.
 */
export function providerCost(args: {
  usage: JobUsage;
  pricing: JobPricing | null;
  sourceMinutesThisUtcMonth?: number;
  /**
   * Overrides the multiplier the provider reported. Only used where the
   * caller knows the quality it asked for and the job has not reported one.
   */
  qualityMultiplier?: number;
}): ProviderCost {
  const { usage, pricing } = args;
  const multiplier =
    args.qualityMultiplier ?? pricing?.qualityMultiplier ?? 1;

  // A job that returned no usage was not billed.
  if (usage.sourceMinutes <= 0 && usage.outputSeconds <= 0) {
    return {
      costUsd: 0,
      basis: pricing?.basis ?? "source_minutes",
      reason: pricing?.reason ?? null,
      billableUnits: 0,
      elevatedRateApplied: false,
      qualityMultiplier: multiplier,
    };
  }

  // The provider's free first job bills nothing. Charging a customer for a
  // job the provider gave us would be charging for something we did not pay
  // for, which is the one thing this module exists to prevent.
  if (pricing?.reason === "free_video") {
    return {
      costUsd: 0,
      basis: pricing.basis,
      reason: "free_video",
      billableUnits: 0,
      elevatedRateApplied: false,
      qualityMultiplier: multiplier,
    };
  }

  const sourceRate =
    args.sourceMinutesThisUtcMonth !== undefined &&
    args.sourceMinutesThisUtcMonth >=
      RATE_TABLE.volumeThresholdMinutesPerMonth
      ? RATE_TABLE.volumeSourceMinuteUsd
      : RATE_TABLE.sourceMinuteUsd;

  const sourceCost = usage.sourceMinutes * sourceRate;
  const clipRate = clipMinuteRate(pricing?.reason ?? null);
  const clipCost = clipMinutes(usage) * clipRate;

  const basis: PricingBasis = pricing?.basis ?? "source_minutes";

  if (basis === "clip_minutes") {
    return {
      costUsd: round4(clipCost * multiplier),
      basis,
      reason: pricing?.reason ?? null,
      billableUnits: round3(clipMinutes(usage)),
      elevatedRateApplied: clipRate === RATE_TABLE.elevatedClipMinuteUsd,
      qualityMultiplier: multiplier,
    };
  }

  return {
    costUsd: round4(sourceCost * multiplier),
    basis: "source_minutes",
    reason: pricing?.reason ?? null,
    billableUnits: round3(usage.sourceMinutes),
    elevatedRateApplied: false,
    qualityMultiplier: multiplier,
  };
}

/**
 * Converts provider spend into Zybble credits.
 *
 * `ceil` because credits are whole units and a fraction of a credit cannot
 * be charged. The brief's rule is explicit:
 *
 *   billableCredits = ceil(actualProviderCostUSD / 0.03)
 *
 * which is what this does. Rounding up means a customer is never charged
 * less than the provider charged us, and the difference is always under a
 * single credit.
 */
export function costToCredits(costUsd: number): number {
  if (costUsd <= 0) return 0;
  return Math.ceil(costUsd / RATE_TABLE.usdPerCredit);
}

export function costToCreditsFromProvider(args: {
  usage: JobUsage;
  pricing: JobPricing | null;
  sourceMinutesThisUtcMonth?: number;
  qualityMultiplier?: number;
}): { cost: ProviderCost; credits: number } {
  const cost = providerCost(args);
  return { cost, credits: costToCredits(cost.costUsd) };
}

/* --------------------------------------------------------------- estimate */

/**
 * Headroom added to the estimate when a job starts.
 *
 * The estimate is made from a duration measured before the provider has seen
 * the file, and the provider may measure a slightly different one. The buffer
 * means the reservation is never the thing that comes up short; whatever is
 * unused is released at settlement.
 */
export const RESERVATION_BUFFER = {
  percent: 10,
  maxCredits: 5,
} as const;

export type JobEstimate = {
  /** What the job is expected to cost, in credits. */
  estimate: number;
  /** Headroom added to the estimate. */
  buffer: number;
  /** What starting the job holds: estimate + buffer. */
  reservation: number;
  /** Which side of the comparison produced the estimate. */
  basis: PricingBasis;
  /** Credits the source length alone would cost. */
  sourceCredits: number;
  /** Credits the clip budget alone would cost. */
  clipCredits: number;
  /** True when the elevated clip-minute rate was used. */
  elevated: boolean;
  /** True when only the first three hours are processed and billed. */
  truncated: boolean;
  /** Source seconds the estimate was calculated from. */
  billableSourceSeconds: number;
  /** The quality the estimate was made for. */
  quality: Quality;
  /** The multiplier that quality applied. */
  qualityMultiplier: number;
};

/**
 * What a job should cost and what to hold for it.
 *
 * One function, used by the screen that shows the number and by the endpoint
 * that reserves it, so the figure a customer confirms is the figure that is
 * held. It mirrors ClipSDK's own rule — whichever is greater of source cost
 * and clip cost — converted to credits at one credit per $0.03.
 *
 * `elevated` should be true whenever the source may bill at the higher
 * clip-minute rate, including when it has not been measured. Over-estimating
 * costs a customer nothing: the difference is released at settlement.
 */
export function estimateJob(args: {
  durationSeconds: number;
  clipCount: number;
  /** Longest clip requested, in seconds — the budget is clips × this. */
  clipLengthSeconds: number;
  elevated: boolean;
  /** Defaults to standard. `high` multiplies both sides of the comparison. */
  quality?: Quality;
  /**
   * The opening of the video to clip, in seconds, when the job asks for less
   * than all of it. The provider transcribes and bills only that part, so
   * the source side of the comparison is measured on it.
   */
  firstSeconds?: number | null;
}): JobEstimate {
  const cap = PROVIDER_TRUNCATION_HOURS * 3600;
  const truncated = args.durationSeconds > cap;
  const window =
    args.firstSeconds !== null && args.firstSeconds !== undefined
      ? Math.min(args.firstSeconds, cap)
      : cap;
  const billableSourceSeconds = Math.min(args.durationSeconds, window);

  const quality = args.quality ?? "standard";
  const multiplier = qualityMultiplier(quality);

  const sourceCredits =
    (((billableSourceSeconds / 60) * RATE_TABLE.sourceMinuteUsd) /
      RATE_TABLE.usdPerCredit) *
    multiplier;
  const clipRate = args.elevated
    ? RATE_TABLE.elevatedClipMinuteUsd
    : RATE_TABLE.clipMinuteUsd;
  const clipCredits =
    ((((args.clipCount * args.clipLengthSeconds) / 60) * clipRate) /
      RATE_TABLE.usdPerCredit) *
    multiplier;

  const basis: PricingBasis =
    clipCredits > sourceCredits ? "clip_minutes" : "source_minutes";
  const estimate = Math.max(1, Math.ceil(Math.max(sourceCredits, clipCredits)));
  const buffer = Math.min(
    RESERVATION_BUFFER.maxCredits,
    Math.ceil((estimate * RESERVATION_BUFFER.percent) / 100),
  );

  return {
    estimate,
    buffer,
    reservation: estimate + buffer,
    basis,
    sourceCredits,
    clipCredits,
    elevated: args.elevated,
    truncated,
    billableSourceSeconds,
    quality,
    qualityMultiplier: multiplier,
  };
}

/* ---------------------------------------------------------- linked sources */

/**
 * True when a provider pricing reason puts a source's clips at the higher
 * clip-minute rate.
 *
 * A finished job reports why it was priced the way it was, which is the only
 * thing a follow-up job can be priced from: the file is not measured again,
 * and the provider clips the same video.
 */
export function elevatedFromPricingReason(
  reason: string | null | undefined,
): boolean {
  return (
    reason === "above_1080p" ||
    reason === "above_60fps" ||
    reason === "high_bitrate"
  );
}

/**
 * The most a linked video can be billed for: the provider clips a video from
 * its first three hours, so that is as much source as a job can have.
 */
export const LINKED_SOURCE_MAX_SECONDS = PROVIDER_TRUNCATION_HOURS * 3600;

/**
 * What is known about a linked video before the provider fetches it.
 *
 * Nothing: not its length, not its resolution, not its frame rate. So the
 * job is priced as though it were the most expensive kind of source and the
 * longest one the provider will process, and the hold covers that. What the
 * provider actually processes is what the customer is charged.
 */
export function estimateLinkedJob(args: {
  clipCount: number;
  /** Longest clip requested, in seconds — the budget is clips × this. */
  clipLengthSeconds: number;
  quality?: Quality;
  /** The opening of the video to clip, when less than all of it is asked for. */
  firstSeconds?: number | null;
}): JobEstimate {
  return estimateJob({
    durationSeconds: LINKED_SOURCE_MAX_SECONDS,
    clipCount: args.clipCount,
    clipLengthSeconds: args.clipLengthSeconds,
    elevated: true,
    quality: args.quality,
    firstSeconds: args.firstSeconds,
  });
}

/* --------------------------------------------------------------- preflight */

/**
 * MP4 sample-entry fourCCs that mean H.264/AVC.
 *
 * `h264` is included because the name appears in metadata read from WebM and
 * from hand-written probes, but a real MP4 uses one of the `avc` codes.
 */
const H264_CODECS = new Set(["avc1", "avc2", "avc3", "avc4", "h264", "x264"]);

function normaliseCodec(codec: string | null): string {
  return (codec ?? "").toLowerCase().trim();
}

export type SourceCharacteristics = {
  width: number | null;
  height: number | null;
  frameRate: number | null;
  /** Bits per second. */
  bitrate: number | null;
  codec: string | null;
};

export type PreflightVerdict = {
  /** True when the source is inside the standard pricing envelope. */
  standardRate: boolean;
  /** Set when the elevated clip-minute rate will apply. */
  elevatedReason: PricingReason | null;
  /** Longer than ClipSDK processes: only the first 3 hours are billable. */
  willBeTruncated: boolean;
  /** Longer than ClipSDK accepts at all. */
  exceedsProviderLimit: boolean;
  /** Human-readable explanation, shown to the customer before they confirm. */
  explanation: string;
};

/**
 * The verdict for a linked video.
 *
 * A linked video is not measured before it is fetched, so there is no
 * standard envelope to be inside of and no length to be past. The hold is
 * the most the job can cost, and the sentence says so rather than claiming
 * a rate that may not be the one the provider applies.
 */
export function preflightLinkedSource(): PreflightVerdict {
  return {
    standardRate: false,
    elevatedReason: null,
    willBeTruncated: false,
    exceedsProviderLimit: false,
    explanation:
      "A linked video cannot be measured before the processing service fetches it, so the hold covers the most a job can cost: up to three hours, at the higher rate. You are charged only for what is processed, and the rest is released.",
  };
}


/**
 * Decides, before submission, whether this input will bill at the standard
 * or the elevated rate.
 *
 * The brief requires that high-cost inputs are not silently accepted and
 * then billed at a higher rate later. This is the check that makes that
 * true: it reads the source's real characteristics, states which rate will
 * apply and why, and the caller surfaces it before the customer confirms.
 *
 * Characteristics are read from the uploaded file on the server. A browser
 * cannot be trusted to report them — a client that under-reports resolution
 * would get a reservation too small to cover the real bill.
 */
export function preflight(
  characteristics: SourceCharacteristics,
  durationSeconds: number | null,
): PreflightVerdict {
  const reasons: PricingReason[] = [];

  const pixels =
    characteristics.width && characteristics.height
      ? characteristics.width * characteristics.height
      : null;
  if (pixels !== null && pixels > 1920 * 1080) reasons.push("above_1080p");
  if (characteristics.frameRate !== null && characteristics.frameRate > 60)
    reasons.push("above_60fps");

  // 55 Mb/s for H.264, 20 Mb/s for anything else.
  //
  // The codec arrives as an MP4 sample-entry fourCC, where H.264 is written
  // `avc1`/`avc2`/`avc3` — not `h264`, which is only the common name. Testing
  // for the common name alone classified every real H.264 file as "something
  // else" and applied the tighter threshold, over-reserving credits on every
  // ordinary upload. Caught by tests/billing.test.ts.
  const isH264 = H264_CODECS.has(normaliseCodec(characteristics.codec));
  const bitrateCeiling = isH264 ? 55_000_000 : 20_000_000;
  if (characteristics.bitrate !== null && characteristics.bitrate > bitrateCeiling)
    reasons.push("high_bitrate");

  const elevatedReason = reasons[0] ?? null;
  const durationHours =
    durationSeconds === null ? null : durationSeconds / 3600;

  const willBeTruncated =
    durationHours !== null && durationHours > PROVIDER_TRUNCATION_HOURS;
  const exceedsProviderLimit =
    durationHours !== null && durationHours > PROVIDER_MAX_DURATION_HOURS;

  let explanation: string;
  if (exceedsProviderLimit) {
    explanation = `This recording is longer than the ${PROVIDER_MAX_DURATION_HOURS}-hour limit the processing provider accepts.`;
  } else if (elevatedReason) {
    const why = {
      above_1080p: "it is higher resolution than 1920×1080",
      above_60fps: "it runs above 60 frames per second",
      high_bitrate: "its bitrate is above the standard envelope",
      volume_floor: "of where this account sits against its monthly volume",
      free_video: "the provider treated it as a free first job",
    }[elevatedReason];
    explanation =
      `Clips from this source bill at the higher clip-minute rate because ${why}. ` +
      `You will see the cost before anything runs, and you are never charged more than the reservation shown.`;
  } else if (willBeTruncated) {
    explanation =
      `Only the first ${PROVIDER_TRUNCATION_HOURS} hours of a recording are processed, and only those are billed.`;
  } else {
    explanation =
      "This source is within the standard pricing envelope: one rate per minute, with every clip included.";
  }

  return {
    standardRate: elevatedReason === null && !exceedsProviderLimit,
    elevatedReason,
    willBeTruncated,
    exceedsProviderLimit,
    explanation,
  };
}

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}
