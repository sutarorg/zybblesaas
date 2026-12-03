"use client";

import { useId, useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import { Field, ResultRow, ToolPanel, inputClass } from "./ToolShell";

/**
 * Volume and effort projection from the user's own inputs.
 *
 * Deliberately does NOT estimate credit cost. Zybble's credit consumption is
 * determined by the processing backend and shown in the app before a job
 * runs; producing a number here would be inventing one. Every output below is
 * arithmetic on values the user supplied, and the page says so.
 */

type Inputs = {
  recordings: string;
  lengthMinutes: string;
  clipsEach: string;
  minutesPerClip: string;
};

const DEFAULTS: Inputs = {
  recordings: "4",
  lengthMinutes: "60",
  clipsEach: "6",
  minutesPerClip: "20",
};

const num = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

export function RepurposingCalculator() {
  const id = useId();
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [used, setUsed] = useState(false);

  const recordings = num(inputs.recordings);
  const lengthMinutes = num(inputs.lengthMinutes);
  const clipsEach = num(inputs.clipsEach);
  const minutesPerClip = num(inputs.minutesPerClip);

  const valid =
    recordings !== null &&
    lengthMinutes !== null &&
    clipsEach !== null &&
    minutesPerClip !== null;

  const result = useMemo(() => {
    if (!valid) return null;

    const sourceMinutesMonth = recordings * lengthMinutes;
    const clipsMonth = recordings * clipsEach;
    const manualMinutesMonth = clipsMonth * minutesPerClip;

    return {
      sourceMinutesMonth,
      sourceHoursMonth: sourceMinutesMonth / 60,
      clipsMonth,
      clipsYear: clipsMonth * 12,
      postsPerWeek: clipsMonth / 4.345,
      manualHoursMonth: manualMinutesMonth / 60,
      manualHoursYear: (manualMinutesMonth * 12) / 60,
      sourceHoursYear: (sourceMinutesMonth * 12) / 60,
    };
  }, [valid, recordings, lengthMinutes, clipsEach, minutesPerClip]);

  const update = (key: keyof Inputs) => (value: string) => {
    setInputs((current) => ({ ...current, [key]: value }));
    if (!used) {
      setUsed(true);
      track({
        name: "free_tool_used",
        path: "/tools/video-repurposing-calculator",
        tool: "video-repurposing-calculator",
        action: "adjusted inputs",
      });
    }
  };

  return (
    <ToolPanel
      title="Your publishing numbers"
      description="Four inputs, all of them yours. Nothing here is a prediction about Zybble's output — it is arithmetic on the figures you enter."
      results={
        <>
          <h2 className="text-xl font-semibold text-ink">Projection</h2>
          {result ? (
            <>
              <div className="mt-4">
                <ResultRow
                  label="Clips per month"
                  value={Math.round(result.clipsMonth).toLocaleString()}
                  emphasis
                />
                <ResultRow
                  label="That is roughly"
                  value={`${result.postsPerWeek.toFixed(1)} posts / week`}
                />
                <ResultRow
                  label="Clips per year"
                  value={Math.round(result.clipsYear).toLocaleString()}
                />
                <ResultRow
                  label="Source video per month"
                  value={`${result.sourceHoursMonth.toFixed(1)} hours`}
                />
                <ResultRow
                  label="Source video per year"
                  value={`${result.sourceHoursYear.toFixed(0)} hours`}
                />
              </div>

              <h3 className="mt-7 text-base font-semibold text-ink">
                If you cut these by hand
              </h3>
              <div className="mt-2">
                <ResultRow
                  label="Hours per month"
                  value={`${result.manualHoursMonth.toFixed(1)} hours`}
                  emphasis
                />
                <ResultRow
                  label="Hours per year"
                  value={`${result.manualHoursYear.toFixed(0)} hours`}
                />
                <ResultRow
                  label="Working days per year"
                  value={`${(result.manualHoursYear / 7.5).toFixed(1)} days`}
                />
              </div>

              <div className="mt-6 rounded-card border border-warning/40 bg-warning-soft p-4">
                <p className="text-base font-medium text-ink">
                  These are estimates from your inputs
                </p>
                <p className="mt-1.5 text-base leading-relaxed text-body">
                  They are not a forecast of what Zybble will produce. How many
                  usable clips a recording actually yields depends on the
                  recording — a dense interview gives up far more than a sparse
                  monologue of the same length. The credit cost of a job is
                  shown in the app before processing starts; this calculator
                  deliberately does not guess at it.
                </p>
              </div>
            </>
          ) : (
            <p className="mt-4 text-base text-body">
              Fill in all four fields with numbers of zero or more.
            </p>
          )}
        </>
      }
    >
      <Field
        label="Recordings per month"
        hint="Long-form videos you publish or record in a typical month"
        htmlFor={`${id}-recordings`}
        error={recordings === null ? "Enter a number" : undefined}
      >
        <input
          id={`${id}-recordings`}
          type="number"
          inputMode="numeric"
          min={0}
          value={inputs.recordings}
          onChange={(event) => update("recordings")(event.target.value)}
          className={inputClass}
        />
      </Field>

      <Field
        label="Average length"
        hint="Minutes per recording"
        htmlFor={`${id}-length`}
        error={lengthMinutes === null ? "Enter a number" : undefined}
      >
        <input
          id={`${id}-length`}
          type="number"
          inputMode="numeric"
          min={0}
          value={inputs.lengthMinutes}
          onChange={(event) => update("lengthMinutes")(event.target.value)}
          className={inputClass}
        />
      </Field>

      <Field
        label="Clips you would publish per recording"
        hint="Be strict — count only the ones you would actually post"
        htmlFor={`${id}-clips`}
        error={clipsEach === null ? "Enter a number" : undefined}
      >
        <input
          id={`${id}-clips`}
          type="number"
          inputMode="numeric"
          min={0}
          value={inputs.clipsEach}
          onChange={(event) => update("clipsEach")(event.target.value)}
          className={inputClass}
        />
      </Field>

      <Field
        label="Minutes to cut one clip by hand"
        hint="Including finding the moment, cutting, reframing and captioning"
        htmlFor={`${id}-minutes`}
        error={minutesPerClip === null ? "Enter a number" : undefined}
      >
        <input
          id={`${id}-minutes`}
          type="number"
          inputMode="numeric"
          min={0}
          value={inputs.minutesPerClip}
          onChange={(event) => update("minutesPerClip")(event.target.value)}
          className={inputClass}
        />
      </Field>

      <button
        type="button"
        onClick={() => setInputs(DEFAULTS)}
        className="flex min-h-10 w-fit items-center rounded-pill border border-line bg-white px-4 text-base text-body transition-colors duration-150 hover:border-line-strong hover:text-ink"
      >
        Reset to defaults
      </button>
    </ToolPanel>
  );
}
