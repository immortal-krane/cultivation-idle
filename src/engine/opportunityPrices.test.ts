import { describe, expect, it } from 'vitest';
import { MERCHANT_REALM_PRICE, MERCHANTS } from '../data/merchants';
import { ITEMS } from '../data/items';
import { OPPORTUNITIES } from '../data/opportunities';
import { REALMS } from '../data/realms';
import { choiceCost } from './systems/opportunities';

// A stall in an encounter that sells goods (the Wandering Alchemist) must not price them off the
// 4x-a-realm stone scale, which gave a tea a price of 1.4 quadrillion at a late realm.
describe('encounter stalls price goods by their worth', () => {
  const dearest = Math.max(...MERCHANTS.map((m) => m.markup));
  const buys = OPPORTUNITIES.flatMap((o) => o.choices.filter((c) => (c.cost?.stones ?? 0) > 0 && c.success.items?.length).map((c) => ({ o, c })));

  it('finds the stalls', () => expect(buys.length).toBeGreaterThan(0));

  it('never asks more than the goods are worth at the dearest merchant markup and realm rise, at every realm', () => {
    for (const { o, c } of buys) {
      const worth = c.success.items!.reduce((n, it) => n + ITEMS[it.itemId].sellPrice * it.qty, 0);
      for (let realm = 0; realm < REALMS.length; realm++) {
        const price = choiceCost(c, realm).stones;
        expect(price, `${o.id}/${c.id} at realm ${realm}`).toBeLessThanOrEqual(Math.ceil(worth * dearest * Math.pow(MERCHANT_REALM_PRICE, realm)));
        expect(price).toBeGreaterThan(0);
      }
    }
  });

  it('leaves the first realm as written', () => {
    for (const { c } of buys) expect(choiceCost(c, 0).stones).toBe(c.cost!.stones);
  });
});
