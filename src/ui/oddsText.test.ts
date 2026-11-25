import { describe, expect, it } from 'vitest';
import { Game } from '../engine/game';
import { createInitialState } from '../engine/state';
import { breakthroughChance } from '../engine/systems/cultivation';
import { capLine, chancePct, pillCapNote, simulatedOdds } from './oddsText';

function game(): Game {
  const g = new Game(createInitialState(81, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = 2;
  return g;
}

describe('capLine', () => {
  it('says how a total above the cap becomes the final chance', () => {
    expect(capLine({ raw: 1.08, chance: 0.95, cap: 0.95 })).toBe('108% before cap · 95% final chance');
  });
  it('says nothing just under the cap, or exactly at it', () => {
    expect(capLine({ raw: 0.94, chance: 0.94, cap: 0.95 })).toBeNull();
    expect(capLine({ raw: 0.95, chance: 0.95, cap: 0.95 })).toBeNull();
  });
  it('names the floor when the total is below it', () => {
    expect(capLine({ raw: -0.2, chance: 0.01, cap: 0.95 })).toBe('-20% before floor · 1% final chance');
  });
  it('comes from the real preview, with the realm cap', () => {
    const g = game();
    g.state.player.daoHeart = 100000; // push the total far over
    const p = breakthroughChance(g, []);
    expect(p.raw).toBeGreaterThan(p.cap);
    expect(p.chance).toBe(p.cap);
    expect(capLine(p)).toContain('before cap');
    expect(breakthroughChance(g, []).raw).toBe(p.raw); // previews are repeatable
  });
});

describe('pillCapNote', () => {
  it('flags a pill that adds nothing at the cap', () => {
    expect(pillCapNote(0.1, 0.95, 0.95, 0.95)).toBe('+0 points now: already at the 95% cap');
  });
  it('flags a pill that only partly counts', () => {
    expect(pillCapNote(0.1, 0.95, 0.92, 0.95)).toBe('+3 points now: the 95% cap');
  });
  it('is quiet when the pill adds all it says (just under the cap)', () => {
    expect(pillCapNote(0.1, 0.94, 0.84, 0.95)).toBeNull();
    expect(pillCapNote(0.1, 0.95, 0.85, 0.95)).toBeNull();
  });
});

describe('simulatedOdds', () => {
  it('never rounds a simulation to a guarantee', () => {
    expect(simulatedOdds(399 / 400)).toBe('99.75%');
    expect(simulatedOdds(1 / 400)).toBe('0.25%');
  });
  it('says what was measured at the ends', () => {
    expect(simulatedOdds(1)).toBe('Survived all 400 simulations');
    expect(simulatedOdds(0)).toBe('Survived none of 400 simulations');
  });
  it('rounds the middle to whole percents', () => {
    expect(simulatedOdds(0.5)).toBe('50%');
    expect(simulatedOdds(0.8125)).toBe('81%');
  });
});

describe('chancePct: a chance never reads as certain or impossible unless it is', () => {
  it('keeps the ends honest and the middle whole', () => {
    expect(chancePct(0)).toBe('0%');
    expect(chancePct(1)).toBe('100%');
    expect(chancePct(0.996)).toBe('99.6%');
    expect(chancePct(0.9999)).toBe('99.9%');
    expect(chancePct(0.004)).toBe('0.4%');
    expect(chancePct(0.0004)).toBe('under 0.1%');
    expect(chancePct(0.5)).toBe('50%');
    expect(chancePct(0.994)).toBe('99%');
    expect(chancePct(0.005)).toBe('1%');
  });
});
