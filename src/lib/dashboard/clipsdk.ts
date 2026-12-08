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
 * On 3 December 2026 the OpenAPI document widened those two ranges to 1–50
 * clips and 10–180 s, with 402 PAYMENT_REQUIRED for "this many clips, or
 * clips this long" on an account that has not paid — while `llms.txt` still
 * states 1–20 and 10–90. So the wider range is a paid-account range, not a
 * range every account has. Zybble keeps the narrower one until the owner
 * decides otherwise (see docs/DASHBOARD_UX.md).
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

  /** `caption_style.position`. */
  positions: [
    { value: "top", label: "Top" },
    { value: "middle", label: "Middle" },
    { value: "center", label: "Center" },
    { value: "bottom", label: "Bottom" },
  ],

  /** `caption_style.size`, as a multiple of the default. */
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

  /* ------------------------------------------------------------- legacy
     The headline (`hook`) and the encoding-quality controls were removed
     from the upload screen: a new job never carries either. They are kept
     here, and only here, so a job stored while they existed can still be
     read and labelled — a historical record must not be rewritten or shown
     as `undefined`. Nothing in the form, the schema for a new job or the
     provider request reads these. */

  /** `hook.template` on a job stored before the headline control was removed. */
  hookTemplates: [
    { value: "classic", label: "Classic" },
    { value: "outline", label: "Outline" },
    { value: "sticky", label: "Sticky note" },
    { value: "banner", label: "Banner" },
    { value: "pill", label: "Pill" },
  ],

  /** `quality` on a job stored before the quality control was removed. */
  qualities: [
    { value: "standard", label: "Standard" },
    { value: "high", label: "High" },
  ],

  /** The provider's own colour pattern: hex (3 or 6 digits) or a name. */
  colorPattern: "^(#?[0-9a-fA-F]{3}|#?[0-9a-fA-F]{6}|[a-zA-Z]+)$",

  /** `prompt` — steer the selection. */
  promptMaxLength: 500,

  /**
   * `first_seconds` — clip only the opening of the video. Only that part is
   * transcribed and billed, and it must be at least as long as the shortest
   * clip asked for. Null is the whole video.
   */
  firstSeconds: { min: 60, max: 10_800 },
  /** The choices offered for it. The first is "the whole video". */
  firstSecondsOptions: [
    { value: null, label: "The whole video" },
    { value: 600, label: "First 10 minutes" },
    { value: 1800, label: "First 30 minutes" },
    { value: 3600, label: "First hour" },
    { value: 7200, label: "First 2 hours" },
    { value: 10_800, label: "First 3 hours" },
  ],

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
    // Exactly what the provider lists, for a direct link and for an upload
    // alike: MP4, MOV, WebM and MKV. Anything else comes back as a failed
    // job (INPUT_UNSUPPORTED), so it is refused here instead, before a
    // customer waits for it.
    extensions: ["mp4", "mov", "webm", "mkv"],
    mimeTypes: [
      "video/mp4",
      "video/quicktime",
      "video/webm",
      "video/x-matroska",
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

/** How each accepted extension is written in a sentence. */
const SOURCE_FORMAT_NAMES: Record<string, string> = {
  mp4: "MP4",
  mov: "MOV",
  webm: "WebM",
  mkv: "MKV",
};

/**
 * The accepted file types as a sentence: "MP4, MOV, WebM or MKV".
 *
 * Every screen and error message that names the accepted types calls this,
 * so the list is written once and changes in one place when the provider's
 * list does.
 */
export function sourceFormatLabel(): string {
  const names = CLIPSDK.source.extensions.map(
    (extension) => SOURCE_FORMAT_NAMES[extension] ?? extension.toUpperCase(),
  );
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`;
}

/* ------------------------------------------------------------ URL import */

/**
 * Link sources ClipSDK documents as accepted.
 *
 * Arbitrary URLs are rejected. This is the provider's own list, read from
 * `video_url` in its OpenAPI document on 3 December 2026: "a link to one
 * video on YouTube, TikTok, Twitch, Kick, X, Facebook, Loom, Zoom, Google
 * Drive, Dropbox, Dailymotion, Streamable, Vidyard, Wistia or LinkedIn, a
 * direct link to the video file (MP4, MOV, WebM or MKV) or the video_url
 * from POST /v1/uploads". Other page links, such as Vimeo or Instagram,
 * are a 400 from the provider, so they are refused here first.
 *
 * `hosts` are matched exactly. `suffixes` are matched on the domain and
 * its subdomains, for platforms that hand out links from regional or
 * per-account hosts (a Zoom recording lives on `us02web.zoom.us`).
 *
 * Importing from a third-party platform relies on ClipSDK's arrangement with
 * that platform, not Zybble's.
 *
 * NOTE: the upload screen accepts every link in this list. The owner has
 * approved mentioning link import in marketing copy (8 December 2026), so the
 * public pages describe it — the features and help pages, the OpusClip
 * comparison and the 2short.ai, Submagic and VEED comparisons. That copy
 * names YouTube, TikTok and Twitch links and direct file links; keep it in
 * step with this list. A linked video cannot be measured before the job
 * starts, so `estimateLinkedJob` holds the three-hour maximum.
 */
export const URL_IMPORT = {
  enabled: true,
  platforms: [
    { id: "youtube", label: "YouTube", hosts: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"], suffixes: [] },
    { id: "tiktok", label: "TikTok", hosts: ["tiktok.com", "www.tiktok.com", "vm.tiktok.com"], suffixes: [] },
    { id: "twitch", label: "Twitch", hosts: ["twitch.tv", "www.twitch.tv", "clips.twitch.tv"], suffixes: [] },
    { id: "kick", label: "Kick", hosts: ["kick.com", "www.kick.com"], suffixes: [] },
    { id: "x", label: "X", hosts: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"], suffixes: [] },
    { id: "facebook", label: "Facebook", hosts: ["facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch"], suffixes: [] },
    { id: "loom", label: "Loom", hosts: ["loom.com", "www.loom.com"], suffixes: [] },
    { id: "zoom", label: "Zoom", hosts: ["zoom.us", "www.zoom.us"], suffixes: ["zoom.us"] },
    { id: "google-drive", label: "Google Drive", hosts: ["drive.google.com", "docs.google.com"], suffixes: [] },
    { id: "dropbox", label: "Dropbox", hosts: ["dropbox.com", "www.dropbox.com", "dl.dropboxusercontent.com"], suffixes: [] },
    { id: "dailymotion", label: "Dailymotion", hosts: ["dailymotion.com", "www.dailymotion.com", "dai.ly"], suffixes: [] },
    { id: "streamable", label: "Streamable", hosts: ["streamable.com", "www.streamable.com"], suffixes: [] },
    { id: "vidyard", label: "Vidyard", hosts: ["vidyard.com", "www.vidyard.com", "share.vidyard.com"], suffixes: [] },
    { id: "wistia", label: "Wistia", hosts: ["wistia.com", "www.wistia.com", "fast.wistia.net", "embed.wistia.com"], suffixes: [] },
    { id: "linkedin", label: "LinkedIn", hosts: ["linkedin.com", "www.linkedin.com"], suffixes: [] },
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

  const platform = URL_IMPORT.platforms.find(
    (entry) =>
      (entry.hosts as readonly string[]).includes(host) ||
      (entry.suffixes as readonly string[]).some(
        (suffix) => host === suffix || host.endsWith(`.${suffix}`),
      ),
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

/**
 * The name a linked video is given in the customer's lists.
 *
 * A platform link has no filename, so it is named for the platform it came
 * from. A direct file link is named for its last path segment, which is what
 * the customer would have called the file. Either way the result fits the
 * 255-character column and is never empty.
 */
export function linkedSourceLabel(
  result: { kind: "platform"; platform: string } | { kind: "file" },
  url: string,
): string {
  if (result.kind === "platform") return `${result.platform} video`;

  let segment = "";
  try {
    segment = decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "");
  } catch {
    // A malformed escape sequence is not worth failing an import over.
    segment = "";
  }
  const name = segment.replace(/\s+/g, " ").trim();
  return [...name].slice(0, 255).join("") || "Linked video file";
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

/**
 * The on-screen headline, as stored on a job from before the headline
 * control was removed. Every field maps to one `hook` key. Read-only: a new
 * job is always sent with `hook: false`.
 */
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

/** The settings a job is started with. */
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
  language: string;
  prompt: string;
  /**
   * Clip only the first N seconds of the source. Null is the whole video.
   * Only that part is transcribed and billed.
   */
  firstSeconds: number | null;
};

/**
 * The settings as they are stored on a generation row.
 *
 * `generations.params` is written once, by whatever version of the form was
 * current when the job started, and is never rewritten. A job from before
 * the headline and quality controls were removed carries `hook`,
 * `hookStyle`, `hookCustomised` and `quality`; a job started today carries
 * none of them. Both read through this type, so a historical job shows what
 * it was actually run with instead of being flattened onto today's defaults.
 */
export type StoredGenerationParams = GenerationParams & {
  /** Burn each clip's title in as a headline. Absent on a job started today. */
  hook?: boolean;
  hookStyle?: HookStyle;
  hookCustomised?: boolean;
  /** `high` billed at 1.5× the job's price. Absent on a job started today. */
  quality?: QualityValue;
};

/**
 * The style a preset starts from.
 *
 * The provider owns the real defaults and applies them when the request
 * carries only the preset name. These values are what the form shows before
 * a customer touches anything, and what is sent if they do — so they are
 * kept in step with how each preset is drawn in the provider's own interface.
 *
 * One position is stated rather than left to the provider: Minimal sits in
 * the middle of the frame, as it does in the provider's own interface. The
 * provider's default position for a preset is not documented, so
 * `lib/clipsdk/request.ts` sends Minimal as a full style whatever the
 * customer has touched. The two must be changed together.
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
    // In the middle, like every other preset: the provider's interface draws
    // Minimal centred on a plate, and the preview and the request say so too.
    position: "middle",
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
  language: "",
  prompt: "",
  firstSeconds: null,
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
 *
 * It is strict: a key the form does not produce is refused rather than
 * ignored. That is what keeps the removed controls removed — a request
 * carrying `quality: "high"` or `hook: true` is rejected at the edge, so
 * the 1.5× multiplier and the headline cannot come back through a crafted
 * body. Stored rows are read with `storedParamsSchema` instead.
 */
const paramsShape = {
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
  language: z
    .string()
    .refine(
      (value) =>
        value === "" ||
        CLIPSDK.languages.some((entry) => entry.value === value),
      "Choose a supported language, or detect automatically.",
    ),
  prompt: z.string().max(CLIPSDK.promptMaxLength),
  // Optional on the wire and null in the type: a job stored before this
  // setting existed has no value for it, and must still read back exactly
  // as it was sent.
  firstSeconds: z
    .number()
    .int()
    .min(CLIPSDK.firstSeconds.min)
    .max(CLIPSDK.firstSeconds.max)
    .nullable()
    .default(null),
};

/** What a job may be started with. Strict — see above. */
export const generationParamsSchema = z
  .strictObject(paramsShape)
  .refine((value) => value.maxSeconds >= value.minSeconds + CLIPSDK.durationGap, {
    message: `Longest must be at least ${CLIPSDK.durationGap} seconds more than shortest.`,
    path: ["maxSeconds"],
  })
  .refine(
    (value) =>
      value.firstSeconds === null || value.firstSeconds >= value.minSeconds,
    {
      // The provider refuses a window shorter than the shortest clip asked
      // for: it could not produce one.
      message: "The part of the video to use must be at least as long as the shortest clip.",
      path: ["firstSeconds"],
    },
  );

/**
 * What a stored `generations.params` value may contain.
 *
 * The current shape plus the four keys a job from before the headline and
 * quality controls were removed carries. Optional, so a row written today
 * reads back unchanged; validated, so a row written then is not trusted
 * blindly either.
 */
export const storedParamsSchema = z
  .object({
    ...paramsShape,
    hook: z.boolean().optional(),
    hookCustomised: z.boolean().optional(),
    hookStyle: z
      .object({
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
      })
      .optional(),
    quality: z.enum(qualityValues).optional(),
  })
  .refine((value) => value.maxSeconds >= value.minSeconds + CLIPSDK.durationGap, {
    message: `Longest must be at least ${CLIPSDK.durationGap} seconds more than shortest.`,
    path: ["maxSeconds"],
  })
  .refine(
    (value) =>
      value.firstSeconds === null || value.firstSeconds >= value.minSeconds,
    {
      message: "The part of the video to use must be at least as long as the shortest clip.",
      path: ["firstSeconds"],
    },
  );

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
 *
 * The result is what a new job may be started with, so the keys that only a
 * historical row carries are dropped — a follow-up job reuses the earlier
 * job's settings, and the headline and the quality multiplier are not
 * settings any more.
 */
export function normaliseParams(raw: unknown): GenerationParams {
  return currentParams(readStoredParams(raw));
}

/**
 * The stored settings of a job, including the keys only a historical row
 * carries.
 *
 * Used wherever a job is displayed, so a job run with a headline or at high
 * quality says so rather than pretending those controls never existed.
 */
export function readStoredParams(raw: unknown): StoredGenerationParams {
  const parsed = storedParamsSchema.safeParse(raw);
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

  const candidate: StoredGenerationParams = {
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
    firstSeconds: null,
  };

  const merged = storedParamsSchema.safeParse(candidate);
  return merged.success ? merged.data : DEFAULT_PARAMS;
}

/** The current settings of a stored job, without the historical keys. */
export function currentParams(stored: StoredGenerationParams): GenerationParams {
  const {
    hook: _hook,
    hookStyle: _hookStyle,
    hookCustomised: _hookCustomised,
    quality: _quality,
    ...current
  } = stored;
  return current;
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
      reason: `Unsupported format. Accepted: ${sourceFormatLabel()}.`,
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
