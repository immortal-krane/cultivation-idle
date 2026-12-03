import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { isUpper } from '../data/map';
import { MERCHANT_STAY_DAYS, MERCHANTS } from '../data/merchants';
import { marketStock, SETTLEMENTS } from '../data/settlements';
import { COMMON_TREASURY, SECTS } from '../data/sects';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { allMerchants, merchantBlocker, merchantsHere, merchantStock, merchantTopRealm, merchantWhere } from './systems/merchants';
import { currentRegionId } from './systems/place';

// Travelling merchants (data/merchants.ts).

function game(realm = 3): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.player.realm = realm;
  g.state.spiritStones = 1e12;
  return g;
}

/** Moves the world's clock on until `pred` holds, a day at a time (a few rounds at most). */
function until(g: Game, pred: () => boolean): void {
  for (let i = 0; i < 200 && !pred(); i++) g.state.time.worldSec += DAY_REAL_SEC;
  expect(pred()).toBe(true);
}

describe('the merchants', () => {
  it('carry only real goods no market stocks, and go round every town of the mortal world', () => {
    const stocked = new Set([
      ...SETTLEMENTS.flatMap((t) => marketStock(t).map((e) => e.itemId)),
      ...COMMON_TREASURY.map((e) => e.itemId),
      ...SECTS.flatMap((s) => [...s.treasury, ...s.library].map((e) => e.itemId)),
    ]);
    for (const m of MERCHANTS) {
      for (const g of m.goods) {
        expect(ITEMS[g.itemId], g.itemId).toBeDefined();
        expect(stocked.has(g.itemId), `${g.itemId} is sold in a market or a sect`).toBe(false);
      }
      // Pedlars of the mortal roads: the Upper Lands (data/upperMap.ts) are not on their round.
      expect(new Set(m.route)).toEqual(new Set(SETTLEMENTS.filter((t) => !isUpper(t.regionId)).map((t) => t.id)));
    }
  });

  it('keep a timetable: a few days in a town, then on the road to the next on their round', () => {
    const g = game();
    const m = MERCHANTS[0];
    until(g, () => merchantWhere(g.state, m).here);
    const first = merchantWhere(g.state, m);
    expect(first.secondsLeft).toBeLessThanOrEqual(MERCHANT_STAY_DAYS * DAY_REAL_SEC);
    until(g, () => !merchantWhere(g.state, m).here);
    const road = merchantWhere(g.state, m);
    expect(road.town.id).not.toBe(first.town.id);
    expect(road.visit).toBe(first.visit + 1);
    until(g, () => merchantWhere(g.state, m).here);
    expect(merchantWhere(g.state, m).town.id).toBe(road.town.id);
  });

  it('are found only in the town they are in; the goods suit your realm, the same however often you look', () => {
    const g = game(3);
    const m = MERCHANTS[1];
    until(g, () => merchantWhere(g.state, m).here && merchantWhere(g.state, m).town.regionId === currentRegionId(g.state));
    const w = merchantsHere(g.state).find((x) => x.merchant.id === m.id)!;
    const stock = merchantStock(g.state, m, w.visit);
    expect(stock.length).toBeGreaterThan(0);
    expect(merchantStock(g.state, m, w.visit)).toEqual(stock);
    for (const o of stock) {
      const lot = m.goods.find((x) => x.itemId === o.itemId)!;
      expect(3).toBeGreaterThanOrEqual(lot.minRealm);
      expect(3).toBeLessThanOrEqual(lot.maxRealm);
    }
    // Bought once, and gone until next time round.
    const pick = stock[0];
    const have = g.state.bank[pick.itemId] ?? 0;
    expect(g.buyFromMerchant(m.id, pick.itemId)).toBe(true);
    expect(g.state.bank[pick.itemId]).toBe(have + pick.qty);
    expect(merchantBlocker(g.state, m.id, pick.itemId)).toMatch(/already/);
    // Elsewhere, nobody to buy from.
    for (const other of allMerchants(g.state).filter((x) => !(x.here && x.town.regionId === currentRegionId(g.state)))) {
      expect(merchantBlocker(g.state, other.merchant.id, 'egg_jadeRabbit')).toMatch(/not here/);
    }
  });

  it('price like the auction: dearer than any shop, and dearer for a cultivator of higher realm', () => {
    const low = game(3);
    const high = game(5);
    const m = MERCHANTS[1];
    const lot = m.goods.find((g) => g.minRealm <= 3 && g.maxRealm >= 5)!;
    const price = (g: Game) => {
      const s = merchantStock({ ...g.state, player: { ...g.state.player } }, { ...m, goods: [lot] }, 0);
      return s[0].price;
    };
    expect(price(high)).toBeGreaterThan(price(low));
    expect(price(low)).toBeGreaterThan(ITEMS[lot.itemId].sellPrice * lot.qty * 2);
  });

  it('count realms from the start of the good\'s own band, so late goods are not far dearer than the auction', () => {
    const m = MERCHANTS.find((x) => x.goods.some((g) => g.itemId === 'tribulation_lotus_pill'))!;
    const lot = m.goods.find((g) => g.itemId === 'tribulation_lotus_pill')!;
    const at = (realm: number) => merchantStock(game(realm).state, { ...m, goods: [lot] }, 0)[0].price;
    const worth = ITEMS[lot.itemId].sellPrice * lot.qty;
    // Realm 9: five realms into the band, so the markup times 1.35^5 (it was times 1.35^9).
    expect(at(9)).toBe(Math.max(50, Math.round(worth * m.markup * Math.pow(1.35, 9 - lot.minRealm))));
    // The auction opens this lot at 1.6 x 1.35^4 of its worth at realm 9: the merchant is that, plus the markup.
    const auctionOpen = worth * 1.6 * Math.pow(1.35, 4);
    expect(at(9)).toBeLessThan(auctionOpen * (m.markup / 1.6) * 1.35 * 1.01);
    expect(at(9)).toBeLessThan(worth * m.markup * 6);
    expect(at(17 > lot.maxRealm ? lot.maxRealm : 17)).toBeLessThan(worth * m.markup * 6);
  });

  it('still trade past the top of their goods: the top shelf, never cheaper than at its top realm (mrityunjay)', () => {
    for (const m of MERCHANTS) {
      const top = merchantTopRealm(m);
      const atTop = merchantStock(game(top).state, m, 0);
      for (const realm of [top + 1, top + 6]) {
        const past = merchantStock(game(realm).state, m, 0);
        expect(past.length).toBeGreaterThan(0);
        expect(past.map((o) => o.itemId)).toEqual(atTop.map((o) => o.itemId));
        past.forEach((o, i) => expect(o.price).toBeGreaterThan(atTop[i].price));
      }
    }
  });

  it('keep early prices as they were: a band that starts at realm 0 is still counted from realm 0', () => {
    const m = MERCHANTS[1];
    const lot = m.goods.find((g) => g.minRealm === 0 && g.maxRealm >= 3)!;
    const price = merchantStock(game(3).state, { ...m, goods: [lot] }, 0)[0].price;
    expect(price).toBe(Math.max(50, Math.round(ITEMS[lot.itemId].sellPrice * lot.qty * m.markup * Math.pow(1.35, 3))));
  });
});

describe('save migration to version 34', () => {
  it('a version 33 save has bought nothing from the merchants', () => {
    const g = game();
    const raw = JSON.parse(serialize(g.state));
    delete raw.merchants;
    raw.version = 33;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.merchants).toEqual({});
  });
});
