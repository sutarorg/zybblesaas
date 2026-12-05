import { describe, expect, it } from "vitest";
import { z } from "zod";
import { profileSchema, changePasswordSchema } from "@/lib/dashboard/schemas";
import {
  CAPTION_PRESET_STYLES,
  CLIPSDK,
  DEFAULT_PARAMS,
  HOOK_TEMPLATE_STYLES,
  isCaptionStyleCustomised,
  isHookStyleCustomised,
  normaliseParams,
  validateParams,
  validateSourceFile,
  validateSourceUrl,
} from "@/lib/dashboard/clipsdk";
import { describeParams } from "@/lib/dashboard/settings-summary";
import { describeRequest, toProviderRequest } from "@/lib/clipsdk/request";
import { probeBuffer } from "@/lib/storage/probe";

/**
 * Input validation and the video probe.
 *
 * The URL allowlist and the file validator are the boundary between "a
 * customer uploads a video" and "the provider is told to fetch an arbitrary
 * address", so they are worth testing directly.
 */

describe("source URL validation", () => {
  it("accepts a documented platform link", () => {
    expect(validateSourceUrl("https://www.youtube.com/watch?v=abc").ok).toBe(true);
    expect(validateSourceUrl("https://youtu.be/abc").ok).toBe(true);
    expect(validateSourceUrl("https://www.tiktok.com/@x/video/1").ok).toBe(true);
    expect(validateSourceUrl("https://www.twitch.tv/videos/1").ok).toBe(true);
  });

  it("accepts a direct link to a supported file type", () => {
    expect(validateSourceUrl("https://cdn.example.com/talk.mp4").ok).toBe(true);
    expect(validateSourceUrl("https://cdn.example.com/talk.MOV").ok).toBe(true);
  });

  it("rejects plain http", () => {
    const result = validateSourceUrl("http://youtube.com/watch?v=abc");
    expect(result.ok).toBe(false);
    expect(result.ok === false && result.reason).toMatch(/https/i);
  });

  it("rejects a host that is not allow-listed", () => {
    const result = validateSourceUrl("https://example.com/some-page");
    expect(result.ok).toBe(false);
  });

  it("rejects credentials embedded in the URL", () => {
    // The provider refuses these too, but refusing at the boundary keeps the
    // customer's own credentials out of a provider request.
    expect(validateSourceUrl("https://user:pass@cdn.example.com/a.mp4").ok).toBe(
      false,
    );
  });

  it("rejects an empty string", () => {
    expect(validateSourceUrl("").ok).toBe(false);
    expect(validateSourceUrl("   ").ok).toBe(false);
  });
});

describe("generation parameter validation", () => {
  it("accepts the defaults", () => {
    expect(validateParams(DEFAULT_PARAMS)).toEqual({});
  });

  it("rejects a clip count outside the provider range", () => {
    expect(validateParams({ ...DEFAULT_PARAMS, clips: 0 })).toHaveProperty("clips");
    expect(validateParams({ ...DEFAULT_PARAMS, clips: 21 })).toHaveProperty("clips");
    expect(validateParams({ ...DEFAULT_PARAMS, clips: 20 })).toEqual({});
  });

  it("rejects a duration range the provider would refuse", () => {
    // ClipSDK requires max_seconds to be at least min_seconds + 5.
    expect(
      validateParams({ ...DEFAULT_PARAMS, minSeconds: 20, maxSeconds: 21 }),
    ).toHaveProperty("maxSeconds");
  });

  it("rejects a prompt past the provider limit", () => {
    expect(
      validateParams({ ...DEFAULT_PARAMS, prompt: "x".repeat(501) }),
    ).toHaveProperty("prompt");
  });

  it("rejects a clip length outside 10–90 seconds", () => {
    expect(validateParams({ ...DEFAULT_PARAMS, minSeconds: 5 })).toHaveProperty(
      "minSeconds",
    );
    expect(validateParams({ ...DEFAULT_PARAMS, maxSeconds: 95 })).toHaveProperty(
      "maxSeconds",
    );
  });
});

describe("caption and headline styling", () => {
  it("accepts every preset with the style it starts from", () => {
    for (const preset of CLIPSDK.captionPresets) {
      const params = {
        ...DEFAULT_PARAMS,
        captionPreset: preset.value,
        captionStyle: CAPTION_PRESET_STYLES[preset.value],
      };
      expect(validateParams(params)).toEqual({});
      expect(isCaptionStyleCustomised(preset.value, params.captionStyle)).toBe(
        false,
      );
    }
  });

  it("accepts every headline template with the style it starts from", () => {
    for (const template of CLIPSDK.hookTemplates) {
      const params = {
        ...DEFAULT_PARAMS,
        hookStyle: HOOK_TEMPLATE_STYLES[template.value],
      };
      expect(validateParams(params)).toEqual({});
      expect(isHookStyleCustomised(params.hookStyle)).toBe(false);
    }
  });

  it("rejects a preset the provider does not have", () => {
    expect(
      validateParams({
        ...DEFAULT_PARAMS,
        captionPreset: "comic" as never,
      }),
    ).toHaveProperty("captionPreset");
  });

  it("rejects a colour the provider would refuse", () => {
    const style = { ...DEFAULT_PARAMS.captionStyle };
    expect(
      validateParams({
        ...DEFAULT_PARAMS,
        captionStyle: { ...style, textColor: "#12" },
      }),
    ).toHaveProperty("captionStyle.textColor");
    expect(
      validateParams({
        ...DEFAULT_PARAMS,
        captionStyle: { ...style, textColor: "javascript:alert(1)" },
      }),
    ).toHaveProperty("captionStyle.textColor");
    // Three-digit hex and a colour name are both accepted by the provider.
    expect(
      validateParams({ ...DEFAULT_PARAMS, captionStyle: { ...style, textColor: "#abc" } }),
    ).toEqual({});
    expect(
      validateParams({ ...DEFAULT_PARAMS, captionStyle: { ...style, textColor: "white" } }),
    ).toEqual({});
  });

  it("rejects a size or word count outside the documented range", () => {
    const style = DEFAULT_PARAMS.captionStyle;
    expect(
      validateParams({ ...DEFAULT_PARAMS, captionStyle: { ...style, size: 2.5 } }),
    ).toHaveProperty("captionStyle.size");
    expect(
      validateParams({ ...DEFAULT_PARAMS, captionStyle: { ...style, maxWords: 9 } }),
    ).toHaveProperty("captionStyle.maxWords");
    expect(
      validateParams({ ...DEFAULT_PARAMS, captionStyle: { ...style, maxWords: 8 } }),
    ).toEqual({});
  });

  it("allows a headline with no box and one that stays for the whole clip", () => {
    expect(
      validateParams({
        ...DEFAULT_PARAMS,
        hookStyle: {
          ...DEFAULT_PARAMS.hookStyle,
          backgroundColor: null,
          seconds: null,
        },
      }),
    ).toEqual({});
  });

  it("rejects a quality the provider does not offer", () => {
    expect(
      validateParams({ ...DEFAULT_PARAMS, quality: "ultra" as never }),
    ).toHaveProperty("quality");
  });

  it("rejects a language that is not on the list", () => {
    expect(validateParams({ ...DEFAULT_PARAMS, language: "xx" })).toHaveProperty(
      "language",
    );
    expect(validateParams({ ...DEFAULT_PARAMS, language: "en" })).toEqual({});
  });
});

describe("the provider request built from the settings", () => {
  it("sends the preset name while the style is untouched", () => {
    const request = toProviderRequest(DEFAULT_PARAMS);
    expect(request.captions).toBe("bold");
    expect(request.hook).toBe(true);
    expect(request.bleep).toBe(false);
    expect(request.quality).toBe("standard");
    expect(request.clips).toBe(5);
    expect(request.min_seconds).toBe(20);
    expect(request.max_seconds).toBe(60);
  });

  it("sends the whole style object once a control is changed", () => {
    const style = { ...DEFAULT_PARAMS.captionStyle, font: "Anton" as const, uppercase: false };
    const request = toProviderRequest({
      ...DEFAULT_PARAMS,
      captionStyle: style,
      captionsCustomised: true,
    });
    expect(request.captions).toEqual({
      preset: "bold",
      font: "Anton",
      position: style.position,
      max_words: style.maxWords,
      uppercase: false,
      text_color: style.textColor,
      highlight_color: style.highlightColor,
      outline_color: style.outlineColor,
      size: style.size,
      keyword_color: style.keywordColor,
      pop_in: style.popIn,
    });
  });

  it("turns captions and the headline off when they are switched off", () => {
    const request = toProviderRequest({
      ...DEFAULT_PARAMS,
      captions: false,
      hook: false,
      captionsCustomised: true,
      hookCustomised: true,
    });
    expect(request.captions).toBe(false);
    expect(request.hook).toBe(false);
  });

  it("sends the headline object for any template but the default", () => {
    const sticky = toProviderRequest({
      ...DEFAULT_PARAMS,
      hookStyle: HOOK_TEMPLATE_STYLES.sticky,
    });
    expect(sticky.hook).toMatchObject({ template: "sticky" });

    const customised = toProviderRequest({
      ...DEFAULT_PARAMS,
      hookStyle: { ...DEFAULT_PARAMS.hookStyle, size: 1.5 },
      hookCustomised: true,
    });
    expect(customised.hook).toMatchObject({ template: "classic", size: 1.5 });
  });

  it("leaves out an empty language and prompt, and trims a prompt", () => {
    const empty = toProviderRequest(DEFAULT_PARAMS);
    expect(empty).not.toHaveProperty("language");
    expect(empty).not.toHaveProperty("prompt");

    const filled = toProviderRequest({
      ...DEFAULT_PARAMS,
      language: "en",
      prompt: "  moments about hiring  ",
    });
    expect(filled.language).toBe("en");
    expect(filled.prompt).toBe("moments about hiring");
  });

  it("shows the same request with placeholders, and never a key", () => {
    const shown = describeRequest(DEFAULT_PARAMS);
    const parsed = JSON.parse(shown) as Record<string, unknown>;
    expect(parsed.video_url).toBe("https://<your-video-url>");
    expect(parsed.webhook_url).toBe("https://<this-site>/api/webhooks/clipsdk");
    expect(parsed.captions).toBe("bold");
    expect(shown).not.toMatch(/csdk_|bearer|api[_-]?key/i);
  });
});

describe("settings stored on older jobs", () => {
  const legacy = {
    clips: 3,
    minSeconds: 20,
    maxSeconds: 60,
    aspect: "9:16",
    reframe: "auto",
    captions: "karaoke",
    language: null,
    prompt: null,
  };

  it("reads the shape written before presets had styles", () => {
    const params = normaliseParams(legacy);
    expect(params.captions).toBe(true);
    expect(params.captionPreset).toBe("karaoke");
    expect(params.captionStyle).toEqual(CAPTION_PRESET_STYLES.karaoke);
    expect(params.language).toBe("");
    expect(params.prompt).toBe("");
    expect(validateParams(params)).toEqual({});
  });

  it("reads the old 'none' as captions off", () => {
    expect(normaliseParams({ ...legacy, captions: "none" }).captions).toBe(false);
  });

  it("leaves a current row exactly as it is", () => {
    const current = { ...DEFAULT_PARAMS, clips: 12, quality: "high" as const };
    expect(normaliseParams(current)).toEqual(current);
  });

  it("falls back to the defaults rather than showing undefined", () => {
    expect(normaliseParams(null)).toEqual(DEFAULT_PARAMS);
    expect(normaliseParams("nonsense")).toEqual(DEFAULT_PARAMS);
    expect(normaliseParams({ clips: "twelve" })).toEqual(DEFAULT_PARAMS);
    // A value outside the documented range cannot be shown as a setting.
    expect(normaliseParams({ ...legacy, clips: 500 })).toEqual(DEFAULT_PARAMS);
  });
});

describe("the settings summary shown on a job", () => {
  it("names the preset and says when it was customised", () => {
    const rows = describeParams({
      ...DEFAULT_PARAMS,
      captionPreset: "neon",
      captionStyle: CAPTION_PRESET_STYLES.neon,
      captionsCustomised: true,
    });
    expect(rows).toContainEqual({ label: "Captions", value: "Neon, customised" });
  });

  it("says off for captions, bleep and the headline", () => {
    const rows = describeParams({
      ...DEFAULT_PARAMS,
      captions: false,
      bleep: false,
      hook: false,
    });
    expect(rows).toContainEqual({ label: "Captions", value: "Off" });
    expect(rows).toContainEqual({ label: "Bleep swear words", value: "Off" });
    expect(rows).toContainEqual({ label: "Hook", value: "Off" });
  });

  it("leaves out a prompt that was not given", () => {
    expect(describeParams(DEFAULT_PARAMS).some((row) => row.label === "Prompt")).toBe(
      false,
    );
    expect(
      describeParams({ ...DEFAULT_PARAMS, prompt: "hiring" }).some(
        (row) => row.label === "Prompt",
      ),
    ).toBe(true);
  });
});

describe("source file validation", () => {
  it("accepts an accepted type and size", () => {
    expect(
      validateSourceFile({ name: "a.mp4", size: 1000, type: "video/mp4" }).ok,
    ).toBe(true);
  });

  it("rejects an extension the provider does not support", () => {
    const result = validateSourceFile({
      name: "a.exe",
      size: 1000,
      type: "video/mp4",
    });
    expect(result.ok).toBe(false);
  });

  it("rejects a file past the size limit", () => {
    const result = validateSourceFile({
      name: "a.mp4",
      size: 6 * 1024 * 1024 * 1024,
      type: "video/mp4",
    });
    expect(result.ok).toBe(false);
    expect(result.ok === false && result.reason).toMatch(/5 GB/);
  });
});

describe("profile and password schemas", () => {
  it("requires a name", () => {
    expect(profileSchema.safeParse({ fullName: "" }).success).toBe(false);
    expect(profileSchema.safeParse({ fullName: "Sam" }).success).toBe(true);
  });

  it("rejects a new password that matches the old one", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "abcdefgh1",
      newPassword: "abcdefgh1",
      confirmPassword: "abcdefgh1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched confirmation", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "oldpassword1",
      newPassword: "newpassword2",
      confirmPassword: "different3",
    });
    expect(result.success).toBe(false);
  });
});

describe("video probe", () => {
  it("reports nothing rather than guessing for an unrecognised container", async () => {
    // A WebM or a corrupt file must not be given invented dimensions — an
    // invented resolution decides which price the customer pays.
    const bytes = new Uint8Array(1024).fill(7);
    const result = await probeBuffer(bytes);
    expect(result.width).toBeNull();
    expect(result.height).toBeNull();
    expect(result.container).toBe("unknown");
    expect(result.incomplete).toBe(true);
  });

  it("handles an empty buffer", async () => {
    const result = await probeBuffer(new Uint8Array(0));
    expect(result.incomplete).toBe(true);
  });
});

describe("contact form validation", () => {
  const schema = z.object({
    name: z.string().trim().min(1).max(120),
    email: z.string().regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/),
    subject: z.string().trim().min(1).max(200),
    message: z.string().trim().min(10).max(5000),
  });

  it("rejects a message with no substance", () => {
    expect(schema.safeParse({
      name: "Sam",
      email: "sam@example.com",
      subject: "Hi",
      message: "short",
    }).success).toBe(false);
  });

  it("rejects a malformed email", () => {
    expect(schema.safeParse({
      name: "Sam",
      email: "not-an-email",
      subject: "Hello there",
      message: "A message long enough to pass the minimum.",
    }).success).toBe(false);
  });

  it("accepts a normal submission", () => {
    expect(schema.safeParse({
      name: "Sam",
      email: "sam@example.com",
      subject: "A question about credits",
      message: "How do credits work when a job fails part-way through?",
    }).success).toBe(true);
  });
});
