import { skillLevel } from '../engine/systems/skills';
import { knowsRecipe } from '../engine/systems/roads';
import type { GameState } from '../engine/state';
import type { SkillActionDef } from '../data/types';

/** Whether a profession's page lists a recipe at all: a lost one only once a torn page has taught it. */
export function recipeKnown(s: GameState, a: SkillActionDef): boolean {
  // A hidden recipe (roadmap stage 58) shows only once an experiment or a study has found it.
  return (!a.lost || knowsRecipe(s, a.id)) && (!a.hidden || (s.legacy.hiddenFound ?? []).includes(a.id));
}

/** Whether your level and realm open a listed recipe (the level and its `realmReq`). */
export function recipeOpen(s: GameState, a: SkillActionDef): boolean {
  if (skillLevel(s, a.skill) < a.level) return false;
  return a.realmReq === undefined || s.player.realm >= a.realmReq;
}

/**
 * Whether a profession's page offers a recipe as one you can make: listed and open. The page
 * (SkillPage.tsx) and quick search both use these, so search never offers a recipe the page keeps
 * locked.
 */
export function recipeFound(s: GameState, a: SkillActionDef): boolean {
  return recipeKnown(s, a) && recipeOpen(s, a);
}
