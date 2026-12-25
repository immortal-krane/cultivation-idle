// Telling one thing from another (data/steamWorks.ts, EyeDef). Three lots on a day of the walk. Which lot comes next goes by how many
// they have seen, through an order of the eye's own: no page opened again brings another, a lot that nobody answered waits for the
// next day, and none comes back before all the others have been seen. Wrong costs nothing, and the why is told either way.
import { EYE_AT, LOTS_A_DAY, type EyeDef, type LotDef } from '../../../data/steamWorks';
import type { GameContext, GameState } from '../../state';
import { RANKED } from '../blessing';
import { takeStep, walkDay } from '../known';
import { gainAt } from '../knownGain';
import { isUnlocked } from '../tutorial';
import { isKey, WORLD_MOST, type WorldKept } from './state';

/** A number that is the same for the same words, wherever it is asked. */
export function hashOf(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  return Math.imul(h, 2246822519) >>> 0;
}

type Kept = Required<WorldKept['eyes'][string]>;
export const eyeOf = (s: GameState, key: string): Kept => ({ right: 0, seen: 0, day: 0, today: 0, ...(Object.hasOwn(s.kept.world.eyes, key) ? s.kept.world.eyes[key] : {}) });
/** 0 none yet, 1 to 3 as the eye names them. */
export const eyeRank = (right: number): number => EYE_AT.filter((n) => right >= n).length;
const seenToday = (s: GameState, key: string): number => { const e = eyeOf(s, key); return e.day >= walkDay(s) ? e.today : 0; };
export const lotsLeft = (s: GameState, key: string): number => Math.max(0, LOTS_A_DAY - seenToday(s, key));

/** Why there is nothing to look at now, or null. */
export function eyeWhy(s: GameState, key: string, def: EyeDef): string | null {
  const all = s.kept.world.eyes;
  if (s.legacy.seasonal) return RANKED;
  if (!def.lots.length || !isKey(key) || (!Object.hasOwn(all, key) && Object.keys(all).length >= WORLD_MOST)) return 'There is nothing to look at.';
  return lotsLeft(s, key) ? null : 'You have looked long enough for one day. After three, everything looks alike.';
}
/** The lot before them now, or null when there is none. */
export function lotNow(s: GameState, key: string, def: EyeDef): LotDef | null {
  if (eyeWhy(s, key, def)) return null;
  const order = def.lots.map((lot) => ({ lot, h: hashOf(`${key}/${lot.id}`) })).sort((a, b) => a.h - b.h || (a.lot.id < b.lot.id ? -1 : 1));
  return order[eyeOf(s, key).seen % order.length].lot;
}

export interface Told { right: boolean; why: string; /** The rank just reached, or 0. */ rank: number; said: string[] }
/** Say what it is. Null when this is not the lot before them, as on an old page, or no answer to it. */
export function tellLot(g: GameContext, key: string, def: EyeDef, lotId: string, answer: string): Told | null {
  const s = g.state, lot = lotNow(s, key, def);
  if (!lot || lot.id !== lotId || !def.answers.some((a) => a.id === answer)) return null;
  const had = eyeOf(s, key), today = seenToday(s, key), right = lot.right === answer;
  const now = had.right + (right ? 1 : 0), rank = eyeRank(now) > eyeRank(had.right) ? eyeRank(now) : 0;
  const day = Math.max(had.day, walkDay(s));
  // A day that is over counts for nothing any more, and there is a row for every house of a kind in every town.
  for (const e of Object.values(s.kept.world.eyes)) if (e.day !== undefined && e.day < day) { delete e.day; delete e.today; }
  s.kept.world.eyes[key] = { right: now, seen: had.seen + 1, day, today: today + 1 };
  const said: string[] = [];
  // The day's lesson in its profession. One that is still closed says so with the first lot, and not with all three.
  if (right && def.skill && (!today || isUnlocked(s, `skill:${def.skill}`))) said.push(...gainAt(g, `${def.id}.lot`, { skill: def.skill }));
  const gift = rank ? def.gives?.[rank - 1] : undefined;
  // Under the eye's own name and not the town's: one that is in every house of a kind gives once.
  if (gift && takeStep(s, `${def.id}.gave${rank}`, 1)) said.push(...gainAt(g, `${def.id}.r${rank}`, gift));
  g.invalidate();
  return { right, why: lot.why, rank, said };
}
