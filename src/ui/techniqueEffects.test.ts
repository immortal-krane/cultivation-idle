import { describe, expect, it } from 'vitest';
import { TECHNIQUE_LIST, TECHNIQUES } from '../data/combat';
import type { TechniqueDef } from '../data/types';
import { damagePerSecond, damagePerSecondLine, masteryRateLine, techniqueEffects } from './techniqueEffects';

describe('what a technique card says it does', () => {
  it('every technique says something, in numbers that read', () => {
    for (const t of TECHNIQUE_LIST) {
      const lines = techniqueEffects(t);
      expect(lines.length, t.id).toBeGreaterThan(0);
      for (const line of lines) expect(line, t.id).not.toMatch(/undefined|NaN|\[object/);
    }
  });

  it('gives a strike and a stance their real numbers', () => {
    expect(techniqueEffects(TECHNIQUES.art_mountain_splitting)[0]).toBe('Strikes for 260% of your attack, as physical damage.');
    const stance = techniqueEffects(TECHNIQUES.art_blood_drinking).join(' ');
    expect(stance).toContain('20s');
    expect(stance).toMatch(/44/);
    expect(stance).toMatch(/36/);
  });

  it('grows with mastery', () => {
    expect(techniqueEffects(TECHNIQUES.art_mountain_splitting, 1.5)[0]).toContain('390%');
  });
});

describe('damage per second of cooldown on a card', () => {
  const art = (o: Partial<TechniqueDef>) => ({ ...TECHNIQUES.art_mountain_splitting, hits: undefined, damagePerResource: undefined, ...o }) as TechniqueDef;

  it('counts every strike and uses the mastered and the base cooldown', () => {
    const multi = art({ damageMult: 0.35, hits: 6, cooldownSec: 10 });
    const d = damagePerSecond(multi, 1.5, 0.8)!;
    expect(d.before).toBeCloseTo(21);
    expect(d.now).toBeCloseTo((0.35 * 6 * 1.5 * 100) / 8);
    expect(damagePerSecondLine(multi, 1.5, 0.8)).toBe('39% of your attack a second (21% before mastery)');
  });

  it('keeps a finisher to its shown base and drops the line for a stance', () => {
    expect(damagePerSecond(art({ damageMult: 2, damagePerResource: 0.5, cooldownSec: 4 }))!.now).toBeCloseTo(50);
    expect(damagePerSecondLine(art({ damageMult: 2, cooldownSec: 4 }))).toBe('50% of your attack a second');
    expect(damagePerSecondLine(art({ damageMult: undefined }))).toBeNull();
  });
});

describe('mastery a second on a card', () => {
  it('gives the share of the next tier a second, the figure before mastery, and the time left', () => {
    const t = { ...TECHNIQUES.art_mountain_splitting, cooldownSec: 5 } as TechniqueDef;
    expect(masteryRateLine(t, 0, 0, 1)).toBe('Mastery: up to 0.5% a second toward Minor Success, at least 3m 20s of casting left.');
    expect(masteryRateLine(t, 40, 1, 1)).toContain('(0.18% before mastery)');
    expect(masteryRateLine(t, 1500, 4, 1)).toBeNull();
  });
});
