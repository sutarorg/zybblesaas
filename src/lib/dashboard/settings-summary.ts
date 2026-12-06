import {
  CLIPSDK,
  type GenerationParams,
} from "./clipsdk";

/**
 * The settings of a job as rows a person can read.
 *
 * Used wherever a finished or running job is shown, so the same job reads the
 * same way on every page. Labels and values come from `CLIPSDK`, not from a
 * second list typed out here.
 */

export type SettingsRow = { label: string; value: string };

function labelOf<T extends { value: string; label: string }>(
  options: ReadonlyArray<T>,
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function describeParams(params: GenerationParams): SettingsRow[] {
  const rows: SettingsRow[] = [
    { label: "Clips requested", value: `${params.clips}` },
    {
      label: "Clip length",
      value: `${params.minSeconds}–${params.maxSeconds} s`,
    },
    { label: "Aspect ratio", value: labelOf(CLIPSDK.aspects, params.aspect) },
    { label: "Framing", value: labelOf(CLIPSDK.reframes, params.reframe) },
    {
      label: "Captions",
      value: params.captions
        ? `${labelOf(CLIPSDK.captionPresets, params.captionPreset)}${
            params.captionsCustomised ? ", customised" : ""
          }`
        : "Off",
    },
    { label: "Bleep swear words", value: params.bleep ? "On" : "Off" },
    {
      label: "Hook",
      value: params.hook
        ? `${labelOf(CLIPSDK.hookTemplates, params.hookStyle.template)}${
            params.hookCustomised ? ", customised" : ""
          }`
        : "Off",
    },
    { label: "Quality", value: labelOf(CLIPSDK.qualities, params.quality) },
    {
      label: "Language",
      value:
        labelOf(CLIPSDK.languages, params.language) || "Detect automatically",
    },
  ];

  if (params.firstSeconds !== null) {
    rows.push({
      label: "Part used",
      value: labelOf(
        CLIPSDK.firstSecondsOptions.map((option) => ({
          value: String(option.value),
          label: option.label,
        })),
        String(params.firstSeconds),
      ),
    });
  }

  if (params.prompt.trim()) {
    rows.push({ label: "Prompt", value: params.prompt });
  }

  return rows;
}
