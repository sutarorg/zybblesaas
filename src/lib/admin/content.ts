import { z } from "zod";
import type {
  BrandLogoRecord,
  ShowcaseRecord,
  TestimonialRecord,
} from "./types";
import type { TableRow } from "@/lib/supabase/database.types";

/**
 * The marketing content the administration panel edits.
 *
 * One module owns three things for all three tables, so the page, the API
 * route and the public site cannot disagree about them:
 *
 *  - the **shape of a record** as the interface sees it (`mapShowcase` and
 *    friends), including the governance flags;
 *  - the **changes an administrator may ask for**, as Zod schemas;
 *  - the **gate** — which permission a change needs, and what must be true
 *    of a row before it may be published.
 *
 * The gate is enforced here and in the route, not in a component. A row that
 * is published without its governance flags satisfied is refused with a
 * conflict, whatever the browser sent.
 */

export const CONTENT_RESOURCES = ["showcase", "testimonials", "brand-logos"] as const;
export type ContentResource = (typeof CONTENT_RESOURCES)[number];

export function isContentResource(value: string): value is ContentResource {
  return (CONTENT_RESOURCES as readonly string[]).includes(value);
}

export const CONTENT_TABLES = {
  showcase: "showcase_clips",
  testimonials: "testimonials",
  "brand-logos": "brand_logos",
} as const satisfies Record<ContentResource, string>;

/* ---------------------------------------------------------------- changes */

const reason = z
  .string()
  .trim()
  .min(12, "Give a reason of at least 12 characters.")
  .max(500, "That reason is too long.");

/**
 * A path to a file that is deployed with the site.
 *
 * Checked so that a stored key can only ever point inside the site's own
 * public folder.
 */
const assetPath = z
  .string()
  .trim()
  .max(300)
  .regex(/^\/[A-Za-z0-9._\-/]+$/, "Enter a path under the site root, such as /videos/example.mp4.")
  .refine((value) => !value.split("/").includes(".."), "That path is not allowed.");

const sortOrder = z.number().int().min(0).max(9999);

const showcaseChanges = z
  .strictObject({
    sortOrder,
    featured: z.boolean(),
    published: z.boolean(),
    rightsCleared: z.boolean(),
    rightsNote: z.string().trim().min(1).max(500),
    assetVerified: z.boolean(),
  })
  .partial();

const testimonialChanges = z
  .strictObject({
    sortOrder,
    published: z.boolean(),
    verifiedGenuine: z.boolean(),
    authorisedByAuthor: z.boolean(),
    quote: z.string().trim().min(1).max(1200),
  })
  .partial();

const brandChanges = z
  .strictObject({
    sortOrder,
    published: z.boolean(),
    relationshipVerified: z.boolean(),
    assetLicensed: z.boolean(),
    assetPath: assetPath.nullable(),
    monochromePath: assetPath.nullable(),
    altText: z.string().trim().min(1).max(200),
    note: z.string().trim().max(500),
  })
  .partial();

export const contentBodySchema = z.strictObject({
  id: z.uuid(),
  reason,
  changes: z.record(z.string(), z.unknown()),
});

/**
 * A new showcase clip.
 *
 * The files themselves are not uploaded here: the video and its poster must
 * already be deployed under the site root, and this records where they are
 * and what the clip is. Every path is checked so that a stored key can only
 * ever point inside the site's own public folder.
 */
export const showcaseCreateSchema = z.strictObject({
  title: z.string().trim().min(1, "A title is required.").max(160),
  category: z.string().trim().min(1, "A category is required.").max(60),
  durationSeconds: z.number().int().positive().max(3 * 60 * 60),
  width: z.number().int().positive().max(8192),
  height: z.number().int().positive().max(8192),
  src: assetPath,
  poster: assetPath,
  alt: z.string().trim().min(1, "Alt text is required.").max(200),
});

export type ShowcaseCreate = z.infer<typeof showcaseCreateSchema>;

export const showcaseCreateBodySchema = z.strictObject({
  reason,
  create: showcaseCreateSchema,
});

export type ShowcaseChanges = z.infer<typeof showcaseChanges>;
export type TestimonialChanges = z.infer<typeof testimonialChanges>;
export type BrandLogoChanges = z.infer<typeof brandChanges>;

export type ContentChanges = ShowcaseChanges | TestimonialChanges | BrandLogoChanges;

export function parseChanges(
  resource: ContentResource,
  raw: Record<string, unknown>,
):
  | { ok: true; changes: Record<string, unknown> }
  | { ok: false; message: string } {
  const schema =
    resource === "showcase"
      ? showcaseChanges
      : resource === "testimonials"
        ? testimonialChanges
        : brandChanges;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path.join(".") || "changes";
    return { ok: false, message: `${field}: ${issue?.message ?? "is not valid"}` };
  }
  const changes = parsed.data as Record<string, unknown>;
  if (Object.keys(changes).length === 0) {
    return { ok: false, message: "changes: nothing was asked to change." };
  }
  return { ok: true, changes };
}

/* ------------------------------------------------------------ permissions */

export type ContentPermission = "content:edit" | "content:publish" | "content:governance";

/**
 * Which permission each field needs.
 *
 * Publishing is separate from editing because it changes what the public
 * sees; recording a rights, consent or licence position is separate from
 * both because it is the statement the publication rests on.
 */
const FIELD_PERMISSION: Record<string, ContentPermission> = {
  sortOrder: "content:edit",
  featured: "content:edit",
  quote: "content:edit",
  altText: "content:edit",
  assetPath: "content:edit",
  monochromePath: "content:edit",
  note: "content:edit",
  published: "content:publish",
  rightsCleared: "content:governance",
  rightsNote: "content:governance",
  assetVerified: "content:governance",
  verifiedGenuine: "content:governance",
  authorisedByAuthor: "content:governance",
  relationshipVerified: "content:governance",
  assetLicensed: "content:governance",
};

export function permissionsForChanges(
  changes: Record<string, unknown>,
): ContentPermission[] {
  const needed = new Set<ContentPermission>();
  for (const field of Object.keys(changes)) {
    const permission = FIELD_PERMISSION[field];
    if (permission) needed.add(permission);
  }
  return [...needed];
}

/* ----------------------------------------------------------------- gates */

/** What a row must satisfy before the public site may show it. */
export function publicationBlocker(
  resource: ContentResource,
  row: Record<string, unknown>,
): string | null {
  if (resource === "showcase") {
    return row.rights_cleared === true
      ? null
      : "A showcase clip cannot be published until its rights clearance is recorded.";
  }
  if (resource === "testimonials") {
    return row.verified_genuine === true && row.authorised_by_author === true
      ? null
      : "A testimonial cannot be published until it is confirmed genuine and the author has agreed to be named.";
  }
  return row.relationship_verified === true &&
    row.asset_licensed === true &&
    typeof row.asset_path === "string" &&
    row.asset_path !== ""
    ? null
    : "A brand cannot be published until the relationship is confirmed and a licensed wordmark file is on file.";
}

/** True when every governance flag on the row is satisfied. */
export function fullyCleared(
  resource: ContentResource,
  row: Record<string, unknown>,
): boolean {
  if (resource === "showcase") {
    return row.rights_cleared === true && row.asset_verified === true;
  }
  if (resource === "testimonials") {
    return row.verified_genuine === true && row.authorised_by_author === true;
  }
  return row.relationship_verified === true && row.asset_licensed === true;
}

/* ---------------------------------------------------------------- mapping */

/** A stored key is a path under the site root; the interface wants the URL. */
function publicPath(key: string | null): string {
  if (!key) return "";
  return key.startsWith("/") ? key : `/${key}`;
}

export function mapShowcase(
  row: TableRow<"showcase_clips">,
  // A clip carries no approver of its own; the parameter keeps the three
  // mappers callable through `mapContentRow` with the same arguments.
  _approver: string | null,
): ShowcaseRecord {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    durationSeconds: row.duration_seconds,
    src: publicPath(row.video_key),
    poster: publicPath(row.poster_key),
    width: row.width,
    height: row.height,
    alt: row.alt_text,
    order: row.sort_order,
    featured: row.featured,
    published: row.published,
    rightsCleared: row.rights_cleared,
    rightsNote: row.rights_note ?? "",
    assetCheck: row.asset_verified ? "verified" : "unchecked",
  };
}

export function mapTestimonial(
  row: TableRow<"testimonials">,
  approver: string | null,
): TestimonialRecord {
  return {
    id: row.id,
    name: row.name,
    quote: row.quote,
    avatar: publicPath(row.avatar_path),
    order: row.sort_order,
    published: row.published,
    verifiedGenuine: row.verified_genuine,
    authorisedByAuthor: row.authorised_by_author,
    approvedBy: approver,
    approvedAt: row.approved_at,
  };
}

export function mapBrandLogo(
  row: TableRow<"brand_logos">,
  approver: string | null,
): BrandLogoRecord {
  return {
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
    approvedBy: approver,
    approvedAt: row.approved_at,
    note: row.note ?? "",
  };
}

/** Maps a row of whichever table `resource` names. */
export function mapContentRow(
  resource: ContentResource,
  row: Record<string, unknown>,
  approver: string | null,
): ShowcaseRecord | TestimonialRecord | BrandLogoRecord {
  if (resource === "showcase") {
    return mapShowcase(row as unknown as TableRow<"showcase_clips">, approver);
  }
  if (resource === "testimonials") {
    return mapTestimonial(row as unknown as TableRow<"testimonials">, approver);
  }
  return mapBrandLogo(row as unknown as TableRow<"brand_logos">, approver);
}

/** The column each change writes to. */
export const CHANGE_COLUMNS: Record<string, string> = {
  sortOrder: "sort_order",
  featured: "featured",
  published: "published",
  rightsCleared: "rights_cleared",
  rightsNote: "rights_note",
  assetVerified: "asset_verified",
  verifiedGenuine: "verified_genuine",
  authorisedByAuthor: "authorised_by_author",
  quote: "quote",
  relationshipVerified: "relationship_verified",
  assetLicensed: "asset_licensed",
  assetPath: "asset_path",
  monochromePath: "monochrome_path",
  altText: "alt_text",
  note: "note",
};

/** The governance fields, by resource, for deciding whether approval moved. */
export const GOVERNANCE_FIELDS: Record<ContentResource, string[]> = {
  showcase: ["rightsCleared", "rightsNote", "assetVerified"],
  testimonials: ["verifiedGenuine", "authorisedByAuthor"],
  "brand-logos": ["relationshipVerified", "assetLicensed"],
};

/** A compact, auditable rendering of a change set. */
export function describeChanges(changes: Record<string, unknown>): string {
  return JSON.stringify(
    Object.fromEntries(
      Object.entries(changes).map(([key, value]) => [
        key,
        typeof value === "string" && value.length > 120
          ? `${value.slice(0, 117)}…`
          : value,
      ]),
    ),
  );
}
