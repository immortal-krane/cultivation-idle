// A ground to sit at: its minutes, its one deepening on a real day, what it gives and what it does not lose.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import type { GroundDef } from '../../../data/steamWorks';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState, type GameState } from '../../state';
import { endLife, rebirthState } from '../legacy';
import { deeperWhy, deepenedToday, depthOf, groundOf, leftToSit, sitDown, understand } from './ground';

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

const DAY = 86_400_000;
const depth = (name: string, minutes: number, topic?: string) => ({ name, hint: `${name} waits.`, minutes, says: `${name} is told.`, ...(topic && { topic }) });
const STONE: GroundDef<never> = { id: 'redDust:yard.stone', place: 'redDust:yard', name: 'The stone', dao: 'sword', kind: 'sword', says: 'A stone.', depths: [depth('Edge', 5, 'redDust:edge'), depth('Weight', 10), depth('Rust', 2), depth('Hand', 2)] };
const POND: GroundDef<never> = { ...STONE, id: 'redDust:yard.pond', dao: 'water' };
const wait = (min: number): void => { s().time.worldSec += min * 60; };
const sat = (def: GroundDef<never>, min = 30) => { sitDown(g, def.id, def, true); wait(min); return understand(g, def.id, def, true); };
const sword = (): number => { const d = s().daos.sword; return d.level * 100 + d.percent + d.banked; };

describe('a ground', () => {
  it('takes its minutes, and gives up what it holds once', () => {
    expect(leftToSit(s(), STONE.id, STONE)).toBe(-1);
    expect(understand(g, STONE.id, STONE, true)).toBeNull();
    expect(sitDown(g, STONE.id, STONE, true)).toBe(true);
    wait(4);
    expect(leftToSit(s(), STONE.id, STONE)).toBe(60);
    expect(understand(g, STONE.id, STONE, true)).toBeNull();
    // Whoever got up and sits down again goes on from there.
    expect(sitDown(g, STONE.id, STONE, true)).toBe(true);
    wait(1);
    expect(understand(g, STONE.id, STONE, true)).toMatchObject({ depth: 1, says: 'Edge is told.' });
    expect(s().kept.world.topics).toEqual(['redDust:edge']);
    expect(understand(g, STONE.id, STONE, true)).toBeNull();
    expect(groundOf(s(), STONE.id)).toEqual({ depth: 1, since: 0 });
  });

  it('goes one depth deeper on a real day, over all grounds, whatever the clock is set to', () => {
    expect(sat(STONE)).not.toBeNull();
    s().time.worldSec += 1440 * 5;
    for (const def of [STONE, POND]) { expect(sitDown(g, def.id, def, true)).toBe(false); expect(sat(def)).toBeNull(); }
    now -= DAY;
    expect(deepenedToday(s())).toBe(true);
    now += 2 * DAY;
    expect(sat(POND)).toMatchObject({ depth: 1 });
  });

  it('waits for what the next depth asks, both to sit down and to understand', () => {
    expect(deeperWhy(s(), STONE.id, STONE, false)).toBe('Edge waits.');
    expect(sitDown(g, STONE.id, STONE, false)).toBe(false);
    sitDown(g, STONE.id, STONE, true); wait(30);
    expect(understand(g, STONE.id, STONE, false)).toBeNull();
    expect(understand(g, STONE.id, STONE, true)).not.toBeNull();
  });

  it('is sat at one at a time', () => {
    sitDown(g, STONE.id, STONE, true); wait(30);
    sitDown(g, POND.id, POND, true);
    expect(leftToSit(s(), STONE.id, STONE)).toBe(-1);
    expect(leftToSit(s(), POND.id, POND)).toBe(300);
  });

  it('gives a tenth of a level at every second depth, once ever, and in no other town again', () => {
    const at: number[] = [sword()];
    for (let i = 0; i < 4; i++) { sat(STONE); at.push(sword()); now += DAY; }
    expect(depthOf(s(), STONE.id, STONE)).toBe(4);
    expect([at[1] === at[0], at[2] > at[1], at[3] === at[2], at[4] > at[3]]).toEqual([true, true, true, true]);
    expect(deeperWhy(s(), STONE.id, STONE, true)).toContain('all there is');
    const had = sword();
    for (let i = 0; i < 2; i++) { sitDown(g, 'redDust:room.a.hall.stone', STONE, true); wait(30); expect(understand(g, 'redDust:room.a.hall.stone', STONE, true)).toMatchObject({ depth: i + 1 }); now += DAY; }
    expect(sword()).toBe(had);
  });

  it('stays understood in the next life, and teaches nobody in a ranked season', () => {
    sat(STONE);
    endLife(g, 'oldAge');
    g.state = rebirthState(s())!;
    expect(depthOf(s(), STONE.id, STONE)).toBe(1);
    now += DAY;
    s().legacy.seasonal = true;
    expect(sitDown(g, STONE.id, STONE, true)).toBe(false);
    expect(groundOf(s(), STONE.id).since).toBe(0);
  });
});
