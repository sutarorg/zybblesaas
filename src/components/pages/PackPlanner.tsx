"use client";

import { useMemo, useState } from "react";
import { CREDIT_PACKS, pricePerCredit } from "@/content/pricing";
import { cheapestCover, formatMoney } from "@/lib/pack-planner";

/**
 * "How many credits do I need?" — answered with arithmetic, not a pitch.
 *
 * One credit covers a started minute of source, so the only input that
 * matters is how much video you plan to run. The clip count is shown as a
 * second input purely to make the point that it does not change the cost.
 *
 * Cost per clip cannot be derived from a total: it depends on how long each
 * recording is, because one job of any length yields the same clip count. So
 * the figure shown is for one stated job length, never for the total.
 */

/** The job length used for the one cost-per-clip example. */
const EXAMPLE_JOB_MINUTES = 60;

export function PackPlanner() {
  const [minutes, setMinutes] = useState(120);
  const [clips, setClips] = useState(5);

  const cover = useMemo(() => cheapestCover(minutes), [minutes]);
  const perMinute = minutes > 0 ? cover.cost / minutes : 0;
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
            This slider changes nothing about the cost. Credits follow the length
            of the source, so {clips} {clips === 1 ? "clip" : "clips"} and 20 clips
            from the same recording cost the same.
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
              <dd className="text-base font-medium tabular-nums text-ink">{minutes}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-muted">Left over for later</dt>
              <dd className="text-base font-medium tabular-nums text-ink">{leftover}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-muted">Cost per minute of source</dt>
              <dd className="text-base font-medium tabular-nums text-ink">{formatMoney(perMinute)}</dd>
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
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The last figure is an example, not a total: a job costs the same
            whether it yields 1 clip or 20, so the cost of a clip falls as a
            recording gets longer.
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
