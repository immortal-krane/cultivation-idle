import { describe, expect, it } from 'vitest';
import { ABILITY_LEVEL, SHADOW_CLONE_MAX, SHADOW_CLONE_POWER } from '../data/daoAbilities';
import { Game } from './game';
import { createInitialState } from './state';
import { combatAllies, shadowClone } from './systems/allies';

// Stage 66: the shadow clone, the Dao of Darkness's reward from Earth Immortal.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'Shade', root: { grade: 'human', elements: [{ element: 'water', purity: 50 }] }, physique: null, luck: 50, manual: 'flowingRiverSutra', path: 'jian' });
  g.state.action = null;
  return g;
}

describe('the shadow clone', () => {
  it('is earned only by those who walk Darkness, from Earth Immortal', () => {
    const g = game();
    g.state.player.realm = 9;
    expect(shadowClone(g.state)).toBeNull();
    g.state.daos.darkness.level = ABILITY_LEVEL;
    expect(shadowClone(g.state)?.power).toBeCloseTo(SHADOW_CLONE_POWER);
    g.state.player.realm = 8;
    expect(shadowClone(g.state)).toBeNull();
  });

  it('grows a little each realm, up to its most, and is one ally among the others', () => {
    const g = game();
    g.state.daos.darkness.level = ABILITY_LEVEL;
    g.state.player.realm = 12;
    expect(shadowClone(g.state)!.power).toBeCloseTo(SHADOW_CLONE_POWER + 0.03);
    g.state.player.realm = 40;
    expect(shadowClone(g.state)!.power).toBe(SHADOW_CLONE_MAX);
    // Exactly one shadow, however often the list is drawn up: nothing it does calls another.
    const shadows = combatAllies(g.state, 100).filter((a) => a.name === 'Your shadow');
    expect(shadows).toHaveLength(1);
    expect(combatAllies(g.state, 100).filter((a) => a.name === 'Your shadow')).toHaveLength(1);
  });
});
