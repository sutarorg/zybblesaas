"use client";

import Image from "next/image";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { CLIPSDK, type GenerationParams } from "@/lib/dashboard/clipsdk";
import { RATE_TABLE } from "@/lib/clipsdk/billing";
import { pluralise } from "@/lib/dashboard/format";
import { Field, OptionCard, RangeField, Toggle } from "./controls";
import { CaptionControls } from "./CaptionControls";
import { aspectRatioCss, cropPosition, SAMPLE_FRAME, SAMPLE_SPEAKERS } from "./sample";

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
              className="[&>label]:p-1.5"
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
 * The frame a ratio cuts, shown on the same picture for every option.
 *
 * A 9:16 clip is a tall slice out of a wide recording; 16:9 keeps the whole
 * thing. Each tile draws the identical sample frame, cropped to the ratio it
 * offers, so the four options differ in nothing but the shape of the crop —
 * which is the only thing choosing one changes. The crop keeps a speaker in
 * the middle of it, so every tile shows a person rather than the gap
 * between the two.
 */
function AspectGraphic({ aspect }: { aspect: string }) {
  const wide = aspect === "16:9";
  return (
    <div
      aria-hidden="true"
      className="mb-2 flex h-28 w-full items-center justify-center overflow-hidden rounded-[0.5rem] bg-surface-2"
    >
      <span
        style={{ aspectRatio: aspectRatioCss(aspect) }}
        className={cn(
          "relative block overflow-hidden rounded-[0.25rem] ring-1 ring-black/10",
          // 16:9 is limited by the tile's width, the tall ratios by its
          // height, so every crop is as large as it can be in the space.
          wide ? "w-full" : "h-full",
        )}
      >
        <Image
          src={SAMPLE_FRAME.src}
          alt=""
          fill
          sizes="(min-width: 640px) 12rem, 45vw"
          style={{ objectPosition: cropPosition(aspect, SAMPLE_SPEAKERS[0]) }}
          className="object-cover"
        />
      </span>
    </div>
  );
}
