"use client";

import { useMemo, useState } from "react";
import { CREDIT_PACKS, pricePerCredit } from "@/content/pricing";
import { cheapestCover, formatMoney } from "@/lib/pack-planner";

/**
 * "How many credits do I need?" — answered with arithmetic, not a pitch.
 *
 * One credit covers a started minute of source, and a job is charged the
 * greater of its source minutes and the total minutes of its clips — the
 * rule `estimateJob` applies in `@/lib/clipsdk/billing`. The clip budget is
 * the number of clips times the longest clip allowed, which is
 * `CLIPSDK.maxSeconds.max` there, repeated here because this component runs
 * in the browser and that module does not.
 *
 * The clip budget applies to each job, not to the total, so the planner asks
 * how many recordings the minutes are spread across. Each recording is its
 * own job and rounds up to a whole minute.
 *
 * Cost per clip cannot be derived from a total: it depends on how long each
 * recording is. So the figure shown is for one stated job length, never for
 * the total.
 */

/** The job length used for the one cost-per-clip example. */
const EXAMPLE_JOB_MINUTES = 60;

/** Longest clip the app allows, in seconds. */
const LONGEST_CLIP_SECONDS = 90;

export function PackPlanner() {
  const [minutes, setMinutes] = useState(120);
  const [recordings, setRecordings] = useState(4);
  const [clips, setClips] = useState(5);

  const estimate = useMemo(() => {
    const sourceMinutes = Math.max(1, Math.ceil(minutes / recordings));
    const clipBudget = Math.ceil((clips * LONGEST_CLIP_SECONDS) / 60);
    const perRecording = Math.max(sourceMinutes, clipBudget);
    return { sourceMinutes, clipBudget, perRecording, credits: recordings * perRecording };
  }, [minutes, recordings, clips]);

  const cover = useMemo(() => cheapestCover(estimate.credits), [estimate.credits]);
  const perCredit = estimate.credits > 0 ? cover.cost / estimate.credits : 0;
  const leftover = cover.leftover;
  // Effective price of a credit in the cheapest combination, applied to one
  // job of EXAMPLE_JOB_MINUTES.
  const perClipExample = (EXAMPLE_JOB_MINUTES * (cover.cost / cover.credits)) / clips;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-5">
      <div className="rounded-tile bg-surface p-6 sm:p-8">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="planner-minutes" className="text-lg font-medium text-ink">
              Minutes of source you plan to run
            </label>
            <output htmlFor="planner-minutes" className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
              {minutes}
            </output>
          </div>
          <input
            id="planner-minutes"
            type="range"
            min={10}
            max={1200}
            step={10}
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
            className="zy-range mt-5 w-full"
          />
          <div className="mt-2 flex justify-between text-xs tabular-nums text-muted">
            <span>10 min</span>
            <span>600 min</span>
            <span>1,200 min</span>
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="planner-recordings" className="text-lg font-medium text-ink">
              Recordings that adds up to
            </label>
            <output htmlFor="planner-recordings" className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
              {recordings}
            </output>
          </div>
          <input
            id="planner-recordings"
            type="range"
            min={1}
            max={40}
            step={1}
            value={recordings}
            onChange={(event) => setRecordings(Number(event.target.value))}
            className="zy-range mt-5 w-full"
          />
          <div className="mt-2 flex justify-between text-xs tabular-nums text-muted">
            <span>1</span>
            <span>20</span>
            <span>40</span>
          </div>
          <p className="mt-4 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
            Each recording is its own job and rounds up to a whole minute, so{" "}
            {recordings} of them average {estimate.sourceMinutes}{" "}
            {estimate.sourceMinutes === 1 ? "minute" : "minutes"} each.
          </p>
        </div>

        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="planner-clips" className="text-lg font-medium text-ink">
              Clips you ask for per job
            </label>
            <output htmlFor="planner-clips" className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
              {clips}
            </output>
          </div>
          <input
            id="planner-clips"
            type="range"
            min={1}
            max={20}
            step={1}
            value={clips}
            onChange={(event) => setClips(Number(event.target.value))}
            className="zy-range mt-5 w-full"
          />
          <div className="mt-2 flex justify-between text-xs tabular-nums text-muted">
            <span>1</span>
            <span>10</span>
            <span>20</span>
          </div>
          <p className="mt-4 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
            {estimate.clipBudget > estimate.sourceMinutes ? (
              <>
                {clips} {clips === 1 ? "clip" : "clips"} at the longest clip setting
                could add up to {estimate.clipBudget} minutes — more than the{" "}
                {estimate.sourceMinutes}-minute average recording — so each job is
                estimated at the clip minutes: {estimate.credits} credits in total.
              </>
            ) : (
              <>
                {clips} {clips === 1 ? "clip" : "clips"} at the longest clip setting
                could add up to {estimate.clipBudget} minutes, no more than the{" "}
                {estimate.sourceMinutes}-minute average recording, so the clip
                count does not change the cost.
              </>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-tile bg-surface p-6 sm:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
            Cheapest way to cover it
          </p>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-[3.5rem] font-semibold leading-none tracking-[-0.05em] tabular-nums text-ink">
              {formatMoney(cover.cost)}
            </span>
            <span className="text-lg text-body">one-time</span>
          </p>
          <p className="mt-3 text-lg text-ink">
            {cover.counts.map((entry) => `${entry.count} × ${entry.name}`).join(" + ")}{" "}
            <span className="text-body">· {cover.credits} credits</span>
          </p>

          <dl className="mt-6 divide-y divide-line rounded-card bg-white px-5 py-2">
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-muted">Credits needed</dt>
              <dd className="text-base font-medium tabular-nums text-ink">{estimate.credits}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-muted">Left over for later</dt>
              <dd className="text-base font-medium tabular-nums text-ink">{leftover}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-muted">Cost per credit</dt>
              <dd className="text-base font-medium tabular-nums text-ink">{formatMoney(perCredit)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-muted">
                Cost per clip from a {EXAMPLE_JOB_MINUTES}-minute job, at {clips}{" "}
                {clips === 1 ? "clip" : "clips"}
              </dt>
              <dd className="text-base font-medium tabular-nums text-ink">
                {formatMoney(perClipExample)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 max-w-measure-sm text-sm leading-relaxed text-muted">
            The last figure is an example, not a total: a {EXAMPLE_JOB_MINUTES}
            -minute job costs {EXAMPLE_JOB_MINUTES} credits whether you ask for 1
            clip or 20, because the clips can add up to at most 30 minutes, so
            the cost of a clip falls as you ask for more.
          </p>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-muted">
          Credits do not expire, so a leftover balance is not a loss — it is the
          next recording. A single pack runs from {pricePerCredit(CREDIT_PACKS[2])} to{" "}
          {pricePerCredit(CREDIT_PACKS[0])} per credit.
        </p>
      </div>
    </div>
  );
}
