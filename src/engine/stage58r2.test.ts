import { describe, expect, it } from 'vitest';
import { parseForged } from '../data/gearAffixes';
import { ITEMS } from '../data/items';
import { BLADE_POISONS, COAT_BLOWS, elixirId, elixirName, inventionKey, REFINED, REFINED_BY_ID } from '../data/refined';
import { SKILL_ACTIONS } from '../data/skills';
import { YEAR_REAL_SEC } from '../data/time';
import { newSimGame } from './balance/sim';
import { addItem, itemCount } from './systems/inventory';
import { qualityParts } from './systems/crafting';
import { brewBlocker, inventions, keyOf } from './systems/refined';
import { completeAction } from './systems/skills';
import { xpForLevel } from './xp';

// Roadmap stage 58, Release 2: refined materials, working them in, blade poisons and inventions.

const sword = SKILL_ACTIONS.forge_iron_sword;
const atLevel = (game: ReturnType<typeof newSimGame>, skill: 'alchemy' | 'forging', level: number) => {
  game.state.skills[skill].xp = xpForLevel(level);
};

describe('refined materials', () => {
  it('each is made by its own craft from another craft’s raw goods', () => {
    for (const r of REFINED) {
      const recipe = SKILL_ACTIONS[`refine_${r.id}`];
      expect(recipe?.skill, r.id).toBe(r.madeBy);
      expect(ITEMS[r.id], r.id).toBeTruthy();
      for (const [input] of r.inputs) expect(ITEMS[input], `${r.id} takes ${input}`).toBeTruthy();
    }
  });

  it('worked in, one is spent a batch and the batch is finer', () => {
    const game = newSimGame(2);
    atLevel(game, 'forging', 30);
    addItem(game.state, 'iron_ore', 40);
    addItem(game.state, 'spirit_wood', 20);
    addItem(game.state, 'iron_ingot', 2);
    const plain = qualityParts(game, sword).reduce((a, p) => a + p.value, 0);
    game.setWorkedIn('forging', 'iron_ingot');
    const worked = qualityParts(game, sword).reduce((a, p) => a + p.value, 0);
    expect(worked - plain).toBeCloseTo(REFINED_BY_ID.iron_ingot.quality);
    completeAction(game, sword);
    expect(itemCount(game.state, 'iron_ingot')).toBe(1);
  });

  it('a sharp ingot forges a sword Keen, and none left means a plain sword again', () => {
    const game = newSimGame(3);
    atLevel(game, 'forging', 30);
    addItem(game.state, 'iron_ore', 40);
    addItem(game.state, 'spirit_wood', 20);
    addItem(game.state, 'iron_ingot', 1);
    game.setWorkedIn('forging', 'iron_ingot');
    completeAction(game, sword);
    const made = Object.keys(game.state.bank).filter((id) => id.startsWith('iron_sword'));
    expect(made.some((id) => parseForged(id)?.family === 'edge'), made.join()).toBe(true);
    const before = new Set(Object.keys(game.state.bank));
    completeAction(game, sword);
    const fresh = Object.keys(game.state.bank).filter((id) => id.startsWith('iron_sword') && !before.has(id));
    expect(fresh.every((id) => !id.includes('@'))).toBe(true);
  });

  it('is never spent making a refined material itself', () => {
    const game = newSimGame(4);
    atLevel(game, 'forging', 20);
    addItem(game.state, 'iron_ore', 8);
    addItem(game.state, 'iron_ingot', 1);
    game.setWorkedIn('forging', 'iron_ingot');
    completeAction(game, SKILL_ACTIONS.refine_iron_ingot);
    expect(itemCount(game.state, 'iron_ingot')).toBe(2);
  });
});

describe('blade poisons', () => {
  it('coat the blade from the belt for so many blows, one coating at a time', () => {
    const g = newSimGame(5);
    g.state.player.hp = 1e12;
    addItem(g.state, 'serpent_coating', 3);
    g.setTalismanSlot(0, 'serpent_coating');
    g.startCombat('azureFoothills', 'greyWolf');
    g.state.combat!.enemyHp = 1e15;
    g.simulate(0.2, 0.05);
    expect(g.state.combat!.coat?.itemId).toBe('serpent_coating');
    expect(itemCount(g.state, 'serpent_coating')).toBe(2);
    for (let i = 0; i < 60 && (g.state.combat!.effects.venom ?? 0) === 0; i++) g.simulate(0.1, 0.05);
    expect(g.state.combat!.effects.venom).toBeGreaterThan(0);
    expect(g.state.combat!.coat!.blows).toBeLessThan(COAT_BLOWS);
  });

  it('are brewed at Alchemy from venom extract', () => {
    for (const p of BLADE_POISONS) {
      expect(SKILL_ACTIONS[`brew_${p.id}`]?.skill).toBe('alchemy');
      expect(SKILL_ACTIONS[`brew_${p.id}`]?.inputs.some((i) => i.itemId === 'venom_extract')).toBe(true);
    }
  });
});

describe('inventions', () => {
  const three = ['iron_ingot', 'woven_silk', 'spirit_grass_extract'];

  it('name an elixir from its properties, whatever order they go in', () => {
    const key = inventionKey(['swiftness', 'sharpness', 'potency']);
    expect(keyOf(three)).toBe(key);
    expect(elixirName(key)).toBe('Elixir of Vigour, the Edge and Wind');
    const item = ITEMS[elixirId(key)];
    expect(item?.pill?.buff?.modifiers.map((m) => m.key).sort()).toEqual(['attackPct', 'attackSpeedPct', 'cultivationPct']);
    expect(ITEMS['elixir@nonsense']).toBeUndefined();
  });

  it('ask for a grand master and wait a year between new ones, but a known one brews at any level', () => {
    const game = newSimGame(6);
    for (const id of [...three, ...three, 'copper_ingot', 'frost_jade_plate', 'lotus_ink']) addItem(game.state, id, 1);
    expect(brewBlocker(game.state, three)).toMatch(/level 99/);
    game.state.player.realm = 12; // high enough that level 99 is not held under the realm's ceiling
    atLevel(game, 'alchemy', 99);
    const elixir = game.brewInvention(three);
    expect(elixir).toBeTruthy();
    expect(itemCount(game.state, elixir!)).toBe(1);
    expect(inventions(game.state)).toEqual([keyOf(three)]);
    expect(brewBlocker(game.state, ['copper_ingot', 'frost_jade_plate', 'lotus_ink'])).toMatch(/this year/);
    game.state.skills.alchemy.xp = 0;
    expect(game.brewInvention(three), 'known, at level 1').toBe(elixir);
    // It teaches what its materials do, not an invention's worth again: three papers were 2,000 a brew.
    expect(game.state.skills.alchemy.xp).toBeGreaterThan(0);
    expect(game.state.skills.alchemy.xp).toBeLessThan(2000);
    game.state.time.worldSec += YEAR_REAL_SEC;
    atLevel(game, 'alchemy', 99);
    expect(brewBlocker(game.state, ['copper_ingot', 'frost_jade_plate', 'lotus_ink'])).toBeNull();
  });
});
