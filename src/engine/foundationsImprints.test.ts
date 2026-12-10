import { describe, expect, it } from 'vitest';
import { PERK_BY_ID, perkCost } from '../data/legacy';
import { createInitialState } from './state';
import { nextRankPreview, pathCost } from './systems/imprintPath';

// The imprint tree in the player's own numbers (the Foundations audit, 8 Dec 2026).

describe('the imprint tree, in your own numbers', () => {
  it('says what the next rank changes, and how much sooner the next realm comes', () => {
    const s = createInitialState(3, 0);
    s.action = { type: 'meditate' } as typeof s.action;
    const before = JSON.stringify(s.legacy.perks);
    const preview = nextRankPreview(s, 'cultivationMemory')!;
    expect(preview.rank).toBe(1);
    const c = preview.changes.find((x) => x.key === 'cultivationPct')!;
    expect(c.next - c.now).toBeGreaterThan(0);
    expect(preview.sooner?.seconds).toBeGreaterThan(0);
    // A read only: the save is not touched.
    expect(JSON.stringify(s.legacy.perks)).toBe(before);
    // A node without stats per rank, or one mastered, has nothing to show.
    expect(nextRankPreview(s, 'rememberedManuals')).toBeNull();
    s.legacy.perks.cultivationMemory = PERK_BY_ID.cultivationMemory.maxRank;
    expect(nextRankPreview(s, 'cultivationMemory')).toBeNull();
  });

  it('prices the whole way to a node: every node not yet engraved', () => {
    const s = createInitialState(3, 0);
    s.legacy.imprints = 20;
    const want = ['cultivationMemory', 'steadyBase', 'deepDantian'].reduce((sum, p) => sum + perkCost(PERK_BY_ID[p], 0), 0);
    expect(pathCost(s, 'deepDantian')).toEqual({ nodes: 3, imprints: want, held: 20, short: want - 20 });
    // With the first node engraved, the way is shorter by it.
    s.legacy.perks.cultivationMemory = 1;
    expect(pathCost(s, 'deepDantian')?.nodes).toBe(2);
    expect(pathCost(s, 'cultivationMemory')).toBeNull();
  });
});
