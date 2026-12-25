// A bed for the night, a cup of water, a chest that keeps, and a small house and a boat of one's own (docs/world-plan/
// TWO-LANDS-PLAN.md, S9). None of it makes anybody stronger.
import { ITEMS } from '../../data/items';
import { BED_PRICE, BLUE_BOWLS, BOWL_MEAL_MULT, CUP_HEAL, MORNING_HOUR } from '../../data/steamCrafts';
import { CUP } from '../../data/steamGoods';
import { spendStones, type GameContext, type GameState } from '../state';
import { playerStats } from '../stats';
import { addItem, activeMeal, consumeFood, itemCount, removeItem } from './inventory';
import type { BoatChange } from './kept';
import { isTravelling } from './place';
import { isLocked, toggleLock } from './settlement';

export type BedAt = 'inn' | 'house';
/** Why they cannot lie down here now, or null. */
export function bedWhy(s: GameState, where: BedAt): string | null {
  if (s.combat) return 'Not in the middle of a fight.';
  if (isTravelling(s)) return 'You are on the road.';
  if (where === 'house') return s.kept.house ? null : 'You have no house here.';
  return s.spiritStones < BED_PRICE ? `A bed is ${BED_PRICE} spirit stones, and you have not got them.` : null;
}
/**
 * Sleep until the morning. The hour is for the world's own sky to be set to: no time goes by for anything that ripens, or one
 * could sleep a jar of wine old.
 */
export function sleepAt(g: GameContext, where: BedAt): { hour: number } | null {
  const s = g.state;
  if (bedWhy(s, where)) return null;
  if (where === 'inn') spendStones(s, BED_PRICE, 'Inns');
  s.player.hp = Math.max(s.player.hp, playerStats(s, g.mods()).maxHp);
  g.log('You sleep, and it is morning.', 'info');
  g.invalidate();
  return { hour: MORNING_HOUR };
}

export function cupWhy(s: GameState, how: 'fill' | 'drink'): string | null {
  if (how === 'fill') return itemCount(s, CUP.empty) > 0 ? null : itemCount(s, CUP.full) > 0 ? 'It is full already.' : 'You have no cup.';
  if (itemCount(s, CUP.full) < 1) return 'There is nothing in it.';
  return s.combat ? 'Not in the middle of a fight.' : null;
}
const swap = (g: GameContext, from: string, to: string): boolean => {
  if (!removeItem(g.state, from, 1)) return false;
  addItem(g.state, to, 1);
  g.invalidate();
  return true;
};
export const fillCup = (g: GameContext): boolean => !cupWhy(g.state, 'fill') && swap(g, CUP.empty, CUP.full);
export function drinkCup(g: GameContext): boolean {
  const s = g.state;
  if (cupWhy(s, 'drink') || !swap(g, CUP.full, CUP.empty)) return false;
  const { maxHp } = playerStats(s, g.mods());
  s.player.hp = Math.max(s.player.hp, Math.min(maxHp, s.player.hp + maxHp * CUP_HEAL));
  return true;
}

/** A dish at their own table. Out of one of the blue bowls the meal is felt a little longer. */
export function eatAtHome(g: GameContext, itemId: string): boolean {
  const s = g.state;
  if (!consumeFood(g, itemId)) return false;
  const meal = ITEMS[itemId].food?.buff && activeMeal(s);
  if (meal && !s.legacy.seasonal && BLUE_BOWLS.some((id) => itemCount(s, id) > 0)) meal.remainingSec *= BOWL_MEAL_MULT;
  return true;
}

// ── The camphor chest: the ring's own lock, seen from the other side ──
export const inChest = (s: GameState): string[] => s.locked.filter((id) => itemCount(s, id) > 0);
export function chestWhy(s: GameState, itemId: string): string | null {
  if (itemCount(s, 'furn_camphorChest') < 1) return 'You have no chest.';
  return Object.hasOwn(ITEMS, itemId) && itemCount(s, itemId) > 0 ? null : 'You have none of that.';
}
function setLock(g: GameContext, itemId: string, on: boolean): boolean {
  if (chestWhy(g.state, itemId) || isLocked(g.state, itemId) === on) return false;
  toggleLock(g, itemId);
  return true;
}
export const putInChest = (g: GameContext, itemId: string): boolean => setLock(g, itemId, true);
export const takeFromChest = (g: GameContext, itemId: string): boolean => setLock(g, itemId, false);

// ── The house at Whistling Canes, and the boat: once, and for good ──
export function takeHouse(g: GameContext): boolean {
  if (g.state.kept.house) return false;
  g.state.kept.house = true;
  g.log('The small house at Whistling Canes is yours.', 'success');
  return true;
}
export function takeBoat(g: GameContext): boolean {
  if (g.state.kept.boat.own) return false;
  g.state.kept.boat.own = true;
  g.log('The boat is yours.', 'success');
  return true;
}
/** Whoever builds boats makes theirs better: one of its three changes, for nothing, when it has not got it. */
export function betterBoat(g: GameContext, change: BoatChange): boolean {
  const { boat } = g.state.kept;
  if (!boat.own || boat[change]) return false;
  boat[change] = true;
  g.invalidate();
  return true;
}
const FITTING: Record<BoatChange, string> = { sail: 'boat_sail', tank: 'boat_tank', lantern: 'boat_lantern' };
export function fitWhy(s: GameState, change: BoatChange): string | null {
  if (!Object.hasOwn(FITTING, change)) return 'There is nothing to fit.';
  if (!s.kept.boat.own) return 'You have no boat.';
  if (s.kept.boat[change]) return 'Your boat has one.';
  return itemCount(s, FITTING[change]) > 0 ? null : `You have no ${ITEMS[FITTING[change]].name}.`;
}
export function fitBoat(g: GameContext, change: BoatChange): boolean {
  if (fitWhy(g.state, change) || !removeItem(g.state, FITTING[change], 1)) return false;
  g.state.kept.boat[change] = true;
  g.invalidate();
  return true;
}
