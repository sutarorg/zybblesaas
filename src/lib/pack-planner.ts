import { CREDIT_PACKS } from "@/content/pricing";

/**
 * Pack arithmetic shared by the pricing planner and the repurposing
 * calculator, so the two can never disagree about what a balance costs.
 */

export type PackCount = {
  id: string;
  name: string;
  count: number;
  price: number;
  credits: number;
};

export type Cover = {
  counts: PackCount[];
  credits: number;
  cost: number;
  /** Credits bought beyond what was needed. */
  leftover: number;
};

const PACKS = CREDIT_PACKS.map((pack) => ({
  id: pack.id,
  name: pack.name,
  price: pack.priceUsd,
  credits: pack.credits,
}));

/**
 * The cheapest combination of packs that covers `need` credits.
 *
 * The search is exhaustive rather than greedy: the packs are not priced in
 * exact proportion to their size, so the cheapest cover is not always the one
 * with the most large packs (600 + 600 can cost more than 600 + 250 + 250).
 * Ties are broken by the fewest packs.
 */
export function cheapestCover(need: number): Cover {
  if (need <= 0) return { counts: [], credits: 0, cost: 0, leftover: 0 };

  const byCredits = [...PACKS].sort((a, b) => b.credits - a.credits);
  const [large, medium, small] = byCredits;

  let best: Cover | null = null;
  let bestPacks = Infinity;

  const maxLarge = Math.ceil(need / large.credits);
  const maxMedium = Math.ceil(need / medium.credits);
  const maxSmall = Math.ceil(need / small.credits);

  for (let l = 0; l <= maxLarge; l++) {
    for (let m = 0; m <= maxMedium; m++) {
      for (let s = 0; s <= maxSmall; s++) {
        const credits = l * large.credits + m * medium.credits + s * small.credits;
        if (credits < need) continue;
        const cost = l * large.price + m * medium.price + s * small.price;
        const packs = l + m + s;
        if (!best || cost < best.cost || (cost === best.cost && packs < bestPacks)) {
          best = {
            counts: [
              { ...large, count: l },
              { ...medium, count: m },
              { ...small, count: s },
            ].filter((entry) => entry.count > 0),
            credits,
            cost,
            leftover: credits - need,
          };
          bestPacks = packs;
        }
      }
    }
  }

  return best ?? { counts: [], credits: 0, cost: 0, leftover: 0 };
}

/** Formats a dollar amount the way the pricing pages do. */
export function formatMoney(value: number): string {
  return value >= 100 ? `$${value.toFixed(0)}` : `$${value.toFixed(2)}`;
}
