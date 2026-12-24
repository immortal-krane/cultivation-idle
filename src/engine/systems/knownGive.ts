// Something handed over for somebody of the Steam world, and the step it earns at a place (systems/known.ts): that pays
// nothing, the step is all that comes of it. And the small pay for a day's work there (payForWork). Apart from known.ts because the state is made with that file, and the ring
// (inventory.ts) needs the state.
import { ITEMS } from '../../data/items';
import { earnStones, type GameContext, type GameState } from '../state';
import { addItem, haveAnyGrade, payAnyGrade } from './inventory';
import { metToday, noteMet, stepOf, takeStep } from './known';
import { isLocked } from './settlement';

export interface Given { itemId: string; qty: number }

/** Why these cannot be given for this step now, or null. Any grade of a thing will do; a locked one, or the copy a natal bond lives in, stays. */
export function giveBlocker(s: GameState, place: string, step: number, items: Given[], onceADay = false): string | null {
  if (step !== stepOf(s, place) + 1) return 'That is done already.';
  if (onceADay && metToday(s, place)) return 'You have brought it today. Come back tomorrow.';
  return cannotPart(s, items);
}

/** Why these cannot be handed over, whatever for, or null. */
export function cannotPart(s: GameState, items: Given[]): string | null {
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

/** What a day's work at a place of the Steam world pays: a few spirit stones, or one ingredient. */
export type WorkPay = { stones: number } | { itemId: string };
/** The most it may be worth, in spirit stones: about three kills in the first lands, so that nobody works for the pay (owner, 2026-12-24). */
export const WORK_PAY_MOST = 20;
export function fairPay(pay: WorkPay): boolean {
  if ('stones' in pay) return !('itemId' in pay) && Number.isInteger(pay.stones) && pay.stones > 0 && pay.stones <= WORK_PAY_MOST;
  return Object.hasOwn(ITEMS, pay.itemId) && !ITEMS[pay.itemId].baseId && ITEMS[pay.itemId].sellPrice > 0 && ITEMS[pay.itemId].sellPrice <= WORK_PAY_MOST;
}
/** Pay for work at a place: once on any day there, whoever asks. */
export function payForWork(g: GameContext, place: string, pay: WorkPay): boolean {
  const s = g.state;
  if (!fairPay(pay) || !noteMet(s, `${place}.paid`)) return false;
  if ('stones' in pay) earnStones(s, pay.stones, 'Odd jobs');
  else addItem(s, pay.itemId, 1);
  g.log(`You are given ${payWords(pay)} for your work.`, 'loot');
  g.invalidate();
  return true;
}
export const payWords = (pay: WorkPay): string => ('stones' in pay ? `${pay.stones} spirit stone${pay.stones === 1 ? '' : 's'}` : `1 ${ITEMS[pay.itemId].name}`);
