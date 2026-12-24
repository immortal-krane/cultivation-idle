// Being taken somewhere (data/steamWorks.ts, RideDef): the hours, the sky, the stops that are shut, the fare, and what is said on the
// way. The client carries them. The fare is taken once for one ride, however often an old page is pressed.
import type { Hours, RideDef, StopDef } from '../../../data/steamWorks';
import { spendStones, type GameContext, type GameState } from '../../state';
import { noteStamp, lastStamp, walkDay } from '../known';
import { hashOf } from './eye';

export const FARE_MOST = 5;
const LAST = 'ride.last';
/** What the caller knows of the moment. `hour` is NaN and `sky` empty when nobody can say; then nothing is refused for them. */
export interface Moment { hour: number; sky: string }

const within = (hour: number, [from, until]: Hours): boolean => (from <= until ? hour >= from && hour < until : hour >= from || hour < until);
export const fareOf = <A>(def: RideDef<A>): number => Math.min(FARE_MOST, Math.max(0, Math.floor(def.fare) || 0));
const clock = (h: number): string => (h === 0 || h === 24 ? 'midnight' : h === 12 ? 'noon' : h < 12 ? `${h} in the morning` : h < 18 ? `${h - 12} in the afternoon` : `${h - 12} in the evening`);

/** Why nobody sets out at all now, or null. */
export function rideWhy<A>(s: GameState, def: RideDef<A>, { hour, sky }: Moment): string | null {
  if (s.combat) return 'Not in the middle of a fight.';
  if (def.hours && !Number.isNaN(hour) && !within(hour, def.hours)) return `It goes from ${clock(def.hours[0])} to ${clock(def.hours[1])}.`;
  if (def.sky && sky && !def.sky.includes(sky)) return 'Not in this weather. It goes again when the sky changes.';
  const fare = fareOf(def);
  return s.spiritStones < fare ? `The fare is ${fare} spirit ${fare === 1 ? 'stone' : 'stones'}, and you have not got it.` : null;
}
/** Why it does not stop there for them, or null. `may`: whether what the stop asks for holds. */
export const stopWhy = <A>(stop: StopDef<A>, may: boolean): string | null => (may ? null : stop.shut || 'It does not stop there today.');

/** What is told on the way today: one a day, all of them before the first comes again. */
export const talkOf = <A>(s: GameState, def: RideDef<A>): string => (def.talk.length ? def.talk[(walkDay(s) + (hashOf(def.id) % def.talk.length)) % def.talk.length] : '');
/** The moment a page is made at. It belongs in its buttons: a page older than the last ride takes nobody anywhere. */
export const pageStamp = (s: GameState): number => Math.floor(s.time.worldSec);

/** Pay and go. `stamp`: the page's. Null when nobody was taken, and then nothing was paid. */
export function ride<A>(g: GameContext, def: RideDef<A>, place: string, may: boolean, moment: Moment, stamp: number): { to: string; by: string; talk: string } | null {
  const s = g.state, stop = def.stops.find((x) => x.place === place), now = pageStamp(s);
  if (!stop || stopWhy(stop, may) || rideWhy(s, def, moment)) return null;
  if (!Number.isInteger(stamp) || stamp > now || stamp <= lastStamp(s, LAST) || !noteStamp(s, LAST, now)) return null;
  const fare = fareOf(def);
  if (fare) spendStones(s, fare, 'Fares');
  g.invalidate();
  return { to: stop.place, by: def.by, talk: talkOf(s, def) };
}
