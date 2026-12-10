import type {
  GenerationStatus,
  PurchaseStatus,
  Query,
} from "@/lib/dashboard/types";
import type { CreditTransactionKind } from "@/lib/dashboard/credits";

/**
 * Domain types for the administration application.
 *
 * Every table, chart and detail panel is typed against these, and
 * `data.ts` is the one module that fills them from the database.
 *
 * Two classes of record exist here, and they behave differently on purpose:
 *
 *  - **Operational records** (users, payments, jobs, webhooks) live in the
 *    database and are read through the service client after the caller's
 *    permission has been checked.
 *  - **Content records** (showcase clips, testimonials, brand logos) are
 *    real, owner-supplied inventory. They are seeded into the database from
 *    `src/content/` and edited here through the audited admin API.
 */

export type { Query };

/* ------------------------------------------------------------------ admin */

export type AdminRole = "owner" | "finance" | "support" | "content" | "auditor";

/**
 * The privilege tier stored alongside the operational role.
 *
 * `user` is not an administrator at all — it is the absence of a grant. The
 * two coarse tiers decide whether someone reaches the panel; the
 * operational role decides what they may do once inside it.
 */
export type AdminTier = "user" | "admin" | "super_admin";

export type AdminIdentity = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  /** When this administrator last acted in the panel. */
  lastActiveAt: string | null;
  /** How the role was granted, so access review has provenance. */
  grantedBy: string | null;
  grantedAt: string | null;
};

/* ------------------------------------------------------------------ users */

export type AccountStatus =
  | "active"
  | "suspended"
  | "pending_verification"
  | "deactivated";

export const ACCOUNT_STATUS_META: Record<
  AccountStatus,
  { label: string; tone: "success" | "error" | "warning" | "neutral" }
> = {
  active: { label: "Active", tone: "success" },
  suspended: { label: "Suspended", tone: "error" },
  pending_verification: { label: "Pending verification", tone: "warning" },
  deactivated: { label: "Deactivated", tone: "neutral" },
};

export type AdminUser = {
  id: string;
  email: string;
  fullName: string | null;
  status: AccountStatus;
  registeredAt: string;
  lastSeenAt: string | null;
  emailConfirmed: boolean;
  /**
   * Null when the customer has no credit account yet, which is not the same
   * as a balance of zero. The ledger refuses to post to a missing account,
   * so the difference has to survive as far as the interface.
   */
  availableCredits: number | null;
  reservedCredits: number | null;
  generationCount: number;
  /** Sum of settled provider cost attributed to this user, in USD. */
  providerCostUsd: number;
};

export type AdminUserDetail = AdminUser & {
  /** Free-text operational notes written by administrators. */
  notes: AdminNote[];
  /** One-line summary of what the user can currently do. */
  accessSummary: string;
};

export type AdminNote = {
  id: string;
  authorName: string;
  authorRole: AdminRole;
  body: string;
  createdAt: string;
};

/* ------------------------------------------------------------ generations */

export type AdminGeneration = {
  id: string;
  userId: string;
  userEmail: string;
  projectId: string;
  sourceFilename: string;
  sourceDurationSeconds: number | null;
  status: GenerationStatus;
  /** ClipSDK's own job identifier. */
  providerJobId: string | null;
  createdAt: string;
  completedAt: string | null;
  /** Wall-clock time from submission to completion, when it finished. */
  processingSeconds: number | null;
  /** Source minutes ClipSDK confirmed it processed. */
  billableMinutes: number | null;
  estimatedCostUsd: number;
  actualCostUsd: number | null;
  creditsReserved: number;
  creditsSettled: number | null;
  clipCount: number;
  failureCode: string | null;
  failureMessage: string | null;
  /** Outputs copied into Zybble's own storage yet? */
  outputCopyStatus: "pending" | "copying" | "complete" | "failed" | null;
};

export type AdminGenerationDetail = AdminGeneration & {
  providerMeta: Record<string, string | number | boolean | null>;
  timeline: AdminTimelineEntry[];
  webhookEvents: AdminWebhookEvent[];
  assets: AdminAsset[];
};

export type AdminTimelineEntry = {
  status: GenerationStatus;
  enteredAt: string;
  note: string | null;
};

export type AdminAsset = {
  id: string;
  kind: "source" | "clip" | "poster" | "subtitles";
  storageKey: string;
  sizeBytes: number | null;
  contentType: string | null;
  copyStatus: "pending" | "copied" | "failed";
  checksum: string | null;
  createdAt: string;
};

/* ------------------------------------------------------------------ clips */

export type AdminClip = {
  id: string;
  generationId: string;
  userId: string;
  userEmail: string;
  title: string;
  aspect: string;
  /** Null when the provider did not report a length — never zero. */
  durationSeconds: number | null;
  assetStatus: "pending" | "copied" | "failed";
  storageKey: string | null;
  sizeBytes: number | null;
  createdAt: string;
  /** True once an administrator reviewed this asset and found a problem. */
  flagged: boolean;
  flagReason: string | null;
};

/* ------------------------------------------------------- payments / credits */

export type AdminPayment = {
  id: string;
  /** Dodo Payments' own payment identifier. */
  providerPaymentId: string;
  /** Checkout reference shown to the customer at purchase. */
  checkoutReference: string;
  userId: string;
  userEmail: string;
  packName: string;
  amountUsd: number;
  currency: string;
  status: PurchaseStatus;
  createdAt: string;
  receiptUrl: string | null;
  /** Refund or dispute state, when there is one. */
  dispute: "none" | "disputed" | "refunded" | "chargeback";
};

export type AdminCreditTransaction = {
  id: string;
  userId: string;
  userEmail: string;
  kind: CreditTransactionKind;
  amount: number;
  balanceAfter: number;
  createdAt: string;
  description: string;
  reason: string | null;
  /** The administrator who wrote an adjustment, when one did. */
  actorName: string | null;
  actorRole: AdminRole | null;
  /** The ledger's own idempotency key, which is what makes a grant safe to retry. */
  idempotencyKey: string | null;
  generationId: string | null;
  paymentId: string | null;
};

/* ------------------------------------------------------------- background */

export type JobStatus =
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "retrying"
  | "cancelled"
  | "dead";

export const JOB_STATUS_META: Record<
  JobStatus,
  { label: string; tone: "success" | "error" | "warning" | "neutral" | "info" }
> = {
  queued: { label: "Queued", tone: "neutral" },
  running: { label: "Running", tone: "info" },
  succeeded: { label: "Succeeded", tone: "success" },
  failed: { label: "Failed", tone: "error" },
  retrying: { label: "Retrying", tone: "warning" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  dead: { label: "Exhausted", tone: "error" },
};

export type AdminJob = {
  id: string;
  queue: string;
  taskType: string;
  status: JobStatus;
  retryCount: number;
  maxRetries: number;
  lastError: string | null;
  nextRetryAt: string | null;
  createdAt: string;
  completedAt: string | null;
  /** How long the task ran, when it ran. */
  durationMs: number | null;
  relatedRecordType: string | null;
  relatedRecordId: string | null;
};

/** The providers `webhook_events.provider` allows. */
export type WebhookProvider = "clipsdk" | "dodo" | "resend";

export type AdminWebhookEvent = {
  id: string;
  provider: WebhookProvider;
  eventId: string;
  eventType: string;
  signatureStatus: "verified" | "failed" | "missing" | "not_applicable";
  processingStatus:
    | "received"
    | "processed"
    | "duplicate_ignored"
    | "failed"
    | "retrying";
  retryCount: number;
  receivedAt: string;
  processedAt: string | null;
  lastError: string | null;
  relatedRecordType: string | null;
  relatedRecordId: string | null;
};

/* ----------------------------------------------------------- content mgmt */

export type PublicationState =
  | "unpublished"
  | "published"
  | "blocked_governance";

export type ShowcaseRecord = {
  id: string;
  title: string;
  category: string;
  durationSeconds: number;
  /** Path under /public. */
  src: string;
  poster: string;
  width: number;
  height: number;
  alt: string;
  order: number;
  featured: boolean;
  published: boolean;
  /** Rights clearance — the gate that keeps a sample off the public site. */
  rightsCleared: boolean;
  rightsNote: string;
  assetCheck: "verified" | "unchecked" | "failed";
};

export type TestimonialRecord = {
  id: string;
  name: string;
  /** Verbatim as supplied. The UI never offers a field that rewrites it. */
  quote: string;
  /** Illustrated avatar. Not a photograph of the person named. */
  avatar: string;
  order: number;
  published: boolean;
  verifiedGenuine: boolean;
  authorisedByAuthor: boolean;
  approvedBy: string | null;
  approvedAt: string | null;
};

export type BrandLogoRecord = {
  id: string;
  name: string;
  displayName: string;
  order: number;
  published: boolean;
  relationshipVerified: boolean;
  assetLicensed: boolean;
  assetPath: string | null;
  monochromePath: string | null;
  altText: string;
  approvedBy: string | null;
  approvedAt: string | null;
  note: string;
};

/* --------------------------------------------------------------- contact */

export type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
  read: boolean;
  deliveryStatus: "delivered" | "failed" | "not_sent" | "unknown";
  assignedTo: string | null;
};

/* ------------------------------------------------------- settings / audit */

export type AdminSetting = {
  key: string;
  label: string;
  /** Rendered value. Secrets are never typed here — see SECRET_KEYS. */
  value: string;
  scope: "public_content" | "uploads" | "credits" | "retention" | "email" | "status";
  description: string;
  editable: boolean;
  /**
   * Where the value comes from: the settings table, a constant in the
   * application, or the environment. Read-only settings state theirs so a
   * figure is never shown without its source.
   */
  origin?: string;
};

export type AuditLogEntry = {
  id: string;
  actorId: string;
  actorName: string;
  /** Null when the entry was written by something that is not one of the five roles. */
  actorRole: AdminRole | null;
  action: string;
  targetType: string;
  targetId: string;
  targetLabel: string | null;
  createdAt: string;
  reason: string | null;
  previousValue: string | null;
  newValue: string | null;
  requestIp: string | null;
  userAgent: string | null;
};

/* ---------------------------------------------------------------- metrics */

/**
 * One number on the overview, with its provenance attached.
 *
 * `source` and `formula` are not decoration. Financial figures in an
 * operations panel are only worth displaying if a reviewer can check where
 * the number came from, so every metric states the record set it is computed
 * from and the arithmetic applied to it. Nothing here is a target, a
 * projection or an estimate unless the name says so.
 */
export type BusinessMetric = {
  id: string;
  label: string;
  /** null renders an em dash — never a zero. */
  value: string | null;
  hint: string;
  unit: "count" | "usd" | "credits" | "percent" | "duration";
  source: string;
  formula: string;
};

export type MetricGroup = {
  id: string;
  title: string;
  description: string;
  metrics: BusinessMetric[];
};

export type AnalyticsPoint = {
  /** ISO date (YYYY-MM-DD) for daily series. */
  bucket: string;
  value: number;
};

export type AnalyticsSeries = {
  id: string;
  title: string;
  description: string;
  unit: "usd" | "count" | "credits" | "percent" | "duration";
  points: AnalyticsPoint[];
  source: string;
  formula: string;
  /** Set when the data cannot be shown honestly yet. */
  unavailableReason: string | null;
};

/* ------------------------------------------------------------- attention */

/** Something on the overview that needs a person to decide or act. */
export type AttentionItem = {
  id: string;
  title: string;
  detail: string;
  severity: "high" | "medium";
  href: string;
  cta: string;
};

/* ------------------------------------------------------------- analytics */

/** The windows the analytics page offers. */
export type AnalyticsPeriodKey = "7d" | "30d" | "90d" | "365d";

/**
 * Everything the analytics page renders, computed on the server once.
 *
 * The series are computed per period rather than from raw records in the
 * browser, so a page never ships a copy of the ledger to a client.
 */
export type AnalyticsBundle = {
  metrics: MetricGroup[];
  series: Record<AnalyticsPeriodKey, AnalyticsSeries[]>;
  /** When the records behind these figures were read. */
  readAt: string;
};

/** The settings page's view of the configuration. */
export type SettingsSnapshot = {
  settings: AdminSetting[];
  /**
   * False when the settings table could not be read — usually because
   * migration 0021 has not been applied. The values shown are then the
   * shipped defaults, and the page says so.
   */
  stored: boolean;
};

/* ------------------------------------------------------------- role grants */

/** One row of `admin_roles`, with the people behind its ids named. */
export type RoleGrant = {
  id: string;
  userId: string;
  userEmail: string;
  tier: "admin" | "super_admin";
  operationalRole: AdminRole | null;
  active: boolean;
  grantedBy: string | null;
  grantedAt: string;
  revokedAt: string | null;
  reason: string | null;
};

/* ------------------------------------------------------------------ pages */

/**
 * A bounded read for an admin table.
 *
 * `total` is the exact number of records in the source; `items` holds at
 * most `pageSize` of them, newest first. `truncated` is true when the source
 * holds more than were read, and the list says so rather than letting a
 * search that cannot see the older records look like a search that found
 * nothing.
 */
export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  truncated: boolean;
};

export type PagedQuery<T> = Query<Page<T>>;
