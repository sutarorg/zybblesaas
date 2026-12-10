/**
 * Which ways an account can sign in.
 *
 * The security page has to tell three accounts apart: one that signs in with
 * an email address and a password, one that only signs in with Google, and
 * one that has both. Getting that wrong is not cosmetic — it decides whether
 * the page asks for a current password or offers to create one.
 *
 * Only data Supabase Auth owns is trusted here:
 *
 *  - `user.identities` — one row per credential the account has ever used.
 *  - `user.app_metadata.providers` — the same list, maintained by GoTrue.
 *  - `user.app_metadata.zybble_has_password` — written only by trusted server
 *    code (see `app/api/auth/password-state/route.ts`) after Zybble itself
 *    created a password for an account that had none.
 *
 * Two things are deliberately *not* evidence:
 *
 *  - `user.user_metadata`. The customer can write to it from the browser
 *    (`updateUser({ data })`), so it cannot decide whether a password
 *    exists. A flag there would let anyone make their account look like
 *    anything.
 *  - `user.app_metadata.provider`. That is the provider of the *most recent*
 *    sign-in. A customer who registered with Google and then set a password
 *    still has `provider: "google"` after signing in with Google, and
 *    treating that as "no password" would show them Set password forever.
 *
 * ### What Supabase does and does not expose
 *
 * Adding a password to an OAuth account with `updateUser({ password })` only
 * creates an `email` identity when the project runs with
 * `GOTRUE_EXPERIMENTAL_CREATE_EMAIL_IDENTITY_ON_PASSWORD_SET_ENABLED`, which
 * is off by default. So the identity list alone cannot prove that a password
 * created through Zybble exists, which is why Zybble records its own marker.
 *
 * The reverse gap cannot be closed: an account whose password was created
 * outside Zybble — by an administrator, or by a recovery link in an older
 * build — has no marker, and with the experimental flag off it has no email
 * identity either. Such an account looks Google-only here. `passwordStateAmbiguous`
 * says so, and the Set password panel says what to do about it rather than
 * pretending the answer is exact.
 */

export const ZYBBLE_PASSWORD_FLAG = "zybble_has_password";

export type AuthMethod = "email" | "google";

/** How Zybble knows a password exists. */
export type PasswordEvidence = "email-identity" | "zybble-marker" | "none";

export type AuthMethods = {
  /** True when the account can sign in with its email address and a password. */
  hasPassword: boolean;
  /** True when the account can sign in with Google. */
  hasGoogle: boolean;
  /** The ways in, in a stable order. */
  methods: AuthMethod[];
  /**
   * The provider of the most recent sign-in, as Supabase reports it.
   * Informational only — it says nothing about which methods exist.
   */
  lastProvider: string | null;
  passwordEvidence: PasswordEvidence;
  /**
   * True when no trusted record shows a password but one created outside
   * Zybble cannot be ruled out.
   */
  passwordStateAmbiguous: boolean;
};

/**
 * Which form the password panel shows.
 *
 *  - `set` — no password is recorded on the account: create one.
 *  - `update` — a password exists: change it, which needs the current one.
 *
 * One type, shared by the server page that decides it and the panel that
 * renders it, so the two cannot disagree about which fields to show.
 */
export type PasswordMode = "set" | "update";

export function passwordModeFor(methods: AuthMethods): PasswordMode {
  return methods.hasPassword ? "update" : "set";
}

type UnknownRecord = Record<string, unknown>;

export type AuthUserLike = {
  app_metadata?: unknown;
  identities?: unknown;
  /** Accepted and ignored: it is customer-editable and never authoritative. */
  user_metadata?: unknown;
};

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

/**
 * Reads the sign-in methods off a Supabase user.
 *
 * Pure, so the classification can be tested for every account shape without
 * a session. The caller is responsible for having verified the user first:
 * this function trusts what it is given.
 */
export function deriveAuthMethods(user: AuthUserLike): AuthMethods {
  const metadata = isRecord(user.app_metadata) ? user.app_metadata : {};
  const identityProviders = Array.isArray(user.identities)
    ? user.identities
        .map((identity) =>
          isRecord(identity) && typeof identity.provider === "string"
            ? identity.provider
            : null,
        )
        .filter((provider): provider is string => provider !== null)
    : [];
  const trusted = new Set<string>([
    ...identityProviders,
    ...strings(metadata.providers),
  ]);

  const emailIdentity = trusted.has("email");
  const marker = metadata[ZYBBLE_PASSWORD_FLAG] === true;
  const hasGoogle = trusted.has("google");
  const hasPassword = emailIdentity || marker;

  return {
    hasPassword,
    hasGoogle,
    methods: [
      ...(hasPassword ? (["email"] as const) : []),
      ...(hasGoogle ? (["google"] as const) : []),
    ],
    lastProvider:
      typeof metadata.provider === "string" ? metadata.provider : null,
    passwordEvidence: emailIdentity
      ? "email-identity"
      : marker
        ? "zybble-marker"
        : "none",
    // Only an account that signs in with a provider and has no password
    // record can be the ambiguous case. An account with neither is not one
    // Zybble creates.
    passwordStateAmbiguous: hasGoogle && !hasPassword,
  };
}
