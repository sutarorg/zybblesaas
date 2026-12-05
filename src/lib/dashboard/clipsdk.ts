import { z } from "zod";

/**
 * ClipSDK provider constraints.
 *
 * Every range, enum and limit below is taken from ClipSDK's own published
 * specification and verified on the date in `VERIFIED_ON`. Nothing here is
 * guessed: the generation form validates against these values so a job can
 * never be submitted with parameters the provider would reject.
 *
 * Sources
 *   https://api.clipsdk.com/openapi.json  — the request and job schemas
 *   https://api.clipsdk.com/llms.txt      — ranges, pricing and limits
 *
 * Where the two disagree on a *range*, the narrower figure is used:
 * `clips` 1–20 and clip length 10–90 s are the limits Zybble sells, and a
 * range wider than the product promises is not an improvement.
 *
 * Re-verify on the cadence in docs/DASHBOARD_DATA_REQUIREMENTS.md. If the
 * provider changes a range, this file changes and the form follows — there is
 * no second copy of these numbers anywhere in the UI.
 */

export const CLIPSDK = {
  verifiedOn: "3 December 2026",
  endpoint: "https://api.clipsdk.com/v1/clips",

  /** `clips` — how many clips to return. */
  clips: { min: 1, max: 20, default: 5 },

  /** `min_seconds` — shortest clip. */
  minSeconds: { min: 10, max: 85, default: 20 },

  /** `max_seconds` — longest clip. Must be at least minSeconds + gap. */
  maxSeconds: { min: 15, max: 90, default: 60 },

  /** Documented requirement: max_seconds >= min_seconds + 5. */
  durationGap: 5,

  /** `aspect` — output framing. */
  aspects: [
    {
      value: "9:16",
      label: "9:16 vertical",
      use: "Shorts, Reels, TikTok",
      pixels: "1080 × 1920",
    },
    {
      value: "4:5",
      label: "4:5 portrait",
      use: "Feed posts",
      pixels: "1080 × 1350",
    },
    {
      value: "1:1",
      label: "1:1 square",
      use: "Square",
      pixels: "1080 × 1080",
    },
    {
      value: "16:9",
      label: "16:9 landscape",
      use: "Widescreen",
      pixels: "1920 × 1080",
    },
  ],
  defaultAspect: "9:16",

  /** `reframe` — how the crop is chosen. */
  reframes: [
    {
      value: "auto",
      label: "Follow the speaker",
      hint: "Keeps whoever talks in frame",
    },
    {
      value: "center",
      label: "Center crop",
      hint: "For one speaker who stays put",
    },
    {
      value: "none",
      label: "Full frame",
      hint: "For slides and screen shares",
    },
  ],
  defaultReframe: "auto",

  /**
   * `captions` — burned-in style. A preset name, or a style object built
   * from the fields below. SRT and VTT are returned either way.
   */
  captionPresets: [
    { value: "bold", label: "Bold" },
    { value: "karaoke", label: "Karaoke" },
    { value: "minimal", label: "Minimal" },
    { value: "punch", label: "Punch" },
    { value: "boxed", label: "Boxed" },
    { value: "neon", label: "Neon" },
    { value: "clean", label: "Clean" },
    { value: "flash", label: "Flash" },
  ],
  defaultCaptionPreset: "bold",

  /** `caption_style.font` — the fonts the provider can render. */
  fonts: [
    { value: "Montserrat", label: "Montserrat" },
    { value: "Anton", label: "Anton" },
    { value: "Bebas Neue", label: "Bebas Neue" },
    { value: "Poppins", label: "Poppins" },
  ],

  /** `caption_style.position` and `hook.position`. */
  positions: [
    { value: "top", label: "Top" },
    { value: "middle", label: "Middle" },
    { value: "bottom", label: "Bottom" },
  ],

  /** `caption_style.size` and `hook.size`, as a multiple of the default. */
  size: { min: 0.5, max: 2, step: 0.05, default: 1 },

  /** `caption_style.max_words` — words on one caption line. */
  maxWords: { min: 1, max: 8, default: 3 },

  /**
   * `caption_style.keyword_color` — null turns key words off. The provider
   * accepts a hex colour or a colour name; `gradient` is the name its own
   * interface uses for the multi-colour option.
   */
  keywordColors: [
    { value: null, label: "Off" },
    { value: "#22c55e", label: "Green" },
    { value: "#facc15", label: "Yellow" },
    { value: "#22d3ee", label: "Cyan" },
    { value: "#e879f9", label: "Magenta" },
    { value: "#fb923c", label: "Orange" },
    { value: "gradient", label: "Gradient" },
  ],

  /** `hook.template` — the starting look of the on-screen headline. */
  hookTemplates: [
    { value: "classic", label: "Classic" },
    { value: "outline", label: "Outline" },
    { value: "sticky", label: "Sticky note" },
    { value: "banner", label: "Banner" },
    { value: "pill", label: "Pill" },
  ],
  defaultHookTemplate: "classic",

  /** `hook.seconds` — how long the headline stays up. Null is the whole clip. */
  hookSeconds: [
    { value: 3, label: "3 s" },
    { value: 5, label: "5 s" },
    { value: 10, label: "10 s" },
    { value: null, label: "Whole clip" },
  ],

  /** `quality` — `high` bills at 1.5× the job's price. */
  qualities: [
    { value: "standard", label: "Standard" },
    { value: "high", label: "High" },
  ],
  defaultQuality: "standard",

  /** The provider's own colour pattern: hex (3 or 6 digits) or a name. */
  colorPattern: "^(#?[0-9a-fA-F]{3}|#?[0-9a-fA-F]{6}|[a-zA-Z]+)$",

  /** `prompt` — steer the selection. */
  promptMaxLength: 500,

  /** `language` — ISO 639-1, or auto-detect when omitted. */
  languages: [
    { value: "", label: "Auto-detect" },
    { value: "en", label: "English" },
    { value: "es", label: "Spanish" },
    { value: "fr", label: "French" },
    { value: "de", label: "German" },
    { value: "pt", label: "Portuguese" },
    { value: "it", label: "Italian" },
    { value: "nl", label: "Dutch" },
    { value: "hi", label: "Hindi" },
    { value: "ja", label: "Japanese" },
  ],

  /** Source limits. */
  source: {
    maxBytes: 5 * 1024 * 1024 * 1024,
    maxBytesLabel: "5 GB",
    maxDurationHours: 48,
    /** Past this, ClipSDK clips the first N hours only. */
    clippedAfterHours: 3,
    extensions: ["mp4", "mov", "webm", "mkv", "m4v", "avi", "mpg", "mpeg"],
    mimeTypes: [
      "video/mp4",
      "video/quicktime",
      "video/webm",
      "video/x-matroska",
      "video/x-m4v",
      "video/x-msvideo",
      "video/mpeg",
    ],
    /** Included quality ceiling before the higher-rate tier applies. */
    includedQuality: "1080p60 and 20 Mb/s",
  },

  /** Each completed clip returns these files. */
  outputsPerClip: ["MP4", "Poster image", "SRT", "VTT"],

  /** Provider cost, used to sanity-check the credit policy. */
  providerCost: {
    perSourceMinuteUsd: 0.03,
    reducedPerSourceMinuteUsd: 0.02,
    reducedAfterMinutesPerMonth: 2000,
  },
} as const;

export type AspectValue = (typeof CLIPSDK.aspects)[number]["value"];
export type ReframeValue = (typeof CLIPSDK.reframes)[number]["value"];
export type CaptionPreset = (typeof CLIPSDK.captionPresets)[number]["value"];
export type FontValue = (typeof CLIPSDK.fonts)[number]["value"];
export type PositionValue = (typeof CLIPSDK.positions)[number]["value"];
export type HookTemplate = (typeof CLIPSDK.hookTemplates)[number]["value"];
export type QualityValue = (typeof CLIPSDK.qualities)[number]["value"];

/* ------------------------------------------------------------ URL import */

/**
 * Link sources ClipSDK documents as accepted.
 *
 * Arbitrary URLs are rejected. ClipSDK's own pages name YouTube, TikTok and
 * Twitch alongside direct links to a video file; "and more" appears in their
 * copy but is not a specification, so nothing beyond the named platforms is
 * accepted here.
 *
 * NOTE FOR THE OWNER: importing from a third-party platform relies on
 * ClipSDK's arrangement with that platform, not Zybble's. The separate
 * question of whether Zybble should *market* a YouTube workflow is still
 * open — no marketing page advertises link import until the owner decides.
 */
export const URL_IMPORT = {
  enabled: true,
  platforms: [
    { id: "youtube", label: "YouTube", hosts: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"] },
    { id: "tiktok", label: "TikTok", hosts: ["tiktok.com", "www.tiktok.com", "vm.tiktok.com"] },
    { id: "twitch", label: "Twitch", hosts: ["twitch.tv", "www.twitch.tv", "clips.twitch.tv"] },
  ],
  /** A direct link to a video file is always acceptable. */
  allowDirectFileLinks: true,
} as const;

export type UrlImportResult =
  | { ok: true; kind: "platform"; platform: string; url: string }
  | { ok: true; kind: "file"; url: string }
  | { ok: false; reason: string };

export function validateSourceUrl(raw: string): UrlImportResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, reason: "Paste a link to import." };

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, reason: "That isn't a complete URL. Include https://" };
  }

  if (url.protocol !== "https:") {
    return { ok: false, reason: "Links must start with https://" };
  }

  // ClipSDK requires the default port and no embedded credentials. Both are
  // worth checking here rather than letting the provider refuse: a URL with a
  // username and password is a customer's own credential, and forwarding it
  // to a third party in a request body is a disclosure whether or not the
  // provider accepts it.
  if (url.username || url.password) {
    return {
      ok: false,
      reason:
        "Remove the username and password from the link. A link with credentials is never sent to the processing service.",
    };
  }

  if (url.port && url.port !== "443") {
    return {
      ok: false,
      reason: "Links must use the default port (443).",
    };
  }

  const host = url.hostname.toLowerCase();

  const platform = URL_IMPORT.platforms.find((entry) =>
    (entry.hosts as readonly string[]).includes(host),
  );
  if (platform) {
    return { ok: true, kind: "platform", platform: platform.label, url: trimmed };
  }

  if (URL_IMPORT.allowDirectFileLinks) {
    const extension = url.pathname.split(".").pop()?.toLowerCase() ?? "";
    if ((CLIPSDK.source.extensions as readonly string[]).includes(extension)) {
      return { ok: true, kind: "file", url: trimmed };
    }
  }

  const named = URL_IMPORT.platforms.map((entry) => entry.label).join(", ");
  return {
    ok: false,
    reason: `Only ${named} links and direct links to a video file are accepted. Upload the file instead if it's hosted somewhere else.`,
  };
}

/* ---------------------------------------------------- parameter validation */

/** Burned-in caption styling. Every field maps to one `caption_style` key. */
export type CaptionStyle = {
  font: FontValue;
  position: PositionValue;
  /** Words on one line, 1–8. */
  maxWords: number;
  uppercase: boolean;
  textColor: string;
  highlightColor: string;
  outlineColor: string;
  /** Multiple of the default size, 0.5–2. */
  size: number;
  /** Null turns key words off. */
  keywordColor: string | null;
  popIn: boolean;
};

/** The on-screen headline. Every field maps to one `hook` key. */
export type HookStyle = {
  template: HookTemplate;
  font: FontValue;
  position: PositionValue;
  textColor: string;
  /** Null draws the headline with no box behind it. */
  backgroundColor: string | null;
  size: number;
  /** Seconds on screen, or null for the whole clip. */
  seconds: number | null;
};

export type GenerationParams = {
  clips: number;
  minSeconds: number;
  maxSeconds: number;
  aspect: string;
  reframe: string;
  /** Burned-in captions on or off. */
  captions: boolean;
  captionPreset: CaptionPreset;
  captionStyle: CaptionStyle;
  /**
   * False while the style still matches the preset, so the request carries
   * the preset name and the provider's own defaults are used. True once a
   * customer has changed a control, so the request carries the style object.
   */
  captionsCustomised: boolean;
  /** Bleep swear words in the audio and star them out on screen. */
  bleep: boolean;
  /** Burn each clip's title in as a headline. */
  hook: boolean;
  hookStyle: HookStyle;
  /** True once a customer has changed a headline control. */
  hookCustomised: boolean;
  quality: QualityValue;
  language: string;
  prompt: string;
};

/**
 * The style a preset starts from.
 *
 * The provider owns the real defaults and applies them when the request
 * carries only the preset name. These values are what the form shows before
 * a customer touches anything, and what is sent if they do — so they are
 * kept in step with how each preset is drawn in the provider's own interface.
 */
export const CAPTION_PRESET_STYLES: Record<CaptionPreset, CaptionStyle> = {
  bold: {
    font: "Montserrat",
    position: "middle",
    maxWords: 3,
    uppercase: true,
    textColor: "#FFFFFF",
    highlightColor: "#FFE14D",
    outlineColor: "#000000",
    size: 1,
    keywordColor: null,
    popIn: false,
  },
  karaoke: {
    font: "Montserrat",
    position: "middle",
    maxWords: 3,
    uppercase: false,
    textColor: "#FFFFFF",
    highlightColor: "#38BDF8",
    outlineColor: "#000000",
    size: 1,
    keywordColor: null,
    popIn: false,
  },
  minimal: {
    font: "Poppins",
    position: "bottom",
    maxWords: 6,
    uppercase: false,
    textColor: "#FFFFFF",
    highlightColor: "#FFFFFF",
    outlineColor: "#000000",
    size: 0.8,
    keywordColor: null,
    popIn: false,
  },
  punch: {
    font: "Anton",
    position: "middle",
    maxWords: 3,
    uppercase: true,
    textColor: "#FFFFFF",
    highlightColor: "#FFE14D",
    outlineColor: "#000000",
    size: 1.15,
    keywordColor: null,
    popIn: false,
  },
  boxed: {
    font: "Montserrat",
    position: "middle",
    maxWords: 3,
    uppercase: false,
    textColor: "#FFFFFF",
    highlightColor: "#EF4444",
    outlineColor: "#000000",
    size: 1,
    keywordColor: null,
    popIn: false,
  },
  neon: {
    font: "Anton",
    position: "middle",
    maxWords: 3,
    uppercase: true,
    textColor: "#22D3EE",
    highlightColor: "#E879F9",
    outlineColor: "#000000",
    size: 1,
    keywordColor: null,
    popIn: false,
  },
  clean: {
    font: "Poppins",
    position: "middle",
    maxWords: 4,
    uppercase: false,
    textColor: "#FFFFFF",
    highlightColor: "#22C55E",
    outlineColor: "#000000",
    size: 1,
    keywordColor: null,
    popIn: false,
  },
  flash: {
    font: "Anton",
    position: "middle",
    maxWords: 1,
    uppercase: true,
    textColor: "#FFE14D",
    highlightColor: "#FFE14D",
    outlineColor: "#000000",
    size: 1.4,
    keywordColor: null,
    popIn: true,
  },
};

/**
 * The style each headline template starts from.
 *
 * As with the caption presets, the provider owns the real defaults; these are
 * what the form shows and what is sent when the customer picks a template.
 * They follow how each template is drawn in the provider's own interface:
 * classic is black on a white box, outline has no box at all, sticky note is
 * black on yellow, banner is white on red and pill is white on black.
 */
export const HOOK_TEMPLATE_STYLES: Record<HookTemplate, HookStyle> = {
  classic: {
    template: "classic",
    font: "Montserrat",
    position: "top",
    textColor: "#000000",
    backgroundColor: "#FFFFFF",
    size: 1,
    seconds: 5,
  },
  outline: {
    template: "outline",
    font: "Montserrat",
    position: "top",
    textColor: "#FFFFFF",
    backgroundColor: null,
    size: 1,
    seconds: 5,
  },
  sticky: {
    template: "sticky",
    font: "Montserrat",
    position: "top",
    textColor: "#000000",
    backgroundColor: "#FFE14D",
    size: 1,
    seconds: 5,
  },
  banner: {
    template: "banner",
    font: "Anton",
    position: "top",
    textColor: "#FFFFFF",
    backgroundColor: "#EF4444",
    size: 1,
    seconds: 5,
  },
  pill: {
    template: "pill",
    font: "Poppins",
    position: "top",
    textColor: "#FFFFFF",
    backgroundColor: "#000000",
    size: 1,
    seconds: 5,
  },
};

export const DEFAULT_PARAMS: GenerationParams = {
  clips: CLIPSDK.clips.default,
  minSeconds: CLIPSDK.minSeconds.default,
  maxSeconds: CLIPSDK.maxSeconds.default,
  aspect: CLIPSDK.defaultAspect,
  reframe: CLIPSDK.defaultReframe,
  captions: true,
  captionPreset: CLIPSDK.defaultCaptionPreset,
  captionStyle: CAPTION_PRESET_STYLES[CLIPSDK.defaultCaptionPreset],
  captionsCustomised: false,
  bleep: false,
  hook: true,
  hookStyle: HOOK_TEMPLATE_STYLES[CLIPSDK.defaultHookTemplate],
  hookCustomised: false,
  quality: CLIPSDK.defaultQuality,
  language: "",
  prompt: "",
};

const presetValues = CLIPSDK.captionPresets.map((entry) => entry.value) as [
  CaptionPreset,
  ...CaptionPreset[],
];
const fontValues = CLIPSDK.fonts.map((entry) => entry.value) as [
  FontValue,
  ...FontValue[],
];
const positionValues = CLIPSDK.positions.map((entry) => entry.value) as [
  PositionValue,
  ...PositionValue[],
];
const templateValues = CLIPSDK.hookTemplates.map((entry) => entry.value) as [
  HookTemplate,
  ...HookTemplate[],
];
const qualityValues = CLIPSDK.qualities.map((entry) => entry.value) as [
  QualityValue,
  ...QualityValue[],
];
const aspectValues = CLIPSDK.aspects.map((entry) => entry.value) as [
  AspectValue,
  ...AspectValue[],
];
const reframeValues = CLIPSDK.reframes.map((entry) => entry.value) as [
  ReframeValue,
  ...ReframeValue[],
];

const color = (label: string) =>
  z
    .string()
    .regex(
      new RegExp(CLIPSDK.colorPattern),
      `${label} must be a hex colour such as #FFE14D, or a colour name.`,
    );

const nullableColor = (label: string) => color(label).nullable();

/**
 * The one schema for a generation's settings.
 *
 * The browser validates with it to show field-level messages, and
 * `POST /api/generations` validates with the same schema before anything is
 * reserved — so the two cannot drift and a crafted request cannot reach the
 * provider with values the form would have refused.
 */
export const generationParamsSchema = z
  .object({
    clips: z
      .number()
      .int()
      .min(CLIPSDK.clips.min)
      .max(CLIPSDK.clips.max),
    minSeconds: z
      .number()
      .int()
      .min(CLIPSDK.minSeconds.min)
      .max(CLIPSDK.minSeconds.max),
    maxSeconds: z
      .number()
      .int()
      .min(CLIPSDK.maxSeconds.min)
      .max(CLIPSDK.maxSeconds.max),
    aspect: z.enum(aspectValues),
    reframe: z.enum(reframeValues),
    captions: z.boolean(),
    captionPreset: z.enum(presetValues),
    captionStyle: z.object({
      font: z.enum(fontValues),
      position: z.enum(positionValues),
      maxWords: z
        .number()
        .int()
        .min(CLIPSDK.maxWords.min)
        .max(CLIPSDK.maxWords.max),
      uppercase: z.boolean(),
      textColor: color("Text colour"),
      highlightColor: color("Highlight colour"),
      outlineColor: color("Outline colour"),
      size: z
        .number()
        .min(CLIPSDK.size.min)
        .max(CLIPSDK.size.max),
      keywordColor: nullableColor("Key word colour"),
      popIn: z.boolean(),
    }),
    captionsCustomised: z.boolean(),
    bleep: z.boolean(),
    hook: z.boolean(),
    hookCustomised: z.boolean(),
    hookStyle: z.object({
      template: z.enum(templateValues),
      font: z.enum(fontValues),
      position: z.enum(positionValues),
      textColor: color("Headline text colour"),
      backgroundColor: nullableColor("Headline background colour"),
      size: z
        .number()
        .min(CLIPSDK.size.min)
        .max(CLIPSDK.size.max),
      seconds: z.number().int().min(1).max(90).nullable(),
    }),
    quality: z.enum(qualityValues),
    language: z
      .string()
      .refine(
        (value) =>
          value === "" ||
          CLIPSDK.languages.some((entry) => entry.value === value),
        "Choose a supported language, or detect automatically.",
      ),
    prompt: z.string().max(CLIPSDK.promptMaxLength),
  })
  .refine((value) => value.maxSeconds >= value.minSeconds + CLIPSDK.durationGap, {
    message: `Longest must be at least ${CLIPSDK.durationGap} seconds more than shortest.`,
    path: ["maxSeconds"],
  });

/**
 * Field-level errors, keyed by parameter. Empty object means valid.
 *
 * Nested fields are keyed by their path, e.g. `captionStyle.textColor`.
 */
export function validateParams(
  params: GenerationParams,
): Partial<Record<keyof GenerationParams | string, string>> {
  const result = generationParamsSchema.safeParse(params);
  if (result.success) return {};

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "(form)";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

/** True when a preset has been changed away from the style it starts from. */
export function isCaptionStyleCustomised(
  preset: CaptionPreset,
  style: CaptionStyle,
): boolean {
  const base = CAPTION_PRESET_STYLES[preset];
  return (Object.keys(base) as Array<keyof CaptionStyle>).some(
    (key) => base[key] !== style[key],
  );
}

/** True when the headline style has been changed away from its template. */
export function isHookStyleCustomised(style: HookStyle): boolean {
  const base = HOOK_TEMPLATE_STYLES[style.template];
  return (Object.keys(base) as Array<keyof HookStyle>).some(
    (key) => base[key] !== style[key],
  );
}

/**
 * Coerces a stored `params` value into the current shape.
 *
 * `generations.params` is a JSON column written by whatever version of the
 * form was current when the job started, so a row written before captions
 * gained presets and styles has a different shape from one written today.
 * This reads either: values that validate are used as they are, and the
 * older shape is mapped onto the fields it corresponds to. Anything that
 * still does not validate falls back to the defaults rather than being
 * shown as `undefined`.
 */
export function normaliseParams(raw: unknown): GenerationParams {
  const parsed = generationParamsSchema.safeParse(raw);
  if (parsed.success) return parsed.data;

  const stored = (typeof raw === "object" && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;
  const number = (value: unknown, fallback: number) =>
    typeof value === "number" && Number.isFinite(value) ? value : fallback;
  const text = (value: unknown) => (typeof value === "string" ? value : "");

  // The older shape stored captions as a preset name, or "none" for off.
  const legacyCaptions = text(stored.captions);
  const preset = presetValues.find((value) => value === legacyCaptions);

  const candidate: GenerationParams = {
    ...DEFAULT_PARAMS,
    clips: number(stored.clips, DEFAULT_PARAMS.clips),
    minSeconds: number(stored.minSeconds, DEFAULT_PARAMS.minSeconds),
    maxSeconds: number(stored.maxSeconds, DEFAULT_PARAMS.maxSeconds),
    aspect: text(stored.aspect) || DEFAULT_PARAMS.aspect,
    reframe: text(stored.reframe) || DEFAULT_PARAMS.reframe,
    captions: legacyCaptions !== "none",
    captionPreset: preset ?? DEFAULT_PARAMS.captionPreset,
    captionStyle: CAPTION_PRESET_STYLES[preset ?? DEFAULT_PARAMS.captionPreset],
    captionsCustomised: false,
    language: text(stored.language),
    prompt: text(stored.prompt),
  };

  const merged = generationParamsSchema.safeParse(candidate);
  return merged.success ? merged.data : DEFAULT_PARAMS;
}

/** Checks a chosen file against the provider's documented source limits. */
export function validateSourceFile(file: {
  name: string;
  size: number;
  type: string;
}): { ok: true } | { ok: false; reason: string } {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const extensionOk = (CLIPSDK.source.extensions as readonly string[]).includes(
    extension,
  );
  const mimeOk =
    file.type === "" ||
    (CLIPSDK.source.mimeTypes as readonly string[]).includes(file.type);

  if (!extensionOk || !mimeOk) {
    return {
      ok: false,
      reason: `Unsupported format. Accepted: ${CLIPSDK.source.extensions.join(", ").toUpperCase()}.`,
    };
  }

  if (file.size > CLIPSDK.source.maxBytes) {
    return {
      ok: false,
      reason: `That file is larger than the ${CLIPSDK.source.maxBytesLabel} limit.`,
    };
  }

  if (file.size === 0) {
    return { ok: false, reason: "That file is empty." };
  }

  return { ok: true };
}
