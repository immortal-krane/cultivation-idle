import { describe, expect, it } from 'vitest';
import { ITEMS } from './items';
import { marketStock, SETTLEMENTS, TIERS, type SettlementDef } from './settlements';
import { SKILL_ACTIONS } from './skills';

// Markets are the first place in the game where spirit stones buy ordinary goods, which means they
// are also the first place a loop could exist: buy the inputs, run a craft, sell the output, repeat
// until rich. Crafting SHOULD pay — that is what a profession is for, and the action clock is the
// real cost — but it must pay a wage rather than print money.
//
// These are the bounds. They are checked against every recipe in the game and every shelf in it, so
// adding either later cannot quietly open a hole.

/** The cheapest any market in the world sells each item for. Shelves are built once: building them
 *  per recipe input walked every item in the game a few thousand times over. */
function bestPrices(): Map<string, number> {
  const best = new Map<string, number>();
  for (const s of SETTLEMENTS) {
    for (const e of marketStock(s)) {
      const seen = best.get(e.itemId);
      if (seen === undefined || e.price < seen) best.set(e.itemId, e.price);
    }
  }
  return best;
}

interface Margin {
  name: string;
  /** Stones earned per real second of crafting, buying every input at the best market price. */
  perSecond: number;
  profit: number;
}

/** Every recipe whose inputs can be bought outright, and what it earns per second of work. */
function buyableMargins(): Margin[] {
  const out: Margin[] = [];
  const prices = bestPrices();
  for (const a of Object.values(SKILL_ACTIONS)) {
    if (!a.inputs.length || !a.outputs.length) continue;
    let cost = 0;
    let buyable = true;
    for (const input of a.inputs) {
      const price = prices.get(input.itemId);
      if (price === undefined) {
        buyable = false;
        break;
      }
      cost += price * input.qty;
    }
    if (!buyable) continue;
    const revenue = a.outputs.reduce((sum, o) => sum + (ITEMS[o.itemId]?.sellPrice ?? 0) * o.qty, 0);
    const profit = revenue - cost;
    out.push({ name: a.name, profit, perSecond: profit / Math.max(0.1, a.intervalSec) });
  }
  return out.sort((x, y) => y.perSecond - x.perSecond);
}

describe('the market economy', () => {
  it('has no recipe that turns bought goods into more than a modest wage', () => {
    // Measured against what fighting pays: the best realm-3 monster in the game yields about 18
    // stones a second, realm 5 about 140. A craft run entirely on bought goods should sit at or
    // under the hunting wage for its own band, not above it. The first version of these shelves
    // put the Heavenly General Puppet at 557 a second, which is realm-6 income from a realm-3
    // recipe, and is what this bound exists to catch.
    const WAGE_CEILING = 25;
    const all = buyableMargins();
    const worst = all[0];
    if (!worst) return;
    expect(worst.perSecond, `${worst.name} earns ${worst.perSecond.toFixed(1)} stones a second from bought inputs`).toBeLessThan(
      WAGE_CEILING,
    );
  });

  it('keeps the reagents of high cultivation off the shelves', () => {
    // Scriptures belong to the pavilion, Dao Seeds to whatever you had to do to deserve one.
    for (const s of SETTLEMENTS) {
      for (const e of marketStock(s)) {
        expect(ITEMS[e.itemId].daoCatalyst, `${s.name} sells ${ITEMS[e.itemId].name} over a counter`).toBeUndefined();
        expect(ITEMS[e.itemId].baseId, `${s.name} sells ${ITEMS[e.itemId].name}, a grade variant`).toBeUndefined();
      }
    }
  });

  it('never lets a market sell an input for less than the market pays for it', () => {
    // The plainest loop of all: buy low in a city, sell high in a village. Markets pay an item's
    // plain worth everywhere, and charge a markup everywhere, so this cannot open — but the
    // moment a tier's markup drops below 1 it would, silently and everywhere at once.
    for (const rule of Object.values(TIERS)) expect(rule.markup).toBeGreaterThan(1);
  });

  it('keeps every shelf worth something, so no stall lists rubbish', () => {
    for (const s of SETTLEMENTS) {
      for (const e of marketStock(s)) expect(e.price, `${ITEMS[e.itemId].name} is priced at ${e.price}`).toBeGreaterThan(0);
    }
  });

  it('gives a city more to spend stones on than a village, at every tier', () => {
    const size = (s: SettlementDef) => marketStock(s).length;
    const byTier = { village: 0, town: 0, city: 0 };
    for (const s of SETTLEMENTS) byTier[s.tier] = Math.max(byTier[s.tier], size(s));
    expect(byTier.village).toBeLessThan(byTier.town);
    expect(byTier.town).toBeLessThan(byTier.city);
  });
});
