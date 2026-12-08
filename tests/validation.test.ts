import { describe, expect, it } from "vitest";
import { z } from "zod";
import { profileSchema, changePasswordSchema } from "@/lib/dashboard/schemas";
import {
  CAPTION_PRESET_STYLES,
  CLIPSDK,
  currentParams,
  DEFAULT_PARAMS,
  generationParamsSchema,
  isCaptionStyleCustomised,
  linkedSourceLabel,
  normaliseParams,
  readStoredParams,
  storedParamsSchema,
  validateParams,
  validateSourceFile,
  validateSourceUrl,
  type GenerationParams,
  type HookStyle,
} from "@/lib/dashboard/clipsdk";
import { describeParams } from "@/lib/dashboard/settings-summary";
import { toProviderRequest } from "@/lib/clipsdk/request";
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
    // The provider's own list, one link per platform it names.
    for (const link of [
      "https://www.youtube.com/watch?v=abc",
      "https://youtu.be/abc",
      "https://www.tiktok.com/@x/video/1",
      "https://www.twitch.tv/videos/1",
      "https://kick.com/someone/videos/1",
      "https://x.com/someone/status/1",
      "https://www.facebook.com/someone/videos/1",
      "https://www.loom.com/share/abc",
      "https://us02web.zoom.us/rec/share/abc",
      "https://drive.google.com/file/d/abc/view",
      "https://www.dropbox.com/s/abc/talk.mp4",
      "https://www.dailymotion.com/video/abc",
      "https://streamable.com/abc",
      "https://share.vidyard.com/watch/abc",
      "https://fast.wistia.net/embed/medias/abc",
      "https://www.linkedin.com/posts/someone_activity-1",
    ]) {
      expect(validateSourceUrl(link), link).toMatchObject({ ok: true, kind: "platform" });
    }
  });

  it("accepts a direct link to a supported file type", () => {
    expect(validateSourceUrl("https://cdn.example.com/talk.mp4").ok).toBe(true);
    expect(validateSourceUrl("https://cdn.example.com/talk.MOV").ok).toBe(true);
    expect(validateSourceUrl("https://cdn.example.com/talk.mkv").ok).toBe(true);
    // The provider lists MP4, MOV, WebM and MKV and nothing else.
    expect(validateSourceUrl("https://cdn.example.com/talk.avi").ok).toBe(false);
  });

  it("rejects plain http", () => {
    const result = validateSourceUrl("http://youtube.com/watch?v=abc");
    expect(result.ok).toBe(false);
    expect(result.ok === false && result.reason).toMatch(/https/i);
  });

  it("rejects a host that is not allow-listed", () => {
    const result = validateSourceUrl("https://example.com/some-page");
    expect(result.ok).toBe(false);
    // Named by the provider as a 400, so refused here first.
    expect(validateSourceUrl("https://vimeo.com/1").ok).toBe(false);
    expect(validateSourceUrl("https://www.instagram.com/p/1").ok).toBe(false);
    // A lookalike is not the platform.
    expect(validateSourceUrl("https://youtube.com.example.com/watch?v=1").ok).toBe(false);
    expect(validateSourceUrl("https://notzoom.us/rec/1").ok).toBe(false);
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

describe("naming a linked video", () => {
  it("names a platform link for the platform it came from", () => {
    expect(
      linkedSourceLabel(
        { kind: "platform", platform: "YouTube" },
        "https://www.youtube.com/watch?v=abc",
      ),
    ).toBe("YouTube video");
  });

  it("names a direct file link for its last path segment", () => {
    expect(
      linkedSourceLabel({ kind: "file" }, "https://cdn.example.com/talks/episode%2012.mp4"),
    ).toBe("episode 12.mp4");
  });

  it("never returns an empty name or one longer than the column", () => {
    expect(linkedSourceLabel({ kind: "file" }, "https://cdn.example.com/.mp4")).toBe(
      ".mp4",
    );
    const long = linkedSourceLabel(
      { kind: "file" },
      `https://cdn.example.com/${"a".repeat(400)}.mp4`,
    );
    expect(long.length).toBeLessThanOrEqual(255);
    // A malformed escape sequence must not fail an import.
    expect(linkedSourceLabel({ kind: "file" }, "https://cdn.example.com/%E0%A4%A.mp4")).toBe(
      "Linked video file",
    );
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

  it("accepts a window on the opening of the video, inside its range", () => {
    expect(validateParams({ ...DEFAULT_PARAMS, firstSeconds: null })).toEqual({});
    expect(validateParams({ ...DEFAULT_PARAMS, firstSeconds: 600 })).toEqual({});
    expect(validateParams({ ...DEFAULT_PARAMS, firstSeconds: 10_800 })).toEqual({});
    // The provider's range is 60–10800 seconds.
    expect(validateParams({ ...DEFAULT_PARAMS, firstSeconds: 59 })).toHaveProperty(
      "firstSeconds",
    );
    expect(validateParams({ ...DEFAULT_PARAMS, firstSeconds: 10_801 })).toHaveProperty(
      "firstSeconds",
    );
  });

  it("rejects a window shorter than the shortest clip", () => {
    // The provider requires the window to be at least min_seconds: a
    // 60-second window cannot hold an 85-second clip.
    expect(
      validateParams({ ...DEFAULT_PARAMS, minSeconds: 85, maxSeconds: 90, firstSeconds: 60 }),
    ).toHaveProperty("firstSeconds");
    // Exactly as long is fine.
    expect(
      validateParams({ ...DEFAULT_PARAMS, minSeconds: 60, maxSeconds: 90, firstSeconds: 60 }),
    ).toEqual({});
  });

  it("accepts the centre position the provider also lists", () => {
    const style = { ...DEFAULT_PARAMS.captionStyle, position: "center" as const };
    expect(validateParams({ ...DEFAULT_PARAMS, captionStyle: style })).toEqual({});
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

  it("rejects a language that is not on the list", () => {
    expect(validateParams({ ...DEFAULT_PARAMS, language: "xx" })).toHaveProperty(
      "language",
    );
    expect(validateParams({ ...DEFAULT_PARAMS, language: "en" })).toEqual({});
  });
});

describe("the removed headline and quality controls", () => {
  const storedHook: HookStyle = {
    template: "sticky",
    font: "Montserrat",
    position: "top",
    textColor: "#000000",
    backgroundColor: "#FFE14D",
    size: 1,
    seconds: 5,
  };

  it("refuses a new job that carries either", () => {
    // The schema for a new job is strict, so the 1.5× multiplier and the
    // headline cannot come back through a crafted request body.
    expect(generationParamsSchema.safeParse(DEFAULT_PARAMS).success).toBe(true);
    expect(
      generationParamsSchema.safeParse({ ...DEFAULT_PARAMS, quality: "high" })
        .success,
    ).toBe(false);
    expect(
      generationParamsSchema.safeParse({ ...DEFAULT_PARAMS, hook: true }).success,
    ).toBe(false);
    expect(
      generationParamsSchema.safeParse({ ...DEFAULT_PARAMS, hookStyle: storedHook })
        .success,
    ).toBe(false);
    expect(
      validateParams({ ...DEFAULT_PARAMS, quality: "high" } as unknown as GenerationParams),
    ).not.toEqual({});
  });

  it("reads both from a job stored while they existed", () => {
    const stored = storedParamsSchema.parse({
      ...DEFAULT_PARAMS,
      hook: true,
      hookStyle: storedHook,
      hookCustomised: true,
      quality: "high",
    });
    expect(stored.hook).toBe(true);
    expect(stored.hookStyle?.template).toBe("sticky");
    expect(stored.quality).toBe("high");

    // …and a row written today carries neither.
    const current = storedParamsSchema.parse(DEFAULT_PARAMS);
    expect(current.hook).toBeUndefined();
    expect(current.quality).toBeUndefined();
  });

  it("rejects a stored quality the provider never offered", () => {
    expect(
      storedParamsSchema.safeParse({ ...DEFAULT_PARAMS, quality: "ultra" }).success,
    ).toBe(false);
  });

  it("drops both when a stored row is reused for a new job", () => {
    const stored = {
      ...DEFAULT_PARAMS,
      hook: true,
      hookStyle: storedHook,
      hookCustomised: true,
      quality: "high" as const,
    };
    const reused = normaliseParams(stored);
    expect(reused).toEqual(DEFAULT_PARAMS);
    expect(generationParamsSchema.safeParse(reused).success).toBe(true);
    expect(currentParams(readStoredParams(stored))).toEqual(DEFAULT_PARAMS);
    // The stored row itself still says what it was run with.
    expect(readStoredParams(stored).quality).toBe("high");
  });
});

describe("the provider request built from the settings", () => {
  it("sends the preset name while the style is untouched", () => {
    const request = toProviderRequest(DEFAULT_PARAMS);
    expect(request.captions).toBe("bold");
    expect(request.hook).toBe(false);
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

  it("turns captions off when they are switched off", () => {
    const request = toProviderRequest({
      ...DEFAULT_PARAMS,
      captions: false,
      captionsCustomised: true,
    });
    expect(request.captions).toBe(false);
    expect(request.hook).toBe(false);
  });

  it("sends Minimal in the middle, touched or not", () => {
    // The preview draws Minimal in the middle of the frame. A request that
    // carried only the preset name would leave the provider to place it by
    // its own default, and the clip would not look like the tile it was
    // chosen from — so Minimal goes as a full style even when untouched.
    expect(CAPTION_PRESET_STYLES.minimal.position).toBe("middle");

    const untouched = toProviderRequest({
      ...DEFAULT_PARAMS,
      captionPreset: "minimal",
      captionStyle: CAPTION_PRESET_STYLES.minimal,
    });
    expect(untouched.captions).toEqual({
      preset: "minimal",
      font: CAPTION_PRESET_STYLES.minimal.font,
      position: "middle",
      max_words: CAPTION_PRESET_STYLES.minimal.maxWords,
      uppercase: CAPTION_PRESET_STYLES.minimal.uppercase,
      text_color: CAPTION_PRESET_STYLES.minimal.textColor,
      highlight_color: CAPTION_PRESET_STYLES.minimal.highlightColor,
      outline_color: CAPTION_PRESET_STYLES.minimal.outlineColor,
      size: CAPTION_PRESET_STYLES.minimal.size,
      keyword_color: CAPTION_PRESET_STYLES.minimal.keywordColor,
      pop_in: CAPTION_PRESET_STYLES.minimal.popIn,
    });

    // The other seven are still sent by name, and get the provider's own
    // defaults for their preset.
    for (const preset of CLIPSDK.captionPresets) {
      if (preset.value === "minimal") continue;
      const request = toProviderRequest({
        ...DEFAULT_PARAMS,
        captionPreset: preset.value,
        captionStyle: CAPTION_PRESET_STYLES[preset.value],
      });
      expect(request.captions).toBe(preset.value);
    }
  });

  it("sends a Minimal a customer moved to the bottom where they put it", () => {
    const style = {
      ...CAPTION_PRESET_STYLES.minimal,
      position: "bottom" as const,
    };
    const request = toProviderRequest({
      ...DEFAULT_PARAMS,
      captionPreset: "minimal",
      captionStyle: style,
      captionsCustomised: true,
    });
    expect(request.captions).toMatchObject({ preset: "minimal", position: "bottom" });
  });

  it("never sends a headline or the 1.5× tier, whatever an older row stored", () => {
    // A stored row is read for display only. Even if one reaches the
    // builder, the request a new job sends is the same.
    const stored = {
      ...DEFAULT_PARAMS,
      hook: true,
      hookStyle: {
        template: "sticky",
        font: "Montserrat",
        position: "top",
        textColor: "#000000",
        backgroundColor: "#FFE14D",
        size: 1.5,
        seconds: 5,
      },
      hookCustomised: true,
      quality: "high",
    } as unknown as GenerationParams;

    const request = toProviderRequest(stored);
    expect(request.hook).toBe(false);
    expect(request.quality).toBe("standard");
  });

  it("sends the opening window only when one was asked for", () => {
    expect(toProviderRequest(DEFAULT_PARAMS)).not.toHaveProperty("first_seconds");
    expect(
      toProviderRequest({ ...DEFAULT_PARAMS, firstSeconds: 1800 }).first_seconds,
    ).toBe(1800);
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

  it("carries no credential of any kind", () => {
    // The API key travels in a header, added in `client.ts` — never in a
    // request body.
    const body = JSON.stringify(toProviderRequest(DEFAULT_PARAMS));
    expect(body).not.toMatch(/csdk_|bearer|api[_-]?key|secret/i);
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
    const current = { ...DEFAULT_PARAMS, clips: 12 };
    expect(normaliseParams(current)).toEqual(current);
  });

  it("reads a row written before the opening window existed", () => {
    const { firstSeconds: _absent, ...stored } = DEFAULT_PARAMS;
    const params = normaliseParams({ ...stored, clips: 7 });
    expect(params.firstSeconds).toBeNull();
    expect(params.clips).toBe(7);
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

  it("says off for captions and bleep, and has no headline row for a current job", () => {
    const rows = describeParams({ ...DEFAULT_PARAMS, captions: false, bleep: false });
    expect(rows).toContainEqual({ label: "Captions", value: "Off" });
    expect(rows).toContainEqual({ label: "Bleep swear words", value: "Off" });
    expect(rows.some((row) => row.label === "Hook")).toBe(false);
    expect(rows.some((row) => row.label === "Quality")).toBe(false);
  });

  it("still describes a job that was run with a headline at high quality", () => {
    const rows = describeParams(
      readStoredParams({
        ...DEFAULT_PARAMS,
        hook: true,
        hookStyle: {
          template: "sticky",
          font: "Montserrat",
          position: "top",
          textColor: "#000000",
          backgroundColor: "#FFE14D",
          size: 1,
          seconds: 5,
        },
        hookCustomised: true,
        quality: "high",
      }),
    );
    expect(rows).toContainEqual({ label: "Hook", value: "Sticky note, customised" });
    expect(rows).toContainEqual({ label: "Quality", value: "High" });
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
    for (const [name, type] of [
      ["a.mov", "video/quicktime"],
      ["a.webm", "video/webm"],
      ["a.mkv", "video/x-matroska"],
      // A browser that reports no type is not a reason to refuse a file
      // whose extension is accepted.
      ["a.mp4", ""],
    ]) {
      expect(validateSourceFile({ name, size: 1000, type }).ok, name).toBe(true);
    }
  });

  it("rejects a container the provider does not list", () => {
    // MP4, MOV, WebM and MKV are the whole list. An AVI would be accepted
    // here and then come back as a failed job, so it is refused up front.
    for (const [name, type] of [
      ["a.avi", "video/x-msvideo"],
      ["a.m4v", "video/x-m4v"],
      ["a.mpg", "video/mpeg"],
      ["a.ts", "video/mp2t"],
    ]) {
      const result = validateSourceFile({ name, size: 1000, type });
      expect(result.ok, name).toBe(false);
      expect(result.ok === false && result.reason).toMatch(/MP4, MOV, WebM or MKV/);
    }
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
