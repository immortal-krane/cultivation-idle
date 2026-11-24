import { describe, expect, it } from 'vitest';
import { PATHS, TECHNIQUE_LIST, TECHNIQUE_SLOTS, TECHNIQUES } from '../data/combat';
import type { PathId } from '../data/types';
import { Game } from './game';
import { playerStats } from './stats';
import { createInitialState } from './state';
import { loadoutEconomy } from './systems/loadout';

// Techniques cast in slot order, so an earlier slot gets first call on the path's resource and can
// leave a later one permanently unable to afford itself. That is not a hypothetical: it is how
// Formation's level-34 array and Soul's finisher both spent the game never firing, and it took a
// fight simulation to notice because nothing on screen said a word about it.
//
// This is that arithmetic, so the page can show it before a player loses a hundred hours to it.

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

const econ = (g: Game) => loadoutEconomy(g.state, playerStats(g.state, g.mods()));

describe('what the belt costs to run', () => {
  it('an empty belt costs nothing and starves nobody', () => {
    const g = adept('jian');
    const e = econ(g);
    expect(e.resourceDemandPerMin).toBe(0);
    expect(e.qiDemandPerMin).toBe(0);
    expect(e.firstStarved).toBe(-1);
    expect(e.slots).toHaveLength(TECHNIQUE_SLOTS);
  });

  it('the four Formation arrays want more charges than the path earns', () => {
    // Regeneration is 0.4 a second, so 24 charges a minute. The four arrays on cooldown want about
    // 27. There are exactly four arrays and exactly four slots, so this is not a belt the player
    // chose badly — it is the whole path, and the last slot is the one that pays for it.
    const g = adept('formation');
    ['trappingArray', 'swordQiArray', 'heavenLockingArray', 'myriadKillingArray'].forEach((id, i) => g.setLoadoutSlot(i, id));
    const e = econ(g);

    expect(e.resourceIncomePerMin).toBeCloseTo((PATHS.formation.resourceRegenPerSec ?? 0) * 60, 5);
    expect(e.resourceDemandPerMin).toBeGreaterThan(e.resourceIncomePerMin);
    expect(e.firstStarved, 'nothing was flagged as starved').toBeGreaterThan(-1);
    expect(e.slots[e.firstStarved].starvedOfResource).toBe(true);
  });

  it('moving the expensive array up feeds it and starves a cheap one instead', () => {
    // The point of showing this at all: the player can act on it, and the trade is visible.
    const g = adept('formation');
    ['myriadKillingArray', 'heavenLockingArray', 'swordQiArray', 'trappingArray'].forEach((id, i) => g.setLoadoutSlot(i, id));
    const e = econ(g);
    expect(e.slots[0].starvedOfResource, 'the first slot can always afford itself').toBe(false);
    expect(e.firstStarved).toBeGreaterThan(0);
  });

  it('a technique that waits for the right moment is not counted as steady drain', () => {
    // Unbreakable Vajra Body heals, so it fires when hurt rather than on cooldown. Counting it as
    // constant demand would put a red warning on a belt that is fine.
    const g = adept('quan');
    g.setLoadoutSlot(0, 'vajraUnbreakable');
    const e = econ(g);
    expect(e.slots[0].conditional).toBe(true);
    expect(e.slots[0].starvedOfResource).toBe(false);
    expect(e.resourceDemandPerMin).toBe(0);
  });

  it('costs are reported per minute, from the cooldown', () => {
    const g = adept('jian');
    g.setLoadoutSlot(0, 'cloudPiercingThrust');
    const t = TECHNIQUE_LIST.find((x) => x.id === 'cloudPiercingThrust')!;
    const e = econ(g);
    expect(e.slots[0].cooldownSec).toBeCloseTo(t.cooldownSec, 5);
    expect(e.slots[0].qiPerMin).toBeCloseTo((t.qiCost / t.cooldownSec) * 60, 5);
  });

  it('a path that spends flags reports the rate it burns them', () => {
    const g = adept('formation');
    g.setLoadoutSlot(0, 'trappingArray');
    const e = econ(g);
    expect(e.slots[0].flagsPerMin).not.toBeNull();
    expect(e.slots[0].flagsPerMin!.itemId).toBe('array_flag');
    expect(e.slots[0].flagsPerMin!.qty).toBeGreaterThan(0);
  });

  it('every path can be measured without throwing', () => {
    for (const id of Object.keys(PATHS) as PathId[]) {
      const g = adept(id);
      TECHNIQUE_LIST.filter((t) => t.path === id).slice(0, TECHNIQUE_SLOTS).forEach((t, i) => g.setLoadoutSlot(i, t.id));
      const e = econ(g);
      expect(Number.isFinite(e.resourceIncomePerMin), `${id} income is not a number`).toBe(true);
      expect(Number.isFinite(e.qiDemandPerMin), `${id} qi demand is not a number`).toBe(true);
    }
  });
});

describe('arts that give the resource back', () => {
  it("count toward the path's income", () => {
    const g = adept('jian');
    g.setLoadoutSlot(0, 'cloudPiercingThrust');
    const t = TECHNIQUES.cloudPiercingThrust;
    const bare = (PATHS.jian.resourceRegenPerSec ?? 0) * 60 + (PATHS.jian.basicGain ?? 0) * (60 / playerStats(g.state, g.mods()).attackIntervalSec);
    expect(econ(g).resourceIncomePerMin).toBeCloseTo(bare + (t.resourceGain! / t.cooldownSec) * 60);
  });
});
