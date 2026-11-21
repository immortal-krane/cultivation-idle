import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { TRIAL_BOND_REALMS } from '../data/trials';
import { createInitialState } from './state';
import { bondsSummary } from './systems/natal';

// CannonVulcan, 2026-11-20: how many natal treasures can I bind, and what gives more?

describe('the natal treasures this life holds', () => {
  it('says how many are bound of how many, and which trials open more', () => {
    const s = createInitialState(5, 0);
    expect(bondsSummary(s)).toEqual({ bound: 0, open: 1, more: TRIAL_BOND_REALMS });
    expect(TRIAL_BOND_REALMS.map((r) => REALMS[r].name)).toEqual(['Spirit Severing', 'Earth Immortal']);
    s.trials.done.push(1, 2, 3, 4);
    // Other trials open nothing more.
    expect(bondsSummary(s).open).toBe(1);
    s.trials.done.push(TRIAL_BOND_REALMS[0]);
    s.natal = { itemId: 'iron_sword', realm: 0 };
    expect(bondsSummary(s)).toEqual({ bound: 1, open: 2, more: [TRIAL_BOND_REALMS[1]] });
  });
});
