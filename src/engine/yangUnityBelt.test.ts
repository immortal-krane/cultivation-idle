import { describe, expect, it } from 'vitest';
import { MONSTERS, PATHS, TECHNIQUE_LIST, TECHNIQUE_SLOTS, TECHNIQUES } from '../data/combat';
import { MAX_DAO_LEVEL } from '../data/daos';
import { ABILITY_LEVEL } from '../data/daoAbilities';
import type { PathId } from '../data/types';
import { Game } from './game';
import { playerStats } from './stats';
import { createInitialState } from './state';
import { newCombatState, tickCombat, techniqueQiCost } from './systems/combat';
import { loadoutEconomy } from './systems/loadout';

function adept(path: PathId) {
  const g = new Game(createInitialState(3, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'male',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null, luck: 50, manual: 'azureWoodScripture', path: 'quan',
  });
  g.state.player.activePath = path;
  g.state.player.realm = 2;
  g.state.paths[path] = { xp: 5_000_000 };
  for (const t of TECHNIQUE_LIST.filter((x) => x.path === path)) {
    if (!g.state.player.learnedTechniques.includes(t.id)) g.state.player.learnedTechniques.push(t.id);
  }
  g.invalidate();
  for (let i = 0; i < TECHNIQUE_SLOTS; i++) g.setLoadoutSlot(i, null);
  return g;
}

function yang(g: Game, level: number) {
  g.state.daos.yang.level = level;
  g.state.legacy.daoBuild.combat = ['yang'];
  g.invalidate();
}

const econ = (g: Game) => loadoutEconomy(g.state, playerStats(g.state, g.mods()));
const BOSS = Object.values(MONSTERS).find((m) => m.boss)!.id;
const PLAIN = Object.values(MONSTERS).find((m) => !m.boss)!.id;

describe('Yang Unity: every fifth cast is free (finding 36)', () => {
  function setup() {
    const g = adept('jian');
    g.setLoadoutSlot(0, 'cloudPiercingThrust');
    yang(g, MAX_DAO_LEVEL);
    g.state.action = { type: 'combat', regionId: 'x' } as never;
    g.state.combat = newCombatState(PLAIN);
    g.state.combat.enemyHp = 1e15;
    g.state.player.hp = 1e9;
    const cast = () => g.state.stats[`cast_cloudPiercingThrust`] ?? 0;
    const tryCast = (qi: number) => {
      g.state.player.qi = qi;
      tickCombat(g, 0.01);
    };
    return { g, cast, tryCast };
  }

  it('casts the fifth technique with too little qi, spends none, and counts it once', () => {
    const { g, cast, tryCast } = setup();
    expect(techniqueQiCost(g.state, TECHNIQUES.cloudPiercingThrust)).toBeGreaterThan(1);
    for (let i = 0; i < 4; i++) {
      g.state.combat!.cooldowns = {};
      tryCast(1e9);
    }
    expect(cast()).toBe(4);
    // A cast that fails for another reason does not use up the free one.
    g.state.combat!.cooldowns = { cloudPiercingThrust: 5 };
    tryCast(0);
    expect(cast()).toBe(4);
    g.state.combat!.cooldowns = {};
    g.state.combat!.tally = { sec: 0, biggestHit: 0, heals: 0, qiShort: {} };
    tryCast(0);
    expect(cast()).toBe(5);
    expect(g.state.player.qi).toBeLessThan(1);
    expect(g.state.combat!.dao!.casts).toBe(5);
    expect(g.state.combat!.tally!.qiShort).toEqual({});
    // The sixth is paid for again: with no qi it waits.
    g.state.combat!.cooldowns = {};
    tryCast(0);
    expect(cast()).toBe(5);
  });
});

describe('the belt estimate matches combat (findings 37, 38)', () => {
  it('Yang lowers the qi estimate, and Unity lowers it a further fifth across the belt', () => {
    const g = adept('jian');
    g.setLoadoutSlot(0, 'cloudPiercingThrust');
    const before = econ(g);
    yang(g, ABILITY_LEVEL);
    const t = TECHNIQUES.cloudPiercingThrust;
    const mid = econ(g);
    expect(mid.slots[0].qiPerMin).toBeLessThan(before.slots[0].qiPerMin);
    expect(mid.slots[0].qiPerMin).toBeCloseTo((techniqueQiCost(g.state, t) / mid.slots[0].cooldownSec) * 60, 5);
    expect(mid.fifthCastFree).toBe(false);
    yang(g, MAX_DAO_LEVEL);
    const top = econ(g);
    expect(top.fifthCastFree).toBe(true);
    expect(top.slots[0].qiPerMin).toBeCloseTo((techniqueQiCost(g.state, t) / top.slots[0].cooldownSec) * 60 * 0.8, 5);
  });

  it('a bosses-only art above a cheap one is conditional and does not starve the one below', () => {
    const g = adept('jian');
    const ids = TECHNIQUE_LIST.filter((x) => x.path === 'jian' && x.damageMult && x.qiCost > 0).sort((a, b) => b.qiCost / b.cooldownSec - a.qiCost / a.cooldownSec);
    const reached = ids.filter((x) => {
      g.setLoadoutSlot(0, x.id);
      return g.state.player.loadout[0] === x.id;
    });
    const [dear, cheap] = [reached[0], reached[reached.length - 1]];
    expect(dear.id).not.toBe(cheap.id);
    g.setLoadoutSlot(0, dear.id);
    g.setLoadoutSlot(1, cheap.id);
    g.state.player.artRules = { [dear.id]: { when: 'bosses' } };
    const e = econ(g);
    expect(e.slots[0].conditional).toBe(true);
    expect(e.slots[0].conditionalWhy).toMatch(/bosses/);
    expect(e.qiDemandPerMin).toBeCloseTo(e.slots[1].qiPerMin, 5);
    expect(e.slots[1].starvedOfQi).toBe(false);
    void BOSS;
  });

  it('HP, qi and stack rules are conditional too, and say so', () => {
    const g = adept('jian');
    g.setLoadoutSlot(0, 'cloudPiercingThrust');
    for (const rule of [{ when: 'hpBelow', value: 40 }, { when: 'qiAbove', value: 60 }, { when: 'stacks', value: 3 }] as const) {
      g.state.player.artRules = { cloudPiercingThrust: { ...rule } };
      const e = econ(g);
      expect(e.slots[0].conditional, rule.when).toBe(true);
      expect(e.slots[0].conditionalWhy, rule.when).toMatch(/your rule/);
      expect(e.qiDemandPerMin, rule.when).toBe(0);
    }
    g.state.player.artRules = { cloudPiercingThrust: { when: 'always' } };
    expect(econ(g).slots[0].conditional).toBe(false);
    void PATHS;
  });
});
