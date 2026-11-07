import { describe, expect, it } from 'vitest';
import { TECHNIQUE_LIST, TECHNIQUES } from '../data/combat';
import { techniqueEffects } from './techniqueEffects';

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
    expect(stance).toMatch(/22/);
    expect(stance).toMatch(/18/);
  });

  it('grows with mastery', () => {
    expect(techniqueEffects(TECHNIQUES.art_mountain_splitting, 1.5)[0]).toContain('390%');
  });
});
