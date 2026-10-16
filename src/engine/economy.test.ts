import { describe, expect, it } from 'vitest';
import { consignmentValue, LOT_POOL as LOTS } from '../data/auction';
import { ITEMS } from '../data/items';
import { marketPays, marketStock, SETTLEMENTS } from '../data/settlements';

// No money for nothing: whatever can be bought with spirit stones sells back, by any route, for
// less than it cost. The consignment loop (a city's price 1.9x, consignment paying 1.94x) is the
// reason this exists.

/** The most one of an item fetches by any selling route: a market counter, or consignment. */
const bestSale = (id: string) => Math.max(marketPays(id), consignmentValue(ITEMS[id].sellPrice, 1));

describe('no buy-and-sell loop', () => {
  it('every market in every town charges more than anything pays for the same item', () => {
    const loops: string[] = [];
    for (const town of SETTLEMENTS) {
      for (const e of marketStock(town)) {
        if (e.price <= bestSale(e.itemId)) loops.push(`${town.name}: ${e.itemId} sold at ${e.price}, fetches ${bestSale(e.itemId)}`);
      }
    }
    expect(loops).toEqual([]);
  });

  it('no auction lot opens below what its goods fetch', () => {
    const loops = LOTS.filter((l) => l.kind === 'item' && ITEMS[l.id])
      .filter((l) => ITEMS[l.id].sellPrice * l.openMult <= bestSale(l.id))
      .map((l) => `${l.id} opens at ${l.openMult}x`);
    expect(loops).toEqual([]);
  });
});

describe('the auction house at every realm', () => {
  it('has a full board to draw from, and every lot is something that exists', async () => {
    const { TREASURE_BY_ID } = await import('../data/treasures');
    for (const l of LOTS) expect(l.kind === 'item' ? ITEMS[l.id] : TREASURE_BY_ID[l.id], l.id).toBeDefined();
    // It once ended at Great Ascension: a player there saw the same few lots every time, and an
    // immortal an empty hall.
    for (let realm = 1; realm <= 17; realm++) {
      expect(LOTS.filter((l) => realm >= l.minRealm && realm <= l.maxRealm).length, `realm ${realm}`).toBeGreaterThanOrEqual(12);
    }
  });
});

describe('no bargain that sells back at a profit', () => {
  it('an opportunity that sells goods for stones charges more than they fetch', async () => {
    const { OPPORTUNITIES } = await import('../data/opportunities');
    const loops: string[] = [];
    for (const o of OPPORTUNITIES) {
      for (const c of o.choices ?? []) {
        // Priced as the game prices it: four times over for every realm the encounter waits for.
        const stones = (c.cost?.stones ?? 0) * Math.pow(4, o.minRealm);
        const items = c.success?.items ?? [];
        if (!stones || !items.length || c.cost?.items?.length) continue;
        const worth = items.reduce((sum, i) => sum + bestSale(i.itemId) * i.qty, 0);
        if (stones <= worth) loops.push(`${o.id}/${c.id}: ${stones} stones for goods that fetch ${worth}`);
      }
    }
    expect(loops).toEqual([]);
  });
});
