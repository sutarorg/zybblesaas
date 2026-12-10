import { processingEnv } from "@/lib/env";
import type { ProviderClipsRequest } from "./request";

/**
 * ClipSDK server client.
 *
 * Types below mirror `https://clipsdk.com/docs/jobs` as verified on
 * 3 December 2026. They are written from the published schema rather than
 * from a guessed response: the job object has exactly these fields, and
 * `pricing` carries a basis and a reason but **no dollar amount**, which is
 * why the arithmetic lives in `billing.ts` instead of being read off the
 * response.
 *
 * The API key never leaves this module. There is no function here that
 * returns it, and no caller outside server code.
 */

const BASE = "https://api.clipsdk.com/v1";

export type ClipStage =
  | "fetching"
  | "transcribing"
  | "ranking"
  | "reframing"
  | "rendering";
export type JobStatus = "queued" | "running" | "succeeded" | "failed";

export type ProviderClip = {
  rank: number;
  score: number;
  title: string;
  reason: string;
  start_s: number;
  end_s: number;
  duration_s: number;
  transcript: string | null;
  post_caption: string | null;
  video: string;
  poster: string;
  srt: string | null;
  vtt: string | null;
};

/**
 * Clips the provider held back.
 *
 * Only set on an account's free video before it has bought anything. Zybble
 * pays for its jobs, so this should always be null — and a non-null value is
 * a job whose customer was charged for clips they cannot open, which is
 * flagged for reconciliation rather than stored as a normal result.
 */
export type ProviderLockedClips = {
  count: number;
  clips: Array<{
    rank: number;
    score: number;
    title: string;
    duration_s: number;
  }>;
  unlock_url: string;
  expires_at: string;
};

export type ProviderJob = {
  id: string;
  op: "clips";
  status: JobStatus;
  stage: ClipStage | null;
  created_at: string;
  finished_at: string | null;
  result: {
    source: {
      duration_s: number;
      language: string | null;
      /** Null while the provider does not count speakers. */
      speakers: number | null;
    };
    clips: ProviderClip[];
    locked: ProviderLockedClips | null;
  } | null;
  usage: {
    source_minutes: number;
    clips: number;
    output_seconds: number;
  };
  pricing: {
    basis: "source_minutes" | "clip_minutes";
    reason:
      | "above_1080p"
      | "above_60fps"
      | "high_bitrate"
      | "volume_floor"
      | "free_video"
      | null;
    /** 1, or 1.5 for a job submitted with `quality: "high"`. */
    quality_multiplier: number;
  } | null;
  error: { code: string; message: string } | null;
  poll_url: string;
};

/** The request body. Built in `./request.ts` so the UI can show the same one. */
export type CreateClipsInput = ProviderClipsRequest;

export type CreateClipsResult =
  | { kind: "finished"; job: ProviderJob }
  | { kind: "accepted"; job: ProviderJob; retryAfterSeconds: number };

export class ClipSdkError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly retryAfterSeconds: number | null = null,
    readonly issues: Array<{ path: string; message: string }> = [],
    /**
     * Where the provider says to top up, on a 402. This is Zybble's own
     * processing account, never the customer's, so it is for the operator
     * log and never leaves the server.
     */
    readonly billingUrl: string | null = null,
  ) {
    super(message);
    this.name = "ClipSdkError";
  }

  /** True when the same request can sensibly be sent again unchanged. */
  get retryable(): boolean {
    return (
      this.status === 429 ||
      this.status >= 500 ||
      this.code === "TIMEOUT" ||
      this.code === "INTERNAL"
    );
  }
}

/**
 * Provider error codes that mean the customer's input is at fault, mapped to
 * a message we are willing to show them. Raw provider messages are never
 * surfaced: they are written for an engineer, and sometimes name internal
 * hosts.
 */
export const JOB_FAILURE_MESSAGES: Record<string, string> = {
  INPUT_FETCH_FAILED:
    "We could not download the video from that link. Check that it is public and still available.",
  LINK_FETCH_FAILED:
    "The processing service could not fetch that link. Try again, or upload the file instead.",
  INPUT_UNSUPPORTED:
    "That file type is not supported. Use MP4, MOV, WebM or MKV.",
  INPUT_TOO_LONG:
    "That recording is longer than the processing limit. The first three hours can be processed.",
  INPUT_TOO_SHORT: "That recording is too short to find moments in.",
  INPUT_TOO_LARGE: "That file is larger than the 5 GB limit.",
  INPUT_CHANGED:
    "The file at that link changed while we were reading it. Try uploading the file instead.",
  NO_SPEECH: "No speech was found in this video, so there was nothing to cut.",
  INSUFFICIENT_CREDIT:
    "The processing account ran out of provider credit. Support has been notified.",
  TIMEOUT: "Processing took too long and was stopped. Nothing was charged.",
  JOB_EXPIRED:
    "The job ran past the processing window and was stopped. Nothing was charged.",
  INTERNAL: "Something broke on the processing side. Nothing was charged.",
  // Written by Zybble, for a job that never reached the provider: it was
  // refused when it was sent, or it could not be sent at all. All of them
  // end the same way for the customer — no job ran and nothing was charged.
  NOT_ACCEPTED:
    "The processing service would not accept this job's settings. Nothing was charged.",
  NOT_STARTED:
    "The job could not be sent to the processing service. Nothing was charged.",
  PROVIDER_UNAVAILABLE:
    "The processing service is not taking new jobs right now. Nothing was charged — try again in a little while.",
  // Written by Zybble, for a follow-up job the provider would not take: it
  // keeps a job's video for a week, and past that the earlier job cannot be
  // clipped again. The customer's own file is still here, so a new job from
  // it always works.
  FOLLOW_UP_REFUSED:
    "The processing service would not clip that earlier job's video again, so nothing ran and nothing was charged. Start a new job from your file instead.",
};

export function messageForJobFailure(code: string, fallback: string): string {
  return JOB_FAILURE_MESSAGES[code] ?? fallback;
}

function authHeaders(idempotencyKey?: string): HeadersInit {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${processingEnv().CLIPSDK_API_KEY}`,
    "Content-Type": "application/json",
  };
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  return headers;
}

async function readError(response: Response): Promise<ClipSdkError> {
  let code = "INTERNAL";
  let message = `ClipSDK returned ${response.status}`;
  let issues: Array<{ path: string; message: string }> = [];
  let billingUrl: string | null = null;

  try {
    const body = (await response.json()) as {
      error?: {
        code?: string;
        message?: string;
        issues?: Array<{ path?: string; message?: string }>;
        billing_url?: string;
      };
    };
    if (body.error?.code) code = body.error.code;
    if (body.error?.message) message = body.error.message;
    if (body.error?.issues) {
      issues = body.error.issues.map((issue) => ({
        path: issue.path ?? "(body)",
        message: issue.message ?? "Invalid value",
      }));
    }
    // Only a URL the provider sent, and only when it is one: nothing from
    // this response is ever rendered, so a `javascript:` value here could
    // not run anywhere, but it has no business being stored either.
    if (body.error?.billing_url) {
      try {
        const url = new URL(body.error.billing_url);
        if (url.protocol === "https:" || url.protocol === "http:") {
          billingUrl = url.toString();
        }
      } catch {
        // Not a URL. The status is still 402, which is what is acted on.
      }
    }
  } catch {
    // A non-JSON error body still deserves a useful message.
  }

  const retryAfter = response.headers.get("retry-after");
  return new ClipSdkError(
    code,
    message,
    response.status,
    retryAfter ? Number(retryAfter) : null,
    issues,
    billingUrl,
  );
}

/**
 * Creates a clip job.
 *
 * `idempotencyKey` is required rather than optional: a retried request
 * without one would start — and bill — a second job. ClipSDK honours the
 * same key with the same body for 24 hours and returns the first job, and
 * rejects the same key with a different body as a conflict, which is exactly
 * the behaviour a payment-adjacent operation needs.
 *
 * Sends `Prefer: respond-async` so the request returns as soon as the job is
 * accepted. Without it the provider holds the request open for up to a
 * minute waiting for the job to finish — longer than the abort below, and
 * longer than a serverless function should ever wait on a customer-facing
 * request. The webhook is how we hear about the outcome.
 */
export async function createClips(
  input: CreateClipsInput,
  idempotencyKey: string,
): Promise<CreateClipsResult> {
  const response = await fetch(`${BASE}/clips`, {
    method: "POST",
    headers: { ...authHeaders(idempotencyKey), Prefer: "respond-async" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) throw await readError(response);

  const body = (await response.json()) as { job: ProviderJob };

  // 202 means the job was accepted and is still queued or running; 200 means
  // it finished inside the request. Both are normal, and both return the same
  // job shape.
  if (response.status === 202) {
    const retryAfter = response.headers.get("retry-after");
    return {
      kind: "accepted",
      job: body.job,
      retryAfterSeconds: retryAfter ? Number(retryAfter) : 5,
    };
  }

  return { kind: "finished", job: body.job };
}

/**
 * Reads a job's current state.
 *
 * Used by the reconciliation task and by the retry path — never by the
 * browser. `wait` holds the request open up to the stated number of seconds;
 * kept below 290 because Node's fetch gives up after 300 seconds without
 * response headers.
 */
export async function getJob(jobId: string, wait = 0): Promise<ProviderJob> {
  const safeWait = Math.max(0, Math.min(wait, 290));
  const response = await fetch(
    `${BASE}/jobs/${encodeURIComponent(jobId)}?wait=${safeWait}`,
    {
      headers: authHeaders(),
      // Must outlast the wait, or the client aborts first.
      signal: AbortSignal.timeout((safeWait + 30) * 1000),
    },
  );

  if (!response.ok) throw await readError(response);
  const body = (await response.json()) as { job: ProviderJob };
  return body.job;
}

/**
 * Downloads a provider output file.
 *
 * Provider files are deleted after seven days, so this runs inside the task
 * that copies them into our own storage rather than in a request a customer
 * is waiting on. Retries are handled by the task queue, not here.
 */
export async function downloadAsset(url: string): Promise<{
  bytes: Uint8Array;
  contentType: string | null;
}> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(120_000),
    // Provider output URLs are signed and single-purpose; no credentials.
  });

  if (!response.ok) {
    throw new ClipSdkError(
      "ASSET_FETCH_FAILED",
      `Could not fetch a provider asset (HTTP ${response.status}).`,
      response.status,
    );
  }

  const buffer = await response.arrayBuffer();
  return {
    bytes: new Uint8Array(buffer),
    contentType: response.headers.get("content-type"),
  };
}
