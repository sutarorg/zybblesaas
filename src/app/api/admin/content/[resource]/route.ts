import { connection } from "next/server";
import type { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { created, fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { untyped } from "@/lib/supabase/untyped";
import { logServerError } from "@/lib/api/log";
import { recordAudit } from "@/lib/admin/audit";
import { can } from "@/lib/admin/permissions";
import {
  CHANGE_COLUMNS,
  CONTENT_TABLES,
  GOVERNANCE_FIELDS,
  contentBodySchema,
  describeChanges,
  isContentResource,
  mapContentRow,
  parseChanges,
  permissionsForChanges,
  publicationBlocker,
  showcaseCreateBodySchema,
} from "@/lib/admin/content";

type Row = Record<string, unknown>;
type Db = ReturnType<typeof untyped>;

/**
 * The address to show as the person who approved a row.
 *
 * This request's own actor is named only when this request is what set
 * `approved_by`. A row approved earlier by somebody else names that person,
 * so the reply never credits the wrong administrator.
 */
async function approverEmail(
  db: Db,
  approvedBy: unknown,
  actor: { id: string; email: string },
): Promise<string | null> {
  if (typeof approvedBy !== "string" || approvedBy === "") return null;
  if (approvedBy === actor.id) return actor.email;
  const { data } = await db
    .from("profiles")
    .select("email")
    .eq("id", approvedBy)
    .maybeSingle();
  return (data as { email?: string } | null)?.email ?? null;
}

const AUDIT_ACTION = {
  showcase: "update_showcase_item",
  testimonials: "update_testimonial",
  "brand-logos": "update_brand_logo",
} as const;

/**
 * Changes one row of the public content inventory.
 *
 * The order is the same for every content table: authenticate, validate the
 * change, check the permission each changed field needs, read the row, check
 * the governance gate, write the audit entry, then write the row. The audit
 * entry is written first because a change without one is not permitted.
 *
 * The gate is enforced here, not in the browser. A row that would be
 * published without its rights, consent or licence flags satisfied is
 * refused with a conflict whatever the request says.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ resource: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requireAdmin();
    const { resource } = await params;
    if (!isContentResource(resource)) {
      return fail(404, "not_found", "There is no content collection by that name.");
    }

    // A body carrying `create` adds a showcase clip; one carrying `id`
    // changes an existing row. The two shapes are strict, so a body with
    // both, or with anything else, is rejected.
    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return fail(400, "invalid_json", "The request body is not valid JSON.");
    }
    const adding =
      typeof raw === "object" && raw !== null && "create" in raw;
    const parsed = (
      adding ? showcaseCreateBodySchema : contentBodySchema
    ).safeParse(raw);
    if (!parsed.success) {
      const issues = parsed.error.issues.slice(0, 5).map((issue) => ({
        field: issue.path.join(".") || "(body)",
        message: issue.message,
      }));
      return fail(
        400,
        "invalid_request",
        issues.map((issue) => `${issue.field}: ${issue.message}`).join(" "),
      );
    }

    const table = CONTENT_TABLES[resource];
    const db = untyped(createAdminClient());

    if (adding) {
      if (resource !== "showcase") {
        return fail(400, "invalid_request", "Only showcase clips can be added here.");
      }
      if (!can(actor.operationalRole, "content:edit")) {
        return fail(403, "forbidden", "Your role does not allow that action.");
      }
      const { reason, create } = parsed.data as z.infer<typeof showcaseCreateBodySchema>;

      const { data: last, error: orderError } = await db
        .from(table)
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (orderError) {
        logServerError(`api/admin/content/${resource}`, orderError, { stage: "order" });
        return fail(
          503,
          "unavailable",
          "The showcase could not be read. Nothing was added.",
        );
      }
      const sortOrder = ((last as { sort_order?: number } | null)?.sort_order ?? -1) + 1;
      const videoKey = create.src.replace(/^\//, "");
      const posterKey = create.poster.replace(/^\//, "");

      // The identifier is chosen here so the audit entry can name the row
      // before the row exists: an entry that says "added" without saying
      // what was added is not a record.
      const id = crypto.randomUUID();
      const recorded = await recordAudit({
        actor,
        action: "create_showcase_item",
        resourceType: table,
        resourceId: id,
        resourceLabel: create.title,
        newValue: describeChanges({ ...create, sortOrder }),
        reason,
        request,
      });
      if (!recorded) {
        return fail(
          500,
          "audit_failed",
          "Nothing was added. An administrative change without an audit entry is not permitted.",
        );
      }

      const { data: inserted, error } = await db
        .from(table)
        .insert({
          id,
          title: create.title,
          category: create.category,
          duration_seconds: create.durationSeconds,
          width: create.width,
          height: create.height,
          video_key: videoKey,
          poster_key: posterKey,
          public_base_url: `/${videoKey.split("/").slice(0, -1).join("/")}`,
          alt_text: create.alt,
          sort_order: sortOrder,
          featured: false,
          // A new clip is never published by the act of adding it. Rights
          // clearance is recorded separately, and publication needs it.
          published: false,
          rights_cleared: false,
          asset_verified: false,
        })
        .select("*")
        .maybeSingle();
      if (error || !inserted) {
        logServerError(`api/admin/content/${resource}`, error, {
          resourceId: id,
          stage: "insert",
        });
        await recordAudit({
          actor,
          action: "create_showcase_item_failed",
          resourceType: table,
          resourceId: id,
          resourceLabel: create.title,
          reason: `Failed: ${reason}`,
          request,
        });
        return fail(
          500,
          "internal_error",
          "The clip could not be added. Check the showcase before trying again.",
        );
      }
      const added = inserted as Row;
      return created({
        record: mapContentRow(resource, added, await approverEmail(db, added.approved_by, actor)),
      });
    }

    const { id, reason, changes: requested } = parsed.data as z.infer<
      typeof contentBodySchema
    >;
    const changes = parseChanges(resource, requested);
    if (!changes.ok) return fail(400, "invalid_request", changes.message);

    // Each field carries its own permission: editing, publishing and
    // recording a governance position are three different statements.
    for (const permission of permissionsForChanges(changes.changes)) {
      if (!can(actor.operationalRole, permission)) {
        return fail(403, "forbidden", "Your role does not allow that action.");
      }
    }

    const { data: found, error: lookupError } = await db
      .from(table)
      .select("*")
      .eq("id", id)
      .maybeSingle();

    // A read that failed is not a record that is missing: reporting it as
    // "does not exist" would tell the administrator something untrue, and
    // what follows is a write.
    if (lookupError) {
      logServerError(`api/admin/content/${resource}`, lookupError, {
        resourceId: id,
        stage: "lookup",
      });
      return fail(
        503,
        "unavailable",
        "That record could not be loaded. Nothing was changed.",
      );
    }
    const row = found as Row | null;
    if (!row) return fail(404, "not_found", "That record does not exist.");

    const patch: Row = {};
    const before: Row = {};
    const after: Row = { ...row };
    for (const [field, value] of Object.entries(changes.changes)) {
      const column = CHANGE_COLUMNS[field];
      if (!column) return fail(400, "invalid_request", `${field}: is not a field of this record.`);
      patch[column] = value;
      before[field] = row[column] ?? null;
      after[column] = value;
    }

    // The gate: a published row must satisfy it, and a change that would
    // leave a published row failing it is refused rather than silently
    // unpublishing the row.
    if (after.published === true) {
      const blocker = publicationBlocker(resource, after);
      if (blocker) return fail(409, "gate_not_satisfied", blocker);
    }

    // Only one showcase clip can be featured; the database enforces that
    // with a unique index, and this turns the violation into an instruction.
    if (resource === "showcase" && changes.changes.featured === true) {
      const { data: featured, error: featuredError } = await db
        .from(table)
        .select("id, title")
        .eq("featured", true)
        .limit(2);
      if (featuredError) {
        logServerError(`api/admin/content/${resource}`, featuredError, {
          resourceId: id,
          stage: "featured",
        });
        return fail(
          503,
          "unavailable",
          "The featured clip could not be checked. Nothing was changed.",
        );
      }
      const other = (featured as Row[] | null)?.find((entry) => entry.id !== id);
      if (other) {
        return fail(
          409,
          "conflict",
          `“${String(other.title)}” is already the featured clip. Unfeature it first.`,
        );
      }
    }

    // Who vouched for this row, and when: recorded when a row is published
    // and when a governance position is entered.
    const vouches =
      changes.changes.published === true ||
      GOVERNANCE_FIELDS[resource].some((field) => field in changes.changes);
    if (vouches) {
      patch.approved_by = actor.id;
      patch.approved_at = new Date().toISOString();
    }

    const label = String(row.title ?? row.name ?? row.display_name ?? id);
    const recorded = await recordAudit({
      actor,
      action: AUDIT_ACTION[resource],
      resourceType: table,
      resourceId: id,
      resourceLabel: label,
      previousValue: describeChanges(before),
      newValue: describeChanges(changes.changes),
      reason,
      request,
    });
    if (!recorded) {
      return fail(
        500,
        "audit_failed",
        "That was not changed. An administrative change without an audit entry is not permitted.",
      );
    }

    const { data: updated, error } = await db
      .from(table)
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error || !updated) {
      logServerError(`api/admin/content/${resource}`, error, {
        resourceId: id,
        stage: "update",
      });
      await recordAudit({
        actor,
        action: `${AUDIT_ACTION[resource]}_failed`,
        resourceType: table,
        resourceId: id,
        resourceLabel: label,
        reason: `Failed: ${reason}`,
        request,
      });
      return fail(
        500,
        "internal_error",
        "The change could not be saved. Check the record before trying again.",
      );
    }

    const saved = updated as Row;
    return ok({
      record: mapContentRow(resource, saved, await approverEmail(db, saved.approved_by, actor)),
    });
  } catch (error) {
    return toResponse(error, "api/admin/content");
  }
}
