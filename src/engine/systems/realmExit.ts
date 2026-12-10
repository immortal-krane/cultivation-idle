// While inside a secret realm (or a festival's): the last safe exit, the time left, and what stepping
// out now gives up (the Foundations audit, 8 Dec 2026). Read only: nothing here changes the game.
//
// Only what the player already knows is said: the floor count and the guardian at the bottom, the
// safe point every few floors, and the bag they carry. Nothing is said of what an unseen floor or an
// untaken passage of a fork holds.

import { SAFE_POINT_EVERY } from '../../data/secretRealms';
import type { GameState } from '../state';
import { currentRealm } from './secretRealm';

export interface RealmExit {
  /** Seconds until the realm closes and puts you out, bag and all. */
  secondsLeft: number;
  /** The deepest safe point passed, where the bag was last secured; 0 for none yet (only the gate). */
  lastSafeFloor: number;
  /** The next safe point ahead, or null when none is left before the guardian. */
  nextSafeFloor: number | null;
  /** Leaving is offered now: this floor is settled, or the guardian may be left undisturbed. */
  canLeaveNow: boolean;
  /** Kinds of find in the unsecured bag (spirit stones count as one), lost if you are struck down. */
  bagFinds: number;
  /** Floors below this one not yet reached. */
  floorsLeft: number;
  /** The guardian is still to be faced: always, while the run lasts, as beating it ends the run. */
  guardianAhead: boolean;
}

export function realmExit(state: GameState, now: number): RealmExit | null {
  const run = state.secretRealms.run;
  const def = currentRealm(state);
  if (!run || !def) return null;
  const settled = run.event.resolved;
  // A safe point secures the bag once its floor is settled.
  const passed = settled ? run.floor : run.floor - 1;
  const lastSafeFloor = Math.floor(Math.max(0, passed) / SAFE_POINT_EVERY) * SAFE_POINT_EVERY;
  const next = lastSafeFloor + SAFE_POINT_EVERY;
  const nextSafeFloor = next <= def.floors ? next : null;
  return {
    secondsLeft: Math.max(0, (run.closesAt - now) / 1000),
    lastSafeFloor,
    nextSafeFloor,
    canLeaveNow: settled || run.event.type === 'guardian',
    bagFinds: Object.keys(run.bag).length + (run.bagStones > 0 ? 1 : 0),
    floorsLeft: Math.max(0, def.floors - run.floor),
    guardianAhead: true,
  };
}

/** The lines the realm page shows under the floor bar. */
export function realmExitLines(state: GameState, now: number, span: (sec: number) => string): { text: string; tone: 'faint' | 'warning' }[] {
  const x = realmExit(state, now);
  if (!x) return [];
  const out: { text: string; tone: 'faint' | 'warning' }[] = [];
  out.push({ text: `Time left: ${span(x.secondsLeft)}. When the realm closes it puts you out with your bag.`, tone: x.secondsLeft < 300 ? 'warning' : 'faint' });
  const safe = x.lastSafeFloor > 0 ? `Last safe point: floor ${x.lastSafeFloor}, your finds up to there are secured.` : 'No safe point passed yet.';
  out.push({ text: x.nextSafeFloor ? `${safe} Next: floor ${x.nextSafeFloor}.` : safe, tone: 'faint' });
  const gives: string[] = [];
  if (x.floorsLeft > 0) gives.push(`${x.floorsLeft} deeper floor${x.floorsLeft === 1 ? '' : 's'}`);
  if (x.guardianAhead) gives.push('the guardian and what it guards');
  const giveUp = gives.length ? ` You give up ${gives.join(' and ')}, and cannot come back into this opening.` : '';
  if (x.canLeaveNow) out.push({ text: `Leave now and you keep your bag and everything secured.${giveUp}`, tone: 'faint' });
  else {
    const bag = x.bagFinds ? `If you are struck down first, your unsecured bag (${x.bagFinds} find${x.bagFinds === 1 ? '' : 's'}) is lost.` : 'Your bag is empty, so being struck down loses nothing carried.';
    out.push({ text: `Settle this floor before you can leave. ${bag}`, tone: x.bagFinds ? 'warning' : 'faint' });
  }
  return out;
}
