import { describe, expect, it } from 'vitest';
import { RESONANCE_WINDOW, ROUTES, TOUCH_GRACE } from '../data/cycles';
import { Game } from './game';
import { createInitialState } from './state';
import { guideQi } from './systems/circulation';

// An easier Guide Qi on phones (the roadmap): a tap reaches the game a beat later than a key, so a
// touch has a little more of the window either side.

function pressAt(offset: number, touch: boolean): string {
  const g = new Game(createInitialState(2, 0), 'test');
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = { type: 'meditate' };
  g.state.circulation.opened = [...new Set(ROUTES.flatMap((r) => r.points))];
  const n = ROUTES.find((r) => r.id === g.state.circulation.route)!.points.length;
  g.state.circulation.lapProgress = (1 + offset) / n;
  g.state.circulation.guided = [];
  return guideQi(g, touch).result;
}

describe('guiding qi by touch', () => {
  it('a press just outside the window misses with a key and lands with a tap', () => {
    const off = RESONANCE_WINDOW + TOUCH_GRACE / 2;
    expect(pressAt(off, false)).toBe('miss');
    expect(pressAt(off, true)).toBe('resonance');
    expect(pressAt(RESONANCE_WINDOW + TOUCH_GRACE + 0.02, true)).toBe('miss');
  });
});
