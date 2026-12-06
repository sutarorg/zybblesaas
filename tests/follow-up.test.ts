import { describe, expect, it } from "vitest";
import {
  FROM_JOB_MAX_AGE_MS,
  FROM_JOB_SAFETY_MARGIN_MS,
  followUpFor,
} from "@/lib/clipsdk/follow-up";

/**
 * When an earlier job's video can be clipped again.
 *
 * The provider's rule is "an earlier clips job of this account, under 7 days
 * old". These tests pin the two things that are easy to get wrong: the limit
 * is measured from when the *provider* created the job, and Zybble stops
 * asking a little before the limit rather than exactly on it.
 */

const NOW = Date.parse("2026-12-10T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;

const base = {
  status: "completed",
  providerJobId: "job_abcdefghijklmnopqrst",
  jobCreatedAt: new Date(NOW - DAY).toISOString(),
  sourceDurationSeconds: 600,
  elevated: false,
};

describe("following up a finished job", () => {
  it("is available for a job the provider created a day ago", () => {
    expect(followUpFor({ ...base, now: NOW }).available).toBe(true);
  });

  it("stops an hour before the provider's seven days", () => {
    // Two hours before the provider's limit: still available, for one more.
    const created = NOW - (FROM_JOB_MAX_AGE_MS - 2 * 60 * 60 * 1000);
    const followUp = followUpFor({
      ...base,
      jobCreatedAt: new Date(created).toISOString(),
      now: NOW,
    });

    expect(followUp.available).toBe(true);
    expect(followUp.until).toBe(
      new Date(created + FROM_JOB_MAX_AGE_MS - FROM_JOB_SAFETY_MARGIN_MS).toISOString(),
    );
    expect(Date.parse(followUp.until as string) - NOW).toBe(60 * 60 * 1000);
  });

  it("is not available inside that last hour", () => {
    // The provider would still take it, but a job started now could reach
    // it after the limit, so Zybble does not offer it.
    const followUp = followUpFor({
      ...base,
      jobCreatedAt: new Date(NOW - FROM_JOB_MAX_AGE_MS + 30 * 60_000).toISOString(),
      now: NOW,
    });
    expect(followUp.available).toBe(false);
    expect(Date.parse(followUp.until as string)).toBeLessThan(NOW);
  });

  it("is not available for a job that has not finished", () => {
    for (const status of ["pending", "queued", "processing", "copying", "failed"]) {
      expect(followUpFor({ ...base, status, now: NOW }).available, status).toBe(false);
    }
  });

  it("is not available without a provider job or a length to price", () => {
    expect(followUpFor({ ...base, providerJobId: null, now: NOW }).available).toBe(false);
    expect(
      followUpFor({ ...base, sourceDurationSeconds: null, now: NOW }).available,
    ).toBe(false);
    expect(
      followUpFor({ ...base, jobCreatedAt: null, now: NOW }).available,
    ).toBe(false);
  });

  it("carries what a follow-up is priced from", () => {
    const followUp = followUpFor({ ...base, elevated: true, now: NOW });
    expect(followUp.sourceDurationSeconds).toBe(600);
    expect(followUp.elevated).toBe(true);
  });
});
