import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { consignmentValue } from '../../../data/auction';
import { DAO_ABILITY_BY_DAO } from '../../../data/daoAbilities';
import { gradedItemId, gradesOf, isGraded, ITEMS } from '../../../data/items';
import { STARTER_MANUALS } from '../../../data/manuals';
import { ORDERS_MOST, type MadeDef } from '../../../data/steamWorks';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { deserialize, serialize } from '../../save';
import { createInitialState, type GameState } from '../../state';
import { itemCount } from '../inventory';
import { endLife, rebirthState } from '../legacy';
import { HALLMARK_SELL_MULT } from '../unions';
import { canTakeBack, fairMade, feeBack, FINE_CHANCE, madeGoods, orderedWhy, ordersAt, placeOrder, priceOf, takeBack, takeOrders } from './commission';

const NOW = Date.UTC(2026, 9, 6, 12), SMITH = 'azureFoothills:forge.smith';
let g: Game;
const s = (): GameState => g.state;
const PLAIN = Object.values(ITEMS).filter((i) => !i.baseId && !i.id.includes('@') && i.category !== 'currency');
const SWORD: MadeDef = { what: 'iron_sword', n: 1, uses: [['spirit_wood', 3]], hours: 6 };
const RICE: MadeDef = { what: 'spirit_grass', n: 2, uses: [['spirit_rice', 1]], hours: 1 };
const wait = (hours: number): void => { s().time.worldSec += hours * 3600; };
beforeEach(() => {
  setClock(() => NOW);
  g = new Game(createInitialState(7, NOW), 'commission-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  Object.assign(s().bank, { spirit_wood: 100, spirit_rice: 100 });
  s().spiritStones = 1e6;
});
afterEach(() => { g.dispose(); setClock(null); });

describe('something made to order', () => {
  it('takes the materials and the price, is ready after its hours, and is fetched once', () => {
    const wood = itemCount(s(), 'spirit_wood'), stones = s().spiritStones;
    expect(placeOrder(g, SMITH, SWORD, 0)).toBe(true);
    expect([itemCount(s(), 'spirit_wood'), s().spiritStones]).toEqual([wood - 3, stones - priceOf(SWORD)]);
    expect(ordersAt(s(), SMITH)).toEqual([{ what: 'iron_sword', n: 1, ready: false, nextSec: 6 * 3600 }]);
    wait(5.9);
    expect(takeOrders(g, SMITH)).toEqual([]);
    wait(0.1);
    expect(takeOrders(g, 'azureFoothills:forge.other')).toEqual([]);
    const got = takeOrders(g, SMITH);
    expect(got).toHaveLength(1);
    expect(itemCount(s(), got[0].itemId)).toBeGreaterThanOrEqual(1);
    const bank = structuredClone(s().bank);
    expect(takeOrders(g, SMITH)).toEqual([]);
    expect(s().bank).toEqual(bank);
  });

  it('can be taken back until it is ready: the materials in their poorest grade, once, and the price until the work has begun', () => {
    const pill = PLAIN.find((i) => i.pill && isGraded(i.id))!.id, PILLS: MadeDef = { what: 'iron_sword', n: 1, uses: [[pill, 3]], hours: 6 };
    const fine = gradesOf(pill).map((_, i) => gradedItemId(pill, i)).filter((id) => ITEMS[id]);
    expect(fine.length).toBeGreaterThan(1);
    s().bank = { [fine.at(-1)!]: 3 };
    const all = (): number => fine.reduce((n, id) => n + itemCount(s(), id), 0), stones = s().spiritStones, seen = structuredClone(s().codex.items);
    expect(canTakeBack(s(), SMITH, PILLS)).toBe(false);
    placeOrder(g, SMITH, PILLS, 0);
    expect(all()).toBe(0);
    expect([takeBack(g, 'azureFoothills:forge.other', PILLS), takeBack(g, SMITH, RICE), takeBack(g, SMITH, { ...PILLS, hours: 7 })]).toEqual([null, null, null]);
    wait(1);
    expect(takeBack(g, SMITH, PILLS)).toEqual({ fee: 0 });
    expect([all(), s().spiritStones, s().kept.world.orders, s().codex.items]).toEqual([3, stones - priceOf(PILLS), [], seen]);
    const cheap = Math.min(...fine.map((id) => ITEMS[id].sellPrice));
    expect(fine.filter((id) => itemCount(s(), id)).map((id) => ITEMS[id].sellPrice)).toEqual([cheap]);
    expect(takeBack(g, SMITH, PILLS)).toBeNull();
    placeOrder(g, SMITH, PILLS, 0);
    wait(6);
    expect([canTakeBack(s(), SMITH, PILLS), takeBack(g, SMITH, PILLS)]).toEqual([false, null]);
    expect(takeOrders(g, SMITH)).toHaveLength(1);
  });
  it('taken back before the work has begun costs nothing and brings nothing, however often and on whatever day', () => {
    const was = structuredClone([s().bank, s().spiritStones, s().stats]);
    for (let i = 0; i < 40; i++) {
      placeOrder(g, SMITH, SWORD, 5);
      expect(feeBack(s(), SMITH, SWORD)).toBe(priceOf(SWORD));
      wait(0.9);
      expect(takeBack(g, SMITH, SWORD)).toEqual({ fee: priceOf(SWORD) });
      wait(23.5);
    }
    expect([s().bank, s().spiritStones, s().stats]).toEqual(was);
    // Nor does the book of stones keep any of it: what was spent came back off the spending, and nothing counts as earned.
    expect(s().ledger.flatMap((h) => Object.values(h.spent)).reduce((sum, x) => sum + x, 0)).toBe(0);
    expect(s().ledger.flatMap((h) => Object.values(h.earned))).toEqual([]);
    // Two orders of the same thing: the newest goes first, and the older one has begun by then.
    placeOrder(g, SMITH, SWORD, 0);
    wait(2);
    placeOrder(g, SMITH, SWORD, 0);
    expect([takeBack(g, SMITH, SWORD), takeBack(g, SMITH, SWORD)]).toEqual([{ fee: priceOf(SWORD) }, { fee: 0 }]);
  });
  it.each([1, 1.5, 2, 6])('follows one rule when it takes %s hours: the price for the first hour, the materials until it is ready', (hours) => {
    const made: MadeDef = { ...SWORD, hours }, to = (sec: number): void => { s().time.worldSec = s().kept.world.orders[0].since + sec; }, ready = hours * 3600;
    expect(placeOrder(g, SMITH, made, 0)).toBe(true);
    const now = (sec: number) => { to(sec); return [canTakeBack(s(), SMITH, made), feeBack(s(), SMITH, made)]; };
    expect(now(0)).toEqual([true, priceOf(made)]);
    expect(now(3599)).toEqual([true, priceOf(made)]);
    expect(now(3600)).toEqual([hours > 1, 0]);
    expect(now(ready - 1)).toEqual([true, hours > 1 ? 0 : priceOf(made)]);
    expect(now(ready)).toEqual([false, 0]);
    expect(takeBack(g, SMITH, made)).toBeNull();
    expect(takeOrders(g, SMITH)).toHaveLength(1);
  });

  it('takes nothing at all when something is missing: a material, the stones, the bond, a free place', () => {
    const none = (made: MadeDef, bond: number, why: string): void => {
      const was = JSON.stringify([s().bank, s().spiritStones, s().kept.world.orders]);
      expect(orderedWhy(s(), SMITH, made, bond)).toContain(why);
      expect(placeOrder(g, SMITH, made, bond)).toBe(false);
      expect(JSON.stringify([s().bank, s().spiritStones, s().kept.world.orders])).toBe(was);
    };
    none({ ...SWORD, uses: [['spirit_wood', 3], ['frost_orchid', 1]] }, 0, 'You hold 0 of 1');
    none({ ...SWORD, bond: 3 }, 2, 'know better');
    s().locked.push('spirit_wood');
    none(SWORD, 0, 'locked');
    s().locked = [];
    s().spiritStones = priceOf(SWORD) - 1;
    none(SWORD, 0, 'spirit stones');
    s().spiritStones = 1e6;
    for (let i = 0; i < ORDERS_MOST; i++) expect(placeOrder(g, SMITH, RICE, 0)).toBe(true);
    none(RICE, 0, `${ORDERS_MOST} things`);
    s().kept.world.orders = [];
    s().legacy.seasonal = true;
    none(SWORD, 0, 'Ranked Ascent');
  });

  it('is refused when it is written wrong: no item, a graded one, money, itself, no materials, no time', () => {
    expect(fairMade(SWORD)).toBe(true);
    const bad: Partial<MadeDef>[] = [{ what: 'toString' }, { what: 'iron_sword_fine' }, { what: 'jade_tally' }, { uses: [['iron_sword', 1]] }, { uses: [] }, { uses: [['spirit_wood', 1.5]] }, { uses: [['spirit_wood', -1]] }, { hours: 0 }, { hours: 73 }, { hours: Number.NaN }, { n: 0 }, { n: 11 }, { n: 1.5 }];
    for (const x of bad) { expect(fairMade({ ...SWORD, ...x }), JSON.stringify(x)).toBe(false); expect(placeOrder(g, SMITH, { ...SWORD, ...x }, 5)).toBe(false); }
    expect(placeOrder(g, 'constructor', SWORD, 5)).toBe(false);
  });

  it('can never be sold for what went into it, whatever is made of whatever, and however well it comes out', () => {
    const unmade = 1 + Math.max(...DAO_ABILITY_BY_DAO.destruction!.values) / 100;
    // The best that anybody pays for a stack, worked out as each of the ways to sell works it out.
    const sells = (id: string, qty: number): number => Math.max(Math.round(ITEMS[id].sellPrice * HALLMARK_SELL_MULT * (ITEMS[id].equip ? unmade : 1)) * qty, consignmentValue(ITEMS[id].sellPrice, qty));
    const poorest = (id: string): number => (isGraded(id) ? Math.min(...gradesOf(id).map((_, i) => ITEMS[gradedItemId(id, i)]?.sellPrice ?? Infinity)) : ITEMS[id].sellPrice);
    const cheapest = new Map(PLAIN.map((i) => [i.id, poorest(i.id)]));
    let pairs = 0, worst = Infinity;
    PLAIN.forEach((what, w) => {
      // Every item is made, each of some sixty others, another sixty each time.
      for (let i = w % 41; i < PLAIN.length; i += Math.max(1, Math.floor(PLAIN.length / 60))) {
        if (PLAIN[i].id === what.id) continue;
        const n = 1 + ((w + i) % 10), qty = 1 + ((w * 7 + i) % 50), made: MadeDef = { what: what.id, n, uses: [[PLAIN[i].id, qty]], hours: 1 };
        const paid = priceOf(made) + cheapest.get(PLAIN[i].id)! * qty;
        for (const fine of [false, true]) { const got = madeGoods(what.id, n, fine); const back = sells(got[0], got[1]); worst = Math.min(worst, paid / back); }
        pairs++;
      }
    });
    expect(pairs).toBeGreaterThan(10_000);
    // To the last figure a number of such a size holds: the dearest things sell for more stones than can be counted one by one.
    expect(worst).toBeGreaterThan(1 - 1e-12);
    expect(worst).toBeLessThan(1.01);
  });

  it('comes out better the better they are known, as a grade more or as one more', () => {
    expect(madeGoods('iron_sword', 2, true)).toEqual(['iron_sword_fine', 2]);
    expect(ITEMS.iron_sword_fine.baseId).toBe('iron_sword');
    expect(madeGoods('spirit_grass', 2, true)).toEqual(['spirit_grass', 3]);
    const pill = PLAIN.find((i) => i.pill && isGraded(i.id))!.id;
    expect(madeGoods(pill, 1, true)).toEqual([`${pill}_high`, 1]);
    const fine = (bond: number): number => {
      let n = 0;
      for (let i = 0; i < 1500; i++) { Object.assign(s().bank, { spirit_rice: 5 }); placeOrder(g, SMITH, RICE, bond); n += s().kept.world.orders[0].fine ? 1 : 0; s().kept.world.orders = []; }
      return n / 1500;
    };
    s().spiritStones = 1e9;
    const [low, high] = [fine(0), fine(5)];
    expect(Math.abs(low - FINE_CHANCE[0])).toBeLessThan(0.03);
    expect(Math.abs(high - FINE_CHANCE[5])).toBeLessThan(0.05);
  });

  it('is settled when it is ordered: a save opened again fetches the same, and the next life still has it', () => {
    placeOrder(g, SMITH, SWORD, 5);
    s().kept.world.orders[0].fine = true;
    const kept = structuredClone(s().kept.world.orders);
    const again = deserialize(serialize(s()))!;
    expect(again.kept.world.orders).toEqual(kept);
    wait(6);
    expect(takeOrders(g, SMITH)).toEqual([{ itemId: 'iron_sword_fine', qty: 1, fine: true }]);
    s().kept.world.orders = kept;
    endLife(g, 'oldAge');
    // Finished in the meantime, so that its stones and materials cannot be taken back in another life. Better than asked, it stays better.
    const next = rebirthState(s())!;
    expect(next.kept.world.orders).toEqual(kept.map((o) => ({ ...o, since: 0, hours: 1 })));
    expect(canTakeBack(next, SMITH, SWORD)).toBe(false);
  });

  it('keeps what the game does not know, and gives the rest', () => {
    s().kept.world.orders.push({ maker: SMITH, what: 'gone_thing', n: 1, since: 0, hours: 1, fine: false }, { maker: SMITH, what: 'spirit_grass', n: 2, since: 0, hours: 1, fine: false });
    wait(2);
    expect(takeOrders(g, SMITH)).toEqual([{ itemId: 'spirit_grass', qty: 2, fine: false }]);
    expect(s().kept.world.orders.map((o) => o.what)).toEqual(['gone_thing']);
  });
});
