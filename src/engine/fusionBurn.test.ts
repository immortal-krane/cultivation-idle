import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { BURN_SEC } from '../data/daoAbilities';
import { UNIQUE_DAOS } from '../data/daos';
import { FUSED_EFFECTS } from '../data/daoUnity';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { newCombatState, struckFor, tickEnemyEffects } from './systems/combat';

// A build piece that depends on another: the Dao of Water and Fire (internal id yinYang, parents
// water and fire) softens a foe's blows by 15% only while that foe carries a burn you put on it
// (systems/combat.ts, struckFor, "Fire Under Water"). The other Daos named for Yin and Yang are not
// this one: Yin and Yang are Daos of their own, and the Dao of Yin-Yang is the Taiji.
//
// Four cases, the attacker, the defender and every other modifier held the same: neither, the
// fusion alone, the burn alone, both. Only the last is softened. Then the burn runs out, and so
// does the protection.

const BLOW = 1000;
const monsterId = Object.keys(MONSTERS)[0];

function setup(fused: boolean, burning: boolean) {
  const g = new Game(createInitialState(11, 0), 'test');
  g.state.created = true;
  // Both parents at nothing, so neither wakes an ability of its own: only the fusion differs.
  g.state.daos.water.level = 0;
  g.state.daos.fire.level = 0;
  if (fused) {
    g.state.uniqueDao.id = 'yinYang';
    g.state.uniqueDao.level = 1;
  }
  g.state.action = { type: 'combat', regionId: 'x' } as never;
  g.state.combat = newCombatState(monsterId);
  if (burning) g.state.combat.effects.dots.push({ mult: 0.01, remainingSec: BURN_SEC, burn: true });
  g.invalidate();
  const stats = playerStats(g.state, g.mods());
  return { g, stats };
}

const taken = (fused: boolean, burning: boolean) => {
  const { g, stats } = setup(fused, burning);
  return struckFor(g, BLOW, stats, 'physical');
};

describe('the Dao of Water and Fire against a burning foe', () => {
  it('is the real fusion of water and fire, and says what it does', () => {
    const def = UNIQUE_DAOS.find((d) => d.id === 'yinYang')!;
    expect(def.name).toBe('Dao of Water and Fire');
    expect([...def.parents].sort()).toEqual(['fire', 'water']);
    expect(FUSED_EFFECTS.yinYang.says).toMatch(/burns on it hits 15% softer/);
  });

  it('softens a blow by 0.85 only with the fusion and a burn together', () => {
    const neither = taken(false, false);
    const fusionOnly = taken(true, false);
    const burnOnly = taken(false, true);
    const both = taken(true, true);
    expect(fusionOnly).toBe(neither);
    expect(burnOnly).toBe(neither);
    expect(both).toBeCloseTo(neither * 0.85, 6);
  });

  it('a burn that is not yours (no burn mark) does not count', () => {
    const { g, stats } = setup(true, false);
    g.state.combat!.effects.dots.push({ mult: 0.01, remainingSec: BURN_SEC });
    expect(struckFor(g, BLOW, stats, 'physical')).toBe(taken(false, false));
  });

  it('ends when the burn runs out', () => {
    const { g, stats } = setup(true, true);
    const m = MONSTERS[monsterId];
    expect(struckFor(g, BLOW, stats, 'physical')).toBeCloseTo(taken(false, false) * 0.85, 6);
    tickEnemyEffects(g, BURN_SEC / 2, stats, m);
    expect(g.state.combat!.effects.dots.some((d) => d.burn)).toBe(true);
    expect(struckFor(g, BLOW, stats, 'physical')).toBeCloseTo(taken(false, false) * 0.85, 6);
    tickEnemyEffects(g, BURN_SEC, stats, m);
    expect(g.state.combat!.effects.dots.some((d) => d.burn)).toBe(false);
    expect(struckFor(g, BLOW, stats, 'physical')).toBe(taken(false, false));
  });
});
