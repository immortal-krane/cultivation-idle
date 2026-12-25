import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { CUTS, ROUGH_STONES } from '../data/finds';
import { KINDNESS_DISCOUNT } from '../data/carry';
import { ITEMS } from '../data/items';
import { MERCHANT_LOTS, ORDER_MONTH_DAYS, ORDER_REALM } from '../data/merchants';
import { REGION_MAP_BY_ID } from '../data/map';
import { DAY_REAL_SEC } from '../data/time';
import { upgradeRaw } from '../engine/save';
import { createInitialState, type GameState } from '../engine/state';
import { lookSenseNeeded, roughStones } from '../engine/systems/finds';
import { allMerchants, merchantStock } from '../engine/systems/merchants';
import { spiritualSense } from '../engine/systems/sense';
import { orderFee, orderMaterials, orderPerDay } from '../engine/systems/standingOrder';

// The travelling merchants, the rough stones and the standing order, pressed as the client presses them.

const WHO = 'azureFoothills|merchant|5';
const speak = (id = WHO) => JSON.parse(steam.speak('towns', id)) as Came;
const answer = (button: string) => JSON.parse(steam.answer('towns', WHO, button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');

/** The first day of the world on which this many merchants stand in Cloudrest (or this one does). */
function dayWith(want: (here: string[]) => boolean): number {
  const s = createInitialState(5, 0);
  for (let d = 0; d < 400; d++) {
    s.time.worldSec = d * DAY_REAL_SEC + 5;
    if (want(allMerchants(s).filter((w) => w.here && w.town.id === 'cloudrest').map((w) => w.merchant.id))) return s.time.worldSec;
  }
  throw new Error('no such day');
}
const HU = dayWith((here) => here.includes('oldHu'));
const NOBODY = dayWith((here) => !here.length);

function open(at: number, change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 3;
  s.player.stage = 1;
  s.spiritStones = 1e6;
  s.merchants = {};
  s.time.worldSec = at;
  change(s);
  reopen(s);
}
function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const go = (page: Page | null, start: string) => answer(press(page, start).id).page!;
const hu = (s: GameState) => {
  const w = allMerchants(s).find((x) => x.merchant.id === 'oldHu')!;
  return merchantStock(s, w.merchant, w.visit);
};
/** Every page that can be shown without buying, cutting, holding or ordering, walked to the end. */
function walk(first: Page): Page[] {
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || /^(buy|cut|keep|fetch|place|resume|stop)\b/.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  return pages;
}
const check = (pages: Page[]) => {
  for (const p of pages) {
    expect(p.title).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(new Set(ids(p)).size, p.title).toBe(p.buttons.length);
    expect(ids(p).some((id) => id.startsWith('>')), p.title).toBe(false);
    expect(words(p)).not.toMatch(/undefined|NaN|\[object|—|\p{Extended_Pictographic}/u);
  }
};
const BAD = ['buy:oldHu:toString', 'buy:oldHu:', 'buy:toString:egg_cloudFox', 'buy', 'ware:oldHu:__proto__', 'cart:constructor', 'hold:oldHu:nothing', 'keep:grannyShen:egg_cloudFox', 'fetch:oldHu:egg_cloudFox', 'fetch:toString:', 'cut:', 'cut:cloudrest:NaN:0', 'cut:cloudrest:0:99', 'order:NaN', 'material:toString', 'place:spirit_grass', 'place:', 'resume', 'cancel', 'stop', 'nonsense', ''];

describe('the travelling merchants in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('sells what a merchant in town has laid out, at their price, once a visit', () => {
    open(HU);
    const home = speak().page!;
    // Whoever is not here is told of, with where they are.
    expect(home.notes.length + ids(home).filter((id) => id.startsWith('cart:')).length).toBe(3);
    const cart = go(home, 'cart:oldHu');
    const stock = hu(state());
    expect(ids(cart).filter((id) => id.startsWith('ware:'))).toEqual(stock.map((o) => `ware:oldHu:${o.itemId}`));
    expect(stock.length).toBeLessThanOrEqual(MERCHANT_LOTS);
    const ware = go(cart, 'ware:oldHu:');
    const before = state();
    const bought = answer(press(ware, 'buy:oldHu:').id);
    expect(bought.toast).toContain(ITEMS[stock[0].itemId].name);
    expect(state().spiritStones).toBe(before.spiritStones - stock[0].price);
    expect(state().bank[stock[0].itemId]).toBe((before.bank[stock[0].itemId] ?? 0) + stock[0].qty);
    expect(press(bought.page, `ware:oldHu:${stock[0].itemId}`).can).toBe(false);
    const after = state();
    answer(`buy:oldHu:${stock[0].itemId}`);
    expect(state().spiritStones).toBe(after.spiritStones);
    expect(state().bank).toEqual(after.bank);
    // Still theirs after the save.
    reopen(upgradeRaw(JSON.parse(steam.row('')), 'cloud'));
    answer(`buy:oldHu:${stock[0].itemId}`);
    expect(state().bank).toEqual(after.bank);
  });

  it('sells nothing that cannot be paid for, and takes a letter of introduction off one purchase', () => {
    open(HU, (s) => (s.spiritStones = 1));
    const id = hu(state())[0].itemId;
    expect(press(answer(`ware:oldHu:${id}`).page, 'buy:')).toMatchObject({ can: false, under: 'More than you have.' });
    answer(`buy:oldHu:${id}`);
    expect(state().spiritStones).toBe(1);
    open(HU, (s) => (s.legacy.carry = { life: {}, picks: {}, active: { kindness: { deed: { key: 'k', deed: 'caravan', who: 'Wu', place: 'Cloudrest' }, status: 'used', discount: true } } }));
    const [first, second] = hu(state());
    const cart = answer('cart:oldHu').page!;
    expect(cart.notes.join(' ')).toContain(`${KINDNESS_DISCOUNT * 100}% off your next purchase`);
    answer(`buy:oldHu:${first.itemId}`);
    expect(state().spiritStones).toBe(1e6 - first.price);
    expect(hu(state())[1].price).toBeGreaterThan(second.price);
    expect(answer('cart:oldHu').page!.notes.join(' ')).not.toContain('introduction');
  });

  it('says where each merchant is when none is here, and sells nothing from afar', () => {
    open(NOBODY, (s) => (s.finds.cut = roughStones(s).map((x) => x.id)));
    const home = speak().page!;
    expect(home.notes).toHaveLength(3);
    for (const n of home.notes) expect(n).toMatch(/is (on the road to .+, there in|in .+ for) .+\.$/);
    expect(ids(home)).toEqual([]);
    const before = state();
    for (const id of ['cart:oldHu', 'buy:oldHu:egg_cloudFox', 'keep:oldHu:egg_cloudFox']) answer(id);
    expect(state().bank).toEqual(before.bank);
    expect(state().spiritStones).toBe(before.spiritStones);
  });

  it('keeps the carts and the stones shut while the town has fallen, as the website’s market is', () => {
    open(HU, (s) => (s.invasion.fallen = { cloudrest: Date.now() + 3 * 3_600_000 }));
    const home = speak().page!;
    expect(home.notes[0]).toContain('has fallen to invaders');
    expect(ids(home)).toEqual([]);
    const before = state();
    answer(`buy:oldHu:${hu(before)[0].itemId}`);
    answer(`cut:${roughStones(before)[0].id}`);
    expect(state().spiritStones).toBe(before.spiritStones);
    expect(state().bank).toEqual(before.bank);
  });

  it('holds one thing for a returning customer after asking, and hands it over once from afar', () => {
    open(HU);
    const [first, second, third] = hu(state()).map((o) => o.itemId);
    expect(ids(answer(`ware:oldHu:${second}`).page!).some((id) => id.startsWith('hold'))).toBe(false);
    answer(`keep:oldHu:${second}`);
    expect(state().legacy.carry?.life.imp?.customer).toBeUndefined();
    open(HU, (s) => (s.legacy.perks.returningCustomer = 1));
    expect(ids(answer(`ware:oldHu:${second}`).page!).some((id) => id.startsWith('hold'))).toBe(false);
    answer(`buy:oldHu:${first}`);
    const price = hu(state())[1].price;
    const ask = go(answer(`ware:oldHu:${second}`).page, 'hold:');
    check([ask]);
    expect(ask.notes.join(' ')).toContain('stays the one for this life');
    expect(state().legacy.carry?.life.imp?.customer).toBeUndefined();
    expect(answer(press(ask, 'keep:').id).toast).toContain('aside for you');
    // One at a time.
    if (third) answer(`keep:oldHu:${third}`);
    const kept = upgradeRaw(JSON.parse(steam.row('')), 'cloud');
    expect(kept.legacy.carry?.life.imp?.customer?.hold?.itemId).toBe(second);
    // Their cart is on the road by then.
    kept.time.worldSec += 3 * DAY_REAL_SEC;
    reopen(kept);
    const before = state();
    const fetch = press(speak().page, 'fetch:oldHu:');
    answer(fetch.id);
    expect(state().spiritStones).toBe(before.spiritStones - price);
    const got = state().bank;
    expect(got[second]).toBe((before.bank[second] ?? 0) + 1);
    answer(fetch.id);
    expect(state().bank).toEqual(got);
    expect(state().spiritStones).toBe(before.spiritStones - price);
  });

  it('cuts a rough stone for its price and what is in it, once, and shows the inside only to a sense that reaches', () => {
    open(HU);
    const table = roughStones(state());
    expect(table).toHaveLength(ROUGH_STONES);
    const page = go(speak().page, 'stones');
    const before = state();
    const sees = spiritualSense(before) >= lookSenseNeeded(before);
    const cut = CUTS.find((c) => c.id === table[0].cut)!;
    expect(press(page, 'cut:').under).toMatch(/^(.+) Bought and cut for [\d,]+ spirit stones?\.$/);
    expect(press(page, 'cut:').under.split(' Bought')[0]).toBe(sees ? `Inside: ${cut.seen}.` : 'You cannot tell what is inside.');
    const done = answer(press(page, 'cut:').id);
    expect(done.toast).toContain(cut.found);
    const after = state().spiritStones;
    expect(after).toBe(before.spiritStones - table[0].price + Math.round(table[0].price * cut.mult));
    answer(`cut:${table[0].id}`);
    expect(state().spiritStones).toBe(after);
    expect(ids(answer('stones').page!).filter((id) => id.startsWith('cut:'))).toHaveLength(ROUGH_STONES - 1);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').finds.cut).toContain(table[0].id);
    open(HU, (s) => (s.spiritStones = 0));
    const poor = press(answer('stones').page, 'cut:');
    expect(poor.can).toBe(false);
    answer(poor.id);
    expect(state().finds.cut).toEqual([]);
    // A far stronger cultivator sees inside every one.
    open(HU, (s) => (s.player.realm = 12));
    expect(spiritualSense(state())).toBeGreaterThanOrEqual(lookSenseNeeded(state()));
    for (const b of answer('stones').page!.buttons.filter((x) => x.id.startsWith('cut:'))) expect(b.under).toMatch(/^Inside: /);
  });

  it('takes a standing order for a month’s stones, one at a time, and cancels only after asking', () => {
    open(HU);
    expect(ids(speak().page!)).not.toContain('order:0');
    open(HU, (s) => {
      s.player.realm = ORDER_REALM;
      s.spiritStones = 1e15;
    });
    const list = go(speak().page, 'order:0');
    const id = orderMaterials(state())[0].outputs[0].itemId;
    const page = answer(`material:${id}`).page!;
    expect(ids(list)).toContain(`material:${id}`);
    const before = state().spiritStones;
    const placed = answer(press(page, 'place:').id);
    expect(placed.toast).toContain('A standing order');
    expect(state().spiritStones).toBe(before - orderFee(id));
    const order = state().standingOrder!;
    // Another month is not paid for by pressing again.
    answer(`place:${id}`);
    expect(state().spiritStones).toBe(before - orderFee(id));
    expect(state().standingOrder).toEqual(order);
    expect(order.paidTo - order.deliveredTo).toBe(ORDER_MONTH_DAYS);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').standingOrder).toEqual(order);
    expect(placed.page!.sub).toContain(`${orderPerDay(id)}`);
    const ask = go(placed.page, 'cancel');
    expect(state().standingOrder!.ends).toBeUndefined();
    answer(press(ask, 'stop').id);
    expect(state().standingOrder).toEqual({ ...order, ends: true });
    expect(ids(answer('order:0').page!)).toEqual(['home']);
  });

  it('keeps a lapsed order while its month cannot be paid', () => {
    open(HU, (s) => {
      s.player.realm = ORDER_REALM;
      s.spiritStones = 1;
    });
    const id = orderMaterials(state())[0].outputs[0].itemId;
    const s = state();
    s.standingOrder = { itemId: id, paidTo: 1, deliveredTo: 1, lapsed: true };
    reopen(s);
    expect(press(answer('order:0').page, 'resume').can).toBe(false);
    answer('resume');
    expect(state().standingOrder).toMatchObject({ itemId: id, lapsed: true });
    const rich = state();
    rich.spiritStones = orderFee(id);
    reopen(rich);
    answer('resume');
    expect(state().spiritStones).toBe(0);
    expect(state().standingOrder!.lapsed).toBeUndefined();
  });

  it('answers a made-up press with a page and changes nothing', () => {
    for (const realm of [3, ORDER_REALM]) {
      open(HU, (s) => {
        s.player.realm = realm;
        s.legacy.perks.returningCustomer = 1;
      });
      const before = state();
      for (const id of BAD) expect(answer(id).page, id).not.toBeNull();
      const after = state();
      expect(after.bank).toEqual(before.bank);
      expect(after.spiritStones).toBe(before.spiritStones);
      expect(after.standingOrder).toEqual(before.standingOrder);
      expect(after.finds.cut).toEqual(before.finds.cut);
    }
  });

  it('has pages that fit the screen and say everything in letters, at every realm', () => {
    expect(REGION_MAP_BY_ID.azureFoothills).toBeDefined();
    let seen = 0;
    for (const realm of [1, 5, ORDER_REALM, 17, 30]) {
      for (const who of ['oldHu', 'grannyShen', 'masterLu']) {
        open(dayWith((here) => here.includes(who)), (s) => {
          s.player.realm = realm;
          s.spiritStones = 1e30;
          s.legacy.perks.returningCustomer = 1;
          s.merchants = { [who]: { visit: -1, bought: ['x'] } };
        });
        const pages = walk(speak().page!);
        check(pages);
        expect(pages.length).toBeGreaterThan(5);
        seen += pages.length;
      }
    }
    expect(seen).toBeGreaterThan(150);
  }, 300_000);
});
