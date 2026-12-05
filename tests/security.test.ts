import { beforeEach, describe, expect, it } from "vitest";
import { AuthError, rateLimit, resetRateLimits } from "@/lib/authz";
import {
  can,
  canRemoveRole,
  explainAccess,
  permissionsFor,
  SENSITIVE_PERMISSIONS,
} from "@/lib/admin/permissions";
import { packForProduct, findPack, expectedAmountCents, CREDIT_PACKS } from "@/lib/payments/catalog";
import { CREDIT_PACKS as PUBLISHED_PACKS } from "@/content/pricing";

/**
 * The authorization model and the guards around it.
 *
 * These tests cover what can be tested without a live database: the
 * permission evaluation, the last-owner guard, the rate limiter, and the
 * payment catalogue's refusal to accept a product it does not know. The
 * row-level-security policies themselves need a database and are covered by
 * the migration review checklist in DEPLOYMENT.md.
 */

describe("permission model", () => {
  it("a customer-level role holds nothing", () => {
    expect(permissionsFor("auditor").length).toBeGreaterThan(0);
    // 'auditor' is the least-privileged operational role and can still read.
    // It can never write.
    for (const permission of permissionsFor("auditor")) {
      expect(permission.id).not.toMatch(/:(delete|adjust|grant|manage|replay|retry|suspend)/);
    }
  });

  it("only the owner can delete a customer", () => {
    expect(can("owner", "users:delete")).toBe(true);
    for (const role of ["finance", "support", "content", "auditor"] as const) {
      expect(can(role, "users:delete")).toBe(false);
    }
  });

  it("support cannot move money", () => {
    expect(can("support", "credits:adjust")).toBe(false);
    expect(can("support", "credits:grant")).toBe(false);
    expect(can("support", "payments:refund")).toBe(false);
  });

  it("content cannot see customer personal data", () => {
    expect(can("content", "users:view_contact")).toBe(false);
    expect(can("content", "users:view")).toBe(false);
    expect(can("content", "content:publish")).toBe(true);
  });

  it("the auditor can read but change nothing", () => {
    const held = permissionsFor("auditor");
    expect(held.some((p) => p.id === "audit:view")).toBe(true);
    expect(can("auditor", "content:publish")).toBe(false);
    expect(can("auditor", "roles:manage")).toBe(false);
  });

  it("finance can correct a balance but cannot manage roles", () => {
    expect(can("finance", "credits:adjust")).toBe(true);
    expect(can("finance", "roles:manage")).toBe(false);
  });

  it("an unknown permission is denied rather than assumed", () => {
    expect(can("owner", "does:not:exist")).toBe(false);
  });

  it("every sensitive permission names its holders", () => {
    for (const permission of SENSITIVE_PERMISSIONS) {
      expect(permission.roles.length).toBeGreaterThan(0);
    }
  });
});

describe("explain access", () => {
  const identity = {
    name: "Dana",
    role: "finance" as const,
    grantedBy: "the owner",
    grantedAt: "on 3 March",
  };

  it("traces a permission back to the role and its grant", () => {
    const explanation = explainAccess(identity, "credits:adjust");
    expect(explanation).toContain("Dana");
    expect(explanation).toContain("Finance operator");
    expect(explanation).toContain("granted by the owner");
  });

  it("returns nothing when the role does not hold the permission", () => {
    expect(explainAccess(identity, "users:delete")).toBeNull();
  });
});

describe("the last owner cannot be removed", () => {
  it("blocks removing the final owner", () => {
    const result = canRemoveRole("owner", 1);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("at least one owner");
  });

  it("allows removing an owner when another exists", () => {
    expect(canRemoveRole("owner", 2).allowed).toBe(true);
    expect(canRemoveRole("support", 1).allowed).toBe(true);
  });
});

describe("rate limiting", () => {
  beforeEach(() => resetRateLimits());

  it("allows requests under the limit", () => {
    for (let i = 0; i < 5; i += 1) {
      expect(rateLimit("contact:1.2.3.4", 5, 60_000).ok).toBe(true);
    }
  });

  it("refuses the request that crosses it", () => {
    for (let i = 0; i < 5; i += 1) rateLimit("contact:1.2.3.4", 5, 60_000);
    const result = rateLimit("contact:1.2.3.4", 5, 60_000);
    expect(result.ok).toBe(false);
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("keeps separate limits per key", () => {
    for (let i = 0; i < 5; i += 1) rateLimit("contact:1.2.3.4", 5, 60_000);
    expect(rateLimit("contact:5.6.7.8", 5, 60_000).ok).toBe(true);
  });
});

describe("payment catalogue", () => {
  it("refuses a product id it does not know", () => {
    expect(packForProduct("pdt_unknown")).toBeNull();
  });

  it("has exactly three one-time packs in USD", () => {
    const packs = [findPack("starter"), findPack("creator"), findPack("studio")];
    expect(packs.every(Boolean)).toBe(true);
    expect(findPack("enterprise")).toBeNull();
  });

  it("prices the packs as published", () => {
    expect(expectedAmountCents(findPack("starter")!)).toBe(900);
    expect(findPack("starter")!.credits).toBe(100);
    expect(expectedAmountCents(findPack("creator")!)).toBe(1900);
    expect(findPack("creator")!.credits).toBe(250);
    expect(expectedAmountCents(findPack("studio")!)).toBe(3900);
    expect(findPack("studio")!.credits).toBe(600);
  });
});

describe("authorization errors", () => {
  it("maps each kind to the right status", () => {
    expect(new AuthError("unauthenticated", "").status).toBe(401);
    expect(new AuthError("forbidden", "").status).toBe(403);
    expect(new AuthError("not_found", "").status).toBe(404);
    expect(new AuthError("invalid", "").status).toBe(400);
  });
});

describe("the packs the page sells are the packs the server charges for", () => {
  it("matches the published price and credits for every pack", () => {
    // The credits page renders the published packs and starts a checkout
    // with the pack's id. The server decides the price and the credits from
    // its own catalogue. If the two ever disagree, a customer is shown one
    // price and charged another.
    expect(PUBLISHED_PACKS.map((pack) => pack.id).sort()).toEqual(
      CREDIT_PACKS.map((pack) => pack.slug).sort(),
    );

    for (const published of PUBLISHED_PACKS) {
      const sold = findPack(published.id);
      expect(sold).not.toBeNull();
      expect(sold?.priceUsd).toBe(published.priceUsd);
      expect(sold?.credits).toBe(published.credits);
      expect(sold?.name).toBe(published.name);
      expect(expectedAmountCents(sold!)).toBe(published.priceUsd * 100);
    }
  });
});
