import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { computeTotals } from './modifiers';
import { createInitialState } from './state';

// Game.mods() keeps the modifier totals until something calls invalidate(). A bonus that arrives
// without one is not felt until some unrelated command clears the cache: the minor acupoints did
// this, and the pacing bot's early game only kept its shape while they were missing.
describe('the cached modifier totals', () => {
  it('match a fresh count every second of a new cultivator meditating', () => {
    const g = new Game(createInitialState(1, 0), 'test');
    g.createCharacter({
      name: 'Test',
      root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
      physique: null,
      luck: 50,
      manual: 'basicBreathing',
      path: 'jian',
    });
    g.finishOpening();
    g.meditate();
    let now = g.state.lastUpdate;
    const opened = () => g.state.circulation.opened.length;
    const before = opened();
    for (let sec = 0; sec < 20 * 60; sec++) {
      now += 1000;
      g.update(now);
      expect(g.mods(), `stale at ${sec} s`).toEqual(computeTotals(g.state));
    }
    expect(opened(), 'no acupoint opened, so this proved nothing').toBeGreaterThan(before);
  }, 20_000);
});
