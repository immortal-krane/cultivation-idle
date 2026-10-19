import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { REALMS } from '../data/realms';
import { BREAKTHROUGH_PER_TRY, BREAKTHROUGH_TRY_CAP, breakthroughChance, failedTries, gradeOutlook } from './systems/cultivation';

// A failed breakthrough steadies the next try at the same threshold, to a ceiling, and passing it
// starts the count again (MJ58 at the Foundation wall, 28% with nothing to show for each try).

function game(): Game {
  const g = new Game(createInitialState(81, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = 1;
  return g;
}

const tryAt = (realm: number, outcome: 'success' | 'failed') => ({ realm, chance: 0.3, outcome, age: 20 });

const earlier = (g: Game) => breakthroughChance(g, []).parts.find((p) => p.label.startsWith('Earlier attempts'))?.value;

describe('earlier attempts', () => {
  it('each failed try at the same threshold adds to the next, to a ceiling', () => {
    const g = game();
    g.state.player.realm = 2; // toward Core Formation, which keeps the usual steadying
    const base = breakthroughChance(g, []).chance;
    g.state.player.breakthroughLog = [tryAt(2, 'success'), tryAt(3, 'failed'), tryAt(3, 'failed')];
    expect(failedTries(g.state, 3)).toBe(2);
    expect(breakthroughChance(g, []).chance).toBeCloseTo(base + 2 * BREAKTHROUGH_PER_TRY, 5);
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(3, 'failed'));
    expect(earlier(g)).toBe(BREAKTHROUGH_TRY_CAP);
  });

  // The pacing bot, three roots and no pill, began near 27% here and spent up to 110 minutes failing.
  it('the Foundation wall steadies faster, by its own numbers', () => {
    const g = game();
    const retry = REALMS[2].retry!;
    expect(retry.perTry).toBeGreaterThan(BREAKTHROUGH_PER_TRY);
    const base = breakthroughChance(g, []).chance;
    g.state.player.breakthroughLog = [tryAt(1, 'success'), tryAt(2, 'failed')];
    expect(breakthroughChance(g, []).chance).toBeCloseTo(base + retry.perTry, 5);
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(2, 'failed'));
    expect(earlier(g)).toBe(retry.cap);
  });

  it('failing at Foundation never buys a better foundation', () => {
    const g = game();
    const first = gradeOutlook(g.state, breakthroughChance(g, []).chance)!;
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(2, 'failed'));
    const preview = breakthroughChance(g, []);
    expect(preview.steadied).toBeGreaterThan(0.5);
    const after = gradeOutlook(g.state, preview.chance, preview.steadied)!;
    expect([after.likely, after.best]).toEqual([first.likely, first.best]);
  });

  it('what the tries steadied is measured below the ceiling, not past it', () => {
    const g = game();
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(2, 'failed'));
    g.state.player.daoHeart = 100; // pushes the raw chance past 95%
    const without = (() => {
      const h = game();
      h.state.player.daoHeart = 100;
      return breakthroughChance(h, []).chance;
    })();
    const preview = breakthroughChance(g, []);
    expect(preview.chance).toBe(0.95);
    expect(preview.chance - preview.steadied).toBeCloseTo(without, 5);
  });

  it('counts only tries at this threshold since the last time you broke through', () => {
    const g = game();
    g.state.player.breakthroughLog = [tryAt(2, 'failed'), tryAt(2, 'success'), tryAt(3, 'failed')];
    expect(failedTries(g.state, 2)).toBe(0);
    expect(failedTries(g.state, 3)).toBe(1);
  });
});
