// How close somebody is (data/steamWorks.ts, BOND_AT): a person of a place, or a kept animal. Most of it is not kept but counted from
// what the save knows anyway: how often they spoke (three days at the most, so that nobody has to come back only to nod), what
// was done of all that this person ever asked for, and the keepsakes shown. Only gifts and care are points of their own
// (engine/systems/world/bond.ts).
import { BOND_AT } from '../../data/steamWorks';
import type { GameState } from '../../engine/state';
import { stepOf, timesMet } from '../../engine/systems/known';
import type { Spot } from '../spots/types';
import { usesOf } from '../tasks/keeps';
import { TASK_BY_ID } from '../tasks/list';

export const TALK_MOST = 3, FOR_TASK = 3, FOR_SHOWN = 2, FOR_GIFTS = 12;
const own = (s: GameState, id: string): number => (Object.hasOwn(s.kept.world.bonds, id) ? s.kept.world.bonds[id].p : 0);

/** `who`: somebody of this place by their id here, or a kept animal by its own. */
export function bondPoints(s: GameState, spot: Spot, who: string): number {
  const p = spot.people.find((x) => x.id === who);
  if (!p) return own(s, who);
  const id = `${spot.id}.${who}`;
  let n = Math.min(TALK_MOST, timesMet(s, `${id}.met`)) + Math.min(FOR_GIFTS, own(s, id));
  for (const t of p.offers ?? []) { const task = TASK_BY_ID.get(t); if (task && stepOf(s, t) >= task.parts.length) n += FOR_TASK; }
  for (const t of TASK_BY_ID.values()) if (usesOf(t).some(([, u]) => u.is === 'show' && u.to === id) && stepOf(s, `${t.id}.used`)) n += FOR_SHOWN;
  return n;
}
/** 0 a stranger, 1 to 5 as BOND_NAMES has them. */
export const bondStage = (s: GameState, spot: Spot, who: string): number => { const n = bondPoints(s, spot, who); return BOND_AT.filter((x) => n >= x).length; };
