import { skillLevel } from '../engine/systems/skills';
import { knowsRecipe } from '../engine/systems/roads';
import type { GameState } from '../engine/state';
import type { SkillActionDef } from '../data/types';

/**
 * Whether a profession's page lists a recipe as one you can make: a lost recipe only once a torn
 * page has taught it, and only with the level and the realm it asks for (SkillPage.tsx: recipesFor,
 * then the level and `realmReq` filter). Quick search uses this, so it never offers a recipe the
 * page keeps locked.
 */
export function recipeFound(s: GameState, a: SkillActionDef): boolean {
  if (a.lost && !knowsRecipe(s, a.id)) return false;
  if (skillLevel(s, a.skill) < a.level) return false;
  return a.realmReq === undefined || s.player.realm >= a.realmReq;
}
