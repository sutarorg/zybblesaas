import {
  PROVIDER_MAX_BYTES,
  PROVIDER_MAX_DURATION_HOURS,
  PROVIDER_TRUNCATION_HOURS,
  RESERVATION_BUFFER,
} from "@/lib/clipsdk/billing";
import { CREDIT_POLICY } from "@/lib/dashboard/credits";
import { CLIPSDK } from "@/lib/dashboard/clipsdk";
import { formatBytes } from "@/lib/dashboard/format";
import type { AdminSetting } from "@/lib/admin/types";

/**
 * Application settings.
 *
 * Every entry is one of two kinds, and the difference is stated on the
 * setting itself rather than left for an operator to discover:
 *
 *  - **Live** — stored in `app_settings` and read by the application. Only
 *    these three are editable, because only these three change what the
 *    application does. A setting that could be changed but was never read
 *    would be a control that lies.
 *  - **Fixed** — a constant in the code, a provider limit, or a value in the
 *    environment. The panel shows the value and where it comes from; it does
 *    not offer to change something that would not change.
 *
 * ## Secrets
 *
 * `SECRET_KEYS` is a list of names, never of values. An API secret that has
 * been rendered once in a screenshot has to be rotated, so this application
 * does not fetch, type, mask or partially display any of them. A masked
 * value like `sk_live_••••4f2a` is still a disclosure: it confirms the
 * secret exists, reveals its prefix and narrows the search space.
 */

export type SettingGroup = {
  id: AdminSetting["scope"];
  title: string;
  description: string;
  settings: Array<Omit<AdminSetting, "value">>;
};

/** One gigabyte, the smallest upload cap an operator may set. */
const MIN_UPLOAD_BYTES = 1024 * 1024 * 1024;

export const SETTINGS_GROUPS: SettingGroup[] = [
  {
    id: "status",
    title: "Application status",
    description:
      "Whether the product is accepting work. The switches are read on every request that would start a job or a payment.",
    settings: [
      {
        key: "status.mode",
        label: "Current mode",
        scope: "status",
        description:
          "Normal or degraded. Derived from the two switches below rather than set here.",
        editable: false,
        origin: "Derived from status.processing and status.checkout",
      },
      {
        key: "status.processing",
        label: "Processing accepting new jobs",
        scope: "status",
        description:
          "Turn this off to refuse new generations with an honest message. Jobs already running are left to finish, and credits are untouched.",
        editable: true,
        origin: "Stored in app_settings",
      },
      {
        key: "status.checkout",
        label: "Checkout accepting payments",
        scope: "status",
        description:
          "Turn this off during a payment incident. Credits already bought are unaffected.",
        editable: true,
        origin: "Stored in app_settings",
      },
    ],
  },
  {
    id: "uploads",
    title: "Allowed upload limits",
    description:
      "The bounds the upload form and the API both enforce. Client-side limits are convenience; these are the ones that hold.",
    settings: [
      {
        key: "upload.max_bytes",
        label: "Maximum source file size",
        scope: "uploads",
        description:
          "Refuses the upload before any bytes leave the browser. It can be set lower than the provider's own limit, never higher.",
        editable: true,
        origin: "Stored in app_settings, capped at the provider's limit",
      },
      {
        key: "upload.max_duration_hours",
        label: "Maximum source duration",
        scope: "uploads",
        description:
          "Beyond this the recording is rejected rather than silently truncated.",
        editable: false,
        origin: "ClipSDK's own limit, in lib/clipsdk/billing.ts",
      },
      {
        key: "upload.clipped_after_hours",
        label: "Processing cut-off",
        scope: "uploads",
        description:
          "How much of an over-long source is actually processed, and therefore billed.",
        editable: false,
        origin: "ClipSDK clips only this much, in lib/clipsdk/billing.ts",
      },
      {
        key: "upload.extensions",
        label: "Accepted container formats",
        scope: "uploads",
        description:
          "Shared with the upload form so the displayed list cannot drift from the validator.",
        editable: false,
        origin: "The provider's accepted formats, in lib/dashboard/clipsdk.ts",
      },
    ],
  },
  {
    id: "credits",
    title: "Credit display",
    description:
      "How the credit economy is calculated and shown. These are commercial rules written into the code; changing one is a release, not a setting.",
    settings: [
      {
        key: "credits.per_source_minute",
        label: "Credits per source minute",
        scope: "credits",
        description:
          "The rate the estimate is shown at. What a job finally costs is settled against the provider's confirmed usage.",
        editable: false,
        origin: "CREDIT_POLICY in lib/dashboard/credits.ts",
      },
      {
        key: "credits.minimum_per_job",
        label: "Minimum credits per job",
        scope: "credits",
        description: "Floor applied so a very short job still covers its cost.",
        editable: false,
        origin: "CREDIT_POLICY in lib/dashboard/credits.ts",
      },
      {
        key: "credits.reservation_buffer_percent",
        label: "Reservation buffer",
        scope: "credits",
        description:
          "Headroom added to the estimate so a job cannot under-reserve. Released if unused.",
        editable: false,
        origin: "RESERVATION_BUFFER in lib/clipsdk/billing.ts",
      },
      {
        key: "credits.show_provider_cost",
        label: "Show provider cost to customers",
        scope: "credits",
        description:
          "Zybble's own margin is not a customer-facing number, and no customer surface displays it.",
        editable: false,
        origin: "Not implemented anywhere in the customer application",
      },
    ],
  },
  {
    id: "retention",
    title: "Media retention",
    description:
      "How long files are kept. Nothing is deleted on a schedule today, so these say so rather than quoting a period that does not exist.",
    settings: [
      {
        key: "retention.source_days",
        label: "Keep uploaded source video for",
        scope: "retention",
        description:
          "Sources are kept until the account is closed. Only an upload that was never completed is removed, and only once it has been abandoned.",
        editable: false,
        origin: "No scheduled deletion job exists",
      },
      {
        key: "retention.clip_days",
        label: "Keep generated clips for",
        scope: "retention",
        description:
          "Rendered clips are kept until the account is closed. The provider's own copy expires after its retention window, which is why clips are copied into Zybble storage.",
        editable: false,
        origin: "No scheduled deletion job exists",
      },
      {
        key: "retention.contact_days",
        label: "Keep contact submissions for",
        scope: "retention",
        description:
          "Messages from people who may never have been customers. They are kept until a deletion is requested.",
        editable: false,
        origin: "No scheduled deletion job exists",
      },
      {
        key: "retention.audit_days",
        label: "Keep audit log entries for",
        scope: "retention",
        description:
          "The audit log is append-only and nothing removes an entry. A retention job would be a change to the security posture, not a setting.",
        editable: false,
        origin: "No scheduled deletion job exists",
      },
    ],
  },
  {
    id: "email",
    title: "Email metadata",
    description:
      "Delivery configuration shown as metadata only. Credentials stay in the mail provider's own console.",
    settings: [
      {
        key: "email.from_address",
        label: "Sender address",
        scope: "email",
        description:
          "What customers see in their inbox. It is an environment variable, so it changes with a deployment.",
        editable: false,
        origin: "RESEND_FROM_EMAIL in the server environment",
      },
      {
        key: "email.provider",
        label: "Delivery provider",
        scope: "email",
        description: "The service name, so support knows who to ask about a bounce.",
        editable: false,
        origin: "The mail library this application uses",
      },
      {
        key: "email.dkim_configured",
        label: "DKIM and SPF configured",
        scope: "email",
        description:
          "Affects whether notifications reach the inbox or the spam folder. The provider does not report this to the application, so it is not asserted here.",
        editable: false,
        origin: "Not reported by the mail provider",
      },
    ],
  },
  {
    id: "public_content",
    title: "Public showcase content",
    description:
      "How approved content appears on the public site. Governance gates are enforced at publication, not here.",
    settings: [
      {
        key: "showcase.max_cards",
        label: "Maximum showcase clips",
        scope: "public_content",
        description:
          "How many cards the carousel shows at once: four on desktop, two on a phone.",
        editable: false,
        origin: "The carousel component",
      },
      {
        key: "showcase.autoplay",
        label: "Video autoplay on the public site",
        scope: "public_content",
        description: "Off. Nothing autoplays anywhere on the marketing site.",
        editable: false,
        origin: "The carousel component",
      },
      {
        key: "showcase.require_rights_clearance",
        label: "Require rights clearance to publish",
        scope: "public_content",
        description:
          "Always on. The admin API refuses to publish a clip whose rights are not cleared, and row-level security hides it from the public site even if it were.",
        editable: false,
        origin: "Enforced by the admin API and by row-level security",
      },
    ],
  },
];

/** Every setting definition, flattened, by key. */
export const SETTING_DEFINITIONS = new Map(
  SETTINGS_GROUPS.flatMap((group) => group.settings).map((setting) => [setting.key, setting]),
);

/**
 * The settings the application actually reads, with the rules a new value
 * must satisfy. A key that is not here cannot be written, whatever the
 * request says.
 */
export const LIVE_SETTINGS = {
  "status.processing": {
    kind: "switch" as const,
    fallback: "on",
    allowed: ["on", "off"],
    hint: "on or off",
  },
  "status.checkout": {
    kind: "switch" as const,
    fallback: "on",
    allowed: ["on", "off"],
    hint: "on or off",
  },
  "upload.max_bytes": {
    kind: "bytes" as const,
    fallback: String(PROVIDER_MAX_BYTES),
    min: MIN_UPLOAD_BYTES,
    max: PROVIDER_MAX_BYTES,
    hint: `a whole number of bytes between ${MIN_UPLOAD_BYTES} and ${PROVIDER_MAX_BYTES}`,
  },
} satisfies Record<
  string,
  | { kind: "switch"; fallback: string; allowed: string[]; hint: string }
  | { kind: "bytes"; fallback: string; min: number; max: number; hint: string }
>;

export type LiveSettingKey = keyof typeof LIVE_SETTINGS;

/**
 * Checks a new value for a live setting.
 *
 * Returns the value to store, or a sentence explaining what is wrong. The
 * same function serves the API and the dialog, so the two cannot disagree
 * about what is acceptable.
 */
export function validateSetting(
  key: string,
  raw: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const definition = LIVE_SETTINGS[key as LiveSettingKey];
  if (!definition) {
    return { ok: false, message: "That setting is not one this application reads." };
  }

  const value = raw.trim();

  if (definition.kind === "switch") {
    const normalised = value.toLowerCase();
    return definition.allowed.includes(normalised)
      ? { ok: true, value: normalised }
      : { ok: false, message: `Enter ${definition.hint}.` };
  }

  const bytes = Number(value.replace(/[,_\s]/g, ""));
  if (!Number.isInteger(bytes) || bytes < definition.min || bytes > definition.max) {
    return { ok: false, message: `Enter ${definition.hint}.` };
  }
  return { ok: true, value: String(bytes) };
}

/**
 * Every setting with the value it has right now.
 *
 * `live` holds what the settings table says for the three keys the
 * application reads; a missing key falls back to the shipped default, which
 * is also what the application uses when the table cannot be read. `fromAddress`
 * is the sender address from the environment, or null when it is not set.
 */
export function resolveSettings(input: {
  live: Partial<Record<LiveSettingKey, string>>;
  fromAddress: string | null;
}): AdminSetting[] {
  const live = (key: LiveSettingKey) => input.live[key] ?? LIVE_SETTINGS[key].fallback;
  const accepting = (key: "status.processing" | "status.checkout") => live(key) === "on";

  const fixed: Record<string, string> = {
    "status.mode":
      accepting("status.processing") && accepting("status.checkout")
        ? "Normal"
        : "Degraded",
    "upload.max_bytes": `${formatBytes(Number(live("upload.max_bytes")))} (${Number(
      live("upload.max_bytes"),
    ).toLocaleString("en-GB")} bytes)`,
    "upload.max_duration_hours": `${PROVIDER_MAX_DURATION_HOURS} hours`,
    "upload.clipped_after_hours": `${PROVIDER_TRUNCATION_HOURS} hours`,
    "upload.extensions": CLIPSDK.source.extensions
      .map((extension) => extension.toUpperCase())
      .join(", "),
    "credits.per_source_minute": String(CREDIT_POLICY.creditsPerSourceMinute),
    "credits.minimum_per_job": String(CREDIT_POLICY.minimumCredits),
    "credits.reservation_buffer_percent": `${RESERVATION_BUFFER.percent}% (at most ${RESERVATION_BUFFER.maxCredits} credits)`,
    "credits.show_provider_cost": "Off",
    "retention.source_days": "Until the account is closed",
    "retention.clip_days": "Until the account is closed",
    "retention.contact_days": "Until deletion is requested",
    "retention.audit_days": "Indefinitely",
    "email.from_address": input.fromAddress ?? "Not configured",
    "email.provider": "Resend",
    "email.dkim_configured": "Not reported",
    "showcase.max_cards": "4 on desktop, 2 on a phone",
    "showcase.autoplay": "Off",
    "showcase.require_rights_clearance": "Always on",
  };

  return SETTINGS_GROUPS.flatMap((group) =>
    group.settings.map((definition) => ({
      ...definition,
      value: fixed[definition.key] ?? "—",
    })),
  );
}

/**
 * Key names that must never carry their values to a browser.
 *
 * A secret that has been rendered once has to be rotated. Not one of these
 * is fetched, typed, masked or partially shown by this application — a mask
 * such as `sk_live_••••4f2a` still discloses that the secret exists, its
 * prefix and part of its tail.
 */
export const SECRET_KEYS: Array<{
  key: string;
  label: string;
  what: string;
  where: string;
}> = [
  {
    key: "supabase.service_role_key",
    label: "Supabase service role key",
    what: "Bypasses row-level security entirely.",
    where: "Server environment only.",
  },
  {
    key: "supabase.jwt_secret",
    label: "Supabase JWT signing secret",
    what: "Would let anyone mint a valid session for any user.",
    where: "Server environment only.",
  },
  {
    key: "clipsdk.api_key",
    label: "ClipSDK API key",
    what: "Charges Zybble for processing, and exposes every customer's media.",
    where: "Server environment only.",
  },
  {
    key: "dodo.payments_api_key",
    label: "Dodo Payments API key",
    what: "Issues refunds and reads payment records.",
    where: "Server environment only.",
  },
  {
    key: "dodo.webhook_secret",
    label: "Dodo webhook signing secret",
    what: "Verifies inbound payment events. Its absence would let anyone forge a successful payment.",
    where: "Server environment only.",
  },
  {
    key: "r2.access_key_id",
    label: "R2 access key",
    what: "Reads and deletes customer media in storage.",
    where: "Server environment only.",
  },
  {
    key: "r2.secret_access_key",
    label: "R2 secret key",
    what: "Pairs with the access key. Both are needed to authenticate.",
    where: "Server environment only.",
  },
  {
    key: "email.smtp_password",
    label: "SMTP password",
    what: "Sends email as the company. A leak means anyone can.",
    where: "Mail provider console.",
  },
];

/** Convenience for the "how many secrets are held" count. */
export const SECRET_COUNT = SECRET_KEYS.length;
