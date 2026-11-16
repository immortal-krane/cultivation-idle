import { describe, expect, it } from 'vitest';
import { reconcile } from '../platform/settings';
import { DUEL_CONCEDE_AT, simulateDuel, statsAtProgress } from './systems/rivals';

// Duels you can watch (roadmap stage 43, release 3): the replay is the bout the engine rolled,
// and keeping its blows changes nothing about how it ends.

const me = statsAtProgress(3.4, 0.7, 'fire', 'physical', 'earth');
const them = statsAtProgress(3.5, 0.6, 'water', 'qi', 'earth');

describe('a recorded duel', () => {
  it('ends exactly as the same duel unrecorded, and leaves the dice where it found them', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const a = { seed };
      const b = { seed };
      const plain = simulateDuel(a, me, them, 50);
      const kept = simulateDuel(b, me, them, 50, true);
      expect(kept.won).toBe(plain.won);
      expect(kept.playerHpPct).toBe(plain.playerHpPct);
      expect(kept.seconds).toBe(plain.seconds);
      expect(b.seed).toBe(a.seed);
      expect(plain.blows).toBeUndefined();
    }
  });

  it('keeps every blow in order, ending where the result says', () => {
    const r = simulateDuel({ seed: 7 }, me, them, 50, true);
    const blows = r.blows!;
    expect(blows.length).toBeGreaterThan(0);
    for (let i = 1; i < blows.length; i++) expect(blows[i].t).toBeGreaterThanOrEqual(blows[i - 1].t);
    const last = blows.at(-1)!;
    expect(last.youPct).toBeCloseTo(r.playerHpPct);
    expect(last.themPct).toBeCloseTo(r.rivalHpPct);
    // Somebody conceded, or the clock ran out.
    expect(Math.min(last.youPct, last.themPct) <= DUEL_CONCEDE_AT || r.seconds >= 89.9).toBe(true);
    expect(blows.every((b) => b.dmg >= 0 && (b.dmg > 0 || !b.crit))).toBe(true);
  });
});

describe('the duel playback choice', () => {
  it('is Fast by default and falls back to Fast from a value it does not know', () => {
    expect(reconcile(null).duelPlayback).toBe('fast');
    expect(reconcile({ duelPlayback: 'slow' as never }).duelPlayback).toBe('fast');
    expect(reconcile({ duelPlayback: 'watch' }).duelPlayback).toBe('watch');
  });
});
