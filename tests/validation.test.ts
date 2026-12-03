import { describe, expect, it } from "vitest";
import { z } from "zod";
import { profileSchema, changePasswordSchema } from "@/lib/dashboard/schemas";
import { validateSourceUrl, validateParams, validateSourceFile, DEFAULT_PARAMS } from "@/lib/dashboard/clipsdk";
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
