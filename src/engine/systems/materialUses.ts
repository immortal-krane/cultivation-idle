import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { ITEMS } from '../../data/items';
import { FISH_BY_ID } from '../../data/fishing';
import { CROP_BY_ID, type CropDef } from '../../data/farming';
import { CROP_KIND, KIND_NAMES } from '../../data/garden';
import type { SkillActionDef } from '../../data/types';
import type { GameContext, GameState, PlotState } from '../state';
import { isUnlocked } from './tutorial';
import { pondOpen } from './fishing';
import { fertiliserOn, fertiliserYield, gardenTopYield } from './garden';
import { gatherToolBonus } from './enchanting';
import { growthRate, growthTarget, plotCount } from './farming';
import { rootGrowthMult, rootHarvest } from './races';

// The Foundations audit, 8 Dec 2026: herbs, ore and wood say what you can make with them now; a fish
// you have caught says which baits it has taken and what it is for; a field says what comes in next and
// what its fertiliser does. Only what the player can already reach is told: a locked recipe, a fish
// not yet caught and a bait not yet tried stay unsaid.

/** Whether a recipe is listed and open to you (ui/recipeFound.ts `recipeFound`, passed in so the engine stays free of the UI). */
export type RecipeOpen = (a: SkillActionDef) => boolean;

const baseOf = (itemId: string) => ITEMS[itemId]?.baseId ?? itemId;

let usersByItem: Record<string, SkillActionDef[]> | null = null;
/** Every recipe by the base items it takes, worked out once: the recipe list is fixed. Casts are left out (bait is their only input). */
function usersOf(itemId: string): SkillActionDef[] {
  if (!usersByItem) {
    const m: Record<string, SkillActionDef[]> = {};
    for (const a of Object.values(SKILL_ACTIONS)) {
      if (a.fishing) continue;
      for (const i of a.inputs) {
        const list = (m[baseOf(i.itemId)] ??= []);
        if (!list.includes(a)) list.push(a);
      }
    }
    usersByItem = m;
  }
  return usersByItem[baseOf(itemId)] ?? [];
}

/** A use of a material: the recipe, and the page that holds it. */
export interface MaterialUse {
  actionId: string;
  name: string;
  icon: string;
  skillName: string;
  /** The page key, as `useGo` takes it, and the card to find there. */
  page: string;
  focus: string;
}

/**
 * The recipes you can make now with this material, on pages you have, the highest level first: the
 * one most worth gathering it for leads. Recipes still locked are never in it.
 */
export function materialUses(s: GameState, itemId: string, open: RecipeOpen): MaterialUse[] {
  return usersOf(itemId)
    .filter((a) => open(a) && isUnlocked(s, `skill:${a.skill}`))
    .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name))
    .map((a) => ({ actionId: a.id, name: a.name, icon: a.icon, skillName: SKILLS[a.skill].name, page: `skill:${a.skill}`, focus: `recipe:${a.id}` }));
}

/** What a fish you have caught is known for: the baits it has taken (from the fish book), and where it goes. */
export interface FishNote {
  fishId: string;
  /** Baits it has bitten on, by name, as the fish book has it. */
  baits: string[];
  uses: MaterialUse[];
  /** A spirit fish, with the pond built: a pair of it breeds there. */
  pond: boolean;
}

/** Notes for every fish this cast has caught. A fish never caught anywhere is not named. */
export function fishNotes(s: GameState, actionId: string, open: RecipeOpen): FishNote[] {
  const book = s.fishing?.book ?? {};
  return (book[actionId] ?? []).map((fishId) => {
    const baits: string[] = [];
    for (const [castId, caught] of Object.entries(book)) {
      const bait = SKILL_ACTIONS[castId]?.fishing?.bait;
      if (bait && caught.includes(fishId) && !baits.includes(ITEMS[bait].name)) baits.push(ITEMS[bait].name);
    }
    return { fishId, baits, uses: materialUses(s, fishId, open), pond: !!FISH_BY_ID[fishId]?.spirit && pondOpen(s) };
  });
}

/** What a field's fertiliser does for the crop in it, in a few words, or null when it has none. */
export function fertiliserEffect(plot: PlotState, crop: CropDef): string | null {
  const f = fertiliserOn(plot);
  if (!f) return null;
  const parts: string[] = [];
  const more = Math.round(fertiliserYield(f, crop) * 100);
  const kind = CROP_KIND[crop.id];
  if (more > 0) parts.push(`+${more}% harvest${f.suits && f.suits === kind ? ` (it suits ${KIND_NAMES[kind]})` : ''}`);
  if (f.speedPct) parts.push(`grows ${f.speedPct}% faster`);
  if (f.rareMult && f.rareMult > 1 && crop.bonus) parts.push(`its rare find ${f.rareMult}× as often`);
  return parts.length ? parts.join(', ') : null;
}

/** The next field to come in: which, what, how many (before luck and laws), and how long. */
export interface NextHarvest {
  index: number;
  crop: CropDef;
  itemId: string;
  min: number;
  max: number;
  /** Seconds until ripe: 0 when ready, Infinity while the fields stand still. */
  inSec: number;
}

export function nextHarvest(g: GameContext): NextHarvest | null {
  const s = g.state;
  const rate = growthRate(g);
  let best: NextHarvest | null = null;
  for (let i = 0; i < plotCount(s); i++) {
    const plot = s.farming.plots[i];
    const crop = plot?.crop ? CROP_BY_ID[plot.crop] : undefined;
    if (!plot || !crop) continue;
    // As the field grows and is brought in (systems/farming.ts tickFarming and harvest).
    const quick = (1 + (fertiliserOn(plot)?.speedPct ?? 0) / 100) * rootGrowthMult(s, i);
    const left = Math.max(0, growthTarget(crop) - plot.growthSec);
    const inSec = left === 0 ? 0 : rate > 0 ? left / (rate * quick) : Infinity;
    if (best && inSec >= best.inSec) continue;
    const grown = (1 + fertiliserYield(fertiliserOn(plot), crop)) * (1 + (g.mods().farmingYieldPct + gatherToolBonus(s, 'farming').yieldPct) / 100 + gardenTopYield(s)) * rootHarvest(s, i);
    best = { index: i, crop, itemId: crop.harvest, min: Math.round(crop.yield[0] * grown), max: Math.round(crop.yield[1] * grown), inSec };
  }
  return best;
}
