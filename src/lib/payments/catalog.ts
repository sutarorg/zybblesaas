import { paymentEnv, serverEnv } from "@/lib/env";

/**
 * The credit pack catalogue.
 *
 * This is the only place pack → product → price → credits is defined. A
 * checkout request carries a **slug**; the server looks the slug up here and
 * decides what it costs and how many credits it grants. A browser cannot
 * send a product id or a credit quantity, because there is no field for one
 * — and if there were, the number would be untrusted.
 *
 * Three packs, one-time purchases, USD, identical product. The feature set
 * is the same on every pack: packs differ only in quantity and in the
 * resulting price per credit. There is no subscription, no renewal and no
 * feature tier, and there must not be.
 */

export type PackSlug = "starter" | "creator" | "studio";

export type CreditPack = {
  slug: PackSlug;
  name: string;
  priceUsd: number;
  credits: number;
  /** Dodo product id, from the environment — never from a request. */
  envKey: "DODO_PRODUCT_STARTER" | "DODO_PRODUCT_CREATOR" | "DODO_PRODUCT_STUDIO";
  summary: string;
};

export const CREDIT_PACKS: CreditPack[] = [
  {
    slug: "starter",
    name: "Starter",
    priceUsd: 9,
    credits: 100,
    envKey: "DODO_PRODUCT_STARTER",
    summary: "A first batch of credits for trying Zybble on a real recording.",
  },
  {
    slug: "creator",
    name: "Creator",
    priceUsd: 19,
    credits: 250,
    envKey: "DODO_PRODUCT_CREATOR",
    summary: "The pack most people choose for a regular publishing rhythm.",
  },
  {
    slug: "studio",
    name: "Studio",
    priceUsd: 39,
    credits: 600,
    envKey: "DODO_PRODUCT_STUDIO",
    summary: "A larger balance for back catalogues and heavier weeks.",
  },
];

export function findPack(slug: string): CreditPack | null {
  return CREDIT_PACKS.find((pack) => pack.slug === slug) ?? null;
}

/** The Dodo product id for a pack, resolved from the environment. */
export function productIdFor(pack: CreditPack): string {
  return serverEnv()[pack.envKey];
}

/**
 * Guards against a product id being reused for the wrong pack.
 *
 * Called on the way back from a webhook: a payment is only credited after
 * its product id is matched against the pack it claims to be. A payment for
 * a product that is not in the catalogue is an error, not a credit grant.
 */
export function packForProduct(productId: string): CreditPack | null {
  if (!productId) return null;
  const env = paymentEnv();
  return CREDIT_PACKS.find((pack) => env[pack.envKey] === productId) ?? null;
}

/** Cents, for comparison against a payment amount. */
export function expectedAmountCents(pack: CreditPack): number {
  return Math.round(pack.priceUsd * 100);
}
