import { describe, expect, it } from 'vitest';
import { EQUIP_GRADES, MASTERED_COMPREHENSION, PILL_GRADES, QUALITY_THRESHOLDS } from '../data/crafting';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { cappedTier, professionLevelBonus, qualityTier } from './systems/crafting';
import { gradedItemId } from '../data/items';
import { effectiveInterval, madeTwoAtATime } from './systems/skills';
import { xpForLevel } from './xp';

// The Professions pass (2026-10-19): a grade past Peak, a bonus every level, a quality cap, and a
// mastered recipe made two at a time.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 6;
  g.invalidate();
  return g;
}

/** Comprehension xp (seconds of the recipe) for a comprehension level. */
const compXp = (level: number) => Math.ceil(xpForLevel(level) / 4);

describe('a grade past Peak', () => {
  it('Heaven-Grade pills and Mythic gear exist for every graded item, at a score of 150', () => {
    expect(PILL_GRADES.at(-1)!.name).toBe('Heaven-Grade');
    expect(EQUIP_GRADES.at(-1)!.name).toBe('Mythic');
    expect(qualityTier(149)).toBe(3);
    expect(qualityTier(QUALITY_THRESHOLDS[3])).toBe(4);
    expect(ITEMS[gradedItemId('qi_gathering_pill', 4)]?.name).toMatch(/Heaven-Grade/);
    // Five grades, five colours.
    expect(new Set(PILL_GRADES.map((g) => g.color)).size).toBe(5);
  });
});

describe('the quality cap', () => {
  it('holds what is made under the grade chosen', () => {
    const g = game();
    expect(cappedTier(g.state, 'alchemy', 4)).toBe(4);
    g.setQualityCap('alchemy', 1);
    expect(cappedTier(g.state, 'alchemy', 4)).toBe(1);
    expect(cappedTier(g.state, 'alchemy', 0)).toBe(0);
    expect(cappedTier(g.state, 'forging', 3)).toBe(3);
    g.setQualityCap('alchemy', null);
    expect(cappedTier(g.state, 'alchemy', 4)).toBe(4);
  });
});

describe('a bonus every level', () => {
  it('crafting gets speed, alchemy and forging quality, gathering yield; farming keeps its own', () => {
    const g = game();
    g.state.skills.alchemy.xp = xpForLevel(50);
    g.state.skills.herbGathering.xp = xpForLevel(50);
    g.state.skills.farming.xp = xpForLevel(50);
    expect(professionLevelBonus(g.state, 'alchemy')).toEqual({ speedPct: 10, yieldPct: 0, quality: 2.5 });
    expect(professionLevelBonus(g.state, 'herbGathering')).toEqual({ speedPct: 0, yieldPct: 10, quality: 0 });
    expect(professionLevelBonus(g.state, 'farming')).toEqual({ speedPct: 0, yieldPct: 0, quality: 0 });
    const def = SKILL_ACTIONS.ins_paper;
    g.state.skills.talismans.xp = xpForLevel(1);
    const slow = effectiveInterval(g, def);
    g.state.skills.talismans.xp = xpForLevel(99);
    expect(effectiveInterval(g, def)).toBeLessThan(slow);
  });
});

describe('a mastered recipe, two at a time', () => {
  it('makes two each cycle once comprehended to the mark, when there is enough for two', () => {
    const g = game();
    const def = SKILL_ACTIONS.ins_paper;
    g.state.skills.talismans.xp = xpForLevel(10);
    expect(madeTwoAtATime(g.state, def)).toBe(false);
    g.state.skills.talismans.comprehension[def.id] = compXp(MASTERED_COMPREHENSION);
    expect(madeTwoAtATime(g.state, def)).toBe(true);
    g.state.bank.spirit_wood = 100;
    g.state.bank.talisman_paper = 0;
    g.startSkill(def.id);
    g.simulate(effectiveInterval(g, def) + 0.01, 0.05);
    expect(g.state.bank.talisman_paper).toBe(6);
    // Gathering is never doubled this way.
    expect(madeTwoAtATime(g.state, SKILL_ACTIONS[Object.keys(SKILL_ACTIONS).find((id) => SKILL_ACTIONS[id].skill === 'herbGathering')!])).toBe(false);
  });
});

describe('save migration to version 61', () => {
  it('a version 60 save has no quality cap', () => {
    const g = game();
    const raw = JSON.parse(serialize(g.state));
    delete raw.crafting.qualityCap;
    raw.version = 60;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.crafting.qualityCap).toEqual({});
  });
});
