// A partner cultivates faster while you sit together (rayquaza, 2026-11-25; built 2026-12-03).
import { describe, expect, it } from 'vitest';
import { COMPANIONS } from '../data/companions';
import { newSimGame } from './balance/sim';
import { companionProgress, isDualCultivating, TOGETHER_PACE } from './systems/companions';

describe('cultivating together', () => {
  it('moves a partner on by half again their own pace, and only while you meditate together', () => {
    const who = COMPANIONS.find((c) => c.kind !== 'rival')!;
    const sit = (dual: boolean) => {
      const g = newSimGame(5);
      g.state.companions.partner = who.id;
      g.state.companions.met = [who.id];
      g.state.companions.dualCultivation = dual;
      g.state.action = { type: 'meditate' };
      const before = companionProgress(g.state, who.id);
      expect(isDualCultivating(g.state)).toBe(dual);
      g.simulate(6 * 3600, 60, true);
      return { gained: companionProgress(g.state, who.id) - before, together: g.state.companions.together?.[who.id] ?? 0, g };
    };
    const alone = sit(false);
    const both = sit(true);
    expect(alone.together).toBe(0);
    expect(both.together).toBeGreaterThan(6 * 3600 * TOGETHER_PACE * 0.9);
    expect(both.gained).toBeGreaterThan(alone.gained);
  });
});
