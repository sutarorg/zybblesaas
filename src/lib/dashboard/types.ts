import type { CreditTransactionKind } from "./credits";
import type { StoredGenerationParams } from "./clipsdk";
import type { FollowUp } from "@/lib/clipsdk/follow-up";

/**
 * Domain types for the authenticated application.
 *
 * These describe the shapes Phase 6 must return from Supabase. They are not
 * populated in Phase 4 — see `data.ts` — but every list and detail component
 * is typed against them, so wiring the backend is a change to one module.
 */

/* ------------------------------------------------------------ query state */

/**
 * The five states every data-dependent surface must handle.
 *
 * `unavailable` is the honest Phase 4 state: there is no backend, so the UI
 * says so rather than rendering zeroes that would be a claim about an
 * account that does not exist.
 */
export type Query<T> =
  | { state: "loading" }
  | { state: "unavailable"; reason: string }
  | { state: "error"; message: string }
  | { state: "empty" }
  | { state: "ready"; data: T };

/* ---------------------------------------------------------------- account */

export type Account = {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
  emailConfirmedAt: string | null;
};

export type CreditBalance = {
  available: number;
  reserved: number;
  lifetimePurchased: number;
  lifetimeSpent: number;
};

export type CreditTransaction = {
  id: string;
  kind: CreditTransactionKind;
  /** Signed: positive adds to the balance, negative removes. */
  amount: number;
  balanceAfter: number;
  createdAt: string;
  description: string;
  generationId: string | null;
  orderId: string | null;
};

/* --------------------------------------------------------------- projects */

export type Project = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  sourceVideoCount: number;
  generationCount: number;
  clipCount: number;
  /** Status of the most recent generation, when there is one. */
  latestStatus: GenerationStatus | null;
};

export type SourceVideo = {
  id: string;
  projectId: string;
  filename: string;
  /** Null until the provider or the browser reports it. */
  durationSeconds: number | null;
  /** Null for a linked source, whose size is not known until it is fetched. */
  sizeBytes: number | null;
  uploadedAt: string;
  origin: "upload" | "url";
  sourceUrl: string | null;
  posterUrl: string | null;
};

/* ------------------------------------------------------------ generations */

/**
 * Job lifecycle.
 *
 * These map to real provider states plus the two Zybble owns either side
 * (`pending` before submission, `copying` while outputs move to storage).
 * There is no synthetic percentage anywhere — progress is expressed as the
 * stage the job is actually in.
 */
export type GenerationStatus =
  | "pending"
  | "queued"
  | "processing"
  | "copying"
  | "completed"
  | "failed"
  | "cancelled";

export type GenerationStage = {
  status: GenerationStatus;
  /** When the job entered this stage. Null if it has not yet. */
  enteredAt: string | null;
  note: string | null;
};

export type Generation = {
  id: string;
  projectId: string;
  projectName: string;
  sourceVideo: SourceVideo;
  status: GenerationStatus;
  createdAt: string;
  completedAt: string | null;
  /** Parameters exactly as sent to the provider. */
  /** The settings the job was submitted with, in the current shape. */
  params: StoredGenerationParams;
  clipCount: number;
  creditsReserved: number;
  /** Null until the job settles. */
  creditsCharged: number | null;
  /** Populated only on failure. Never shown raw — mapped to a message. */
  failure: { code: string; message: string; retryable: boolean } | null;
  timeline: GenerationStage[];
  /** The earlier job whose video this one re-clipped, for a follow-up job. */
  fromGenerationId: string | null;
  /**
   * Whether the provider will clip this job's video again, and what a
   * follow-up would be priced from. The rule itself is in
   * `lib/clipsdk/follow-up.ts`, so the page and the endpoint cannot
   * disagree about it.
   */
  followUp: FollowUp;
};

/* ------------------------------------------------------------------ clips */

export type Clip = {
  id: string;
  generationId: string;
  projectId: string;
  projectName: string;
  title: string;
  /** Provider score, 0–100. Null when not supplied. */
  score: number | null;
  scoreReason: string | null;
  /** Null when the provider did not report a span — not zero. */
  startSeconds: number | null;
  endSeconds: number | null;
  durationSeconds: number | null;
  aspect: string;
  posterUrl: string | null;
  mp4Url: string | null;
  srtUrl: string | null;
  vttUrl: string | null;
  transcript: string | null;
  /** Ready-to-post caption supplied by the provider. */
  caption: string | null;
  createdAt: string;
  /**
   * Which files exist for this clip and whether they have finished copying
   * into our storage. Deliberately not URLs: a permanent link to private
   * media is a permanent leak, so links are issued per request by an
   * endpoint that checks ownership first.
   */
  assets: Array<{
    kind: "video" | "poster" | "srt" | "vtt";
    status: "pending" | "copied" | "failed";
    sizeBytes: number | null;
  }>;
  /** True once the MP4 has landed in storage and can be downloaded. */
  hasVideo: boolean;
};

/* -------------------------------------------------------------- purchases */

/**
 * The order statuses `checkout_orders.status` stores.
 *
 * These are the database's own words, so a row needs no translation on the
 * way to the screen. `paid` means the signed webhook has fulfilled the
 * order; `disputed` means the payment was fulfilled and then challenged.
 */
export type PurchaseStatus =
  | "paid"
  | "pending"
  | "failed"
  | "refunded"
  | "disputed";

export const PURCHASE_STATUS_META: Record<
  PurchaseStatus,
  {
    label: string;
    tone: "success" | "warning" | "error" | "neutral";
    description: string;
  }
> = {
  paid: {
    label: "Paid",
    tone: "success",
    description: "The payment was confirmed and the credits were granted.",
  },
  pending: {
    label: "Pending",
    tone: "warning",
    description: "Waiting for the payment provider to confirm the payment.",
  },
  failed: {
    label: "Failed",
    tone: "error",
    description: "The payment did not go through. Nothing was charged.",
  },
  refunded: {
    label: "Refunded",
    tone: "neutral",
    description: "The payment was returned to the customer.",
  },
  disputed: {
    label: "Disputed",
    tone: "error",
    description: "The payment was challenged after the credits were granted.",
  },
};

export type Purchase = {
  id: string;
  /** Dodo Payments order reference. */
  orderReference: string;
  packName: string;
  amountUsd: number;
  creditsGranted: number;
  status: PurchaseStatus;
  createdAt: string;
  /** Provider-hosted receipt, when one exists. */
  receiptUrl: string | null;
};

/* --------------------------------------------------------------- overview */

export type OverviewSummary = {
  credits: CreditBalance;
  totalGenerations: number;
  totalClips: number;
  activeGenerations: number;
};

/* ----------------------------------------------------------- status copy */

export const STATUS_META: Record<
  GenerationStatus,
  { label: string; tone: "neutral" | "info" | "active" | "success" | "error"; description: string }
> = {
  pending: {
    label: "Pending",
    tone: "neutral",
    description: "Created but not yet sent to the provider.",
  },
  queued: {
    label: "Queued",
    tone: "info",
    description: "Accepted by the provider and waiting for a worker.",
  },
  processing: {
    label: "Processing",
    tone: "active",
    description: "Transcribing, scoring and rendering clips.",
  },
  copying: {
    label: "Copying outputs",
    tone: "active",
    description: "Moving finished clips into your workspace storage.",
  },
  completed: {
    label: "Completed",
    tone: "success",
    description: "All clips are ready to preview and download.",
  },
  failed: {
    label: "Failed",
    tone: "error",
    description: "The job did not finish. The reservation was released.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "neutral",
    description: "Stopped before completion. The reservation was released.",
  },
};

/** The order stages are shown in on a generation timeline. */
export const STAGE_ORDER: GenerationStatus[] = [
  "pending",
  "queued",
  "processing",
  "copying",
  "completed",
];

/**
 * Statuses a job can still move on from.
 *
 * The generation page refreshes itself and drains the queue while the job is
 * in one of these, and stops when it is not. The list lives here so the page
 * and the component that renders it cannot disagree about what "in flight"
 * means.
 */
export const IN_FLIGHT_STATUSES: readonly GenerationStatus[] = [
  "pending",
  "queued",
  "processing",
  "copying",
];
