"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import {
  CAPTION_PRESET_STYLES,
  CLIPSDK,
  type CaptionPreset,
  type CaptionStyle,
  type GenerationParams,
} from "@/lib/dashboard/clipsdk";
import { Check } from "@/components/ui/Icons";
import {
  ColorField,
  Disclosure,
  Field,
  OptionCard,
  RangeField,
  Segmented,
  Toggle,
} from "./controls";
import { CaptionStage, PreviewFrame, TILE_CAPTION_SCALE } from "./preview";
import { SAMPLE_FRAME } from "./sample";

/**
 * Burned-in captions: on or off, a preset, and the styling that goes with it.
 *
 * Choosing a preset resets the styling to what that preset starts from and
 * marks it untouched, so the request carries only the preset name and the
 * provider applies its own defaults. Changing any control after that marks
 * the styling as customised, and the request carries the full style object.
 */
export function CaptionControls({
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
  const style = params.captionStyle;

  const setStyle = (patch: Partial<CaptionStyle>) =>
    onChange({
      captionStyle: { ...style, ...patch },
      captionsCustomised: true,
    });

  const selectPreset = (preset: CaptionPreset) =>
    onChange({
      captionPreset: preset,
      captionStyle: CAPTION_PRESET_STYLES[preset],
      captionsCustomised: false,
    });

  const percent = (value: number) => `${Math.round(value * 100)}%`;

  return (
    <div className="flex flex-col gap-4">
      <Toggle
        label="Burned-in captions"
        description="Word by word, timed to the speech."
        checked={params.captions}
        onChange={(next) => onChange({ captions: next })}
        disabled={disabled}
      />

      {params.captions ? (
        <>
          <div
            role="radiogroup"
            aria-label="Caption preset"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {CLIPSDK.captionPresets.map((preset) => {
              const checked = params.captionPreset === preset.value;
              return (
                <OptionCard
                  key={preset.value}
                  name={`${id}-preset`}
                  value={preset.value}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => selectPreset(preset.value)}
                  title={preset.label}
                  className="[&>label]:p-1.5"
                >
                  <div className="relative mb-2 w-full">
                    {/* The same picture, the same renderer and the same
                        motion as the "Sample clip" panel: a tile is that
                        panel with one preset chosen. The frame is 4:5 —
                        tall enough for a caption's position to show,
                        short enough that eight of them are two rows. */}
                    <PreviewFrame
                      aspect="4:5"
                      backdrop={SAMPLE_FRAME.src}
                      backdropAlt=""
                      scrim="dark"
                      className="w-full rounded-[0.5rem]"
                    >
                      <CaptionStage
                        preset={preset.value}
                        style={CAPTION_PRESET_STYLES[preset.value]}
                        scale={TILE_CAPTION_SCALE}
                      />
                    </PreviewFrame>
                    {checked ? (
                      <span
                        aria-hidden="true"
                        className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-pill bg-white text-ink shadow-sm"
                      >
                        <Check className="size-3" />
                      </span>
                    ) : null}
                  </div>
                </OptionCard>
              );
            })}
          </div>

          <Disclosure summary="Customize">
            <div className="flex flex-col gap-5">
              <Field label="Font" asGroup>
                <Segmented
                  label="Caption font"
                  options={CLIPSDK.fonts}
                  value={style.font}
                  onChange={(font) => setStyle({ font })}
                  disabled={disabled}
                />
                <p className="mt-1.5 text-xs leading-snug text-muted">
                  These are the typefaces the provider burns into the clip,
                  and the preview above is set in the one you pick.
                </p>
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <ColorField
                  label="Text"
                  value={style.textColor}
                  onChange={(textColor) => setStyle({ textColor })}
                  disabled={disabled}
                  error={errors["captionStyle.textColor"]}
                />
                <ColorField
                  label="Highlight"
                  value={style.highlightColor}
                  onChange={(highlightColor) => setStyle({ highlightColor })}
                  disabled={disabled}
                  error={errors["captionStyle.highlightColor"]}
                />
                <ColorField
                  label="Outline"
                  value={style.outlineColor}
                  onChange={(outlineColor) => setStyle({ outlineColor })}
                  disabled={disabled}
                  error={errors["captionStyle.outlineColor"]}
                />
              </div>

              <Field
                label="Key words"
                hint="Names, numbers and big words stand out in this color."
                asGroup
              >
                <KeywordColors
                  name={`${id}-keyword`}
                  value={style.keywordColor}
                  onChange={(keywordColor) => setStyle({ keywordColor })}
                  disabled={disabled}
                />
                {errors["captionStyle.keywordColor"] ? (
                  <p role="alert" className="mt-1.5 text-sm text-error-ink">
                    {errors["captionStyle.keywordColor"]}
                  </p>
                ) : null}
              </Field>

              <Field label="Position" asGroup>
                <Segmented
                  label="Caption position"
                  options={CLIPSDK.positions}
                  value={style.position}
                  onChange={(position) => setStyle({ position })}
                  disabled={disabled}
                  className="sm:max-w-[18rem]"
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <RangeField
                  label="Size"
                  value={style.size}
                  min={CLIPSDK.size.min}
                  max={CLIPSDK.size.max}
                  step={CLIPSDK.size.step}
                  onChange={(size) => setStyle({ size })}
                  format={percent}
                  minLabel={percent(CLIPSDK.size.min)}
                  maxLabel={percent(CLIPSDK.size.max)}
                  disabled={disabled}
                />
                <RangeField
                  label="Words per line"
                  value={style.maxWords}
                  min={CLIPSDK.maxWords.min}
                  max={CLIPSDK.maxWords.max}
                  step={1}
                  onChange={(maxWords) => setStyle({ maxWords })}
                  format={(value) => `${value}`}
                  disabled={disabled}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Toggle
                  label="Words pop in"
                  description="Each word appears as it's said."
                  checked={style.popIn}
                  onChange={(popIn) => setStyle({ popIn })}
                  disabled={disabled}
                />
                <Toggle
                  label="Uppercase"
                  checked={style.uppercase}
                  onChange={(uppercase) => setStyle({ uppercase })}
                  disabled={disabled}
                />
              </div>

              {params.captionsCustomised ? (
                <div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => selectPreset(params.captionPreset)}
                    className="text-sm font-medium text-violet transition-colors duration-150 hover:text-violet-hover disabled:pointer-events-none disabled:opacity-50"
                  >
                    Reset to the {presetLabel(params.captionPreset)} preset
                  </button>
                </div>
              ) : null}
            </div>
          </Disclosure>
        </>
      ) : null}
    </div>
  );
}

function presetLabel(preset: CaptionPreset): string {
  return (
    CLIPSDK.captionPresets.find((entry) => entry.value === preset)?.label ??
    preset
  );
}

function KeywordColors({
  name,
  value,
  onChange,
  disabled,
}: {
  name: string;
  value: string | null;
  onChange: (next: string | null) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {CLIPSDK.keywordColors.map((option) => {
        const id = `${name}-${option.value ?? "off"}`;
        const checked = option.value === value;
        return (
          <div key={id}>
            <input
              type="radio"
              id={id}
              name={name}
              checked={checked}
              disabled={disabled}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <label
              htmlFor={id}
              title={option.label}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-pill text-xs font-semibold transition-transform duration-150",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet",
                checked ? "scale-110 ring-2 ring-ink ring-offset-2" : "ring-1 ring-line",
                option.value === null && "bg-ink text-white",
                disabled && "cursor-not-allowed opacity-60",
              )}
              style={
                option.value && option.value !== "gradient"
                  ? { backgroundColor: option.value }
                  : option.value === "gradient"
                    ? {
                        backgroundImage:
                          "linear-gradient(135deg, #FACC15 0%, #EC4899 50%, #22D3EE 100%)",
                      }
                    : undefined
              }
            >
              {option.value === null ? "Off" : <span className="sr-only">{option.label}</span>}
            </label>
          </div>
        );
      })}
    </div>
  );
}
