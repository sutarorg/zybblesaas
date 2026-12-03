"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import {
  CLIPSDK,
  type GenerationParams,
} from "@/lib/dashboard/clipsdk";

/**
 * Generation settings.
 *
 * Every control's range comes from `lib/dashboard/clipsdk.ts`, which holds
 * ClipSDK's documented limits and the date they were verified. There are no
 * hard-coded numbers in this file, so the form cannot drift away from what
 * the provider will accept.
 */
export function GenerationConfigPanel({
  params,
  errors,
  onChange,
  disabled = false,
}: {
  params: GenerationParams;
  errors: Partial<Record<keyof GenerationParams, string>>;
  onChange: (next: Partial<GenerationParams>) => void;
  disabled?: boolean;
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-6">
      {/* ---- clip count ---- */}
      <Field
        label="Number of clips"
        htmlFor={`${id}-clips`}
        hint={`${CLIPSDK.clips.min}–${CLIPSDK.clips.max}. Fewer come back if the video has fewer good moments.`}
        error={errors.clips}
      >
        <div className="flex items-center gap-4">
          <input
            id={`${id}-clips`}
            type="range"
            min={CLIPSDK.clips.min}
            max={CLIPSDK.clips.max}
            step={1}
            value={params.clips}
            disabled={disabled}
            onChange={(event) => onChange({ clips: Number(event.target.value) })}
            className="zy-range min-w-0 flex-1"
          />
          <output
            htmlFor={`${id}-clips`}
            className="w-12 shrink-0 rounded-control border border-line bg-white py-1.5 text-center text-base font-medium tabular-nums text-ink"
          >
            {params.clips}
          </output>
        </div>
      </Field>

      {/* ---- durations ---- */}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Shortest clip"
          htmlFor={`${id}-min`}
          hint={`${CLIPSDK.minSeconds.min}–${CLIPSDK.minSeconds.max} seconds`}
          hintClassName="sm:min-h-11"
          error={errors.minSeconds}
        >
          <NumberInput
            id={`${id}-min`}
            value={params.minSeconds}
            min={CLIPSDK.minSeconds.min}
            max={CLIPSDK.minSeconds.max}
            disabled={disabled}
            invalid={Boolean(errors.minSeconds)}
            onChange={(value) => onChange({ minSeconds: value })}
            suffix="sec"
          />
        </Field>

        <Field
          label="Longest clip"
          htmlFor={`${id}-max`}
          hint={`${CLIPSDK.maxSeconds.min}–${CLIPSDK.maxSeconds.max} seconds, at least ${CLIPSDK.durationGap} more than shortest`}
          hintClassName="sm:min-h-11"
          error={errors.maxSeconds}
        >
          <NumberInput
            id={`${id}-max`}
            value={params.maxSeconds}
            min={CLIPSDK.maxSeconds.min}
            max={CLIPSDK.maxSeconds.max}
            disabled={disabled}
            invalid={Boolean(errors.maxSeconds)}
            onChange={(value) => onChange({ maxSeconds: value })}
            suffix="sec"
          />
        </Field>
      </div>

      {/* ---- aspect ---- */}
      <Field label="Aspect ratio" error={errors.aspect} asGroup>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CLIPSDK.aspects.map((option) => (
            <OptionTile
              key={option.value}
              name={`${id}-aspect`}
              value={option.value}
              checked={params.aspect === option.value}
              disabled={disabled}
              onChange={() => onChange({ aspect: option.value })}
              title={option.value}
              subtitle={option.pixels}
            />
          ))}
        </div>
      </Field>

      {/* ---- reframe ---- */}
      <Field label="Reframing" error={errors.reframe} asGroup>
        <div className="grid gap-2 sm:grid-cols-3">
          {CLIPSDK.reframes.map((option) => (
            <OptionTile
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

      {/* ---- captions ---- */}
      <Field
        label="Caption style"
        error={errors.captions}
        hint="Burned into the clip. SRT and VTT files are returned either way."
        asGroup
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CLIPSDK.captionStyles.map((option) => (
            <OptionTile
              key={option.value}
              name={`${id}-captions`}
              value={option.value}
              checked={params.captions === option.value}
              disabled={disabled}
              onChange={() => onChange({ captions: option.value })}
              title={option.label}
            />
          ))}
        </div>
      </Field>

      {/* ---- language ---- */}
      <Field
        label="Spoken language"
        htmlFor={`${id}-language`}
        hint="Leave on detect unless the recording is being misread."
        error={errors.language}
      >
        <select
          id={`${id}-language`}
          value={params.language}
          disabled={disabled}
          onChange={(event) => onChange({ language: event.target.value })}
          className="h-11 w-full appearance-none rounded-control border border-line bg-white pl-3.5 pr-9 text-base text-ink transition-colors duration-150 hover:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23706d83' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m3.5 6 4.5 4.5L12.5 6'/%3E%3C/svg%3E\")",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 0.75rem center",
          }}
        >
          {CLIPSDK.languages.map((option) => (
            <option key={option.value || "auto"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>

      {/* ---- prompt ---- */}
      <Field
        label="Steer the selection"
        htmlFor={`${id}-prompt`}
        hint="Optional. Describe what to look for, such as “moments about pricing”."
        error={errors.prompt}
      >
        <textarea
          id={`${id}-prompt`}
          value={params.prompt}
          maxLength={CLIPSDK.promptMaxLength}
          rows={3}
          disabled={disabled}
          onChange={(event) => onChange({ prompt: event.target.value })}
          className={cn(
            "w-full resize-y rounded-control border bg-white px-3.5 py-2.5 text-base text-ink transition-colors duration-150",
            "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
            errors.prompt ? "border-error" : "border-line hover:border-line-strong",
          )}
        />
        <p className="mt-1 text-right text-xs tabular-nums text-muted">
          {params.prompt.length} / {CLIPSDK.promptMaxLength}
        </p>
      </Field>
    </div>
  );
}

/* ----------------------------------------------------------- field parts */

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  asGroup = false,
  hintClassName,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  asGroup?: boolean;
  /** Reserve a fixed hint height so side-by-side fields line up. */
  hintClassName?: string;
}) {
  const Wrapper = asGroup ? "fieldset" : "div";
  const Label = asGroup ? "legend" : "label";

  return (
    <Wrapper>
      <Label
        {...(asGroup ? {} : { htmlFor })}
        className="block text-base font-medium text-ink"
      >
        {label}
      </Label>
      {hint ? (
        <p className={cn("mt-0.5 text-sm text-body", hintClassName)}>{hint}</p>
      ) : null}
      <div className="mt-2.5">{children}</div>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-error-ink">
          {error}
        </p>
      ) : null}
    </Wrapper>
  );
}

function NumberInput({
  id,
  value,
  min,
  max,
  suffix,
  disabled,
  invalid,
  onChange,
}: {
  id: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  disabled?: boolean;
  invalid?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(Number(event.target.value))}
        className={cn(
          "h-11 w-full rounded-control border bg-white pl-3.5 pr-12 text-base tabular-nums text-ink transition-colors duration-150",
          "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
          invalid ? "border-error" : "border-line hover:border-line-strong",
        )}
      />
      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">
        {suffix}
      </span>
    </div>
  );
}

function OptionTile({
  name,
  value,
  checked,
  disabled,
  onChange,
  title,
  subtitle,
}: {
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  title: string;
  subtitle?: string;
}) {
  const id = `${name}-${value}`;
  return (
    <div>
      <input
        type="radio"
        id={id}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className={cn(
          "flex h-full cursor-pointer flex-col justify-center rounded-control border px-3 py-2.5 transition-colors duration-150",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet",
          checked
            ? "border-violet bg-violet-light"
            : "border-line bg-white hover:border-line-strong",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <span
          className={cn(
            "text-base font-medium",
            checked ? "text-violet" : "text-ink",
          )}
        >
          {title}
        </span>
        {subtitle ? (
          // --color-muted is AA on white but only 4.22:1 on the selected
          // tile's light violet, so the selected state steps a shade darker.
          <span
            className={cn(
              "mt-0.5 text-xs leading-snug",
              checked ? "text-body" : "text-muted",
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </label>
    </div>
  );
}
