import { EXPERIMENT_SKILLS, HIDDEN_BY_ACTION, HIDDEN_RECIPES, type HiddenRecipe } from '../../data/hiddenRecipes';
import { ITEMS } from '../../data/items';
import { SKILLS } from '../../data/skills';
import type { SkillId } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { gainSkillXp, skillLevel } from './skills';

/**
 * Hidden recipes (roadmap stage 58, Release 3, data/hiddenRecipes.ts): found by trying an unusual
 * ingredient at the cauldron or the wok, kept for every life.
 */

/** Whether a hidden recipe has been found, in this life or any before. */
export const hiddenFound = (state: GameState, actionId: string) => (state.legacy.hiddenFound ?? []).includes(actionId);

/** Marks a hidden recipe found, with a line in the Chronicle. Returns whether it was new. */
export function findHidden(g: GameContext, h: HiddenRecipe, how: string): boolean {
  const s = g.state;
  if (hiddenFound(s, h.action.id)) return false;
  (s.legacy.hiddenFound ??= []).push(h.action.id);
  addStat(s, 'hiddenRecipesFound');
  g.log(`📜 ${how}: a recipe no master teaches, ${h.action.name}. It is yours in every life.`, 'craft');
  g.invalidate();
  return true;
}

/** The hidden recipes of a craft still to find, with whether your level is close enough to say what each wants. */
export function blanksFor(state: GameState, skill: SkillId): { h: HiddenRecipe; close: boolean }[] {
  return HIDDEN_RECIPES.filter((h) => h.action.skill === skill && !hiddenFound(state, h.action.id)).map((h) => ({
    h,
    close: skillLevel(state, skill) >= h.action.level && (h.action.realmReq ?? 0) <= state.player.realm,
  }));
}

/** Why you cannot experiment with this ingredient now, or null. */
export function experimentBlocker(state: GameState, skill: SkillId, itemId: string): string | null {
  if (!EXPERIMENT_SKILLS.includes(skill)) return 'Nothing is found by experiment here.';
  if (!ITEMS[itemId] || itemCount(state, itemId) <= 0) return 'Choose something you hold.';
  return null;
}

/**
 * Puts one of anything you hold into the cauldron or wok. The right ingredient, at a level that can
 * make what it opens, finds a hidden recipe; anything else is spent for a little experience.
 */
export function experiment(g: GameContext, skill: SkillId, itemId: string): HiddenRecipe | null {
  const s = g.state;
  if (experimentBlocker(s, skill, itemId)) return null;
  removeItem(s, itemId, 1);
  addStat(s, 'experiments');
  gainSkillXp(g, skill, 5);
  const hit = blanksFor(s, skill).find((b) => b.close && b.h.key === (ITEMS[itemId].baseId ?? itemId));
  if (hit && findHidden(g, hit.h, `The ${ITEMS[itemId].name} does something strange in the ${skill === 'alchemy' ? 'cauldron' : 'wok'}`)) return hit.h;
  const near = blanksFor(s, skill).find((b) => b.h.key === (ITEMS[itemId].baseId ?? itemId));
  g.log(
    near
      ? `The ${ITEMS[itemId].name} stirs something, but your ${SKILLS[skill].name} is not yet enough to catch it.`
      : `The ${ITEMS[itemId].name} goes into the ${skill === 'alchemy' ? 'cauldron' : 'wok'} and nothing comes of it.`,
    'info',
  );
  g.invalidate();
  return null;
}

/** A hidden recipe's own entry, for an action id. */
export const hiddenOf = (actionId: string) => HIDDEN_BY_ACTION[actionId];
