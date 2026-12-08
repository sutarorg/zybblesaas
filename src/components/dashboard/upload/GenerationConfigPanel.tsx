"use client";

import Image from "next/image";
import { useId } from "react";
import { CLIPSDK, type GenerationParams } from "@/lib/dashboard/clipsdk";
import { RATE_TABLE } from "@/lib/clipsdk/billing";
import { pluralise } from "@/lib/dashboard/format";
import { Field, OptionCard, RangeField, Toggle } from "./controls";
import { CaptionControls } from "./CaptionControls";
import { cropWindow, SAMPLE_FRAME, SAMPLE_SPEAKERS } from "./sample";

/**
 * The settings a job is submitted with.
 *
 * Every range and option comes from `lib/dashboard/clipsdk.ts`, which holds
 * the provider's documented limits and the date they were verified. There
 * are no hard-coded numbers here, so the form cannot drift away from what
 * the provider will accept.
 */
export function GenerationConfigPanel({
  params,
  errors,
  onChange,
  disabled = false,
}: {
  params: GenerationParams;
  errors: Partial<Record<string, string>>;
  onChange: (next: Partial<GenerationParams>) => void;
  disabled?: boolean;
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-7">
      {/* ---- how many, and how long ---- */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RangeField
          label="How many"
          value={params.clips}
          min={CLIPSDK.clips.min}
          max={CLIPSDK.clips.max}
          step={1}
          onChange={(clips) => onChange({ clips })}
          format={(value) => `Up to ${value}`}
          minLabel={`${CLIPSDK.clips.min}`}
          maxLabel={`${CLIPSDK.clips.max}`}
          disabled={disabled}
        />
        <ClipLength
          min={params.minSeconds}
          max={params.maxSeconds}
          onChange={(minSeconds, maxSeconds) =>
            onChange({ minSeconds, maxSeconds })
          }
          disabled={disabled}
          error={errors.minSeconds ?? errors.maxSeconds}
        />
      </div>

      {/* ---- aspect ---- */}
      <Field
        label="Aspect ratio"
        hint="One job produces one frame. Run it again for a second ratio."
        error={errors.aspect}
        asGroup
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CLIPSDK.aspects.map((option) => (
            <OptionCard
              key={option.value}
              name={`${id}-aspect`}
              value={option.value}
              checked={params.aspect === option.value}
              disabled={disabled}
              onChange={() => onChange({ aspect: option.value })}
              title={option.value}
              subtitle={option.use}
              className="[&>label]:p-2"
              selectedClassName="bg-violet-tint"
              titleClassName="font-semibold"
            >
              <AspectGraphic aspect={option.value} />
            </OptionCard>
          ))}
        </div>
      </Field>

      {/* ---- framing ---- */}
      <Field label="Framing" error={errors.reframe} asGroup>
        <div className="grid gap-3 sm:grid-cols-3">
          {CLIPSDK.reframes.map((option) => (
            <OptionCard
              key={option.value}
              name={`${id}-reframe`}
              value={option.value}
              checked={params.reframe === option.value}
              disabled={disabled}
              onChange={() => onChange({ reframe: option.value })}
              title={option.label}
              subtitle={option.hint}
            />
          ))}
        </div>
      </Field>

      <hr className="border-line" />

      <CaptionControls
        params={params}
        errors={errors}
        onChange={onChange}
        disabled={disabled}
      />

      <Toggle
        label="Bleep swear words"
        description={
          <>
            Bleeped in the audio and starred on screen, like{" "}
            <span className="rounded bg-ink px-1.5 py-0.5 text-xs font-bold tracking-wide text-white">
              HOLY S**T
            </span>
            .
          </>
        }
        checked={params.bleep}
        onChange={(bleep) => onChange({ bleep })}
        disabled={disabled}
      />
    </div>
  );
}

/**
 * Credits per source minute, from the rate table — not typed in.
 *
 * One rate. The high-quality tier was removed with its control, so a job
 * started from this screen always bills at the standard rate.
 */
export function creditsPerMinute(): number {
  return RATE_TABLE.sourceMinuteUsd / RATE_TABLE.usdPerCredit;
}

export function rateLabel(): string {
  const credits = creditsPerMinute();
  return `${credits} ${pluralise(credits, "credit")}/min`;
}

/**
 * Shortest and longest clip on one track.
 *
 * Two native range inputs, stacked. Each keeps its own label, keyboard
 * behaviour and value, and the handles cannot cross: the provider requires
 * the longest to be at least five seconds more than the shortest, so the
 * form refuses to produce a pair it would reject.
 */
/**
 * The shortest and longest a clip may be, as one two-thumb range.
 *
 * Exported so a follow-up job — which changes only the count and the lengths
 * — offers exactly the same control as the upload form, with the same
 * limits.
 */
export function ClipLength({
  min,
  max,
  onChange,
  disabled,
  error,
}: {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
  disabled: boolean;
  error?: string;
}) {
  const lo = CLIPSDK.minSeconds.min;
  const hi = CLIPSDK.maxSeconds.max;
  const gap = CLIPSDK.durationGap;
  const percent = (value: number) => ((value - lo) / (hi - lo)) * 100;
  const from = percent(min);
  const to = percent(max);
  // The thumb is 16px wide and its centre travels from 8px in to 8px from
  // the end, so the painted span is offset to sit under the two thumbs.
  const left = `calc(${from}% + ${8 - from * 0.16}px)`;
  const right = `calc(${100 - to}% + ${8 - (100 - to) * 0.16}px)`;

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-base font-medium text-ink">Clip length</span>
        <span className="text-base font-medium tabular-nums text-ink">
          {min} to {max} s
        </span>
      </div>
      <div className="relative mt-2 h-6">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-pill bg-surface-2"
        />
        <div
          aria-hidden="true"
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-pill bg-ink"
          style={{ left, right }}
        />
        <input
          type="range"
          min={lo}
          max={hi}
          step={1}
          value={min}
          disabled={disabled}
          aria-label="Shortest clip"
          aria-valuetext={`${min} seconds`}
          onChange={(event) =>
            onChange(
              Math.min(Math.max(Number(event.target.value), lo), max - gap),
              max,
            )
          }
          className="zy-range-dual"
        />
        <input
          type="range"
          min={lo}
          max={hi}
          step={1}
          value={max}
          disabled={disabled}
          aria-label="Longest clip"
          aria-valuetext={`${max} seconds`}
          onChange={(event) =>
            onChange(
              min,
              Math.min(Math.max(Number(event.target.value), min + gap), hi),
            )
          }
          className="zy-range-dual"
        />
      </div>
      <div className="flex justify-between text-xs tabular-nums text-muted">
        <span>{lo} s</span>
        <span>{hi} s</span>
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-error-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The cut a ratio makes, drawn on the whole picture.
 *
 * A 9:16 clip is a tall slice out of a wide recording; 16:9 keeps the whole
 * thing. Each tile draws the identical sample frame in full, with the part
 * the ratio keeps outlined in white and the part it cuts away dimmed — so
 * the four options differ in nothing but where the cut falls, which is the
 * only thing choosing one changes. The cut is the one the "Sample clip"
 * panel makes for "Follow the speaker": it keeps a speaker in the middle of
 * it, so a tall ratio lands on a person rather than on the gap between the
 * two. A 16:9 clip keeps everything, so its outline is the picture's own
 * edge.
 */
function AspectGraphic({ aspect }: { aspect: string }) {
  const crop = cropWindow(aspect, SAMPLE_SPEAKERS[0]);
  return (
    <div aria-hidden="true" className="mb-2 w-full">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[0.375rem]">
        <Image
          src={SAMPLE_FRAME.src}
          alt=""
          fill
          sizes="(min-width: 640px) 12rem, 45vw"
          className="object-cover"
        />
        {/* The part that survives. The outline is drawn just outside the cut
            and the picture clips it, so a cut that runs to the edge of the
            picture shows a line only where it actually cuts: 9:16 is a
            rectangle, 4:5 and 1:1 are a single line, and 16:9 — which cuts
            nothing — shows none at all. */}
        <span
          style={{
            left: `${(crop.left * 100).toFixed(4)}%`,
            top: `${(crop.top * 100).toFixed(4)}%`,
            width: `${(crop.width * 100).toFixed(4)}%`,
            height: `${(crop.height * 100).toFixed(4)}%`,
            boxShadow: "0 0 0 2px #ffffff",
          }}
          className="absolute rounded-[0.25rem]"
        />
      </div>
    </div>
  );
}
