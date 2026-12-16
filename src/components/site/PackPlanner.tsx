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
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-14">
      {/* the plan */}
      <div className="border-y border-line">
        <Slider
          id="planner-minutes"
          label="Minutes of source you plan to run"
          value={minutes}
          min={10}
          max={1200}
          step={10}
          ticks={["10 min", "600 min", "1,200 min"]}
          onChange={setMinutes}
        />
        <Slider
          id="planner-recordings"
          label="Recordings that adds up to"
          value={recordings}
          min={1}
          max={40}
          step={1}
          ticks={["1", "20", "40"]}
          onChange={setRecordings}
        />
        <Slider
          id="planner-clips"
          label="Clips you ask for per job"
          value={clips}
          min={1}
          max={20}
          step={1}
          ticks={["1", "10", "20"]}
          onChange={setClips}
        />

        <div className="py-6 text-base leading-relaxed text-body [&>p+p]:mt-3">
          <p>
            Each recording is its own job and rounds up to a whole minute, so{" "}
            {recordings} of them average {estimate.sourceMinutes}{" "}
            {estimate.sourceMinutes === 1 ? "minute" : "minutes"} each.
          </p>
          {estimate.clipBudget > estimate.sourceMinutes ? (
            <p>
              {clips} {clips === 1 ? "clip" : "clips"} at the longest clip
              setting could add up to {estimate.clipBudget} minutes — more than
              the {estimate.sourceMinutes}-minute average recording — so each
              job is estimated at the clip minutes: {estimate.credits} credits
              in total.
            </p>
          ) : (
            <p>
              {clips} {clips === 1 ? "clip" : "clips"} at the longest clip
              setting could add up to {estimate.clipBudget} minutes, no more
              than the {estimate.sourceMinutes}-minute average recording, so
              the clip count does not change the cost.
            </p>
          )}
        </div>
      </div>

      {/* the answer */}
      <div className="rounded-tile bg-ink p-6 text-white sm:p-9 lg:sticky lg:top-28">
        <p className="text-sm font-semibold text-white/70">
          Cheapest way to cover it
        </p>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="text-[3.5rem] leading-none font-semibold tracking-[-0.05em] tabular-nums">
            {formatMoney(cover.cost)}
          </span>
          <span className="text-lg text-white/70">one-time</span>
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {cover.counts.map((entry) => (
            <li
              key={entry.id}
              className="rounded-pill border border-white/25 px-3.5 py-1.5 text-sm font-medium"
            >
              {entry.count} × {entry.name}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-white/70">{cover.credits} credits in total</p>

        <dl className="mt-7 divide-y divide-white/15 border-y border-white/15">
          <Row label="Credits needed" value={estimate.credits} />
          <Row label="Left over for later" value={leftover} />
          <Row label="Cost per credit" value={formatMoney(perCredit)} />
          <Row
            label={`Cost per clip from a ${EXAMPLE_JOB_MINUTES}-minute job, at ${clips} ${clips === 1 ? "clip" : "clips"}`}
            value={formatMoney(perClipExample)}
          />
        </dl>

        <p className="mt-5 text-sm leading-relaxed text-white/70">
          The last figure is an example, not a total: a {EXAMPLE_JOB_MINUTES}
          -minute job costs {EXAMPLE_JOB_MINUTES} credits whether you ask for 1
          clip or 20, because the clips can add up to at most 30 minutes, so
          the cost of a clip falls as you ask for more.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-white/70">
          Credits do not expire, so a leftover balance is not a loss — it is the
          next recording. A single pack runs from {pricePerCredit(CREDIT_PACKS[2])} to{" "}
          {pricePerCredit(CREDIT_PACKS[0])} per credit.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3.5">
      <dt className="text-sm text-white/70">{label}</dt>
      <dd className="shrink-0 text-base font-medium tabular-nums">{value}</dd>
    </div>
  );
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  ticks,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  ticks: string[];
  onChange: (value: number) => void;
}) {
  return (
    <div className="py-6">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-lg font-medium text-ink">
          {label}
        </label>
        <output
          htmlFor={id}
          className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-ink"
        >
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="zy-range mt-4 w-full"
      />
      <div className="mt-2 flex justify-between text-xs tabular-nums text-muted">
        {ticks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>
    </div>
  );
}
