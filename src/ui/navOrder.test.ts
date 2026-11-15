import { describe, expect, it } from 'vitest';
import { moveGroup, navGroupOrder } from './navOrder';

// The sidebar's groups in the order a player set (roadmap stage 40, Haru).

describe('sidebar order', () => {
  const groups = ['Cultivation', 'Combat', 'The World', 'Legacy'].map((title) => ({ title }));
  it('puts named groups first in that order, the rest after in their own', () => {
    expect(navGroupOrder(groups, ['Legacy', 'Combat']).map((g) => g.title)).toEqual(['Legacy', 'Combat', 'Cultivation', 'The World']);
    expect(navGroupOrder(groups, []).map((g) => g.title)).toEqual(['Cultivation', 'Combat', 'The World', 'Legacy']);
    // A group no longer there is ignored.
    expect(navGroupOrder(groups, ['Gone', 'The World']).map((g) => g.title)[0]).toBe('The World');
  });
  it('moves a group up or down, never past the ends', () => {
    expect(moveGroup(['A', 'B', 'C'], 2, -1)).toEqual(['A', 'C', 'B']);
    expect(moveGroup(['A', 'B', 'C'], 0, -1)).toEqual(['A', 'B', 'C']);
    expect(moveGroup(['A', 'B', 'C'], 0, 1)).toEqual(['B', 'A', 'C']);
  });
});
