import { logServerWarning } from "@/lib/api/log";
import { LIVE_SETTINGS, validateSetting, type LiveSettingKey } from "@/lib/admin/settings";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The three settings the application itself reads.
 *
 * `app_settings` is edited from the administration panel, so this module is
 * what makes that panel's switches real: the routes that start a job, take a
 * payment or sign an upload read the stored value on every request.
 *
 * ## When the table cannot be read
 *
 * The shipped defaults apply — processing on, checkout on, the provider's
 * own upload limit. A database that is missing migration 0021 must not stop
 * the product from working, and an operator who wants work to stop has the
 * switch for it. `stored` says which of the two happened so a caller can log
 * it; nothing is thrown.
 *
 * ## Stored values are validated again here
 *
 * Only the administration API writes this table, and it validates through
 * `validateSetting`. The read validates anyway: a row that somehow holds
 * something else falls back to the default for that key rather than turning
 * into `NaN` bytes or a status nobody chose.
 */
export type LiveSettings = {
  /** Whether new generations and follow-up jobs may be started. */
  processing: boolean;
  /** Whether new purchases may be started. */
  checkout: boolean;
  /** The largest source file an upload may be signed for, in bytes. */
  uploadMaxBytes: number;
  /** False when the table could not be read and the defaults are in use. */
  stored: boolean;
};

const KEYS = Object.keys(LIVE_SETTINGS) as LiveSettingKey[];

function fallbackFor(key: LiveSettingKey): string {
  return LIVE_SETTINGS[key].fallback;
}

export async function readLiveSettings(): Promise<LiveSettings> {
  const values = new Map<LiveSettingKey, string>();
  let stored = true;

  try {
    const { data, error } = await createAdminClient()
      .from("app_settings")
      .select("key, value")
      .in("key", KEYS);
    if (error) {
      // Almost always migration 0021 not applied yet.
      stored = false;
      logServerWarning("lib/settings/live", error, { stage: "app_settings.select" });
    } else {
      for (const row of data ?? []) {
        const key = row.key as LiveSettingKey;
        if (!KEYS.includes(key)) continue;
        const check = validateSetting(key, row.value);
        if (check.ok) {
          values.set(key, check.value);
        } else {
          logServerWarning("lib/settings/live", new Error(check.message), {
            stage: `app_settings.${key}`,
          });
        }
      }
    }
  } catch (error) {
    // No database credentials, or the client could not be built. Same
    // outcome as an unreadable table: the defaults, and a warning.
    stored = false;
    logServerWarning("lib/settings/live", error, { stage: "app_settings.connect" });
  }

  const value = (key: LiveSettingKey) => values.get(key) ?? fallbackFor(key);

  return {
    processing: value("status.processing") === "on",
    checkout: value("status.checkout") === "on",
    uploadMaxBytes: Number(value("upload.max_bytes")),
    stored,
  };
}
