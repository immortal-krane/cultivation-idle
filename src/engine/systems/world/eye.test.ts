// Telling one thing from another: three lots a day, the order they come in, and the three ranks.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import { EYE_AT, LOTS_A_DAY, type EyeDef } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState, type GameState } from '../../state';
import { eyeOf, eyeWhy, lotNow, lotsLeft, tellLot } from './eye';
import { repairWorld } from './state';

let now = 0;
let g: Game;
const s = (): GameState => g.state;
beforeEach(() => {
  now = Date.UTC(2026, 9, 6, 12);
  setClock(() => now);
  g = new Game(createInitialState(7, now), 'world-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  s().time.worldSec = 1440 * 10;
});
afterEach(() => { g.dispose(); setClock(null); });

const lots = Array.from({ length: 8 }, (_, i) => ({ id: `lot${i}`, says: `Lot ${i}.`, right: i % 2 ? 'good' : 'bad', why: `Because ${i}.` }));
const FISH: EyeDef = { id: 'redDust:yard.fish', place: 'redDust:yard', name: 'The fish', says: 'Fish.', answers: [{ id: 'good', label: 'Fresh' }, { id: 'bad', label: 'Old' }], lots, ranks: ['One', 'Two', 'Three'], gives: [{ topic: 'redDust:fish' }, { karma: 1 }] };
const K = FISH.id;
const nextDay = (): void => { s().time.worldSec += WALK_DAY_SEC; };
const tell = (right = true, key = K) => { const lot = lotNow(s(), key, FISH)!; return tellLot(g, key, FISH, lot.id, right ? lot.right : lot.right === 'good' ? 'bad' : 'good'); };

describe('an eye', () => {
  it('keeps the day only of what was looked at today, for there is a row for every house of a kind in every town', () => {
    tell(); tell(); tell(true, 'redDust:other.fish');
    nextDay();
    tell(true, 'redDust:other.fish');
    expect(s().kept.world.eyes).toEqual({ [K]: { right: 2, seen: 2 }, 'redDust:other.fish': { right: 2, seen: 2, day: 11, today: 1 } });
    expect(repairWorld(JSON.parse(JSON.stringify(s().kept.world)), s().time.worldSec)).toEqual(s().kept.world);
    expect([lotsLeft(s(), K), eyeOf(s(), K).right]).toEqual([LOTS_A_DAY, 2]);
  });

  it('has three lots a day, and tells why whether it was right or wrong', () => {
    expect(tell(true)).toMatchObject({ right: true, rank: 0 });
    expect(tell(false)).toMatchObject({ right: false, why: expect.stringContaining('Because') });
    tell();
    expect([lotsLeft(s(), K), lotNow(s(), K, FISH), eyeOf(s(), K).seen]).toEqual([0, null, LOTS_A_DAY]);
    expect(eyeWhy(s(), K, FISH)).toContain('one day');
    expect(tellLot(g, K, FISH, 'lot0', 'good')).toBeNull();
    nextDay();
    expect(lotsLeft(s(), K)).toBe(LOTS_A_DAY);
  });

  it('shows the same lot however often it is asked, and takes one answer to it', () => {
    const lot = lotNow(s(), K, FISH)!;
    nextDay();
    expect(lotNow(s(), K, FISH)).toBe(lot);
    expect(tellLot(g, K, FISH, lot.id, 'none')).toBeNull();
    expect(tellLot(g, K, FISH, lot.id, lot.right)).not.toBeNull();
    expect(tellLot(g, K, FISH, lot.id, lot.right)).toBeNull();
    expect(eyeOf(s(), K)).toMatchObject({ right: 1, seen: 1 });
  });

  it('brings no lot back before all the others have been seen', () => {
    const seen: string[] = [];
    for (let i = 0; i < 24; i++) { seen.push(lotNow(s(), K, FISH)!.id); tell(false); if (!lotsLeft(s(), K)) nextDay(); }
    expect(new Set(seen.slice(0, 8)).size).toBe(8);
    expect(seen.slice(8, 16)).toEqual(seen.slice(0, 8));
  });

  it('gives at each rank once, and not again in another town', () => {
    const ranks: number[] = [];
    while (eyeOf(s(), K).right < EYE_AT[2]) { const t = tell()!; if (t.rank) ranks.push(eyeOf(s(), K).right); if (!lotsLeft(s(), K)) nextDay(); }
    expect(ranks).toEqual(EYE_AT);
    expect(s().kept.world.topics).toEqual(['redDust:fish']);
    const karma = s().player.karma;
    const other = 'redDust:room.a.shop.fish';
    for (let i = 0; i < 12; i++) { tell(true, other); if (!lotsLeft(s(), other)) nextDay(); }
    expect(eyeOf(s(), other).right).toBe(12);
    expect(s().player.karma).toBe(karma);
  });

  it('is closed in a ranked season', () => {
    s().legacy.seasonal = true;
    expect(lotNow(s(), K, FISH)).toBeNull();
  });
});
