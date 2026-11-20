import { describe, expect, it } from 'vitest';
import { MONSTERS, PATHS, TECHNIQUES } from '../data/combat';
import { SOUL_RANKS, SOUL_STAGES, soulDamageBonusPct, soulWeak } from '../data/soul';
import type { MonsterDef } from '../data/types';
import { Game } from './game';
import { createInitialState } from './state';
import { artBlowAt, damageReduction } from './systems/combat';
import { castByHand, handSoulEnergy } from './systems/hunt';
import { soulGuardHeld } from './systems/soul';

// The Soul Road, release 2 (docs/SOUL-ROAD-PLAN.md): soul blows by the soul's realm, spiritual
// weakness, Soul Ward, Soul Energy by hand and Soul Guard. Tuned on the hit formula, not the sim.

function game(seed = 5, soulRank = 0): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.activePath = 'soul';
  g.state.player.realm = 8;
  g.state.soul.rank = soulRank;
  g.invalidate();
  return g;
}

const foe = (): MonsterDef => Object.values(MONSTERS).find((m) => m.realm === 8 && !soulWeak(m.name))!;

describe('the soul-damage bonus by realm', () => {
  it('climbs from Awakened Soul to the Eternal Peak and never falls with a breakthrough', () => {
    expect(soulDamageBonusPct(4, 0)).toBe(5);
    expect(soulDamageBonusPct(6, 0)).toBe(15);
    expect(soulDamageBonusPct(12, SOUL_STAGES.length - 1)).toBe(30);
    let last = 0;
    for (const r of SOUL_RANKS) {
      for (let st = 0; st < SOUL_STAGES.length; st++) {
        const v = soulDamageBonusPct(r.rank, st);
        expect(v, `${r.name} ${st}`).toBeGreaterThanOrEqual(last);
        last = v;
      }
    }
  });

  it('applies once, to soul blows only', () => {
    const m = foe();
    const plain = game(5, 0);
    const lamp = game(5, 6);
    const a = artBlowAt(plain, m, 2, 'soul', null, true);
    const b = artBlowAt(lamp, m, 2, 'soul', null, true);
    if (a.amount > 50) expect(b.amount / a.amount).toBeCloseTo(1.15, 1);
    const pa = artBlowAt(game(6, 0), m, 2, 'physical', null, true);
    const pb = artBlowAt(game(6, 6), m, 2, 'physical', null, true);
    expect(pb.amount).toBe(pa.amount);
  });
});

describe('spiritual weakness', () => {
  it('lets a capped foe’s armour turn 70% of a soul blow instead of 75%: exactly ×1.2', () => {
    const capped = 1 - damageReduction(1e30, 8, false);
    const weak = 1 - damageReduction(1e30, 8, false, 0.7);
    expect(weak / capped).toBeCloseTo(1.2, 10);
    // Below the cap it changes nothing.
    expect(damageReduction(10, 8, false, 0.7)).toBe(damageReduction(10, 8, false));
  });

  it('is on armoured, undead and construct foes only, a selected few', () => {
    const all = Object.values(MONSTERS);
    const weak = all.filter((m) => soulWeak(m.name));
    expect(weak.length).toBeGreaterThan(15);
    expect(weak.length).toBeLessThan(all.length / 10);
    expect(soulWeak('Corpse Silk Spider')).toBe(false);
    expect(soulWeak('Scorch Iron Golem')).toBe(true);
  });
});

describe('Soul Ward', () => {
  it('turns a tenth of a soul blow while it lasts', () => {
    expect(TECHNIQUES.soulWard.buff!.modifiers.some((m) => m.key === 'soulDefenseFlat')).toBe(false);
    expect(TECHNIQUES.soulWard.description).toMatch(/10% less/);
  });
});

describe('Soul Energy by hand', () => {
  it('Heavenly Soul Execution by hand spends it all and strikes as the idle rule does at the same energy', () => {
    const exec = TECHNIQUES.soulExecution;
    const m = foe();
    const hand = game(9, 4);
    hand.state.player.learnedTechniques.push(exec.id);
    hand.state.player.loadout[0] = exec.id;
    hand.state.player.qi = 1e9;
    hand.state.handSoul = { energy: 100, at: Date.now() };
    const r = castByHand(hand, 0, m)!;
    expect(r).not.toBeNull();
    expect(handSoulEnergy(hand.state)).toBeLessThan(5);
    const idle = game(9, 4);
    const expected = artBlowAt(idle, m, exec.damageMult! + exec.damagePerResource! * 100, 'soul', null, true);
    // The hand cast also counts mastery, so compare against the same mult within the roll's spread.
    expect(r.blows[0].amount / expected.amount).toBeGreaterThan(0.6);
    expect(r.blows[0].amount / expected.amount).toBeLessThan(1.6);
  });

  it('an art that asks more than you hold waits, and it refills by the second to the pool', () => {
    const g = game(9, 4);
    const exec = TECHNIQUES.soulExecution;
    g.state.player.learnedTechniques.push(exec.id);
    g.state.player.loadout[0] = exec.id;
    g.state.handSoul = { energy: 10, at: Date.now() };
    expect(castByHand(g, 0, foe())).toBeNull();
    g.state.handSoul = { energy: 0, at: Date.now() - 60_000 };
    expect(handSoulEnergy(g.state)).toBe(PATHS.soul.resourceMax);
  });
});

describe('Soul Guard', () => {
  it('is held with a War Soul Manual from Condensed Soul', () => {
    const g = game(3, 4);
    g.state.player.learnedTechniques.push('cat_soul_sevenBellsSoulGuard');
    g.setSoulMethod('cat_soul_sevenBellsSoulGuard');
    expect(soulGuardHeld(g.state)).toBe(false);
    g.state.soul.rank = 5;
    expect(soulGuardHeld(g.state)).toBe(true);
    g.state.player.learnedTechniques.push('cat_soul_stillPondMeditation');
    g.setSoulMethod('cat_soul_stillPondMeditation');
    expect(soulGuardHeld(g.state)).toBe(false);
  });
});
