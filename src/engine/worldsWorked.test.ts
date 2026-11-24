import { describe, expect, it } from 'vitest';
import { DAOS } from '../data/daos';
import { createInitialState } from './state';
import { worldWork } from './systems/worldGrowth';

// The 3,000 worlds' "Worked on" filter (a player, 2026-11-21): read from what the save already holds.

describe('a world worked on', () => {
  it('no record, or an empty one, is only opened', () => {
    const s = createInitialState(1, 0);
    expect(worldWork(s, 'fire').worked).toBe(false);
    s.legacy.worlds.fire = { stage: 0, progressSec: 0, paid: false, region: 'x' };
    expect(worldWork(s, 'fire').worked).toBe(false);
  });

  it('a step grown, tending begun, an offering made or a steward is worked on', () => {
    const s = createInitialState(1, 0);
    // Real world keys: two great Daos and two small worlds (only canonical keys hold a record, bug
    // sprint 2026-11-24, finding 42).
    const [a, b] = Object.keys(DAOS);
    const [c, d] = ['s0', 's1'];
    s.legacy.worlds[a] = { stage: 2, progressSec: 0, paid: false, region: 'x' };
    s.legacy.worlds[b] = { stage: 0, progressSec: 30, paid: false, region: 'x' };
    s.legacy.worlds[c] = { stage: 0, progressSec: 0, paid: true, region: 'x' };
    s.legacy.worlds[d] = { stage: 0, progressSec: 0, paid: false, region: 'x', steward: 4 };
    for (const k of [a, b, c, d]) expect(worldWork(s, k).worked).toBe(true);
    expect(worldWork(s, a).stage).toBe(2);
  });
});
