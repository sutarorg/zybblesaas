"use client";

import { useMemo, useState } from "react";
import { cheapestCover, formatMoney } from "@/lib/pack-planner";
import { CREDIT_PACKS, pricePerCredit } from "@/content/pricing";

/**
 * Repurposing calculator.
 *
 * Turns a publishing schedule into a credit estimate. Each recording is its
 * own job, so each one rounds up to a whole minute — the difference matters
 * for short recordings, and the calculation here reflects it.
 *
 * A job is estimated at the greater of its source minutes and the most its
 * clips could add up to, which is the number of clips times the longest clip
 * allowed. That is the rule `estimateJob` applies in `@/lib/clipsdk/billing`;
 * the longest clip is `CLIPSDK.maxSeconds.max` there, repeated here because
 * this component runs in the browser and that module does not.
 */

const LONGEST_CLIP_SECONDS = 90;

export function RepurposingCalculator() {
  const [recordings, setRecordings] = useState(4);
  const [length, setLength] = useState(45);
  const [clips, setClips] = useState(5);
  const [months, setMonths] = useState(3);

  const result = useMemo(() => {
    const sourceMinutes = Math.max(1, Math.ceil(length));
    const clipBudget = Math.ceil((clips * LONGEST_CLIP_SECONDS) / 60);
    const perRecording = Math.max(sourceMinutes, clipBudget);
    const perMonth = recordings * perRecording;
    const total = perMonth * months;
    const cover = cheapestCover(total);
    const totalClips = recordings * clips * months;
    return {
      sourceMinutes,
      clipBudget,
      perRecording,
      perMonth,
      total,
      cover,
      totalClips,
      costPerClip: totalClips > 0 ? cover.cost / totalClips : 0,
      costPerCredit: total > 0 ? cover.cost / total : 0,
      months: Array.from({ length: months }, (_, index) => ({
        label: `Month ${index + 1}`,
        credits: perMonth,
        cumulative: perMonth * (index + 1),
      })),
    };
  }, [recordings, length, clips, months]);

  const maxCumulative = result.months[result.months.length - 1]?.cumulative ?? 1;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-5">
      <div className="flex flex-col gap-7 rounded-tile bg-surface p-6 sm:p-8">
        <Slider
          id="repurpose-recordings"
          label="Recordings a month"
          value={recordings}
          min={1}
          max={30}
          step={1}
          onChange={setRecordings}
          ticks={["1", "15", "30"]}
        />
        <Slider
          id="repurpose-length"
          label="Average length of each (minutes)"
          value={length}
          min={5}
          max={240}
          step={5}
          onChange={setLength}
          ticks={["5", "120", "240"]}
        />
        <Slider
          id="repurpose-clips"
          label="Clips you ask for per recording"
          value={clips}
          min={1}
          max={20}
          step={1}
          onChange={setClips}
          ticks={["1", "10", "20"]}
        />
        <Slider
          id="repurpose-months"
          label="Months to plan"
          value={months}
          min={1}
          max={12}
          step={1}
          onChange={setMonths}
          ticks={["1", "6", "12"]}
        />
        <p className="rounded-card bg-white p-4 text-sm leading-relaxed text-body">
          Each recording is a separate job, so each one rounds up to a whole
          minute: {recordings} × {result.perRecording} credits ={" "}
          <strong className="font-semibold tabular-nums text-ink">{result.perMonth}</strong>{" "}
          credits a month.{" "}
          {result.clipBudget > result.sourceMinutes
            ? `The clips could add up to ${result.clipBudget} minutes at the longest clip setting, more than the ${result.sourceMinutes}-minute source, so each job is estimated at the clip budget.`
            : "The clip count does not change that, because the clips could add up to no more than the source."}
        </p>
      </div>

      <div className="flex flex-col justify-between rounded-tile bg-surface p-6 sm:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
            {months === 1 ? "One month" : `${months} months`} of repurposing
          </p>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-[3.5rem] font-semibold leading-none tracking-[-0.05em] tabular-nums text-ink">
              {formatMoney(result.cover.cost)}
            </span>
            <span className="text-lg text-body">one-time</span>
          </p>
          <p className="mt-3 text-lg text-ink">
            {result.cover.counts.map((entry) => `${entry.count} × ${entry.name}`).join(" + ")}{" "}
            <span className="text-body">· {result.cover.credits} credits</span>
          </p>

          <dl className="mt-6 divide-y divide-line rounded-card bg-white px-5 py-2">
            <Row label="Credits needed" value={result.total.toLocaleString("en-GB")} />
            <Row label="Left over" value={result.cover.leftover.toLocaleString("en-GB")} />
            <Row
              label="Clips requested in total"
              value={result.totalClips.toLocaleString("en-GB")}
            />
            <Row label="Cost per credit" value={formatMoney(result.costPerCredit)} />
            <Row label="Cost per clip requested" value={formatMoney(result.costPerClip)} />
          </dl>

          <div className="mt-6">
            <p className="text-sm font-medium text-ink">Credits used, month by month</p>
            <div className="mt-3 flex flex-col gap-2">
              {result.months.map((month) => (
                <div key={month.label} className="flex items-center gap-3">
                  <span className="w-16 shrink-0 text-xs tabular-nums text-muted">
                    {month.label}
                  </span>
                  <div className="h-5 flex-1 overflow-hidden rounded-control bg-white">
                    <div
                      className="h-full rounded-control bg-violet/80"
                      style={{ width: `${Math.max(4, (month.cumulative / maxCumulative) * 100)}%` }}
                    />
                  </div>
                  <span className="w-14 shrink-0 text-right text-xs tabular-nums text-body">
                    {month.cumulative}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-muted">
          Credits do not expire, so a leftover balance is next month’s
          recording. Packs run from {pricePerCredit(CREDIT_PACKS[2])} to{" "}
          {pricePerCredit(CREDIT_PACKS[0])} per credit.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-base font-medium tabular-nums text-ink">{value}</dd>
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
  onChange,
  ticks,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  ticks: string[];
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-base font-medium text-ink">
          {label}
        </label>
        <output htmlFor={id} className="text-2xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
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
