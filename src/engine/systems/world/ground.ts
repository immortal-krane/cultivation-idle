// A ground to sit at (data/steamWorks.ts, GroundDef): the same place, understood one depth further each time they come back for it.
// A sitting takes its minutes by the world's clock from the moment they sat down, as cultivation goes by it, and nothing is lost by
// getting up too soon: whoever comes back finds the minutes they had. They sit at one ground at a time.
//
// One deepening on a real day, over all grounds. What it gives is the topic of that depth, and at every second depth the tenth of a
// level that a place may give (knownGain.ts), once ever: a twentieth for each depth, which is the least that gift can be cut to.
import { daoOpen } from '../../../data/daos';
import type { GroundDef } from '../../../data/steamWorks';
import { wallClock } from '../../clock';
import type { GameContext, GameState } from '../../state';
import { RANKED } from '../blessing';
import { localDay } from '../festivals';
import { hadBy, noteStamp } from '../known';
import { gainAt } from '../knownGain';
import { isKey, WORLD_MOST, type WorldKept } from './state';

const DEEPER = 'ground.deeper';
export const INSIGHT_EVERY = 2;

type Kept = WorldKept['grounds'][string];
export const groundOf = (s: GameState, key: string): Kept => (Object.hasOwn(s.kept.world.grounds, key) ? s.kept.world.grounds[key] : { depth: 0, since: 0 });
/** How deep they are, by a list that may have grown shorter since. */
export const depthOf = <A>(s: GameState, key: string, def: GroundDef<A>): number => Math.min(def.depths.length, groundOf(s, key).depth);
export const deepenedToday = (s: GameState): boolean => hadBy(s, DEEPER, localDay(wallClock()));

/** Seconds of the sitting still to go: 0 when it is sat to its end, -1 when they are not sitting for anything here. */
export function leftToSit<A>(s: GameState, key: string, def: GroundDef<A>): number {
  const { since } = groundOf(s, key), next = def.depths[depthOf(s, key, def)];
  return since > 0 && next ? Math.max(0, next.minutes * 60 - Math.max(0, s.time.worldSec - since)) : -1;
}

/** Why nothing further can be found here now, or null. `may`: whether what the next depth asks for holds, which the caller works out. */
export function deeperWhy<A>(s: GameState, key: string, def: GroundDef<A>, may: boolean): string | null {
  const next = def.depths[depthOf(s, key, def)], all = s.kept.world.grounds;
  if (s.legacy.seasonal) return RANKED;
  if (!next) return 'You have found all there is to find here.';
  if (!may) return next.hint;
  if (deepenedToday(s)) return 'Something has become clear to you today already. Let it settle until tomorrow.';
  return isKey(key) && (Object.hasOwn(all, key) || Object.keys(all).length < WORLD_MOST) ? null : 'There is nothing to find here.';
}

/** Sit down for the next depth. Whoever had sat down for it before goes on from there. */
export function sitDown<A>(g: GameContext, key: string, def: GroundDef<A>, may: boolean): boolean {
  const s = g.state, all = s.kept.world.grounds, now = Math.max(1, s.time.worldSec);
  if (deeperWhy(s, key, def, may)) return false;
  for (const [k, v] of Object.entries(all)) if (k !== key) v.since = 0;
  const { since } = groundOf(s, key);
  all[key] = { depth: depthOf(s, key, def), since: since > 0 && since <= now ? since : now };
  g.invalidate();
  return true;
}

/** What came of a sitting that is sat to its end: which depth it was, 1 the first, and what was given. Null when nothing did. */
export function understand<A>(g: GameContext, key: string, def: GroundDef<A>, may: boolean): { depth: number; says: string; said: string[] } | null {
  const s = g.state;
  if (deeperWhy(s, key, def, may) || leftToSit(s, key, def) !== 0) return null;
  if (!noteStamp(s, DEEPER, localDay(wallClock()))) return null;
  const depth = depthOf(s, key, def) + 1, { says, topic } = def.depths[depth - 1];
  s.kept.world.grounds[key] = { depth, since: 0 };
  const said: string[] = [];
  // Under the ground's own name and not the town's: one that is in every house of a kind gives once. A Dao that their realm does
  // not open yet teaches nothing, so what it owes them is made good with a later depth.
  if (daoOpen(s.player.realm, def.dao)) for (let n = INSIGHT_EVERY; n <= depth; n += INSIGHT_EVERY) said.push(...gainAt(g, `${def.id}.d${n}`, { insight: def.dao }));
  if (topic) said.push(...gainAt(g, `${def.id}.d${depth}`, { topic }));
  g.invalidate();
  return { depth, says, said };
}
