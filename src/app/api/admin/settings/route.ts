import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { untyped } from "@/lib/supabase/untyped";
import { logServerError } from "@/lib/api/log";
import { recordAudit } from "@/lib/admin/audit";
import { LIVE_SETTINGS, validateSetting, type LiveSettingKey } from "@/lib/admin/settings";

const schema = z.strictObject({
  key: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(80),
  reason: z.string().trim().min(12).max(500),
});

/**
 * Changes one application setting.
 *
 * Only the settings the application actually reads can be stored, and only
 * with a value that passes the same validation the settings page uses, so a
 * request crafted outside the browser cannot store a value the application
 * would misread.
 */
export async function POST(request: Request) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requirePermission("settings:manage");
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;
    const { key, reason } = parsed.data;

    const validated = validateSetting(key, parsed.data.value);
    if (!validated.ok) return fail(400, "invalid_request", validated.message);

    const db = untyped(createAdminClient());
    const { data: found, error: lookupError } = await db
      .from("app_settings")
      .select("key, value")
      .eq("key", key)
      .maybeSingle();
    if (lookupError) {
      logServerError("api/admin/settings", lookupError, { settingKey: key, stage: "lookup" });
      return fail(
        503,
        "unavailable",
        "That setting could not be loaded. Nothing was changed.",
      );
    }

    const current = (found as { value?: string } | null)?.value;
    const previous = current ?? LIVE_SETTINGS[key as LiveSettingKey].fallback;
    if (previous === validated.value) {
      return fail(409, "no_change", "That setting already has that value.");
    }

    const recorded = await recordAudit({
      actor,
      action: "update_setting",
      resourceType: "app_setting",
      resourceId: key,
      resourceLabel: key,
      previousValue: previous,
      newValue: validated.value,
      reason,
      request,
    });
    if (!recorded) {
      return fail(
        500,
        "audit_failed",
        "The setting was not changed. An administrative change without an audit entry is not permitted.",
      );
    }

    const { data: saved, error } = await db
      .from("app_settings")
      .upsert(
        { key, value: validated.value, updated_by: actor.id },
        { onConflict: "key" },
      )
      .select("key, value, updated_at")
      .maybeSingle();
    if (error || !saved) {
      logServerError("api/admin/settings", error, { settingKey: key, stage: "upsert" });
      await recordAudit({
        actor,
        action: "update_setting_failed",
        resourceType: "app_setting",
        resourceId: key,
        resourceLabel: key,
        reason: `Failed: ${reason}`,
        request,
      });
      return fail(
        500,
        "internal_error",
        "The setting could not be saved. Check its current value before trying again.",
      );
    }

    const row = saved as { key: string; value: string; updated_at: string };
    return ok({ key: row.key, value: row.value, updatedAt: row.updated_at });
  } catch (error) {
    return toResponse(error, "api/admin/settings");
  }
}
