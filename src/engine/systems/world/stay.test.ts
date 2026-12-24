// Rooms to let: the price paid once, a whole day of it, and the sleep that is the bed's own.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import { BED_PRICE, MORNING_HOUR } from '../../../data/steamCrafts';
import type { RoomDef } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { deserialize, serialize } from '../../save';
import { createInitialState, type GameState } from '../../state';
import { playerStats } from '../../stats';
import { endLife, rebirthState } from '../legacy';
import { hasRoom, hireRoom, hireWhy, sleepInRoom, stayNow } from './stay';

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

const INN = 'redDust:yard.inn';
const PLAIN: RoomDef<never> = { id: 'plain', name: 'A bed', says: 'A bed.', price: 1 }, BEST: RoomDef<never> = { id: 'best', name: 'The upper room', says: 'Quiet.', price: 8, quiet: true };

describe('a room', () => {
  it('is paid once, and stands open for a whole day', () => {
    s().spiritStones = 100;
    expect(hireRoom(g, INN, BEST, true)).toBe(true);
    expect(hireRoom(g, INN, BEST, true)).toBe(false);
    expect(s().spiritStones).toBe(100 - 8 * BED_PRICE);
    s().time.worldSec += WALK_DAY_SEC - 1;
    expect(hasRoom(s(), INN, 'best')).toBe(true);
    s().time.worldSec += 1;
    expect(hasRoom(s(), INN, 'best')).toBe(false);
    expect(sleepInRoom(g, INN, 'best')).toBeNull();
  });

  it('is slept in for nothing more, with the bed’s own rest and refusals, and makes nobody a house', () => {
    s().spiritStones = BED_PRICE;
    expect(sleepInRoom(g, INN, 'plain')).toBeNull();
    hireRoom(g, INN, PLAIN, true);
    s().player.hp = 1;
    expect(sleepInRoom(g, INN, 'plain')).toEqual({ hour: MORNING_HOUR });
    expect(s().player.hp).toBe(playerStats(s(), g.mods()).maxHp);
    expect([s().spiritStones, s().kept.house]).toEqual([0, false]);
    expect(sleepInRoom(g, INN, 'best')).toBeNull();
    expect(sleepInRoom(g, 'redDust:other.inn', 'plain')).toBeNull();
    s().combat = {} as GameState['combat'];
    expect([sleepInRoom(g, INN, 'plain'), s().kept.house]).toEqual([null, false]);
    s().combat = null;
  });

  it('is refused to whoever cannot pay or may not have it, and takes nothing then', () => {
    s().spiritStones = BED_PRICE;
    expect(hireWhy(s(), INN, BEST, true)).toContain(`${8 * BED_PRICE} spirit stones`);
    expect([hireRoom(g, INN, BEST, true), hireRoom(g, INN, PLAIN, false)]).toEqual([false, false]);
    s().legacy.seasonal = true;
    expect(hireRoom(g, INN, PLAIN, true)).toBe(false);
    expect([s().spiritStones, stayNow(s())]).toEqual([BED_PRICE, null]);
  });

  it('is one at a time, lasts through a save, and not into another life', () => {
    s().spiritStones = 1000;
    hireRoom(g, INN, PLAIN, true); hireRoom(g, INN, BEST, true);
    expect([hasRoom(s(), INN, 'plain'), hasRoom(s(), INN, 'best')]).toEqual([false, true]);
    expect(hasRoom(deserialize(serialize(s()))!, INN, 'best')).toBe(true);
    // Nobody was ever sold a longer one.
    s().kept.world.stay!.until += WALK_DAY_SEC;
    expect(stayNow(s())).toBeNull();
    s().kept.world.stay!.until -= WALK_DAY_SEC;
    endLife(g, 'oldAge');
    expect(stayNow(rebirthState(s())!)).toBeNull();
  });
});
