/**
 * ClipSDK provider constraints.
 *
 * Every range, enum and limit below is taken from ClipSDK's own published
 * documentation and verified on the date in `VERIFIED_ON`. Nothing here is
 * guessed: the generation form validates against these values so a job can
 * never be submitted with parameters the provider would reject.
 *
 * Sources
 *   https://clipsdk.com/                      — pricing, limits, output sizes
 *   https://github.com/bitgate/clipsdk-mcp    — parameter table and defaults
 *   https://clipsdk.com/tools/youtube-clipper — accepted link sources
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
    { value: "9:16", label: "9:16 vertical", pixels: "1080 × 1920" },
    { value: "1:1", label: "1:1 square", pixels: "1080 × 1080" },
    { value: "4:5", label: "4:5 portrait", pixels: "1080 × 1350" },
    { value: "16:9", label: "16:9 landscape", pixels: "1920 × 1080" },
  ],
  defaultAspect: "9:16",

  /** `reframe` — how the crop is chosen. */
  reframes: [
    { value: "auto", label: "Auto", hint: "Follows whoever is speaking" },
    { value: "center", label: "Centre", hint: "Crops the middle of the frame" },
    { value: "none", label: "None", hint: "Whole frame over a blurred copy" },
  ],
  defaultReframe: "auto",

  /** `captions` — burned-in style. SRT and VTT are returned either way. */
  captionStyles: [
    { value: "bold", label: "Bold" },
    { value: "karaoke", label: "Karaoke" },
    { value: "minimal", label: "Minimal" },
    { value: "none", label: "None" },
  ],
  defaultCaptionStyle: "bold",

  /** `prompt` — steer the selection. */
  promptMaxLength: 500,

  /** `language` — ISO 639-1, or auto-detect when omitted. */
  languages: [
    { value: "", label: "Detect automatically" },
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
export type CaptionStyleValue =
  (typeof CLIPSDK.captionStyles)[number]["value"];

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

export type GenerationParams = {
  clips: number;
  minSeconds: number;
  maxSeconds: number;
  aspect: string;
  reframe: string;
  captions: string;
  language: string;
  prompt: string;
};

export const DEFAULT_PARAMS: GenerationParams = {
  clips: CLIPSDK.clips.default,
  minSeconds: CLIPSDK.minSeconds.default,
  maxSeconds: CLIPSDK.maxSeconds.default,
  aspect: CLIPSDK.defaultAspect,
  reframe: CLIPSDK.defaultReframe,
  captions: CLIPSDK.defaultCaptionStyle,
  language: "",
  prompt: "",
};

/** Field-level errors, keyed by parameter. Empty object means valid. */
export function validateParams(
  params: GenerationParams,
): Partial<Record<keyof GenerationParams, string>> {
  const errors: Partial<Record<keyof GenerationParams, string>> = {};

  if (
    !Number.isInteger(params.clips) ||
    params.clips < CLIPSDK.clips.min ||
    params.clips > CLIPSDK.clips.max
  ) {
    errors.clips = `Choose between ${CLIPSDK.clips.min} and ${CLIPSDK.clips.max} clips.`;
  }

  if (
    params.minSeconds < CLIPSDK.minSeconds.min ||
    params.minSeconds > CLIPSDK.minSeconds.max
  ) {
    errors.minSeconds = `Shortest clip must be ${CLIPSDK.minSeconds.min}–${CLIPSDK.minSeconds.max} seconds.`;
  }

  if (
    params.maxSeconds < CLIPSDK.maxSeconds.min ||
    params.maxSeconds > CLIPSDK.maxSeconds.max
  ) {
    errors.maxSeconds = `Longest clip must be ${CLIPSDK.maxSeconds.min}–${CLIPSDK.maxSeconds.max} seconds.`;
  }

  if (
    !errors.minSeconds &&
    !errors.maxSeconds &&
    params.maxSeconds < params.minSeconds + CLIPSDK.durationGap
  ) {
    errors.maxSeconds = `Longest must be at least ${CLIPSDK.durationGap} seconds more than shortest.`;
  }

  if (!CLIPSDK.aspects.some((entry) => entry.value === params.aspect)) {
    errors.aspect = "Choose a supported aspect ratio.";
  }
  if (!CLIPSDK.reframes.some((entry) => entry.value === params.reframe)) {
    errors.reframe = "Choose a supported reframing mode.";
  }
  if (!CLIPSDK.captionStyles.some((entry) => entry.value === params.captions)) {
    errors.captions = "Choose a supported caption style.";
  }
  if (
    params.language !== "" &&
    !CLIPSDK.languages.some((entry) => entry.value === params.language)
  ) {
    errors.language = "Choose a supported language, or detect automatically.";
  }
  if (params.prompt.length > CLIPSDK.promptMaxLength) {
    errors.prompt = `Keep the prompt under ${CLIPSDK.promptMaxLength} characters.`;
  }

  return errors;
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
