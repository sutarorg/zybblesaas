import { cache } from "react";
import { connection } from "next/server";
import { BRANDS } from "@/content/brands";
import { SAMPLE_CLIPS } from "@/content/clips";
import { TESTIMONIALS } from "@/content/testimonials";
import {
  resolvePreviewState,
  applyPreview,
  previewFrom,
  type PreviewState,
} from "@/lib/dashboard/data";
import type {
  AdminAsset,
  AdminClip,
  AdminCreditTransaction,
  AdminGeneration,
  AdminGenerationDetail,
  AdminIdentity,
  AdminJob,
  AdminNote,
  AdminPayment,
  AdminRole,
  AdminTimelineEntry,
  AttentionItem,
  AdminUser,
  AdminUserDetail,
  AdminWebhookEvent,
  AnalyticsBundle,
  AuditLogEntry,
  BrandLogoRecord,
  ContactSubmission,
  JobStatus,
  MetricGroup,
  Page,
  Query,
  RoleGrant,
  SettingsSnapshot,
  ShowcaseRecord,
  TestimonialRecord,
} from "./types";
import type { Json, TableRow } from "@/lib/supabase/database.types";
import { AuthError, requireAdmin, requirePermission } from "@/lib/authz";
import { createAdminClient } from "@/lib/supabase/admin";
import { untyped, type UntypedQuery } from "@/lib/supabase/untyped";
import { logServerError, logServerWarning } from "@/lib/api/log";
import { can } from "./permissions";
import { CREDIT_PACKS } from "@/lib/payments/catalog";
import { RATE_TABLE, RESERVATION_BUFFER } from "@/lib/clipsdk/billing";
import {
  ACTIVITY_WINDOW_DAYS,
  ANALYTICS_PERIODS,
  analyticsSeries,
  businessMetrics,
  type AnalyticsInputs,
} from "./metrics";
import { LIVE_SETTINGS, resolveSettings, type LiveSettingKey } from "./settings";
import { mapBrandLogo, mapShowcase, mapTestimonial } from "./content";

export { resolvePreviewState, applyPreview, previewFrom };
export type { PreviewState };

/**
 * The data boundary for the administration application.
 *
 * Every read below runs against the operational database, and every write
 * calls the audited server path. Three rules this module exists to keep:
 *
 *  - **An administrator is never the source of their own authority.**
 *    `requirePermission` runs before any query, and the role comes from
 *    `admin_roles`, which no user-writable policy touches. The service
 *    client bypasses row-level security, so this check is the boundary.
 *  - **A bounded read says when it is bounded.** A list reads the newest
 *    `LIST_WINDOW` records and reports the exact total beside them, so a
 *    search that cannot see the older records never looks like a search
 *    that found nothing.
 *  - **A failure is never an empty list.** An unreachable table is `error`;
 *    a table with no rows is `empty`. The two look identical to a customer
 *    and are the difference between an incident and a quiet day to an
 *    operator.
 */

export { adminActions, actionMessage } from "./actions";
export type { AdminActionResult } from "./actions";

/** Rows read for one administration list. */
export const LIST_WINDOW = 500;
/** Rows read for a sub-collection on a detail page. */
const DETAIL_WINDOW = 200;
/** Rows read to compute a sum. Reaching it means the sum is not claimed. */
const SUM_WINDOW = 20_000;
/** Rows read per batch of ids when enriching a list. */
const ID_CHUNK = 100;
const GENERATIONS_PER_USER_CHUNK = 2_500;

const READ_FAILED = "We couldn't load that. Try again in a moment.";

function unavailable<T>(reason: string): Query<T> {
  return { state: "unavailable", reason };
}

function failed<T>(message = READ_FAILED): Query<T> {
  return { state: "error", message };
}

function ready<T>(data: T): Query<T> {
  return { state: "ready", data };
}

type Db = ReturnType<typeof createAdminClient>;
type Actor = Awaited<ReturnType<typeof requireAdmin>>;

/**
 * Authorises the caller, then runs the read with the service client.
 *
 * A permission failure is `unavailable` with the reason, because the page
 * has to explain why there is nothing rather than show an empty table. A
 * database failure is `error`.
 *
 * `connection()` comes first and is deliberately outside the `try`. While
 * the static shell of a page is being prepared this read is not allowed to
 * happen, and the rejection `connection()` throws at the end of a prerender
 * is how React learns that the boundary above it must wait for the request.
 * Catching it would log a failure and hand back an `error` state, which is
 * both noise in the build and a lie about what went wrong.
 */
async function authorized<T>(
  permission: string | null,
  work: (db: Db, actor: Actor) => Promise<Query<T>>,
): Promise<Query<T>> {
  await connection();
  let actor: Actor;
  try {
    actor = permission ? await requirePermission(permission) : await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) return unavailable<T>(error.message);
    logServerError("lib/admin/data", error, { stage: "authorize" });
    return failed<T>();
  }
  try {
    return await work(createAdminClient(), actor);
  } catch (error) {
    logServerError("lib/admin/data", error, { stage: permission ?? "read" });
    return failed<T>();
  }
}

function readFailure(scope: string, error: unknown): Query<never> {
  logServerError("lib/admin/data", error, { stage: scope });
  return failed<never>();
}

function page<T>(items: T[], total: number | null): Query<Page<T>> {
  if (items.length === 0) return { state: "empty" };
  const exact = total ?? items.length;
  return ready({
    items,
    total: exact,
    page: 1,
    pageSize: LIST_WINDOW,
    truncated: exact > items.length,
  });
}

/* ------------------------------------------------------------- enrichment */

/** An exact row count, with no rows sent. */
async function countRows(
  db: Db,
  table: string,
  apply: (query: UntypedQuery) => UntypedQuery = (query) => query,
): Promise<number> {
  const { count, error } = await Promise.resolve(
    apply(untyped(db).from(table).select("id", { count: "exact", head: true })),
  );
  if (error) throw error;
  return count ?? 0;
}

/**
 * Sums a column over a bounded read. Null when the bound was reached, so a
 * partial sum is never presented as the whole.
 */
async function boundedSum(
  db: Db,
  table: string,
  columns: string,
  apply: (query: UntypedQuery) => UntypedQuery,
  value: (row: Record<string, unknown>) => number,
): Promise<number | null> {
  const { data, error } = await Promise.resolve(
    apply(untyped(db).from(table).select(columns).order("created_at", { ascending: false }).limit(SUM_WINDOW)),
  );
  if (error) throw error;
  const rows = (data ?? []) as Record<string, unknown>[];
  if (rows.length >= SUM_WINDOW) return null;
  return rows.reduce<number>((total, row) => total + value(row), 0);
}

/** The rows of an untyped read, as records. */
function rowsOf(result: { data: unknown }): Record<string, unknown>[] {
  return (result.data ?? []) as Record<string, unknown>[];
}

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    out.push(items.slice(index, index + size));
  }
  return out;
}

function unique(values: Array<string | null | undefined>): string[] {
  return [...new Set(values.filter((value): value is string => Boolean(value)))];
}

/** Reads `columns` from `table` for every id, in batches a URL can carry. */
async function rowsByIds<T>(
  db: Db,
  table: string,
  columns: string,
  column: string,
  ids: string[],
  limitPerChunk = 1_000,
): Promise<T[]> {
  if (ids.length === 0) return [];
  const client = untyped(db);
  const batches = await Promise.all(
    chunks(ids, ID_CHUNK).map(async (batch) => {
      const { data, error } = await Promise.resolve(
        client.from(table).select(columns).in(column, batch).limit(limitPerChunk),
      );
      if (error) throw error;
      return (data ?? []) as T[];
    }),
  );
  return batches.flat();
}

type Person = { id: string; email: string; full_name: string | null };

/** Email and name for a set of user ids. */
async function peopleById(
  db: Db,
  ids: Array<string | null | undefined>,
): Promise<Map<string, Person>> {
  const rows = await rowsByIds<Person>(
    db,
    "profiles",
    "id, email, full_name",
    "id",
    unique(ids),
    ID_CHUNK * 10,
  );
  return new Map(rows.map((row) => [row.id, row]));
}

const ADMIN_ROLES: AdminRole[] = ["owner", "finance", "support", "content", "auditor"];

function asAdminRole(value: string | null | undefined): AdminRole | null {
  return value && (ADMIN_ROLES as string[]).includes(value)
    ? (value as AdminRole)
    : null;
}

/* --------------------------------------------------------- content inventory */

/**
 * The showcase, testimonial and brand inventory.
 *
 * Read through the service client so an administrator sees every row
 * including unpublished ones and their governance flags. The public site
 * reads the same tables through the row-level-security client and gets only
 * what is published and cleared.
 *
 * The records in `src/content/` are the baseline the seed migration inserts.
 * They are returned only when no database is configured at all — which is a
 * development machine, never a deployment — so a failed read is reported as
 * a failure rather than papered over with a copy of the seed.
 */
export function contentFromDatabase(): boolean {
  return databaseConfigured();
}

function databaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SECRET_KEY?.trim(),
  );
}

export const showcaseRecords = cache(async (): Promise<Query<ShowcaseRecord[]>> => {
  if (!databaseConfigured()) return ready(seedShowcase());
  return authorized("content:view", async (db) => {
    const { data, error } = await db
      .from("showcase_clips")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) return readFailure("content.showcase", error);
    const rows = data ?? [];
    if (rows.length === 0) return { state: "empty" };
    const approvers = await peopleById(db, rows.map((row) => row.approved_by));
    return ready(
      rows.map((row) => mapShowcase(row, approvers.get(row.approved_by ?? "")?.email ?? null)),
    );
  });
});

export const testimonialRecords = cache(async (): Promise<Query<TestimonialRecord[]>> => {
  if (!databaseConfigured()) return ready(seedTestimonials());
  return authorized("content:view", async (db) => {
    const { data, error } = await db
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) return readFailure("content.testimonials", error);
    const rows = data ?? [];
    if (rows.length === 0) return { state: "empty" };
    const approvers = await peopleById(db, rows.map((row) => row.approved_by));
    return ready(
      rows.map((row) =>
        mapTestimonial(row, approvers.get(row.approved_by ?? "")?.email ?? null),
      ),
    );
  });
});

export const brandLogoRecords = cache(async (): Promise<Query<BrandLogoRecord[]>> => {
  if (!databaseConfigured()) return ready(seedBrands());
  return authorized("content:view", async (db) => {
    const { data, error } = await db
      .from("brand_logos")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) return readFailure("content.brand-logos", error);
    const rows = data ?? [];
    if (rows.length === 0) return { state: "empty" };
    const approvers = await peopleById(db, rows.map((row) => row.approved_by));
    return ready(
      rows.map((row) => mapBrandLogo(row, approvers.get(row.approved_by ?? "")?.email ?? null)),
    );
  });
});

function seedShowcase(): ShowcaseRecord[] {
  return SAMPLE_CLIPS.map((clip, index) => ({
    id: clip.id,
    title: clip.title,
    category: clip.category,
    durationSeconds: clip.durationSeconds,
    src: clip.src,
    poster: clip.poster,
    width: clip.width,
    height: clip.height,
    alt: clip.alt,
    order: index,
    featured: index === 0,
    published: true,
    rightsCleared: false,
    rightsNote:
      "Rights clearance unverified. Third-party footage; tracked in docs/ASSET_REGISTER.md.",
    assetCheck: "verified" as const,
  }));
}

function seedTestimonials(): TestimonialRecord[] {
  return TESTIMONIALS.map((entry, index) => ({
    id: entry.id,
    name: entry.name,
    quote: entry.quote,
    avatar: entry.avatar,
    order: index,
    published: entry.published,
    verifiedGenuine: entry.verifiedGenuine,
    authorisedByAuthor: entry.authorisedByAuthor,
    approvedBy: entry.approvedBy,
    approvedAt: entry.approvedAt,
  }));
}

function seedBrands(): BrandLogoRecord[] {
  return BRANDS.map((brand, index) => ({
    id: brand.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: brand.name,
    displayName: brand.displayName,
    order: index,
    published: brand.published,
    relationshipVerified: brand.relationshipVerified,
    assetLicensed: brand.assetLicensed,
    assetPath: brand.assetPath,
    monochromePath: null,
    altText: `${brand.displayName} wordmark`,
    approvedBy: brand.approvedBy,
    approvedAt: brand.approvedAt,
    note: brand.note,
  }));
}

/**
 * The signed-in administrator.
 *
 * Uses `requireAdmin`, which reads the role from `admin_roles` rather than
 * from anything the browser sent.
 */
export async function adminIdentity(): Promise<Query<AdminIdentity>> {
  try {
    const identity = await requireAdmin();
    return {
      state: "ready",
      data: {
        id: identity.id,
        name: identity.email,
        email: identity.email,
        role: identity.operationalRole,
        lastActiveAt: null,
        grantedBy: null,
        grantedAt: null,
      },
    };
  } catch (error) {
    return unavailable<AdminIdentity>(
      error instanceof Error && error.message
        ? error.message
        : "No administrator session is available.",
    );
  }
}

/* ------------------------------------------------------------------ users */

const HIDDEN_CONTACT = "Hidden for your role";

/**
 * The reservation is the estimate plus a buffer of ten percent, capped at
 * five credits. The estimate itself is not stored, so it is recovered from
 * the reservation by finding the only buffer that is consistent with it.
 */
export function estimateFromReservation(reserved: number): number {
  for (let buffer = 0; buffer <= RESERVATION_BUFFER.maxCredits; buffer += 1) {
    const estimate = reserved - buffer;
    if (estimate < 0) continue;
    const expected = Math.min(
      RESERVATION_BUFFER.maxCredits,
      Math.ceil((estimate * RESERVATION_BUFFER.percent) / 100),
    );
    if (expected === buffer) return estimate;
  }
  return Math.max(0, reserved - RESERVATION_BUFFER.maxCredits);
}

type ProfileRow = Pick<
  TableRow<"profiles">,
  | "id"
  | "email"
  | "full_name"
  | "status"
  | "created_at"
  | "last_seen_at"
  | "email_confirmed_at"
>;
type BalanceRow = Pick<TableRow<"credit_accounts">, "user_id" | "available" | "reserved">;

function mapUser(
  row: ProfileRow,
  balance: BalanceRow | undefined,
  stats: { count: number; cost: number } | undefined,
  contact: boolean,
): AdminUser {
  return {
    id: row.id,
    email: contact ? row.email : HIDDEN_CONTACT,
    fullName: contact ? row.full_name : null,
    status: row.status,
    registeredAt: row.created_at,
    lastSeenAt: row.last_seen_at,
    emailConfirmed: row.email_confirmed_at !== null,
    availableCredits: balance?.available ?? null,
    reservedCredits: balance?.reserved ?? null,
    generationCount: stats?.count ?? 0,
    providerCostUsd: stats?.cost ?? 0,
  };
}

/**
 * Generation counts and provider cost per user.
 *
 * Read as rows and summed here: PostgREST aggregates are off by default on
 * a hosted project, and a count embedded in a select would fail outright.
 * Each batch of ids is bounded; a batch that reaches its bound is logged,
 * because the figures for those users are then lower bounds.
 */
async function usageByUser(
  db: Db,
  userIds: string[],
): Promise<Map<string, { count: number; cost: number }>> {
  const client = untyped(db);
  const usage = new Map<string, { count: number; cost: number }>();
  const batches = await Promise.all(
    chunks(unique(userIds), ID_CHUNK).map(async (batch) => {
      const { data, error } = await Promise.resolve(
        client
          .from("generations")
          .select("user_id, provider_cost_usd")
          .in("user_id", batch)
          .limit(GENERATIONS_PER_USER_CHUNK),
      );
      if (error) throw error;
      return { batch, rows: (data ?? []) as Array<{ user_id: string; provider_cost_usd: number | null }> };
    }),
  );
  for (const { batch, rows } of batches) {
    if (rows.length >= GENERATIONS_PER_USER_CHUNK) {
      logServerWarning(
        "lib/admin/data",
        new Error("A batch of users reached the generation read limit."),
        { stage: "usage" },
      );
    }
    for (const id of batch) usage.set(id, { count: 0, cost: 0 });
    for (const row of rows) {
      const entry = usage.get(row.user_id) ?? { count: 0, cost: 0 };
      entry.count += 1;
      entry.cost += row.provider_cost_usd ?? 0;
      usage.set(row.user_id, entry);
    }
  }
  return usage;
}

const ACCESS_SUMMARY: Record<AdminUser["status"], string> = {
  active: "Can sign in, upload and start generations.",
  suspended: "Cannot sign in or start work. Credits are preserved.",
  pending_verification: "Has not confirmed their email address yet.",
  deactivated: "Closed at the customer's request.",
};

/* --------------------------------------------------------- operational reads */

export const adminData = {
  async users(): Promise<Query<Page<AdminUser>>> {
    return authorized("users:view", async (db, actor) => {
      const { data, error, count } = await db
        .from("profiles")
        .select(
          "id, email, full_name, status, created_at, last_seen_at, email_confirmed_at",
          { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("users", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const ids = rows.map((row) => row.id);
      const [balances, usage] = await Promise.all([
        rowsByIds<BalanceRow>(
          db,
          "credit_accounts",
          "user_id, available, reserved",
          "user_id",
          ids,
        ),
        usageByUser(db, ids),
      ]);
      const contact = can(actor.operationalRole, "users:view_contact");
      const byUser = new Map(balances.map((row) => [row.user_id, row]));
      return page(
        rows.map((row) => mapUser(row, byUser.get(row.id), usage.get(row.id), contact)),
        count,
      );
    });
  },

  async user(userId: string): Promise<Query<AdminUserDetail>> {
    return authorized("users:view", async (db, actor) => {
      const { data, error } = await db
        .from("profiles")
        .select(
          "id, email, full_name, status, created_at, last_seen_at, email_confirmed_at",
        )
        .eq("id", userId)
        .maybeSingle();
      if (error) return readFailure("user", error);
      if (!data) return { state: "empty" };

      const [balances, usage, grant] = await Promise.all([
        rowsByIds<BalanceRow>(
          db,
          "credit_accounts",
          "user_id, available, reserved",
          "user_id",
          [userId],
        ),
        usageByUser(db, [userId]),
        db
          .from("admin_roles")
          .select("role, operational_role")
          .eq("user_id", userId)
          .eq("is_active", true)
          .in("role", ["admin", "super_admin"])
          .limit(1)
          .maybeSingle(),
      ]);
      const contact = can(actor.operationalRole, "users:view_contact");
      const adminGrant = grant.data
        ? ` Also holds the ${
            grant.data.role === "super_admin"
              ? "owner"
              : (asAdminRole(grant.data.operational_role) ?? "auditor")
          } administrator role.`
        : "";
      return ready({
        ...mapUser(data, balances[0], usage.get(userId), contact),
        notes: [],
        accessSummary: `${ACCESS_SUMMARY[data.status]}${adminGrant}`,
      });
    });
  },

  async userNotes(userId: string): Promise<Query<AdminNote[]>> {
    return authorized("users:view", async (db) => {
      const { data, error } = await db
        .from("admin_notes")
        .select("id, author_name, author_role, body, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(DETAIL_WINDOW);
      if (error) return readFailure("userNotes", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      return ready(
        rows.map((row) => ({
          id: row.id,
          authorName: row.author_name,
          authorRole: asAdminRole(row.author_role) ?? "auditor",
          body: row.body,
          createdAt: row.created_at,
        })),
      );
    });
  },

  async userLedger(userId: string): Promise<Query<AdminCreditTransaction[]>> {
    return authorized("payments:view", async (db) => {
      const { data, error } = await db
        .from("credit_ledger")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(DETAIL_WINDOW);
      if (error) return readFailure("userLedger", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const people = await peopleById(db, [
        userId,
        ...rows.map((row) => row.actor_id),
      ]);
      return ready(
        rows.map((row) =>
          mapTransaction(row, people.get(row.user_id), people.get(row.actor_id ?? "")),
        ),
      );
    });
  },

  async generations(): Promise<Query<Page<AdminGeneration>>> {
    return authorized("processing:view", async (db) => {
      const { data, error, count } = await db
        .from("generations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("generations", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const [people, sources] = await Promise.all([
        peopleById(db, rows.map((row) => row.user_id)),
        sourceNames(db, rows.map((row) => row.source_video_id)),
      ]);
      return page(
        rows.map((row) => mapGeneration(row, people.get(row.user_id), sources.get(row.source_video_id))),
        count,
      );
    });
  },

  async generation(generationId: string): Promise<Query<AdminGenerationDetail>> {
    return authorized("processing:view", async (db) => {
      const { data, error } = await db
        .from("generations")
        .select("*")
        .eq("id", generationId)
        .maybeSingle();
      if (error) return readFailure("generation", error);
      if (!data) return { state: "empty" };
      const [people, sources] = await Promise.all([
        peopleById(db, [data.user_id]),
        sourceNames(db, [data.source_video_id]),
      ]);
      return ready({
        ...mapGeneration(data, people.get(data.user_id), sources.get(data.source_video_id)),
        providerMeta: flattenMetadata(data.provider_metadata),
        timeline: timelineFor(data),
        webhookEvents: [],
        assets: [],
      });
    });
  },

  async generationAssets(generationId: string): Promise<Query<AdminAsset[]>> {
    return authorized("processing:view", async (db) => {
      const { data: generation, error } = await db
        .from("generations")
        .select("id, source_video_id")
        .eq("id", generationId)
        .maybeSingle();
      if (error) return readFailure("generationAssets", error);
      if (!generation) return { state: "empty" };

      const [source, clips] = await Promise.all([
        db
          .from("source_videos")
          .select("id, r2_object_key, size_bytes, mime_type, created_at")
          .eq("id", generation.source_video_id)
          .maybeSingle(),
        db
          .from("clips")
          .select("id")
          .eq("generation_id", generationId)
          .limit(DETAIL_WINDOW),
      ]);
      if (source.error) return readFailure("generationAssets.source", source.error);
      if (clips.error) return readFailure("generationAssets.clips", clips.error);

      const assets = await rowsByIds<TableRow<"clip_assets">>(
        db,
        "clip_assets",
        "*",
        "clip_id",
        (clips.data ?? []).map((clip) => clip.id),
        DETAIL_WINDOW,
      );
      const list: AdminAsset[] = [];
      if (source.data?.r2_object_key) {
        list.push({
          id: source.data.id,
          kind: "source",
          storageKey: source.data.r2_object_key,
          sizeBytes: source.data.size_bytes,
          contentType: source.data.mime_type,
          copyStatus: "copied",
          checksum: null,
          createdAt: source.data.created_at,
        });
      }
      for (const asset of assets) {
        list.push({
          id: asset.id,
          kind: asset.kind === "video" ? "clip" : asset.kind === "poster" ? "poster" : "subtitles",
          storageKey: asset.r2_object_key,
          sizeBytes: asset.size_bytes,
          contentType: asset.mime_type,
          copyStatus: asset.copy_status,
          checksum: asset.checksum,
          createdAt: asset.created_at,
        });
      }
      if (list.length === 0) return { state: "empty" };
      return ready(list);
    });
  },

  /** Events scoped to one job — a sub-collection, not a paginated list. */
  async generationWebhooks(generationId: string): Promise<Query<AdminWebhookEvent[]>> {
    return authorized("processing:view", async (db) => {
      const { data: generation, error } = await db
        .from("generations")
        .select("id, provider_job_id")
        .eq("id", generationId)
        .maybeSingle();
      if (error) return readFailure("generationWebhooks", error);
      if (!generation?.provider_job_id) return { state: "empty" };
      const { data, error: eventsError } = await db
        .from("webhook_events")
        .select(
          "id, provider, provider_event_id, event_type, signature_status, processing_status, retry_count, received_at, processed_at, last_error, related_record_type, related_record_id",
        )
        .eq("related_record_id", generation.provider_job_id)
        .order("received_at", { ascending: false })
        .limit(DETAIL_WINDOW);
      if (eventsError) return readFailure("generationWebhooks.events", eventsError);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      return ready(rows.map(mapWebhook));
    });
  },

  /** Payments scoped to one customer. */
  async userPayments(userId: string): Promise<Query<AdminPayment[]>> {
    return authorized("payments:view", async (db) => {
      const { data, error } = await db
        .from("checkout_orders")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(DETAIL_WINDOW);
      if (error) return readFailure("userPayments", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const people = await peopleById(db, [userId]);
      return ready(rows.map((row) => mapPayment(row, people.get(row.user_id))));
    });
  },

  async clips(): Promise<Query<Page<AdminClip>>> {
    return authorized("processing:view", async (db) => {
      const { data, error, count } = await db
        .from("clips")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("clips", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const [people, assets] = await Promise.all([
        peopleById(db, rows.map((row) => row.user_id)),
        rowsByIds<Pick<TableRow<"clip_assets">, "clip_id" | "kind" | "r2_object_key" | "size_bytes" | "copy_status">>(
          db,
          "clip_assets",
          "clip_id, kind, r2_object_key, size_bytes, copy_status",
          "clip_id",
          rows.map((row) => row.id),
          LIST_WINDOW,
        ),
      ]);
      const videos = new Map(
        assets.filter((asset) => asset.kind === "video").map((asset) => [asset.clip_id, asset]),
      );
      return page(
        rows.map((row) => {
          const asset = videos.get(row.id);
          return {
            id: row.id,
            generationId: row.generation_id,
            userId: row.user_id,
            userEmail: people.get(row.user_id)?.email ?? "Unknown account",
            title: row.title ?? "Untitled clip",
            aspect: row.aspect,
            durationSeconds: row.duration_seconds,
            assetStatus: asset?.copy_status ?? "pending",
            storageKey: asset?.r2_object_key ?? null,
            sizeBytes: asset?.size_bytes ?? null,
            createdAt: row.created_at,
            flagged: false,
            flagReason: null,
          };
        }),
        count,
      );
    });
  },

  async payments(): Promise<Query<Page<AdminPayment>>> {
    return authorized("payments:view", async (db) => {
      const { data, error, count } = await db
        .from("checkout_orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("payments", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const people = await peopleById(db, rows.map((row) => row.user_id));
      return page(rows.map((row) => mapPayment(row, people.get(row.user_id))), count);
    });
  },

  async creditTransactions(): Promise<Query<Page<AdminCreditTransaction>>> {
    return authorized("payments:view", async (db) => {
      const { data, error, count } = await db
        .from("credit_ledger")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("creditTransactions", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const people = await peopleById(db, [
        ...rows.map((row) => row.user_id),
        ...rows.map((row) => row.actor_id),
      ]);
      return page(
        rows.map((row) =>
          mapTransaction(row, people.get(row.user_id), people.get(row.actor_id ?? "")),
        ),
        count,
      );
    });
  },

  async jobs(): Promise<Query<Page<AdminJob>>> {
    return authorized("processing:view", async (db) => {
      const { data, error, count } = await db
        .from("task_queue")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("jobs", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      return page(
        rows.map((row) => {
          const related = relatedRecord(row.payload);
          const durationMs =
            row.started_at && row.completed_at
              ? new Date(row.completed_at).getTime() - new Date(row.started_at).getTime()
              : null;
          return {
            id: row.id,
            queue: row.queue,
            taskType: row.task_type,
            status: jobStatus(row),
            retryCount: row.attempts,
            maxRetries: row.max_attempts,
            lastError: row.last_error,
            nextRetryAt: row.next_retry_at,
            createdAt: row.created_at,
            completedAt: row.completed_at,
            durationMs: durationMs !== null && durationMs >= 0 ? durationMs : null,
            relatedRecordType: related.type,
            relatedRecordId: related.id,
          };
        }),
        count,
      );
    });
  },

  async webhooks(): Promise<Query<Page<AdminWebhookEvent>>> {
    return authorized("processing:view", async (db) => {
      const { data, error, count } = await db
        .from("webhook_events")
        .select(
          "id, provider, provider_event_id, event_type, signature_status, processing_status, retry_count, received_at, processed_at, last_error, related_record_type, related_record_id",
        )
        .order("received_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("webhooks", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      return page(rows.map(mapWebhook), count);
    });
  },

  async contactSubmissions(): Promise<Query<Page<ContactSubmission>>> {
    return authorized("contact:view", async (db) => {
      const { data, error, count } = await db
        .from("contact_submissions")
        .select(
          "id, name, email, subject, message, created_at, read_at, delivery_status, assigned_to",
        )
        .order("created_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("contactSubmissions", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const people = await peopleById(db, rows.map((row) => row.assigned_to));
      return page(
        rows.map((row) => ({
          id: row.id,
          name: row.name,
          email: row.email,
          subject: row.subject,
          message: row.message,
          submittedAt: row.created_at,
          read: row.read_at !== null,
          deliveryStatus: row.delivery_status,
          assignedTo: people.get(row.assigned_to ?? "")?.email ?? null,
        })),
        count,
      );
    });
  },

  async auditLogs(): Promise<Query<Page<AuditLogEntry>>> {
    return authorized("audit:view", async (db) => {
      const { data, error, count } = await db
        .from("admin_audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("auditLogs", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      return page(
        rows.map((row) => ({
          id: row.id,
          actorId: row.actor_id ?? "",
          actorName: row.actor_name,
          actorRole: asAdminRole(row.actor_role),
          action: row.action,
          targetType: row.resource_type,
          targetId: row.resource_id,
          targetLabel: row.resource_label,
          createdAt: row.created_at,
          reason: row.reason,
          previousValue: row.previous_value,
          newValue: row.new_value,
          requestIp: row.request_ip,
          userAgent: row.user_agent,
        })),
        count,
      );
    });
  },

  async settings(): Promise<Query<SettingsSnapshot>> {
    return authorized("settings:view", async (db) => {
      const live: Partial<Record<LiveSettingKey, string>> = {};
      let stored = true;
      const { data, error } = await db.from("app_settings").select("key, value");
      if (error) {
        // Almost always migration 0021 not applied yet. The application
        // falls back to the shipped defaults in that case, and so does this
        // page — which says so rather than pretending the values are stored.
        stored = false;
        logServerWarning("lib/admin/data", error, { stage: "settings" });
      } else {
        for (const row of data ?? []) {
          if (row.key in LIVE_SETTINGS) {
            live[row.key as LiveSettingKey] = row.value;
          }
        }
      }
      return ready({
        settings: resolveSettings({
          live,
          fromAddress: process.env.RESEND_FROM_EMAIL?.trim() || null,
        }),
        stored,
      });
    });
  },

  /**
   * The overview's figures.
   *
   * Each figure is computed only if the caller's role may see the records
   * behind it; otherwise the card shows a dash and says why. A content
   * manager looking at this page is not shown revenue.
   */
  async metrics(): Promise<Query<MetricGroup[]>> {
    return authorized(null, async (db, actor) => {
      const role = actor.operationalRole;
      const cutoff = new Date(
        Date.now() - ACTIVITY_WINDOW_DAYS * 24 * 60 * 60 * 1000,
      ).toISOString();
      const allowed = (permission: string) => can(role, permission);

      const [
        usersTotal,
        usersActive,
        paymentsSuccessful,
        generationsTotal,
        generationsFailed,
        clipsDelivered,
        revenueGrossUsd,
        providerSpendUsd,
        ledger,
      ] = await Promise.all([
        allowed("users:view") ? countRows(db, "profiles") : null,
        allowed("users:view")
          ? countRows(db, "profiles", (query) => query.gte("last_seen_at", cutoff))
          : null,
        allowed("payments:view")
          ? countRows(db, "checkout_orders", (query) => query.eq("status", "paid"))
          : null,
        allowed("processing:view") ? countRows(db, "generations") : null,
        allowed("processing:view")
          ? countRows(db, "generations", (query) => query.eq("status", "failed"))
          : null,
        allowed("processing:view")
          ? countRows(db, "clip_assets", (query) =>
              query.eq("kind", "video").eq("copy_status", "copied"),
            )
          : null,
        allowed("payments:view")
          ? boundedSum(
              db,
              "checkout_orders",
              "amount_usd",
              (query) => query.eq("status", "paid"),
              (row) => Number(row.amount_usd ?? 0),
            )
          : null,
        allowed("credits:view")
          ? boundedSum(
              db,
              "generations",
              "provider_cost_usd",
              (query) => query.not("provider_cost_usd", "is", null),
              (row) => Number(row.provider_cost_usd ?? 0),
            )
          : null,
        allowed("payments:view")
          ? Promise.resolve(
              untyped(db)
                .from("credit_ledger")
                .select("kind, amount")
                .in("kind", ["purchase", "settlement"])
                .order("created_at", { ascending: false })
                .limit(SUM_WINDOW),
            )
          : null,
      ]);

      if (ledger?.error) throw ledger.error;
      const ledgerRows = (ledger?.data ?? []) as Array<{ kind: string; amount: number }>;
      const ledgerComplete = ledger !== null && ledgerRows.length < SUM_WINDOW;
      const ledgerTotal = (kind: string) =>
        ledgerRows.filter((row) => row.kind === kind).reduce((sum, row) => sum + row.amount, 0);

      const groups = businessMetrics({
        usersTotal: usersTotal ?? 0,
        usersActive: usersActive ?? 0,
        paymentsSuccessful: paymentsSuccessful ?? 0,
        revenueGrossUsd,
        generationsTotal: generationsTotal ?? 0,
        clipsDelivered: clipsDelivered ?? 0,
        generationsFailed: generationsFailed ?? 0,
        creditsSold: ledgerComplete ? ledgerTotal("purchase") : null,
        creditsConsumed: ledgerComplete ? -ledgerTotal("settlement") : null,
        providerSpendUsd,
      });

      // A figure the caller's role cannot see is a dash that says why — not
      // a zero, and not a number.
      const restricted: Record<string, string> = {
        users_total: "users:view",
        users_active: "users:view",
        payments_successful: "payments:view",
        revenue_gross: "payments:view",
        generations_total: "processing:view",
        clips_delivered: "processing:view",
        generations_failed: "processing:view",
        credits_sold: "payments:view",
        credits_consumed: "payments:view",
        provider_spend: "credits:view",
        contribution_margin: "credits:view",
      };
      for (const group of groups) {
        for (const metric of group.metrics) {
          const permission = restricted[metric.id];
          if (permission && !allowed(permission)) {
            metric.value = null;
            metric.hint =
              "Your role does not have access to the records this figure is computed from.";
          }
        }
      }
      return ready(groups);
    });
  },

  /** The analytics page: headline figures and every series, per period. */
  async analytics(): Promise<Query<AnalyticsBundle>> {
    return authorized("payments:view", async (db, actor) => {
      const role = actor.operationalRole;
      if (
        !can(role, "processing:view") ||
        !can(role, "users:view") ||
        !can(role, "credits:view")
      ) {
        return unavailable<AnalyticsBundle>("Your role does not allow that action.");
      }
      const client = untyped(db);
      const [
        orders,
        purchases,
        generations,
        profiles,
        usersTotal,
        usersActive,
        paymentsSuccessful,
        generationsTotal,
        generationsFailed,
        clipsDelivered,
        revenueGrossUsd,
        providerSpendUsd,
        ledger,
      ] = await Promise.all([
        Promise.resolve(
          client
            .from("checkout_orders")
            .select("created_at, amount_usd, pack_slug, user_id")
            .eq("status", "paid")
            .order("created_at", { ascending: false })
            .limit(SUM_WINDOW),
        ),
        Promise.resolve(
          client
            .from("credit_ledger")
            .select("created_at, amount")
            .eq("kind", "purchase")
            .order("created_at", { ascending: false })
            .limit(SUM_WINDOW),
        ),
        Promise.resolve(
          client
            .from("generations")
            .select("created_at, completed_at, status, clip_count, provider_cost_usd")
            .order("created_at", { ascending: false })
            .limit(SUM_WINDOW),
        ),
        Promise.resolve(
          client
            .from("profiles")
            .select("created_at")
            .order("created_at", { ascending: false })
            .limit(SUM_WINDOW),
        ),
        countRows(db, "profiles"),
        countRows(db, "profiles", (query) =>
          query.gte(
            "last_seen_at",
            new Date(Date.now() - ACTIVITY_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString(),
          ),
        ),
        countRows(db, "checkout_orders", (query) => query.eq("status", "paid")),
        countRows(db, "generations"),
        countRows(db, "generations", (query) => query.eq("status", "failed")),
        countRows(db, "clip_assets", (query) =>
          query.eq("kind", "video").eq("copy_status", "copied"),
        ),
        boundedSum(
          db,
          "checkout_orders",
          "amount_usd",
          (query) => query.eq("status", "paid"),
          (row) => Number(row.amount_usd ?? 0),
        ),
        boundedSum(
          db,
          "generations",
          "provider_cost_usd",
          (query) => query.not("provider_cost_usd", "is", null),
          (row) => Number(row.provider_cost_usd ?? 0),
        ),
        Promise.resolve(
          client
            .from("credit_ledger")
            .select("kind, amount")
            .in("kind", ["purchase", "settlement"])
            .order("created_at", { ascending: false })
            .limit(SUM_WINDOW),
        ),
      ]);
      for (const result of [orders, purchases, generations, profiles, ledger]) {
        if (result.error) throw result.error;
      }

      const input: AnalyticsInputs = {
        orders: rowsOf(orders).map((record) => {
          return {
            createdAt: String(record.created_at),
            amountUsd: Number(record.amount_usd ?? 0),
            packSlug: String(record.pack_slug),
            userId: String(record.user_id),
          };
        }),
        purchases: rowsOf(purchases).map((record) => {
          return { createdAt: String(record.created_at), amount: Number(record.amount ?? 0) };
        }),
        generations: rowsOf(generations).map((record) => {
          return {
            createdAt: String(record.created_at),
            completedAt: record.completed_at === null ? null : String(record.completed_at),
            status: String(record.status),
            clipCount: Number(record.clip_count ?? 0),
            providerCostUsd:
              record.provider_cost_usd === null ? null : Number(record.provider_cost_usd),
          };
        }),
        registeredAt: rowsOf(profiles).map((record) => String(record.created_at)),
        truncated: {
          orders: rowsOf(orders).length >= SUM_WINDOW,
          purchases: rowsOf(purchases).length >= SUM_WINDOW,
          generations: rowsOf(generations).length >= SUM_WINDOW,
          users: rowsOf(profiles).length >= SUM_WINDOW,
        },
      };

      const ledgerRows = (ledger.data ?? []) as Array<{ kind: string; amount: number }>;
      const ledgerComplete = ledgerRows.length < SUM_WINDOW;
      const ledgerTotal = (kind: string) =>
        ledgerRows.filter((row) => row.kind === kind).reduce((sum, row) => sum + row.amount, 0);

      const now = Date.now();
      const series = Object.fromEntries(
        ANALYTICS_PERIODS.map((period) => [period.key, analyticsSeries(input, period, now)]),
      ) as AnalyticsBundle["series"];

      return ready({
        metrics: businessMetrics({
          usersTotal,
          usersActive,
          paymentsSuccessful,
          revenueGrossUsd,
          generationsTotal,
          clipsDelivered,
          generationsFailed,
          creditsSold: ledgerComplete ? ledgerTotal("purchase") : null,
          creditsConsumed: ledgerComplete ? -ledgerTotal("settlement") : null,
          providerSpendUsd,
        }),
        series,
        readAt: new Date(now).toISOString(),
      });
    });
  },

  /**
   * Operational problems that need a person: work that stopped retrying,
   * events that failed to process, jobs that failed today, unread messages
   * and accounts waiting on verification. Only the counts the caller's role
   * may see are counted.
   */
  async attention(): Promise<Query<AttentionItem[]>> {
    return authorized(null, async (db, actor) => {
      const role = actor.operationalRole;
      const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const [deadJobs, failedEvents, failedToday, unread, unverified] = await Promise.all([
        can(role, "processing:view")
          ? countRows(db, "task_queue", (query) => query.eq("status", "dead"))
          : null,
        can(role, "processing:view")
          ? countRows(db, "webhook_events", (query) => query.eq("processing_status", "failed"))
          : null,
        can(role, "processing:view")
          ? countRows(db, "generations", (query) =>
              query.eq("status", "failed").gte("created_at", dayAgo),
            )
          : null,
        can(role, "contact:view")
          ? countRows(db, "contact_submissions", (query) => query.is("read_at", null))
          : null,
        can(role, "users:view")
          ? countRows(db, "profiles", (query) => query.eq("status", "pending_verification"))
          : null,
      ]);

      const items: AttentionItem[] = [];
      const many = (n: number, one: string, more: string) => (n === 1 ? one : more);
      if (deadJobs) {
        items.push({
          id: "dead-jobs",
          title: `${deadJobs} background ${many(deadJobs, "job has", "jobs have")} run out of retries`,
          detail:
            "A task in this state will not run again on its own. Its last error says why it stopped.",
          severity: "high",
          href: "/admin/jobs",
          cta: "Open the job queue",
        });
      }
      if (failedEvents) {
        items.push({
          id: "failed-webhooks",
          title: `${failedEvents} provider ${many(failedEvents, "event", "events")} failed to process`,
          detail:
            "The provider was told the delivery succeeded, so nothing retries it. Replay it once the cause is fixed.",
          severity: "high",
          href: "/admin/webhooks",
          cta: "Review webhooks",
        });
      }
      if (failedToday) {
        items.push({
          id: "failed-generations",
          title: `${failedToday} ${many(failedToday, "generation", "generations")} failed in the last 24 hours`,
          detail:
            "Each one released the credits it had reserved. The failure code on the record says what the provider objected to.",
          severity: "medium",
          href: "/admin/generations",
          cta: "Review generations",
        });
      }
      if (unread) {
        items.push({
          id: "unread-messages",
          title: `${unread} contact ${many(unread, "message is", "messages are")} unread`,
          detail: "Sent through the public contact form and not yet opened by anyone.",
          severity: "medium",
          href: "/admin/contact-submissions",
          cta: "Read messages",
        });
      }
      if (unverified) {
        items.push({
          id: "unverified-accounts",
          title: `${unverified} ${many(unverified, "account has", "accounts have")} never confirmed its email`,
          detail:
            "These accounts exist but cannot start work. A count this high usually means the confirmation email is not arriving.",
          severity: "medium",
          href: "/admin/users",
          cta: "Review accounts",
        });
      }
      return ready(items);
    });
  },

  /** Who holds an administrative role, and who granted it. */
  async roleGrants(): Promise<Query<RoleGrant[]>> {
    // Who holds administrative power is an audit question, so it is gated on
    // the same permission as the audit log: the owner and the auditor.
    return authorized("audit:view", async (db) => {
      const { data, error } = await db
        .from("admin_roles")
        .select("*")
        .in("role", ["admin", "super_admin"])
        .order("granted_at", { ascending: false })
        .limit(LIST_WINDOW);
      if (error) return readFailure("roleGrants", error);
      const rows = data ?? [];
      if (rows.length === 0) return { state: "empty" };
      const people = await peopleById(db, [
        ...rows.map((row) => row.user_id),
        ...rows.map((row) => row.granted_by),
      ]);
      return ready(
        rows.map((row) => ({
          id: row.id,
          userId: row.user_id,
          userEmail: people.get(row.user_id)?.email ?? "Unknown account",
          tier: row.role === "super_admin" ? ("super_admin" as const) : ("admin" as const),
          operationalRole: asAdminRole(row.operational_role),
          active: row.is_active,
          grantedBy: people.get(row.granted_by ?? "")?.email ?? null,
          grantedAt: row.granted_at,
          revokedAt: row.revoked_at,
          reason: row.reason,
        })),
      );
    });
  },
};

/* ---------------------------------------------------------------- mapping */

async function sourceNames(db: Db, ids: string[]): Promise<Map<string, string>> {
  const rows = await rowsByIds<{ id: string; original_filename: string }>(
    db,
    "source_videos",
    "id, original_filename",
    "id",
    unique(ids),
  );
  return new Map(rows.map((row) => [row.id, row.original_filename]));
}

type GenerationRow = TableRow<"generations">;

function mapGeneration(
  row: GenerationRow,
  person: Person | undefined,
  sourceFilename: string | undefined,
): AdminGeneration {
  const startedAt = row.submitted_at ?? row.created_at;
  const processingSeconds =
    row.completed_at && startedAt
      ? (new Date(row.completed_at).getTime() - new Date(startedAt).getTime()) / 1000
      : null;
  const estimate = estimateFromReservation(row.credits_reserved);
  return {
    id: row.id,
    userId: row.user_id,
    userEmail: person?.email ?? "Unknown account",
    projectId: row.project_id,
    sourceFilename: sourceFilename ?? "Unknown source",
    sourceDurationSeconds: row.source_duration_seconds,
    status: row.status,
    providerJobId: row.provider_job_id,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    processingSeconds:
      processingSeconds !== null && Number.isFinite(processingSeconds) && processingSeconds >= 0
        ? processingSeconds
        : null,
    billableMinutes: row.billable_units,
    // The estimate is held in credits; the card shows it in dollars at the
    // published rate, which is what the reservation was derived from.
    estimatedCostUsd: estimate * RATE_TABLE.usdPerCredit,
    actualCostUsd: row.provider_cost_usd,
    creditsReserved: row.credits_reserved,
    creditsSettled: row.credits_settled,
    clipCount: row.clip_count,
    failureCode: row.provider_error_code,
    failureMessage: row.provider_error_message,
    outputCopyStatus: row.output_copy_status,
  };
}

/**
 * The stages this job is known to have reached, with the time it reached
 * them. Only timestamps the database actually holds appear: the provider
 * reports stages, not the moment each one began, so a stage with no
 * recorded time is left out rather than given an invented one.
 */
function timelineFor(row: GenerationRow): AdminTimelineEntry[] {
  const entries: AdminTimelineEntry[] = [
    { status: "pending", enteredAt: row.created_at, note: null },
  ];
  if (row.submitted_at) {
    entries.push({ status: "queued", enteredAt: row.submitted_at, note: null });
  }
  if (row.output_copy_status === "copying" || row.output_copy_status === "complete") {
    entries.push({
      status: "copying",
      enteredAt: row.updated_at,
      note: "The last time this record changed; the start of copying is not recorded.",
    });
  }
  if (row.completed_at && (row.status === "completed" || row.status === "failed" || row.status === "cancelled")) {
    entries.push({ status: row.status, enteredAt: row.completed_at, note: null });
  }
  return entries;
}

/** Flattens a JSON object to the scalars the provider panel can render. */
function flattenMetadata(value: Json): Record<string, string | number | boolean | null> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const out: Record<string, string | number | boolean | null> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (entry === null || entry === undefined) out[key] = null;
    else if (typeof entry === "string" || typeof entry === "number" || typeof entry === "boolean") {
      out[key] = entry;
    } else {
      out[key] = JSON.stringify(entry);
    }
  }
  return out;
}

function mapPayment(row: TableRow<"checkout_orders">, person: Person | undefined): AdminPayment {
  const pack = CREDIT_PACKS.find((entry) => entry.slug === row.pack_slug);
  return {
    id: row.id,
    providerPaymentId: row.dodo_payment_id ?? "Not assigned yet",
    checkoutReference: row.id.slice(0, 12).toUpperCase(),
    userId: row.user_id,
    userEmail: person?.email ?? "Unknown account",
    packName: pack?.name ?? row.pack_slug,
    amountUsd: row.amount_usd,
    currency: row.currency,
    status: row.status,
    createdAt: row.created_at,
    receiptUrl: null,
    dispute:
      row.status === "disputed" ? "disputed" : row.status === "refunded" ? "refunded" : "none",
  };
}

function mapTransaction(
  row: TableRow<"credit_ledger">,
  person: Person | undefined,
  actor: Person | undefined,
): AdminCreditTransaction {
  return {
    id: row.id,
    userId: row.user_id,
    userEmail: person?.email ?? "Unknown account",
    kind: row.kind,
    amount: row.amount,
    balanceAfter: row.balance_after,
    createdAt: row.created_at,
    description: row.description,
    reason: row.reason,
    actorName: row.actor_id ? (actor?.email ?? "Unknown administrator") : null,
    actorRole: asAdminRole(row.actor_role),
    generationId: row.generation_id,
    paymentId: row.checkout_order_id,
    idempotencyKey: row.idempotency_key,
  };
}

type WebhookRow = Pick<
  TableRow<"webhook_events">,
  | "id"
  | "provider"
  | "provider_event_id"
  | "event_type"
  | "signature_status"
  | "processing_status"
  | "retry_count"
  | "received_at"
  | "processed_at"
  | "last_error"
  | "related_record_type"
  | "related_record_id"
>;

function mapWebhook(row: WebhookRow): AdminWebhookEvent {
  return {
    id: row.id,
    provider: row.provider,
    eventId: row.provider_event_id,
    eventType: row.event_type,
    signatureStatus: row.signature_status,
    processingStatus: row.processing_status,
    retryCount: row.retry_count,
    receivedAt: row.received_at,
    processedAt: row.processed_at,
    lastError: row.last_error,
    relatedRecordType: row.related_record_type,
    relatedRecordId: row.related_record_id,
  };
}

/**
 * The queue stores five statuses; the interface shows what an operator
 * needs to know. A pending task that has already been tried, or that is
 * waiting for a backoff, is retrying rather than queued.
 */
function jobStatus(row: TableRow<"task_queue">): JobStatus {
  switch (row.status) {
    case "running":
      return "running";
    case "succeeded":
      return "succeeded";
    case "failed":
      return "failed";
    case "dead":
      return "dead";
    default:
      return row.attempts > 0 || row.next_retry_at ? "retrying" : "queued";
  }
}

/** The record a queued task is about, read from its payload. */
function relatedRecord(payload: Json): { type: string | null; id: string | null } {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return { type: null, id: null };
  }
  const record = payload as Record<string, unknown>;
  const pairs: Array<[string, string]> = [
    ["generationId", "generation"],
    ["jobId", "provider_job"],
    ["clipId", "clip"],
    ["sourceVideoId", "source_video"],
    ["orderId", "order"],
    ["to", "email"],
  ];
  for (const [key, type] of pairs) {
    const value = record[key];
    if (typeof value === "string" && value) return { type, id: value };
  }
  return { type: null, id: null };
}

/* --------------------------------------------------------------- the writes */
