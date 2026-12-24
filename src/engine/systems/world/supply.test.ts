import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import type { Goods } from '../../../data/steamWorks';
import { DAY_REAL_SEC } from '../../../data/time';
import { BOARD_SIZE, BOARD_WEEK_DAYS } from '../../../data/wilds';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { deserialize, serialize } from '../../save';
import { createInitialState, type GameState } from '../../state';
import { itemCount } from '../inventory';
import { orderPay, ordersLeft } from '../orders';
import { suppliedNow, supplyHouse, supplyPay, supplyRank, supplyWhy, timesSupplied, wantNow } from './supply';

const NOW = Date.UTC(2026, 9, 6, 12), LAND = 'willowmere', KEY = 'willowmere:teaHouse.larder';
const WANTS: Goods[] = [[['spirit_rice', 2]], [['spirit_grass', 3]], [['spirit_rice', 1], ['spirit_grass', 1]]];
let g: Game;
const s = (): GameState => g.state;
const week = (n = 1): void => { s().time.worldSec += n * BOARD_WEEK_DAYS * DAY_REAL_SEC; };
beforeEach(() => {
  setClock(() => NOW);
  g = new Game(createInitialState(7, NOW), 'supply-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  Object.assign(s().bank, { spirit_rice: 100, spirit_grass: 100 });
});
afterEach(() => { g.dispose(); setClock(null); });

describe('supplying a house', () => {
  it('takes this week’s goods once, pays what any delivery pays, and uses one of the land’s three', () => {
    const goods = WANTS[wantNow(s(), KEY, WANTS.length)], stones = s().spiritStones, bank = { ...s().bank }, left = ordersLeft(s(), LAND);
    expect(left).toBe(BOARD_SIZE);
    const done = supplyHouse(g, KEY, LAND, WANTS)!;
    expect(done).toEqual({ paid: orderPay({ id: 'x', land: LAND, wants: goods.map(([itemId, qty]) => ({ itemId, qty })) }), rank: 1, up: true });
    expect(done.paid).toBeGreaterThan(0);
    expect(s().spiritStones).toBe(stones + done.paid);
    for (const [id, n] of goods) expect(itemCount(s(), id)).toBe(bank[id] - n);
    expect(ordersLeft(s(), LAND)).toBe(BOARD_SIZE - 1);
    expect(supplyHouse(g, KEY, LAND, WANTS)).toBeNull();
    expect([timesSupplied(s(), KEY), s().spiritStones, suppliedNow(s(), KEY)]).toEqual([1, stones + done.paid, true]);
    week();
    expect(supplyWhy(s(), KEY, LAND, WANTS)).toBeNull();
  });

  it('gives no fourth request of a week, whichever house asks', () => {
    for (const k of ['a', 'b', 'c']) expect(supplyHouse(g, `${KEY}.${k}`, LAND, WANTS)).not.toBeNull();
    const stones = s().spiritStones;
    expect(supplyWhy(s(), KEY, LAND, WANTS)).toContain('this week');
    expect(supplyHouse(g, KEY, LAND, WANTS)).toBeNull();
    expect([s().spiritStones, timesSupplied(s(), KEY)]).toEqual([stones, 0]);
  });

  it('wants another thing each week, the same for everybody, and all of them in turn', () => {
    const other = createInitialState(99, NOW), seen: number[] = [];
    for (let i = 0; i < WANTS.length; i++) {
      other.time.worldSec = s().time.worldSec;
      expect(wantNow(other, KEY, WANTS.length)).toBe(wantNow(s(), KEY, WANTS.length));
      seen.push(wantNow(s(), KEY, WANTS.length));
      week();
    }
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });

  it('counts the times into a name of three ranks, and keeps the count in the save', () => {
    const ups: number[] = [];
    for (let i = 1; i <= 11; i++) { const done = supplyHouse(g, KEY, LAND, WANTS)!; expect(done, String(i)).not.toBeNull(); if (done.up) ups.push(i); week(); }
    expect(ups).toEqual([1, 4, 10]);
    expect([0, 1, 3, 4, 9, 10, 99].map(supplyRank)).toEqual([0, 1, 1, 2, 2, 3, 3]);
    expect(timesSupplied(deserialize(serialize(s()))!, KEY)).toBe(11);
  });

  it('takes nothing when something is missing, for a name that is none, and in a ranked season', () => {
    const none = (key: string, wants: Goods[], why: string): void => { const was = JSON.stringify([s().bank, s().spiritStones, s().kept.world.supply]); expect(supplyWhy(s(), key, LAND, wants)).toContain(why); expect(supplyHouse(g, key, LAND, wants)).toBeNull(); expect(JSON.stringify([s().bank, s().spiritStones, s().kept.world.supply])).toBe(was); };
    none(KEY, [[['spirit_rice', 200]]], 'no such order');
    none(KEY, [[['frost_orchid', 1]]], '');
    none('constructor', WANTS, 'nothing here');
    none(KEY, [], 'nothing here');
    s().legacy.seasonal = true;
    none(KEY, WANTS, 'Ranked Ascent');
    expect(supplyPay(LAND, [[['toString', 1]]] as unknown as Goods)).toBe(0);
  });
});
