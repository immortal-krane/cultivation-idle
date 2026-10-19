import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { BREAKTHROUGH_PER_TRY, BREAKTHROUGH_TRY_CAP, breakthroughChance, failedTries } from './systems/cultivation';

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

describe('earlier attempts', () => {
  it('each failed try at the same threshold adds to the next, to a ceiling', () => {
    const g = game();
    const base = breakthroughChance(g, []).chance;
    g.state.player.breakthroughLog = [tryAt(1, 'success'), tryAt(2, 'failed'), tryAt(2, 'failed')];
    expect(failedTries(g.state, 2)).toBe(2);
    expect(breakthroughChance(g, []).chance).toBeCloseTo(base + 2 * BREAKTHROUGH_PER_TRY, 5);
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(2, 'failed'));
    expect(breakthroughChance(g, []).parts.find((p) => p.label.startsWith('Earlier attempts'))!.value).toBe(BREAKTHROUGH_TRY_CAP);
  });

  it('counts only tries at this threshold since the last time you broke through', () => {
    const g = game();
    g.state.player.breakthroughLog = [tryAt(2, 'failed'), tryAt(2, 'success'), tryAt(3, 'failed')];
    expect(failedTries(g.state, 2)).toBe(0);
    expect(failedTries(g.state, 3)).toBe(1);
  });
});
