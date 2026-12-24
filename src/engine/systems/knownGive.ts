// Something handed over for somebody of the Steam world, and the step it earns at a place (systems/known.ts). It pays
// nothing: the step is all that comes of it. Apart from known.ts because the state is made with that file, and the ring
// (inventory.ts) needs the state.
import { ITEMS } from '../../data/items';
import type { GameContext, GameState } from '../state';
import { haveAnyGrade, payAnyGrade } from './inventory';
import { noteMet, stepOf, takeStep, timesMet } from './known';
import { isLocked } from './settlement';
import { DAY_REAL_SEC } from '../../data/time';

export interface Given { itemId: string; qty: number }

/** Whether this place was already given to on this day of the calendar. The day is kept as a meeting with the place itself. */
const givenToday = (s: GameState, place: string): boolean => timesMet(s, place) > 0 && s.known.people[place].day >= Math.floor(s.time.worldSec / DAY_REAL_SEC);

/** Why these cannot be given for this step now, or null. Any grade of a thing will do; a locked one, or the copy a natal bond lives in, stays. */
export function giveBlocker(s: GameState, place: string, step: number, items: Given[], onceADay = false): string | null {
  if (step !== stepOf(s, place) + 1) return 'That is done already.';
  if (onceADay && givenToday(s, place)) return 'You have brought it today. Come back tomorrow.';
  const plain = items.every((x) => Object.hasOwn(ITEMS, x.itemId) && !ITEMS[x.itemId].baseId && Number.isInteger(x.qty) && x.qty > 0);
  if (!items.length || !plain || new Set(items.map((x) => x.itemId)).size !== items.length) return 'There is nothing to give.';
  for (const { itemId, qty } of items) {
    const { name } = ITEMS[itemId];
    if (isLocked(s, itemId)) return `${name} is locked in your ring. Unlock it there first.`;
    const have = Math.floor(haveAnyGrade(s, itemId));
    if (have < qty) return `You hold ${have} of ${qty} ${name}.`;
  }
  return null;
}

/** Give them, plainest first, and take the step: all of it or nothing. */
export function giveForStep(g: GameContext, place: string, step: number, items: Given[], onceADay = false): boolean {
  const s = g.state;
  if (giveBlocker(s, place, step, items, onceADay)) return false;
  // The step first: a place whose name the store does not take, or a full store, must cost nothing.
  if (onceADay && !noteMet(s, place)) return false;
  if (!takeStep(s, place, step)) return false;
  for (const { itemId, qty } of items) payAnyGrade(s, itemId, qty);
  g.log(`You part with ${items.map((x) => `${x.qty} ${ITEMS[x.itemId].name}`).join(' and ')}.`, 'info');
  g.invalidate();
  return true;
}
