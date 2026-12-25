// A place that moves (data/steamWorks.ts, RoamDef): a market of boats, a camp, a cart, a grove. Where it stands goes by the days of the
// walk alone, so it is the same for whoever asks, and nothing is saved.
import type { RoamDef } from '../../data/steamWorks';
import type { GameState } from '../../engine/state';
import { stepOf, walkDay } from '../../engine/systems/known';
import { TASK_BY_ID } from '../tasks/list';
import { DEF } from '../works/defs';

export const stopOn = (r: RoamDef, day: number): RoamDef['stops'][number] => r.stops[Math.floor(day / r.days) % r.stops.length];
/** It has come to rest, by what they did: from then on it is at none of its stops, and lies where they chose. */
const rests = (s: GameState, r: RoamDef): boolean => { const t = r.rests ? TASK_BY_ID.get(r.rests) : undefined; return !!t && stepOf(s, t.id) >= t.parts.length; };
/** The stop a roam stands at today, or empty when there is no such roam, or it goes round no more. */
export const stopNow = (s: GameState, id: string): string => { const r = DEF.roams.get(id); return r && !rests(s, r) ? stopOn(r, walkDay(s)).id : ''; };
/** Every moving place of a land, for the client and the map: where it is, and in how many days it goes on. */
export const roamsNow = (s: GameState, land: string): { id: string; place: string; stop: string; near: string; says: string; left: number }[] =>
  [...DEF.roams.values()].filter((r) => r.place.startsWith(`${land}:`) && !rests(s, r)).map((r) => { const at = stopOn(r, walkDay(s)); return { id: r.id, place: r.place, stop: at.id, near: at.near, says: at.says, left: r.days - (walkDay(s) % r.days) }; });
