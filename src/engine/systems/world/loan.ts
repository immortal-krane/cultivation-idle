// Something lent (data/steamWorks.ts, LenderDef). It is written down here and nowhere else: it is no item, cannot be sold, given or
// used up, and goes back when they bring it. The days are those of the walk. Late, it is still theirs to bring back, and its
// keeper lends nothing more until then; that is all that comes of it.
import { LOANS_MOST, type LentDef } from '../../../data/steamWorks';
import type { GameContext, GameState } from '../../state';
import { RANKED } from '../blessing';
import { walkDay } from '../known';
import { isKey, type WorldKept } from './state';

export type Loan = WorldKept['loans'][number];
export const loanOf = (s: GameState, thing: string): Loan | undefined => s.kept.world.loans.find((x) => x.thing === thing);
export const loansFrom = (s: GameState, lender: string): Loan[] => s.kept.world.loans.filter((x) => x.lender === lender);
/** Days until it is wanted back. 0 is today, and under that it is late. */
export const daysLeft = (s: GameState, loan: Loan, days: number): number => days - Math.max(0, walkDay(s) - loan.day);
/** Whether something of this keeper's should have been back by now. What is on the keeper's list no more is never late. */
export const isLate = (s: GameState, lender: string, things: LentDef[]): boolean =>
  loansFrom(s, lender).some((x) => { const def = things.find((t) => t.id === x.thing); return !!def && daysLeft(s, x, def.days) < 0; });

/** Why this is not lent to them now, or null. `lender` is the name the keeper's state is kept under. */
export function lendWhy(s: GameState, lender: string, things: LentDef[], thing: string): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!isKey(lender) || !isKey(thing) || !things.some((t) => t.id === thing)) return 'That is not lent here.';
  if (loanOf(s, thing)) return 'You have it already.';
  if (isLate(s, lender, things)) return 'Something you borrowed here is late. Bring it back first.';
  return s.kept.world.loans.length >= LOANS_MOST ? `You have ${LOANS_MOST} borrowed things already. Bring one back first.` : null;
}
export function borrowIt(g: GameContext, lender: string, things: LentDef[], thing: string): boolean {
  const s = g.state;
  if (lendWhy(s, lender, things, thing)) return false;
  s.kept.world.loans.push({ lender, thing, day: walkDay(s) });
  g.invalidate();
  return true;
}
/** Bring it back to whoever lent it. It need not be on the list any more. */
export function bringBack(g: GameContext, lender: string, thing: string): boolean {
  const { world } = g.state.kept, i = world.loans.findIndex((x) => x.lender === lender && x.thing === thing);
  if (i < 0) return false;
  world.loans.splice(i, 1);
  g.invalidate();
  return true;
}
