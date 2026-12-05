import { afterEach, describe, expect, it, vi } from "vitest";
import { classifyStoreError } from "@/lib/storage/errors";
import {
  describeConfirmFailure,
  describePrepareFailure,
  describeTransferFailure,
} from "@/lib/dashboard/upload-errors";
import { logServerError, newReference } from "@/lib/api/log";
import { supportMessageEmail } from "@/lib/mail/templates";

/**
 * What an upload failure says, and what the server writes down about it.
 *
 * The bug these tests were written around was a single sentence — "The
 * upload could not be prepared." — returned for every cause, with the
 * database's own error object written to the log. A customer could not tell
 * whether to retry, and the log held the failing row.
 */

describe("classifying a failed database write", () => {
  it("treats a missing table or column as not set up, and not retryable", () => {
    for (const code of ["42P01", "42703", "PGRST205", "PGRST204"]) {
      const failure = classifyStoreError({ code, message: "…" }, "source");
      expect(failure.code).toBe("store_unavailable");
      expect(failure.status).toBe(503);
      expect(failure.retryable).toBe(false);
    }
  });

  it("recognises the wording PostgREST uses for an unknown relation", () => {
    expect(
      classifyStoreError(
        { code: "PGRST000", message: "relation public.support_messages does not exist" },
        "message",
      ).code,
    ).toBe("store_unavailable");
    expect(
      classifyStoreError(
        {
          code: "PGRST000",
          message: "Could not find the table 'public.support_messages' in the schema cache",
        },
        "message",
      ).code,
    ).toBe("store_unavailable");
  });

  it("treats a refused credential as a configuration problem", () => {
    const failure = classifyStoreError(
      { code: "42501", message: "new row violates row-level security policy" },
      "project",
    );
    expect(failure.code).toBe("store_rejected");
    expect(failure.retryable).toBe(false);
  });

  it("separates a conflict, a missing parent and an invalid value", () => {
    expect(classifyStoreError({ code: "23505" }, "order")).toMatchObject({
      code: "record_conflict",
      status: 409,
      retryable: true,
    });
    expect(classifyStoreError({ code: "23503" }, "source")).toMatchObject({
      code: "related_record_missing",
      status: 409,
      retryable: false,
    });
    expect(classifyStoreError({ code: "23514" }, "source")).toMatchObject({
      code: "invalid_record",
      status: 422,
    });
  });

  it("falls back to a retryable internal error", () => {
    expect(classifyStoreError({ code: "08006" }, "source")).toMatchObject({
      code: "internal_error",
      status: 500,
      retryable: true,
    });
    expect(classifyStoreError(null, "source").code).toBe("internal_error");
  });

  it("never puts a table, column or constraint name in the message", () => {
    const failure = classifyStoreError(
      {
        code: "23505",
        message: 'duplicate key value violates unique constraint "source_videos_pkey"',
        details: "Failing row contains (secret, values, here)",
      },
      "source",
    );
    expect(failure.message).not.toMatch(/source_videos|constraint|Failing row/i);
    expect(failure.message).toMatch(/Nothing was charged|nothing/i);
  });
});

describe("what each stage of an upload says", () => {
  it("tells a missing setup apart from a transient failure", () => {
    const unconfigured = describePrepareFailure(
      "store_unavailable",
      "This part of the service is not set up yet, so the upload could not be saved. Nothing was charged.",
    );
    expect(unconfigured.retryable).toBe(false);
    expect(unconfigured.support).toBe(true);
    expect(unconfigured.title).not.toBe("The upload could not be prepared.");

    const transient = describePrepareFailure("internal_error", "Something failed.");
    expect(transient.retryable).toBe(true);
    expect(transient.support).toBe(false);
  });

  it("does not offer a retry for a file the server will always refuse", () => {
    expect(describePrepareFailure("unsupported_type", "No.").retryable).toBe(false);
    expect(describePrepareFailure("invalid_request", "No.").retryable).toBe(false);
    expect(describePrepareFailure("not_found", "No.").retryable).toBe(false);
    expect(describePrepareFailure("not_configured", "No.").retryable).toBe(false);
  });

  it("carries the server's reference through", () => {
    const failure = describePrepareFailure("internal_error", "Something failed.", "AB12-CD34");
    expect(failure.reference).toBe("AB12-CD34");
    expect(describePrepareFailure("internal_error", "x").reference).toBeUndefined();
  });

  it("reads a transfer failure from the status storage answered with", () => {
    expect(describeTransferFailure(0)).toMatchObject({
      retryable: true,
      title: "The file did not reach storage.",
    });
    expect(describeTransferFailure(403).retryable).toBe(true);
    expect(describeTransferFailure(413).retryable).toBe(false);
    expect(describeTransferFailure(503).retryable).toBe(true);
    expect(describeTransferFailure(404).detail).toContain("404");
  });

  it("gives the confirmation stage its own states", () => {
    expect(describeConfirmFailure("not_uploaded", "").retryable).toBe(true);
    expect(describeConfirmFailure("empty_file", "").retryable).toBe(false);
    expect(describeConfirmFailure("size_mismatch", "").retryable).toBe(true);
    expect(describeConfirmFailure("store_unavailable", "Not set up.")).toMatchObject({
      retryable: false,
      support: true,
    });
  });

  it("says nothing was charged exactly once", () => {
    // The server's own sentence for a failed write already ends with it.
    const once = describeConfirmFailure(
      "internal_error",
      "The upload could not be confirmed. Nothing was charged.",
      "7F3A-91C2",
    );
    expect(once.detail).toBe("The upload could not be confirmed. Nothing was charged.");
    expect(once.detail.match(/nothing was charged/gi)).toHaveLength(1);

    const appended = describeConfirmFailure("internal_error", "The upload could not be confirmed.");
    expect(appended.detail).toBe("The upload could not be confirmed. Nothing was charged.");

    const middle = describePrepareFailure(
      "record_conflict",
      "A record for the upload already exists. Nothing was charged. Try again.",
    );
    expect(middle.detail).toBe(
      "A record for the upload already exists. Nothing was charged. Try again.",
    );
  });

  it("uses a different title for each stage", () => {
    const titles = new Set([
      describePrepareFailure("internal_error", "x").title,
      describeTransferFailure(0).title,
      describeConfirmFailure("not_uploaded", "x").title,
    ]);
    expect(titles.size).toBe(3);
  });
});

describe("server logging", () => {
  afterEach(() => vi.restoreAllMocks());

  it("writes one structured line and returns its reference", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const reference = logServerError("test", new Error("boom"), { stage: "x" });
    expect(spy).toHaveBeenCalledTimes(1);

    const line = JSON.parse(spy.mock.calls[0]?.[0] as string) as Record<string, unknown>;
    expect(line.reference).toBe(reference);
    expect(line.scope).toBe("test");
    expect(line.stage).toBe("x");
    expect((line.error as { message: string }).message).toBe("boom");
  });

  it("never writes the failing row", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logServerError("test", {
      code: "23514",
      message: 'new row for relation "source_videos" violates check constraint',
      details: "Failing row contains (a1b2c3, My private recording.mp4, 402000000)",
      hint: "Use a value that satisfies the constraint.",
    });
    const written = spy.mock.calls[0]?.[0] as string;
    expect(written).not.toContain("Failing row");
    expect(written).not.toContain("My private recording.mp4");
    expect(written).toContain("23514");
    expect(written).toContain("source_videos");
    expect(written).toContain("Use a value");
  });

  it("logs only identifiers from the context", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logServerError("test", new Error("boom"), {
      userId: "11111111-1111-4111-8111-111111111111",
      // Not on the allowlist, so these are dropped rather than written.
      filename: "My private recording.mp4",
      email: "someone@example.com",
      accessToken: "secret",
    } as never);
    const written = spy.mock.calls[0]?.[0] as string;
    expect(written).toContain("11111111-1111-4111-8111-111111111111");
    expect(written).not.toContain("private recording");
    expect(written).not.toContain("someone@example.com");
    expect(written).not.toContain("secret");
  });

  it("clips a very long message", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logServerError("test", new Error("x".repeat(5000)));
    const written = spy.mock.calls[0]?.[0] as string;
    expect(written.length).toBeLessThan(2000);
    expect(written).toContain("…");
  });

  it("mints a short, quotable reference", () => {
    expect(newReference()).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(newReference()).not.toBe(newReference());
  });
});

describe("the support email", () => {
  it("escapes what a customer typed", () => {
    const content = supportMessageEmail({
      name: '<b>"Sam"</b>',
      replyEmail: "sam@example.com",
      message: "<script>alert(1)</script>\nSecond line",
      pagePath: "/dashboard/projects/new",
      reference: "AB12-CD34",
    });
    expect(content.html).not.toContain("<script>");
    expect(content.html).toContain("&lt;script&gt;");
    expect(content.html).toContain("Second line");
    expect(content.subject).toContain("AB12-CD34");
    expect(content.text).toContain("sam@example.com");
    expect(content.text).toContain("/dashboard/projects/new");
  });
});
