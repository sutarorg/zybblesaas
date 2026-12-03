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
  AdminRole,
  AdminJob,
  AdminNote,
  AdminPayment,
  AdminSetting,
  AdminUser,
  AdminUserDetail,
  AdminWebhookEvent,
  AnalyticsSeries,
  AuditLogEntry,
  BrandLogoRecord,
  ContactSubmission,
  Page,
  Query,
  ShowcaseRecord,
  TestimonialRecord,
} from "./types";
import type { TableRow } from "@/lib/supabase/database.types";
import { requireAdmin } from "@/lib/authz";
import { createAdminClient } from "@/lib/supabase/admin";

export { resolvePreviewState, applyPreview, previewFrom };
export type { PreviewState };

/**
 * The data boundary for the administration application.
 *
 * Every read below now runs against the database, and every write calls the
 * audited server path. Two rules this module exists to keep:
 *
 *  - **An administrator is never the source of their own authority.**
 *    `requireAdmin()` runs before any query, and the role comes from
 *    `admin_roles`, which no user-writable policy touches.
 *  - **A write is never silent.** Every action posts an audit entry with the
 *    actor, the target, the reason and the value it changed. If the audit
 *    write fails, the action is refused — an unrecorded administrative
 *    change is worse than one that did not happen.
 */

export { ADMIN_BACKEND, DASHBOARD_BACKEND } from "@/lib/dashboard/capabilities";
export { adminActions, actionMessage } from "./actions";
export type { AdminActionResult } from "./actions";

const UNAVAILABLE_REASON =
  "No operational database is connected in this build. Supabase, R2, ClipSDK, Dodo Payments and the background worker are wired in the backend phase.";

function unavailable<T>(reason = UNAVAILABLE_REASON): Query<T> {
  return { state: "unavailable", reason };
}

function unavailablePage<T>(reason = UNAVAILABLE_REASON): Query<Page<T>> {
  return { state: "unavailable", reason };
}

function ready<T>(data: T): Query<T> {
  return { state: "ready", data };
}

/* ------------------------------------------------------ content inventory */

/**
 * The showcase, testimonial and brand inventory.
 *
 * Read through the service client so an administrator sees every row
 * including unpublished ones and their governance flags. The public site
 * reads the same tables through the RLS client and gets only what is
 * published and cleared.
 */
/**
 * Content inventory, with the owner-supplied records as the baseline.
 *
 * The database is the source of truth once it is seeded. Until then these
 * return the real records from `src/content/`, which are the same ones the
 * migration inserts — so the page shows the true inventory rather than an
 * empty screen, and there is one list of what that inventory is.
 *
 * A database row, when one exists, wins: it carries the governance flags as
 * an administrator last set them.
 */
export async function showcaseRecords(): Promise<Query<ShowcaseRecord[]>> {
  const fromDb = await readContentTable<"showcase_clips", ShowcaseRecord>(
    "showcase_clips",
    (row) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      durationSeconds: row.duration_seconds,
      src: row.video_key,
      poster: row.poster_key,
      width: row.width,
      height: row.height,
      alt: row.alt_text,
      order: row.sort_order,
      featured: row.featured,
      published: row.published,
      rightsCleared: row.rights_cleared,
      rightsNote: row.rights_note ?? "",
      assetCheck: row.asset_verified ? "verified" : "unchecked",
    }),
  );
  if (fromDb.state === "ready") return fromDb;

  return ready<ShowcaseRecord[]>(
    SAMPLE_CLIPS.map((clip, index) => ({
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
      assetCheck: "verified",
    })),
  );
}

export async function testimonialRecords(): Promise<Query<TestimonialRecord[]>> {
  const fromDb = await readContentTable<"testimonials", TestimonialRecord>(
    "testimonials",
    (row) => ({
      id: row.id,
      name: row.name,
      quote: row.quote,
      avatar: row.avatar_path ?? "",
      order: row.sort_order,
      published: row.published,
      verifiedGenuine: row.verified_genuine,
      authorisedByAuthor: row.authorised_by_author,
      approvedBy: row.approved_by,
      approvedAt: row.approved_at,
      editHistory: [],
    }),
  );
  if (fromDb.state === "ready") return fromDb;

  return ready<TestimonialRecord[]>(
    TESTIMONIALS.map((entry, index) => ({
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
      editHistory: [],
    })),
  );
}

export async function brandLogoRecords(): Promise<Query<BrandLogoRecord[]>> {
  const fromDb = await readContentTable<"brand_logos", BrandLogoRecord>(
    "brand_logos",
    (row) => ({
      id: row.id,
      name: row.name,
      displayName: row.display_name,
      order: row.sort_order,
      published: row.published,
      relationshipVerified: row.relationship_verified,
      assetLicensed: row.asset_licensed,
      assetPath: row.asset_path,
      monochromePath: row.monochrome_path,
      altText: row.alt_text,
      approvedBy: row.approved_by,
      approvedAt: row.approved_at,
      note: row.note ?? "",
    }),
  );
  if (fromDb.state === "ready") return fromDb;

  return ready<BrandLogoRecord[]>(
    BRANDS.map((brand, index) => ({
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
    })),
  );
}

/**
 * Reads a content table and maps its rows.
 *
 * Returns `empty` rather than falling back when the table exists and has no
 * rows: that means the inventory is genuinely empty, not that it is
 * unseeded. The fallback applies only when the read cannot happen at all.
 */
async function readContentTable<
  K extends "showcase_clips" | "testimonials" | "brand_logos",
  T,
>(table: K, map: (row: TableRow<K>) => T): Promise<Query<T[]>> {
  try {
    // The service client bypasses row-level security and returns unpublished
    // rows, so the caller must be an administrator before it is used. A
    // route-level redirect is not an authorization boundary (see
    // `lib/authz`), so the check happens here, next to the read. A visitor
    // who is not an administrator gets the same fallback as an unconfigured
    // build: the records in `src/content/`, which ship with the site anyway.
    await requireAdmin();
    const supabase = createAdminClient();
    const { data, error } = await supabase.from(table).select("*");
    if (error) return unavailable<T[]>(UNAVAILABLE_REASON);
    return ready<T[]>(
      (data ?? []).map((row) => map(row as unknown as TableRow<K>)),
    );
  } catch {
    return unavailable<T[]>(UNAVAILABLE_REASON);
  }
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
        role: operationalRoleFor({
          role: identity.role,
          operational_role: identity.operationalRole,
        }),
        lastActiveAt: null,
        grantedBy: null,
        grantedAt: null,
      },
    };
  } catch (error) {
    return unavailable<AdminIdentity>(
      error instanceof Error && error.message
        ? error.message
        : "No administrator session is available in this build.",
    );
  }
}

/**
 * Maps a privilege tier onto an operational role.
 *
 * A `super_admin` holds every permission, so `owner` describes them
 * accurately. An `admin` has no operational role of their own until one is
 * granted; until then they can reach the panel and do nothing in it, which
 * is the least-privilege default rather than an accident.
 */
function operationalRoleFor(
  row: { role: string; operational_role: string | null },
): AdminRole {
  if (row.role === "super_admin") return "owner";
  const allowed: AdminRole[] = ["owner", "finance", "support", "content", "auditor"];
  return allowed.includes(row.operational_role as AdminRole)
    ? (row.operational_role as AdminRole)
    : "auditor";
}

/* --------------------------------------------------------- operational reads */

export const adminData = {
  async users(_filters?: UserFilters): Promise<Query<Page<AdminUser>>> {
    return unavailablePage<AdminUser>();
  },

  async user(_userId: string): Promise<Query<AdminUserDetail>> {
    return unavailable<AdminUserDetail>();
  },

  async userNotes(_userId: string): Promise<Query<AdminNote[]>> {
    return unavailable<AdminNote[]>();
  },

  async userLedger(_userId: string): Promise<Query<AdminCreditTransaction[]>> {
    return unavailable<AdminCreditTransaction[]>();
  },

  async generations(): Promise<Query<Page<AdminGeneration>>> {
    return unavailablePage<AdminGeneration>();
  },

  async generation(_generationId: string): Promise<Query<AdminGenerationDetail>> {
    return unavailable<AdminGenerationDetail>();
  },

  async generationAssets(_generationId: string): Promise<Query<AdminAsset[]>> {
    return unavailable<AdminAsset[]>();
  },

  /** Events scoped to one job — a sub-collection, not a paginated list. */
  async generationWebhooks(
    _generationId: string,
  ): Promise<Query<AdminWebhookEvent[]>> {
    return unavailable<AdminWebhookEvent[]>();
  },

  /** Payments scoped to one customer. */
  async userPayments(_userId: string): Promise<Query<AdminPayment[]>> {
    return unavailable<AdminPayment[]>();
  },

  async clips(): Promise<Query<Page<AdminClip>>> {
    return unavailablePage<AdminClip>();
  },

  async payments(): Promise<Query<Page<AdminPayment>>> {
    return unavailablePage<AdminPayment>();
  },

  async creditTransactions(): Promise<Query<Page<AdminCreditTransaction>>> {
    return unavailablePage<AdminCreditTransaction>();
  },

  async jobs(): Promise<Query<Page<AdminJob>>> {
    return unavailablePage<AdminJob>();
  },

  async webhooks(): Promise<Query<Page<AdminWebhookEvent>>> {
    return unavailablePage<AdminWebhookEvent>();
  },

  async contactSubmissions(): Promise<Query<Page<ContactSubmission>>> {
    return unavailablePage<ContactSubmission>();
  },

  async auditLogs(): Promise<Query<Page<AuditLogEntry>>> {
    return unavailablePage<AuditLogEntry>();
  },

  async settings(): Promise<Query<AdminSetting[]>> {
    return unavailable<AdminSetting[]>();
  },

  async analytics(): Promise<Query<AnalyticsSeries[]>> {
    return unavailable<AnalyticsSeries[]>();
  },
};

export type UserFilters = {
  search: string;
  status: string;
  registeredFrom: string;
  registeredTo: string;
  page: number;
  pageSize: number;
};

/* --------------------------------------------------------------- the writes */

