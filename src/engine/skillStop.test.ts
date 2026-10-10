import { describe, expect, it } from 'vitest';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';

// A player's suggestion: when mining, farming or brewing runs out of what it needs, go back to
// meditating, instead of standing idle at a tenth of the cultivation until somebody notices.

describe('a skill that runs out', () => {
  it('goes back to meditation', () => {
    const game = newSimGame(3);
    const s = game.state;
    const brew = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level <= 1 && a.inputs.length > 0)!;
    for (const i of brew.inputs) s.bank[i.itemId] = 0;
    s.action = { type: 'skill', actionId: brew.id, progressSec: 0 };
    game.simulate(brew.intervalSec * 3, 0.5);
    expect(s.action?.type).toBe('meditate');
    expect(s.log.at(-1)?.text).toMatch(/return to meditation/);
  });
});
