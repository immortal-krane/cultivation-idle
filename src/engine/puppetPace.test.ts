import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { actionsForSkill } from '../data/skills';
import { effectiveInterval } from './systems/skills';

// Puppets and apprentices make no quality, so they keep the Steady pace whatever craft speed you set.
describe('a puppet or apprentice at work', () => {
  it('keeps the Steady pace whatever craft speed you chose', () => {
    const g = new Game(createInitialState(5, 0), 'test');
    g.state.created = true;
    const def = actionsForSkill('alchemy')[0];
    g.state.crafting.fireMode = 'steady';
    const steady = effectiveInterval(g, def);
    expect(effectiveInterval(g, def, true)).toBe(steady);
    for (const mode of ['gentle', 'fierce'] as const) {
      g.state.crafting.fireMode = mode;
      expect(effectiveInterval(g, def, true), mode).toBe(steady);
      // Your own hands still feel it.
      expect(effectiveInterval(g, def), mode).not.toBe(steady);
    }
  });
});
