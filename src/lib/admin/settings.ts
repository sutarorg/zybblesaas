import type { AdminSetting } from "./types";

/**
 * Application settings, defined as a specification.
 *
 * Like the business metrics, the definitions are real and the values are not:
 * with no database connected there is nothing to read, so every value renders
 * a dash. The specification still matters, because it states exactly what is
 * configurable and where the boundary is between "setting" and "secret".
 *
 * ## Secrets
 *
 * `SECRET_KEYS` is a list of names, never of values. An API secret that has
 * been rendered once in a screenshot has to be rotated, so this application
 * does not fetch, type, mask or partially display any of them. A masked
 * value like `sk_live_••••4f2a` is still a disclosure: it confirms the
 * secret exists, reveals its prefix and narrows the search space.
 *
 * Phase 6 must keep these out of the response payloads entirely — not out of
 * the render. A value that reaches the browser is compromised whether or not
 * a component displays it.
 */

export type SettingGroup = {
  id: AdminSetting["scope"];
  title: string;
  description: string;
  settings: Array<Omit<AdminSetting, "value">>;
};

export const SETTINGS_GROUPS: SettingGroup[] = [
  {
    id: "status",
    title: "Application status",
    description:
      "Whether the product is accepting work. Read-only, because it reflects reality rather than configuring it.",
    settings: [
      {
        key: "status.mode",
        label: "Current mode",
        scope: "status",
        description:
          "Normal, degraded or maintenance. Derived from service health rather than set here.",
        editable: false,
      },
      {
        key: "status.processing",
        label: "Processing accepting new jobs",
        scope: "status",
        description:
          "Turned off automatically when the provider reports an outage, so customers see an honest refusal instead of a job that will fail.",
        editable: true,
      },
      {
        key: "status.checkout",
        label: "Checkout accepting payments",
        scope: "status",
        description:
          "Turned off during a payment incident. Credits already bought are unaffected.",
        editable: true,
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
          "Mirrors the provider's own limit. Set lower than the provider, never higher.",
        editable: true,
      },
      {
        key: "upload.max_duration_hours",
        label: "Maximum source duration",
        scope: "uploads",
        description:
          "Beyond this the recording is rejected rather than silently truncated.",
        editable: true,
      },
      {
        key: "upload.clipped_after_hours",
        label: "Processing cut-off",
        scope: "uploads",
        description:
          "How much of an over-long source is actually processed, and therefore billed.",
        editable: true,
      },
      {
        key: "upload.extensions",
        label: "Accepted container formats",
        scope: "uploads",
        description:
          "Shared with the upload form so the displayed list cannot drift from the validator.",
        editable: true,
      },
    ],
  },
  {
    id: "credits",
    title: "Credit display",
    description:
      "How the credit economy is calculated and shown. Changing the rate changes what customers are charged for work started afterwards.",
    settings: [
      {
        key: "credits.per_source_minute",
        label: "Credits per source minute",
        scope: "credits",
        description:
          "The rate. Unconfirmed by the owner — see CREDIT_POLICY.rateConfirmedBy.",
        editable: true,
      },
      {
        key: "credits.minimum_per_job",
        label: "Minimum credits per job",
        scope: "credits",
        description: "Floor applied so a very short job still covers its cost.",
        editable: true,
      },
      {
        key: "credits.reservation_buffer_percent",
        label: "Reservation buffer",
        scope: "credits",
        description:
          "Headroom added to the estimate so a job cannot under-reserve. Released if unused.",
        editable: true,
      },
      {
        key: "credits.show_provider_cost",
        label: "Show provider cost to customers",
        scope: "credits",
        description:
          "Off by default. Zybble's own margin is not a customer-facing number.",
        editable: true,
      },
    ],
  },
  {
    id: "retention",
    title: "Media retention",
    description:
      "How long files are kept. These periods are quoted in the privacy policy, so a change here needs a policy change in the same commit.",
    settings: [
      {
        key: "retention.source_days",
        label: "Keep uploaded source video for",
        scope: "retention",
        description:
          "Counted from upload. Deleting early breaks the ability to re-render clips from it.",
        editable: true,
      },
      {
        key: "retention.clip_days",
        label: "Keep generated clips for",
        scope: "retention",
        description:
          "Counted from generation. Customer downloads stop working when this expires.",
        editable: true,
      },
      {
        key: "retention.contact_days",
        label: "Keep contact submissions for",
        scope: "retention",
        description:
          "Messages from people who may never have been customers. Shorter is better.",
        editable: true,
      },
      {
        key: "retention.audit_days",
        label: "Keep audit log entries for",
        scope: "retention",
        description:
          "Should exceed the longest access-review interval. Never shorter than a year.",
        editable: true,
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
        description: "What customers see in their inbox.",
        editable: true,
      },
      {
        key: "email.provider",
        label: "Delivery provider",
        scope: "email",
        description: "The service name, so support knows who to ask about a bounce.",
        editable: false,
      },
      {
        key: "email.dkim_configured",
        label: "DKIM and SPF configured",
        scope: "email",
        description:
          "Affects whether notifications reach the inbox or the spam folder.",
        editable: false,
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
          "How many cards the carousel shows at once on desktop.",
        editable: true,
      },
      {
        key: "showcase.autoplay",
        label: "Video autoplay on the public site",
        scope: "public_content",
        description:
          "Off. Nothing autoplays anywhere on the marketing site.",
        editable: true,
      },
      {
        key: "showcase.require_rights_clearance",
        label: "Require rights clearance to publish",
        scope: "public_content",
        description:
          "Always on. Turning this off would let unlicensed footage onto the public site and should never be possible.",
        editable: false,
      },
    ],
  },
];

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
