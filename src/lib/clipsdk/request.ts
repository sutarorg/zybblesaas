import type { GenerationParams } from "@/lib/dashboard/clipsdk";

/**
 * The ClipSDK request body, and the one function that builds it.
 *
 * There is one caller: the generation pipeline, which sends it.
 *
 * Nothing here reads the environment or the network, so the module is safe
 * to import from a browser component. The API key is never part of a request
 * body — it travels in a header, added in `client.ts`.
 */

export type ProviderCaptionStyle = {
  preset: string;
  font: string;
  position: string;
  max_words: number;
  uppercase: boolean;
  text_color: string;
  highlight_color: string;
  outline_color: string;
  size: number;
  keyword_color: string | null;
  pop_in: boolean;
};

export type ProviderHookStyle = {
  template: string;
  font: string;
  position: string;
  text_color: string;
  /** Null draws the headline with no box behind it. */
  background_color: string | null;
  size: number;
  /** Null keeps it up for the whole clip. */
  seconds: number | null;
};

export type ProviderClipsRequest = {
  /** The video to clip. Left out only when `from_job` names an earlier job. */
  video_url?: string;
  /**
   * An earlier clips job of this account, under 7 days old: clips its video
   * again, skipping the moments it already clipped. The provider's schema
   * requires `video_url` or `from_job`, never both — this module never
   * builds a request with both.
   */
  from_job?: string;
  clips?: number;
  min_seconds?: number;
  max_seconds?: number;
  aspect?: "9:16" | "1:1" | "4:5" | "16:9";
  reframe?: "auto" | "center" | "none";
  captions?: string | false | ProviderCaptionStyle;
  /**
   * The on-screen headline. Removed from the product: this builder sends
   * `false` for every new job, whatever a stored row says.
   */
  hook?: boolean | ProviderHookStyle;
  bleep?: boolean;
  /** Always `standard` for a new job — `high` bills at 1.5×. */
  quality?: "standard" | "high";
  language?: string;
  prompt?: string;
  /** Clip only the opening of the video; only that part is billed. */
  first_seconds?: number;
  webhook_url?: string;
};

/** The settings, with the source and the callback left to the caller. */
export type ProviderClipsSettings = Omit<
  ProviderClipsRequest,
  "video_url" | "from_job" | "webhook_url"
>;

/**
 * Turns the form's settings into the provider's request body.
 *
 * `captions` is the preset name while the style is untouched, so the
 * provider's own defaults for that preset apply. Once a customer changes a
 * control the full style object is sent instead — every field, because the
 * provider treats an object as the complete style rather than a patch.
 *
 * `hook` and `quality` are constants. Both controls were removed from the
 * product, and a stored row that carries them is read for display only: a
 * job sent today never burns in a headline and never bills at the 1.5×
 * multiplier. `params` is typed as the current shape, so a caller cannot
 * reintroduce either through a cast.
 */
export function toProviderRequest(
  params: GenerationParams,
): ProviderClipsSettings {
  const captions: ProviderClipsRequest["captions"] = !params.captions
    ? false
    : params.captionsCustomised
      ? {
          preset: params.captionPreset,
          font: params.captionStyle.font,
          position: params.captionStyle.position,
          max_words: params.captionStyle.maxWords,
          uppercase: params.captionStyle.uppercase,
          text_color: params.captionStyle.textColor,
          highlight_color: params.captionStyle.highlightColor,
          outline_color: params.captionStyle.outlineColor,
          size: params.captionStyle.size,
          keyword_color: params.captionStyle.keywordColor,
          pop_in: params.captionStyle.popIn,
        }
      : params.captionPreset;

  return {
    clips: params.clips,
    min_seconds: params.minSeconds,
    max_seconds: params.maxSeconds,
    aspect: params.aspect as ProviderClipsRequest["aspect"],
    reframe: params.reframe as ProviderClipsRequest["reframe"],
    captions,
    hook: false,
    bleep: params.bleep,
    quality: "standard",
    ...(params.language ? { language: params.language } : {}),
    ...(params.prompt.trim() ? { prompt: params.prompt.trim() } : {}),
    ...(params.firstSeconds !== null
      ? { first_seconds: params.firstSeconds }
      : {}),
  };
}
