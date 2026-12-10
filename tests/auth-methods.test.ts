import { describe, expect, it } from "vitest";
import {
  deriveAuthMethods,
  passwordModeFor,
  ZYBBLE_PASSWORD_FLAG,
  type AuthUserLike,
} from "@/lib/auth/methods";

/**
 * Telling a password account from a Google-only one.
 *
 * The security page chooses between "Set password" and "Change password"
 * from this, so every case here is a case where the wrong answer would show
 * a customer a form that cannot work — or, worse, one that changes a
 * password without asking for the old one.
 */

const googleOnly: AuthUserLike = {
  app_metadata: { provider: "google", providers: ["google"] },
  identities: [{ provider: "google" }],
  user_metadata: { full_name: "Ada Lovelace" },
};

const emailOnly: AuthUserLike = {
  app_metadata: { provider: "email", providers: ["email"] },
  identities: [{ provider: "email" }],
};

describe("deriveAuthMethods", () => {
  it("reads a Google-only account", () => {
    const methods = deriveAuthMethods(googleOnly);
    expect(methods.hasGoogle).toBe(true);
    expect(methods.hasPassword).toBe(false);
    expect(methods.methods).toEqual(["google"]);
    expect(methods.lastProvider).toBe("google");
    expect(methods.passwordEvidence).toBe("none");
    // A password created outside Zybble cannot be ruled out for an account
    // like this, and the Set password panel has to be able to say so.
    expect(methods.passwordStateAmbiguous).toBe(true);
    expect(passwordModeFor(methods)).toBe("set");
  });

  it("reads an email-and-password account", () => {
    const methods = deriveAuthMethods(emailOnly);
    expect(methods.hasPassword).toBe(true);
    expect(methods.hasGoogle).toBe(false);
    expect(methods.methods).toEqual(["email"]);
    expect(methods.passwordEvidence).toBe("email-identity");
    expect(methods.passwordStateAmbiguous).toBe(false);
    expect(passwordModeFor(methods)).toBe("update");
  });

  it("reads an account that has both", () => {
    const methods = deriveAuthMethods({
      app_metadata: { provider: "google", providers: ["email", "google"] },
      identities: [{ provider: "email" }, { provider: "google" }],
    });
    expect(methods.methods).toEqual(["email", "google"]);
    expect(methods.hasPassword).toBe(true);
    expect(passwordModeFor(methods)).toBe("update");
  });

  it("trusts Zybble's own marker when Supabase records no email identity", () => {
    // The default GoTrue configuration does not create an `email` identity
    // when a password is added to an OAuth account, so the marker written by
    // /api/auth/password-state is the only evidence there is.
    const methods = deriveAuthMethods({
      app_metadata: {
        provider: "google",
        providers: ["google"],
        [ZYBBLE_PASSWORD_FLAG]: true,
      },
      identities: [{ provider: "google" }],
    });
    expect(methods.hasPassword).toBe(true);
    expect(methods.passwordEvidence).toBe("zybble-marker");
    expect(methods.passwordStateAmbiguous).toBe(false);
    // The provider of the latest sign-in is still Google; that says nothing
    // about which methods exist.
    expect(methods.lastProvider).toBe("google");
    expect(passwordModeFor(methods)).toBe("update");
  });

  it("does not treat a marker that is not exactly true as a password", () => {
    for (const value of ["true", 1, "yes", null, {}]) {
      const methods = deriveAuthMethods({
        app_metadata: { providers: ["google"], [ZYBBLE_PASSWORD_FLAG]: value },
        identities: [{ provider: "google" }],
      });
      expect(methods.hasPassword, String(value)).toBe(false);
    }
  });

  it("ignores anything the customer can write from the browser", () => {
    // `user_metadata` is writable with `updateUser({ data })`. A flag there
    // must never be able to change which form the security page shows.
    const methods = deriveAuthMethods({
      app_metadata: { provider: "google", providers: ["google"] },
      identities: [{ provider: "google" }],
      user_metadata: {
        [ZYBBLE_PASSWORD_FLAG]: true,
        providers: ["email"],
        identities: [{ provider: "email" }],
      },
    });
    expect(methods.hasPassword).toBe(false);
    expect(methods.methods).toEqual(["google"]);
  });

  it("does not read the latest provider as the account's only method", () => {
    // Registered with Google, then set a password, then signed in with
    // Google again: `provider` is "google" but the password is still there.
    const methods = deriveAuthMethods({
      app_metadata: { provider: "google", providers: ["google", "email"] },
      identities: [{ provider: "google" }, { provider: "email" }],
    });
    expect(methods.hasPassword).toBe(true);
    expect(methods.lastProvider).toBe("google");
  });

  it("accepts the provider list when identities are not sent", () => {
    // `getUser()` always includes identities; a session's user object may
    // not. The `providers` list is maintained by GoTrue for the same
    // account, so it is trusted the same way.
    const methods = deriveAuthMethods({
      app_metadata: { provider: "email", providers: ["email", "google"] },
    });
    expect(methods.methods).toEqual(["email", "google"]);
  });

  it("survives a user object with nothing on it", () => {
    for (const user of [{}, { app_metadata: null, identities: null }, { app_metadata: "x", identities: "y" }]) {
      const methods = deriveAuthMethods(user);
      expect(methods.hasPassword).toBe(false);
      expect(methods.hasGoogle).toBe(false);
      expect(methods.methods).toEqual([]);
      expect(methods.lastProvider).toBeNull();
      // An account with neither method is not one Zybble creates, so there
      // is nothing ambiguous to warn about.
      expect(methods.passwordStateAmbiguous).toBe(false);
    }
  });

  it("ignores identity rows that are not shaped like identities", () => {
    const methods = deriveAuthMethods({
      app_metadata: { providers: [] },
      identities: [null, "email", { provider: 7 }, { provider: "email" }],
    });
    expect(methods.hasPassword).toBe(true);
    expect(methods.methods).toEqual(["email"]);
  });
});
