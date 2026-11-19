import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../data/combat';
import { newSimGame } from './balance/sim';
import { practiceFight } from './practice';
import { serialize } from './save';
import { saveGearSet } from './systems/presets';

// Practice against a boss (a review, 2026-11-18): the fight fought again on a copy, by the ordinary
// rules, as you are or in a saved set, and nothing of it reaches the real game.

const first = REGIONS[0];
const weak = first.monsters[0];
const tough = Object.values(MONSTERS).sort((a, b) => b.hp - a.hp)[0].id;

describe('practice against a boss', () => {
  it('fights by the ordinary rules and changes nothing in the real game', () => {
    const game = newSimGame(7);
    const s = game.state;
    const before = serialize(s);
    const won = practiceFight(s, weak, null)!;
    expect(won.outcome).toBe('won');
    expect(won.foeLeft).toBe(0);
    expect(won.total).toBeGreaterThan(0);
    expect(won.damage[0].amount).toBeGreaterThanOrEqual(won.damage.at(-1)!.amount);
    // Nothing reached the real cultivator: not a kill, not a pill, not a stone.
    expect(serialize(s)).toBe(before);
  });

  it('a foe far beyond you beats you, and says how much of it was left', () => {
    const game = newSimGame(7);
    const lost = practiceFight(game.state, tough, null)!;
    expect(lost.outcome).toBe('lost');
    expect(lost.hpLeft).toBe(0);
    expect(lost.foeLeft).toBeGreaterThan(0.5);
  });

  it('the same set meets the same luck every time, and a saved set fights under its own name', () => {
    const game = newSimGame(7);
    const s = game.state;
    expect(saveGearSet(s, 0, 'Practice set')).toBe(true);
    const a = practiceFight(s, weak, 0)!;
    const b = practiceFight(s, weak, 0)!;
    expect(a.label).toBe('Practice set');
    expect(b).toEqual(a);
    expect(practiceFight(s, weak, 5)).toBeNull();
    expect(practiceFight(s, 'nobody', null)).toBeNull();
  });

  it('is quick enough to fight twice while the player waits', () => {
    const game = newSimGame(7);
    const start = performance.now();
    practiceFight(game.state, tough, null, 600);
    // A whole ten-minute fight, worst case: well under the time a player waits on a button.
    expect(performance.now() - start).toBeLessThan(4000);
  });
});
