import { describe, expect, it } from 'vitest';
import { HIDDEN_RECIPES } from '../data/hiddenRecipes';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { ageingSlots, ageingBlocker } from './systems/ageing';
import { hiddenFound } from './systems/hiddenRecipes';
import { addItem, itemCount } from './systems/inventory';
import { canPerform } from './systems/skills';
import { APART_SEC, STUDY_SEC, studyBlocker } from './systems/study';
import { examFor, examHeld, sellValue, union } from './systems/unions';
import { gradedItemId } from '../data/items';
import { xpForLevel } from './xp';

// Roadmap stage 58, Release 3: study and take apart, hidden recipes, leaving things to change, and
// the craft unions.

const toad = HIDDEN_RECIPES.find((h) => h.key === 'toad_venom')!;
const pass = (game: ReturnType<typeof newSimGame>, sec: number) => {
  game.state.time.worldSec += sec;
  game.simulate(0.1, 0.05);
};

describe('hidden recipes', () => {
  it('cannot be made until found, and the wrong ingredient finds nothing', () => {
    const game = newSimGame(1);
    game.state.skills.alchemy.xp = xpForLevel(20);
    for (const i of toad.action.inputs) addItem(game.state, i.itemId, i.qty * 2);
    expect(canPerform(game.state, toad.action).reason).toMatch(/hidden recipe/);
    addItem(game.state, 'iron_ore', 1);
    game.experiment('alchemy', 'iron_ore');
    expect(itemCount(game.state, 'iron_ore')).toBe(0);
    expect(hiddenFound(game.state, toad.action.id)).toBe(false);
    game.experiment('alchemy', 'toad_venom');
    expect(hiddenFound(game.state, toad.action.id)).toBe(true);
    expect(canPerform(game.state, toad.action).ok).toBe(true);
  });

  it('wait for the level that can make them', () => {
    const game = newSimGame(2);
    addItem(game.state, 'toad_venom', 1);
    game.experiment('alchemy', 'toad_venom');
    expect(hiddenFound(game.state, toad.action.id)).toBe(false);
  });

  it('each takes its own key, an item the game has', () => {
    for (const h of HIDDEN_RECIPES) {
      expect(h.action.inputs.some((i) => i.itemId === h.key), h.action.id).toBe(true);
      expect(ITEMS[h.key], h.key).toBeTruthy();
      expect(SKILL_ACTIONS[h.action.id]).toBeTruthy();
    }
  });
});

describe('the study desk', () => {
  it('studies an item and gives it back, its recipe better understood', () => {
    const game = newSimGame(3);
    addItem(game.state, 'qi_gathering_pill', 1);
    addItem(game.state, 'iron_ore', 1);
    expect(studyBlocker(game.state, 'iron_ore')).toMatch(/No craft/);
    const pills = itemCount(game.state, 'qi_gathering_pill');
    expect(game.startStudy('qi_gathering_pill', 'study')).toBe(true);
    expect(itemCount(game.state, 'qi_gathering_pill')).toBe(pills - 1);
    const before = game.state.skills.alchemy.comprehension.brew_qi_gathering ?? 0;
    pass(game, STUDY_SEC);
    expect(game.state.crafting.study).toBeNull();
    expect(itemCount(game.state, 'qi_gathering_pill')).toBe(pills);
    expect(game.state.skills.alchemy.comprehension.brew_qi_gathering).toBeGreaterThan(before);
  });

  it('takes an item apart for one of its materials, and finds a hidden recipe behind it', () => {
    const game = newSimGame(4);
    addItem(game.state, 'toad_breath_pill', 1);
    game.startStudy('toad_breath_pill', 'apart');
    pass(game, APART_SEC);
    expect(itemCount(game.state, 'toad_breath_pill')).toBe(0);
    expect(itemCount(game.state, 'toad_venom') + itemCount(game.state, 'spirit_grass')).toBeGreaterThan(0);
    expect(hiddenFound(game.state, toad.action.id)).toBe(true);
  });
});

describe('leaving things to change', () => {
  it('needs its room, and gives what the time it was left reached', () => {
    const game = newSimGame(5);
    addItem(game.state, 'iron_ore', 6);
    expect(ageingBlocker(game.state, 0, 'springOre')).toMatch(/Spirit Spring/);
    game.state.abode.rooms.spiritSpring = 1;
    expect(game.leaveToAge(0, 'springOre')).toBe(true);
    expect(itemCount(game.state, 'iron_ore')).toBe(0);
    game.state.time.worldSec += 3600 * 2;
    game.takeOutAged(0);
    expect(itemCount(game.state, 'iron_ingot')).toBe(2);
    expect(ageingSlots(game.state)[0]).toBeNull();
  });

  it('gives a thing back unchanged if taken out too soon', () => {
    const game = newSimGame(6);
    game.state.abode.rooms.herbGarden = 1;
    addItem(game.state, 'jade_ginseng', 4);
    game.leaveToAge(1, 'sunHerbs');
    game.takeOutAged(1);
    expect(itemCount(game.state, 'jade_ginseng')).toBe(4);
  });

  it('counts only the nights for a blade under the moon', () => {
    const game = newSimGame(7);
    addItem(game.state, 'iron_sword', 1);
    expect(game.leaveToAge(2, 'moonBlade', 'iron_sword')).toBe(true);
    game.state.time.worldSec += 3600 * 10; // five night hours: not yet
    game.takeOutAged(2);
    expect(itemCount(game.state, 'iron_sword')).toBe(1);
    game.leaveToAge(2, 'moonBlade', 'iron_sword');
    game.state.time.worldSec += 3600 * 16;
    game.takeOutAged(2);
    expect(Object.keys(game.state.bank).some((id) => id.startsWith('iron_sword@precise'))).toBe(true);
  });
});

describe('craft unions', () => {
  it('a passed exam wins the hallmark, and the craft’s work sells for more', () => {
    const game = newSimGame(8);
    game.state.skills.alchemy.xp = xpForLevel(20);
    game.state.spiritStones = 1e6;
    game.joinUnion('alchemy');
    expect(union(game.state, 'alchemy').joined).toBe(true);
    const exam = examFor(game.state, 'alchemy')!;
    expect(exam).toBeTruthy();
    const plain = sellValue(game.state, exam.itemId);
    const had = examHeld(game.state, exam);
    addItem(game.state, gradedItemId(exam.itemId, exam.tier), exam.qty);
    expect(examHeld(game.state, exam)).toBe(had + exam.qty);
    game.sitExam('alchemy');
    expect(union(game.state, 'alchemy').hallmark).toBe(true);
    expect(sellValue(game.state, exam.itemId)).toBeGreaterThan(plain);
    expect(examHeld(game.state, exam)).toBe(had);
  });
});

describe('the study desk, kept going', () => {
  it('keep going takes apart every one held, then stops', () => {
    const game = newSimGame(5);
    addItem(game.state, 'toad_breath_pill', 3);
    expect(game.startStudy('toad_breath_pill', 'apart', true)).toBe(true);
    pass(game, APART_SEC);
    expect(game.state.crafting.study?.itemId).toBe('toad_breath_pill');
    expect(itemCount(game.state, 'toad_breath_pill')).toBe(1);
    pass(game, APART_SEC);
    pass(game, APART_SEC);
    expect(game.state.crafting.study).toBeNull();
    expect(itemCount(game.state, 'toad_breath_pill')).toBe(0);
  });
  it('studying runs once even when kept going, since the item comes back', () => {
    const game = newSimGame(5);
    addItem(game.state, 'toad_breath_pill', 1);
    expect(game.startStudy('toad_breath_pill', 'study', true)).toBe(true);
    pass(game, STUDY_SEC);
    expect(game.state.crafting.study).toBeNull();
    expect(itemCount(game.state, 'toad_breath_pill')).toBe(1);
  });
});
