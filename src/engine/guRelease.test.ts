import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { refineBlocker, used, capacity } from './systems/gu';

describe('Releasing a Gu', () => {
  it('frees its room at once, and a graded Gu frees its grade too', () => {
    const g = new Game(createInitialState(41, 0), 'test');
    g.state.player.realm = 0;
    g.state.skills.beastTaming.xp = 1e12;
    g.state.spiritStones = 1e18;
    g.state.bank.spirit_grass = 1000;
    const before = used(g.state);
    expect(g.refineGu('liquorwormGu')).toBe(true);
    const uid = g.state.gu.held[0].uid;
    g.state.gu.held[0].grade = 1;
    expect(used(g.state)).toBe(before + 2);
    g.releaseGu(uid);
    expect(used(g.state)).toBe(before);
    expect(capacity(g.state) - used(g.state)).toBe(capacity(g.state) - before);
    expect(refineBlocker(g.state, 'liquorwormGu')).toBeNull();
  });
});
