import {
  CLIPSDK,
  type StoredGenerationParams,
} from "./clipsdk";

/**
 * The settings of a job as rows a person can read.
 *
 * Used wherever a finished or running job is shown, so the same job reads the
 * same way on every page. Labels and values come from `CLIPSDK`, not from a
 * second list typed out here.
 *
 * Takes the *stored* settings, so a job run before the headline and quality
 * controls were removed still says what it was run with. A job started today
 * carries neither key and gets neither row.
 */

export type SettingsRow = { label: string; value: string };

function labelOf<T extends { value: string; label: string }>(
  options: ReadonlyArray<T>,
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function describeParams(params: StoredGenerationParams): SettingsRow[] {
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
  ];

  if (params.hook !== undefined) {
    rows.push({
      label: "Hook",
      value: params.hook
        ? `${labelOf(CLIPSDK.hookTemplates, params.hookStyle?.template ?? "")}${
            params.hookCustomised ? ", customised" : ""
          }`
        : "Off",
    });
  }

  if (params.quality !== undefined) {
    rows.push({
      label: "Quality",
      value: labelOf(CLIPSDK.qualities, params.quality),
    });
  }

  rows.push({
    label: "Language",
    value:
      labelOf(CLIPSDK.languages, params.language) || "Detect automatically",
  });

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
