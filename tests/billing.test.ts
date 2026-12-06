import { describe, expect, it } from "vitest";
import {
  RATE_TABLE,
  clipMinutes,
  clipMinuteRate,
  costToCredits,
  elevatedFromPricingReason,
  estimateJob,
  estimateLinkedJob,
  preflight,
  preflightLinkedSource,
  providerCost,
  qualityMultiplier,
  type JobUsage,
} from "@/lib/clipsdk/billing";

/**
 * The billing arithmetic.
 *
 * These are the tests that protect money. ClipSDK charges whichever is
 * greater of source cost and clip cost, at two different rates, and the
 * provider does not return a dollar amount — so the calculation is ours to
 * get right and worth testing exhaustively.
 */

const usage = (over: Partial<JobUsage> = {}): JobUsage => ({
  sourceMinutes: 58.1,
  clips: 6,
  outputSeconds: 240,
  ...over,
});

describe("provider cost", () => {
  it("charges by source minutes when the provider says that is the basis", () => {
    const cost = providerCost({
      usage: usage(),
      pricing: { basis: "source_minutes", reason: null },
    });
    expect(cost.basis).toBe("source_minutes");
    expect(cost.costUsd).toBeCloseTo(58.1 * 0.03, 4);
  });

  it("charges by clip minutes when the provider says clip minutes applied", () => {
    const cost = providerCost({
      usage: usage({ outputSeconds: 300 }), // 5 clip minutes
      pricing: { basis: "clip_minutes", reason: "volume_floor" },
    });
    expect(cost.costUsd).toBeCloseTo(5 * 0.03, 4);
  });

  it("applies the elevated rate for a source above 1080p", () => {
    const cost = providerCost({
      usage: usage({ outputSeconds: 300 }),
      pricing: { basis: "clip_minutes", reason: "above_1080p" },
    });
    expect(cost.costUsd).toBeCloseTo(5 * 0.08, 4);
    expect(cost.elevatedRateApplied).toBe(true);
  });

  it("applies the elevated rate above 60 fps", () => {
    expect(clipMinuteRate("above_60fps")).toBe(RATE_TABLE.elevatedClipMinuteUsd);
    expect(clipMinuteRate("high_bitrate")).toBe(RATE_TABLE.elevatedClipMinuteUsd);
  });

  it("does not raise the clip rate for volume_floor", () => {
    // The monthly volume rate lowers the SOURCE price. It does not change
    // what a clip minute costs.
    expect(clipMinuteRate("volume_floor")).toBe(RATE_TABLE.clipMinuteUsd);
    expect(clipMinuteRate(null)).toBe(RATE_TABLE.clipMinuteUsd);
  });

  it("returns zero cost for a job with no usage", () => {
    // A failed job is billed at nothing.
    const cost = providerCost({
      usage: usage({ sourceMinutes: 0, outputSeconds: 0 }),
      pricing: null,
    });
    expect(cost.costUsd).toBe(0);
    expect(costToCredits(cost.costUsd)).toBe(0);
  });

  it("applies the volume rate past 2,000 source minutes in a month", () => {
    const over = providerCost({
      usage: usage({ sourceMinutes: 100 }),
      pricing: { basis: "source_minutes", reason: null },
      sourceMinutesThisUtcMonth: 2500,
    });
    expect(over.costUsd).toBeCloseTo(100 * 0.02, 4);

    const under = providerCost({
      usage: usage({ sourceMinutes: 100 }),
      pricing: { basis: "source_minutes", reason: null },
      sourceMinutesThisUtcMonth: 500,
    });
    expect(under.costUsd).toBeCloseTo(100 * 0.03, 4);
  });

  it("uses the standard rate when the month-to-date is unknown", () => {
    // Undercharging is unrecoverable once credits are spent, so an unknown
    // month-to-date is priced at the higher rate.
    const cost = providerCost({
      usage: usage({ sourceMinutes: 100 }),
      pricing: { basis: "source_minutes", reason: null },
    });
    expect(cost.costUsd).toBeCloseTo(100 * 0.03, 4);
  });

  it("counts clip minutes from output seconds", () => {
    expect(clipMinutes(usage({ outputSeconds: 90 }))).toBeCloseTo(1.5, 5);
    expect(clipMinutes(usage({ outputSeconds: 0 }))).toBe(0);
  });
});

describe("credits conversion", () => {
  it("rounds up to whole credits", () => {
    expect(costToCredits(0.03)).toBe(1);
    expect(costToCredits(0.031)).toBe(2);
    expect(costToCredits(0.06)).toBe(2);
    expect(costToCredits(0.061)).toBe(3);
  });

  it("never returns a negative credit count", () => {
    expect(costToCredits(-1)).toBe(0);
    expect(costToCredits(0)).toBe(0);
  });

  it("converts a real job to a sensible credit count", () => {
    // 58.1 minutes at $0.03 = $1.743 → 59 credits
    const cost = providerCost({
      usage: usage(),
      pricing: { basis: "source_minutes", reason: null },
    });
    expect(costToCredits(cost.costUsd)).toBe(59);
  });
});

describe("preflight", () => {
  const clean = {
    width: 1920,
    height: 1080,
    frameRate: 30,
    bitrate: 10_000_000,
    codec: "avc1",
  };

  it("finds a standard source to be within the envelope", () => {
    const verdict = preflight(clean, 1800);
    expect(verdict.standardRate).toBe(true);
    expect(verdict.elevatedReason).toBeNull();
  });

  it("flags a source above 1920x1080", () => {
    const verdict = preflight(
      { ...clean, width: 3840, height: 2160 },
      1800,
    );
    expect(verdict.standardRate).toBe(false);
    expect(verdict.elevatedReason).toBe("above_1080p");
    expect(verdict.explanation).toContain("higher resolution");
  });

  it("flags a source above 60 fps", () => {
    const verdict = preflight({ ...clean, frameRate: 120 }, 1800);
    expect(verdict.elevatedReason).toBe("above_60fps");
  });

  it("flags high bitrate for H.264 above 55 Mb/s", () => {
    const verdict = preflight({ ...clean, bitrate: 60_000_000 }, 1800);
    expect(verdict.elevatedReason).toBe("high_bitrate");
  });

  it("applies the tighter bitrate threshold to other codecs", () => {
    // 20 Mb/s for anything that is not H.264.
    const verdict = preflight(
      { ...clean, codec: "hvc1", bitrate: 30_000_000 },
      1800,
    );
    expect(verdict.elevatedReason).toBe("high_bitrate");

    const h264 = preflight({ ...clean, codec: "avc1", bitrate: 30_000_000 }, 1800);
    expect(h264.elevatedReason).toBeNull();
  });

  it("says a long recording will be truncated", () => {
    const verdict = preflight(clean, 4 * 3600);
    expect(verdict.willBeTruncated).toBe(true);
  });

  it("rejects a source past the provider's hard limit", () => {
    const verdict = preflight(clean, 50 * 3600);
    expect(verdict.exceedsProviderLimit).toBe(true);
  });

  it("accepts unknown characteristics without claiming standard pricing", () => {
    // Nothing was measured, so nothing is promised.
    const verdict = preflight(
      { width: null, height: null, frameRate: null, bitrate: null, codec: null },
      1800,
    );
    expect(verdict.standardRate).toBe(true);
    expect(verdict.elevatedReason).toBeNull();
    expect(verdict.explanation).toBeTruthy();
  });
});

describe("the estimate shown before a job", () => {
  it("prices a standard source by its length, however many clips are asked for", () => {
    const three = estimateJob({
      durationSeconds: 42 * 60,
      clipCount: 3,
      clipLengthSeconds: 60,
      elevated: false,
    });
    const twenty = estimateJob({
      durationSeconds: 42 * 60,
      clipCount: 20,
      clipLengthSeconds: 60,
      elevated: false,
    });

    expect(three.basis).toBe("source_minutes");
    expect(three.estimate).toBe(42);
    expect(twenty.estimate).toBe(42);
  });

  it("holds the estimate plus the buffer, capped at five credits", () => {
    const long = estimateJob({
      durationSeconds: 42 * 60,
      clipCount: 5,
      clipLengthSeconds: 60,
      elevated: false,
    });
    expect(long.buffer).toBe(5);
    expect(long.reservation).toBe(47);

    const short = estimateJob({
      durationSeconds: 5 * 60,
      clipCount: 5,
      clipLengthSeconds: 60,
      elevated: false,
    });
    expect(short.estimate).toBe(5);
    expect(short.buffer).toBe(1);
    expect(short.reservation).toBe(6);
  });

  it("uses the clip budget when that is the greater figure", () => {
    const standard = estimateJob({
      durationSeconds: 2 * 60,
      clipCount: 20,
      clipLengthSeconds: 90,
      elevated: false,
    });
    expect(standard.basis).toBe("clip_minutes");
    expect(standard.estimate).toBe(30);
  });

  it("uses the elevated clip-minute rate for a source that may need it", () => {
    const elevated = estimateJob({
      durationSeconds: 5 * 60,
      clipCount: 20,
      clipLengthSeconds: 90,
      elevated: true,
    });
    // 30 clip minutes at $0.08 is 80 credits; 5 source minutes is 5.
    expect(elevated.basis).toBe("clip_minutes");
    expect(elevated.estimate).toBe(80);
    expect(elevated.elevated).toBe(true);
  });

  it("bills only the first three hours of a longer recording", () => {
    const long = estimateJob({
      durationSeconds: 4 * 3600,
      clipCount: 5,
      clipLengthSeconds: 60,
      elevated: false,
    });
    expect(long.truncated).toBe(true);
    expect(long.billableSourceSeconds).toBe(3 * 3600);
    expect(long.estimate).toBe(180);
  });

  it("never estimates less than one credit", () => {
    const tiny = estimateJob({
      durationSeconds: 10,
      clipCount: 1,
      clipLengthSeconds: 15,
      elevated: false,
    });
    expect(tiny.estimate).toBe(1);
    expect(tiny.reservation).toBe(2);
  });

  it("bills only the opening of the video when a window is asked for", () => {
    // The provider transcribes and bills only the first N seconds, so the
    // source side of the comparison is measured on that part.
    const windowed = estimateJob({
      durationSeconds: 90 * 60,
      clipCount: 5,
      clipLengthSeconds: 60,
      elevated: false,
      firstSeconds: 1800,
    });
    expect(windowed.billableSourceSeconds).toBe(1800);
    expect(windowed.basis).toBe("source_minutes");
    expect(windowed.estimate).toBe(30);

    // The clip budget still wins when it is the greater figure.
    const clipHeavy = estimateJob({
      durationSeconds: 90 * 60,
      clipCount: 20,
      clipLengthSeconds: 90,
      elevated: false,
      firstSeconds: 600,
    });
    expect(clipHeavy.basis).toBe("clip_minutes");
    expect(clipHeavy.estimate).toBe(30);
  });

  it("treats a window as the whole video when the video is shorter", () => {
    const whole = estimateJob({
      durationSeconds: 5 * 60,
      clipCount: 5,
      clipLengthSeconds: 60,
      elevated: false,
      firstSeconds: 3600,
    });
    expect(whole.billableSourceSeconds).toBe(300);
    expect(whole.estimate).toBe(5);
  });

  it("never lets a window exceed the three hours the provider processes", () => {
    const long = estimateJob({
      durationSeconds: 4 * 3600,
      clipCount: 5,
      clipLengthSeconds: 60,
      elevated: false,
      firstSeconds: 10_800,
    });
    expect(long.billableSourceSeconds).toBe(3 * 3600);
    expect(long.estimate).toBe(180);
  });
});

describe("high quality", () => {
  it("is 1.5× the standard rate, and standard is 1", () => {
    expect(qualityMultiplier("high")).toBe(1.5);
    expect(qualityMultiplier("standard")).toBe(1);
    expect(RATE_TABLE.highQualityMultiplier).toBe(1.5);
  });

  it("raises the estimate and the reservation before a job starts", () => {
    const base = {
      durationSeconds: 42 * 60,
      clipCount: 5,
      clipLengthSeconds: 60,
      elevated: false,
    };
    const standard = estimateJob({ ...base, quality: "standard" });
    const high = estimateJob({ ...base, quality: "high" });

    expect(standard.estimate).toBe(42);
    expect(high.estimate).toBe(63);
    expect(high.quality).toBe("high");
    expect(high.qualityMultiplier).toBe(1.5);
    // The reservation has to cover the higher figure, or the job would be
    // refused for holding less than it costs.
    expect(high.reservation).toBeGreaterThan(standard.reservation);
  });

  it("scales the clip-minute side too", () => {
    const base = {
      durationSeconds: 2 * 60,
      clipCount: 20,
      clipLengthSeconds: 90,
      elevated: false,
    };
    expect(estimateJob({ ...base, quality: "standard" }).estimate).toBe(30);
    expect(estimateJob({ ...base, quality: "high" }).estimate).toBe(45);
  });

  it("defaults to standard when no quality is given", () => {
    const omitted = estimateJob({
      durationSeconds: 10 * 60,
      clipCount: 3,
      clipLengthSeconds: 60,
      elevated: false,
    });
    expect(omitted.quality).toBe("standard");
    expect(omitted.qualityMultiplier).toBe(1);
  });

  it("applies the multiplier the provider reports to the final cost", () => {
    const standard = providerCost({
      usage: usage(),
      pricing: { basis: "source_minutes", reason: null },
    });
    const high = providerCost({
      usage: usage(),
      pricing: { basis: "source_minutes", reason: null, qualityMultiplier: 1.5 },
    });
    expect(high.costUsd).toBeCloseTo(standard.costUsd * 1.5, 4);
    expect(high.qualityMultiplier).toBe(1.5);
    expect(standard.qualityMultiplier).toBe(1);
  });

  it("takes the multiplier from the request when the job has not reported one", () => {
    // Used while the job is still running, where the provider has not said
    // what it will bill and the only fact we have is what we asked for.
    const cost = providerCost({
      usage: usage({ outputSeconds: 300 }),
      pricing: { basis: "clip_minutes", reason: "above_1080p" },
      qualityMultiplier: 1.5,
    });
    expect(cost.costUsd).toBeCloseTo(5 * 0.08 * 1.5, 4);
  });
});

describe("the provider's free first job", () => {
  it("costs nothing, so the customer is charged nothing", () => {
    const cost = providerCost({
      usage: usage(),
      pricing: { basis: "source_minutes", reason: "free_video" },
    });
    expect(cost.costUsd).toBe(0);
    expect(cost.reason).toBe("free_video");
    expect(costToCredits(cost.costUsd)).toBe(0);
  });

  it("still costs nothing at high quality", () => {
    const cost = providerCost({
      usage: usage(),
      pricing: {
        basis: "clip_minutes",
        reason: "free_video",
        qualityMultiplier: 1.5,
      },
    });
    expect(cost.costUsd).toBe(0);
  });
});

describe("a video imported from a link", () => {
  it("is priced as the most a job can cost, because nothing can be measured", () => {
    const estimate = estimateLinkedJob({ clipCount: 5, clipLengthSeconds: 60 });
    // Three hours of source, at one credit a started minute.
    expect(estimate.billableSourceSeconds).toBe(3 * 3600);
    expect(estimate.sourceCredits).toBe(180);
    // Not measured, so it is priced as though it were the expensive kind.
    expect(estimate.elevated).toBe(true);
    expect(estimate.reservation).toBe(185);
  });

  it("is priced on the part asked for, when a part is asked for", () => {
    const estimate = estimateLinkedJob({
      clipCount: 5,
      clipLengthSeconds: 60,
      firstSeconds: 600,
    });
    expect(estimate.billableSourceSeconds).toBe(600);
    // Ten source minutes, or five clip minutes at the higher rate — whichever
    // is greater — plus the buffer.
    expect(estimate.clipCredits).toBeGreaterThan(estimate.sourceCredits);
    expect(estimate.reservation).toBe(16);
  });

  it("says the hold is a maximum rather than claiming a rate", () => {
    const verdict = preflightLinkedSource();
    expect(verdict.standardRate).toBe(false);
    expect(verdict.exceedsProviderLimit).toBe(false);
    expect(verdict.explanation).toMatch(/cannot be measured/i);
    expect(verdict.explanation).toMatch(/charged only for what is processed/i);
  });
});

describe("pricing a follow-up from a finished job", () => {
  it("reads the higher rate off the reason the provider gave", () => {
    expect(elevatedFromPricingReason("above_1080p")).toBe(true);
    expect(elevatedFromPricingReason("above_60fps")).toBe(true);
    expect(elevatedFromPricingReason("high_bitrate")).toBe(true);
    // About the monthly volume, not about the source.
    expect(elevatedFromPricingReason("volume_floor")).toBe(false);
    expect(elevatedFromPricingReason("free_video")).toBe(false);
    expect(elevatedFromPricingReason(null)).toBe(false);
  });
});
