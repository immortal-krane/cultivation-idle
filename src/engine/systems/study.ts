import { an } from '../numText';
import { HIDDEN_BY_ACTION } from '../../data/hiddenRecipes';
import { ITEMS } from '../../data/items';
import { SKILLS } from '../../data/skills';
import { addStat, type GameContext, type GameState } from '../state';
import { findHidden } from './hiddenRecipes';
import { addItem, itemCount, removeItem } from './inventory';
import { recipeFor } from './skills';
import { randInt } from '../rng';

/**
 * The study desk (roadmap stage 58, Release 3): one item at a time, learned from in one of two ways.
 * Studying it is slow and gives it back whole; taking it apart is quick, spends it and gives one of
 * its recipe's materials back. Either way you understand the recipe that makes it as well as so many
 * batches would teach you, and a lost or hidden recipe behind it is learned.
 */

/** World seconds each way takes. */
export const STUDY_SEC = 30 * 60;
export const APART_SEC = 5 * 60;
/** How many batches' worth of comprehension either way gives. */
export const STUDY_BATCHES = 25;

export type StudyMode = 'study' | 'apart';

/** The craft's recipe an item teaches: only made things, never a herb or ore a gathering spot gives. */
export function studiedRecipe(itemId: string) {
  const def = recipeFor(itemId);
  return def && SKILLS[def.skill].kind === 'artisan' ? def : null;
}

/** Why this item cannot be put on the desk now, or null. */
export function studyBlocker(state: GameState, itemId: string): string | null {
  if (state.crafting.study) return 'The study desk is busy.';
  if (itemCount(state, itemId) <= 0) return 'You hold none.';
  if (!studiedRecipe(itemId)) return 'No craft makes this: there is nothing in it to learn.';
  if ((state.locked ?? []).includes(ITEMS[itemId]?.baseId ?? itemId)) return 'It is locked in the ring.';
  return null;
}

/** Puts an item on the desk, to study or to take apart. */
/** `repeat` keeps taking apart while one is held. Studying gives the item back, so it never runs
 *  out: kept going, one item would teach a recipe forever, idle. It runs once. */
export function startStudy(g: GameContext, itemId: string, mode: StudyMode, repeat = false): boolean {
  const s = g.state;
  if (studyBlocker(s, itemId)) return false;
  removeItem(s, itemId, 1);
  s.crafting.study = { itemId, mode, endsAt: s.time.worldSec + (mode === 'study' ? STUDY_SEC : APART_SEC), ...(repeat && mode === 'apart' ? { repeat: true } : {}) };
  g.log(mode === 'study' ? `You sit down to study ${an(ITEMS[itemId].name)}.` : `You start taking ${an(ITEMS[itemId].name)} apart.`, 'info');
  g.invalidate();
  return true;
}

/** Takes the item off the desk before it is done: a study gives it back; a half-dismantled piece is lost. */
export function stopStudy(g: GameContext): void {
  const st = g.state.crafting.study;
  if (!st) return;
  if (st.mode === 'study') addItem(g.state, st.itemId, 1);
  g.state.crafting.study = null;
  g.invalidate();
}

/** Seconds left on the desk, or 0. */
export const studyLeft = (state: GameState) => (state.crafting.study ? Math.max(0, state.crafting.study.endsAt - state.time.worldSec) : 0);

/** Finishes the work on the desk once its time is up. Called every tick. */
export function tickStudy(g: GameContext): void {
  const s = g.state;
  const st = s.crafting.study;
  if (!st || s.time.worldSec < st.endsAt) return;
  s.crafting.study = null;
  const def = studiedRecipe(st.itemId);
  const name = ITEMS[st.itemId]?.name ?? 'it';
  if (st.mode === 'study') addItem(s, st.itemId, 1);
  if (!def) return;
  const skill = s.skills[def.skill];
  skill.comprehension[def.id] = (skill.comprehension[def.id] ?? 0) + def.intervalSec * STUDY_BATCHES;
  addStat(s, st.mode === 'study' ? 'itemsStudied' : 'itemsTakenApart');
  // One of what it was made of, back from taking it apart.
  const back = st.mode === 'apart' && def.inputs.length ? def.inputs[randInt(s.rng, 0, def.inputs.length - 1)] : null;
  if (back) addItem(s, back.itemId, 1);
  g.log(
    `${st.mode === 'study' ? `You finish studying the ${name}` : `The ${name} lies in pieces${back ? `; ${an(ITEMS[back.itemId].name)} is still good` : ''}`}. You understand ${def.name} at ${SKILLS[def.skill].name} better.`,
    'success',
  );
  // A lost recipe behind it is learned, and a hidden one found.
  if (def.lost && !s.roads.recipes.includes(def.id)) {
    s.roads.recipes.push(def.id);
    g.log(`📜 Its making is clear to you now: the lost recipe ${def.name}.`, 'craft');
  }
  const hidden = HIDDEN_BY_ACTION[def.id];
  if (hidden) findHidden(g, hidden, `Studying the ${name}`);
  g.invalidate();
  // "Keep going until none are left": the same again on the same item, while you hold one.
  if (st.repeat && !startStudy(g, st.itemId, st.mode, true)) g.log(`You have no more ${name} to ${st.mode === 'study' ? 'study' : 'take apart'}.`, 'info');
}
