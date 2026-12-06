"use client";

import { useId } from "react";
import {
  CLIPSDK,
  HOOK_TEMPLATE_STYLES,
  type GenerationParams,
  type HookStyle,
  type HookTemplate,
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
import { ClipPreview, HookPreview, PreviewFrame } from "./preview";

/**
 * The on-screen headline: each clip's title burned in over its opening.
 *
 * Picking a template resets the styling to what that template starts from.
 * The untouched default is sent as `hook: true`, so the provider applies its
 * own defaults; any other template, or any change, sends the style object.
 */
export function HookControls({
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
  const style = params.hookStyle;

  const setStyle = (patch: Partial<HookStyle>) =>
    onChange({
      hookStyle: { ...style, ...patch },
      hookCustomised: true,
    });

  const selectTemplate = (template: HookTemplate) =>
    onChange({
      hookStyle: HOOK_TEMPLATE_STYLES[template],
      hookCustomised: false,
    });

  const noBox = style.backgroundColor === null;
  const percent = (value: number) => `${Math.round(value * 100)}%`;

  return (
    <div className="flex flex-col gap-4">
      <Toggle
        label="Hook"
        description="Each clip's title as an on-screen headline."
        checked={params.hook}
        onChange={(next) => onChange({ hook: next })}
        disabled={disabled}
      />

      {params.hook ? (
        <>
          <div
            role="radiogroup"
            aria-label="Headline template"
            className="grid grid-cols-2 gap-3 sm:grid-cols-5"
          >
            {CLIPSDK.hookTemplates.map((template) => {
              const checked = style.template === template.value;
              return (
                <OptionCard
                  key={template.value}
                  name={`${id}-template`}
                  value={template.value}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => selectTemplate(template.value)}
                  title={template.label}
                  className="[&>label]:p-1.5"
                  badge={
                    checked ? (
                      <span
                        aria-hidden="true"
                        className="flex size-4 shrink-0 items-center justify-center rounded-pill bg-ink text-white"
                      >
                        <Check className="size-2.5" />
                      </span>
                    ) : null
                  }
                >
                  <div className="relative mb-2 w-full">
                    <PreviewFrame
                      aspect="16:9"
                      className="w-full rounded-[0.5rem]"
                    >
                      <div className="absolute inset-0 flex items-center justify-center px-[8%] [container-type:inline-size]">
                        <HookPreview
                          style={HOOK_TEMPLATE_STYLES[template.value]}
                          className="text-[0.6875rem]"
                        />
                      </div>
                    </PreviewFrame>
                  </div>
                </OptionCard>
              );
            })}
          </div>

          <Disclosure summary="Customize">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
              {/* The headline as the controls below describe it, at the
                  position they describe it at. A drawing, not a render. */}
              <div className="shrink-0">
                <ClipPreview
                  aspect="9:16"
                  caption={false}
                  captionPreset={params.captionPreset}
                  captionStyle={params.captionStyle}
                  hook
                  hookStyle={style}
                  className="w-28"
                />
                <p className="mt-2 w-28 text-xs leading-snug text-muted">
                  An illustration of the headline, not the finished clip.
                </p>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-5">
                <Field label="Font" asGroup>
                  <Segmented
                    label="Headline font"
                    options={CLIPSDK.fonts}
                    value={style.font}
                    onChange={(font) => setStyle({ font })}
                    disabled={disabled}
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <ColorField
                    label="Text"
                    value={style.textColor}
                    onChange={(textColor) => setStyle({ textColor })}
                    disabled={disabled}
                    error={errors["hookStyle.textColor"]}
                  />
                  <div>
                    <ColorField
                      label="Background"
                      value={style.backgroundColor ?? "#FFFFFF"}
                      onChange={(backgroundColor) =>
                        setStyle({ backgroundColor })
                      }
                      disabled={disabled || noBox}
                      error={errors["hookStyle.backgroundColor"]}
                    />
                    <label className="mt-2 inline-flex min-h-6 cursor-pointer items-center gap-2 text-sm text-body">
                      <input
                        type="checkbox"
                        checked={noBox}
                        disabled={disabled}
                        onChange={(event) =>
                          setStyle({
                            backgroundColor: event.target.checked
                              ? null
                              : (HOOK_TEMPLATE_STYLES[style.template]
                                  .backgroundColor ?? "#FFFFFF"),
                          })
                        }
                        className="size-4 rounded border-line-strong accent-violet"
                      />
                      No box
                    </label>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Position" asGroup>
                    <Segmented
                      label="Headline position"
                      options={CLIPSDK.positions}
                      value={style.position}
                      onChange={(position) => setStyle({ position })}
                      disabled={disabled}
                    />
                  </Field>
                  <Field label="Shown for" asGroup>
                    <Segmented
                      label="How long the headline stays up"
                      options={CLIPSDK.hookSeconds}
                      value={style.seconds}
                      onChange={(seconds) => setStyle({ seconds })}
                      disabled={disabled}
                    />
                  </Field>
                </div>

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

                {params.hookCustomised ? (
                  <div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => selectTemplate(style.template)}
                      className="text-sm font-medium text-violet transition-colors duration-150 hover:text-violet-hover disabled:pointer-events-none disabled:opacity-50"
                    >
                      Reset to the {templateLabel(style.template)} template
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </Disclosure>
        </>
      ) : null}
    </div>
  );
}

function templateLabel(template: HookTemplate): string {
  return (
    CLIPSDK.hookTemplates.find((entry) => entry.value === template)?.label ??
    template
  );
}
