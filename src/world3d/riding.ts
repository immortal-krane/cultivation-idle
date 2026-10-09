import { BEAST_BY_ID } from '../data/beasts';
import type { Follower } from './followers';

/**
 * Riding a tamed beast through the walk (Roadmap stage 1, docs/SPEC.md "Riding"). Pure: which beast
 * can carry you, how much faster it goes, and where you sit. The walker keeps the ride, the scene
 * draws it, R gets on and off.
 *
 * Only the big beasts carry anybody (BeastSpeciesDef.mount), and only once their model has been
 * made: a rider on a painted card would look like what it is.
 */

/** How much faster than your own feet a mount goes, walking or running. */
export const RIDE_PACE = 1.8;

export interface Ride {
  /** The follower carrying you (Follower.key): it stops following and goes under you. */
  key: string;
  species: string;
  name: string;
  /** How tall the beast is drawn while ridden, and where on that height you sit. */
  height: number;
  seat: number;
}

/** The beast you would ride: the first one out with you that is big enough and has a model. */
export function mountFor(followers: Follower[], hasModel: (species: string) => boolean): Ride | null {
  for (const f of followers) {
    if (f.kind !== 'beast' || !f.species) continue;
    const def = BEAST_BY_ID[f.species];
    if (!def?.mount || !hasModel(f.species)) continue;
    return { key: f.key, species: f.species, name: def.name, height: def.mount.height, seat: def.mount.seat };
  }
  return null;
}

/** Why R does nothing, in words, when there is nothing to ride. */
export function noMountReason(followers: Follower[]): string {
  const beasts = followers.filter((f) => f.kind === 'beast' && f.species);
  if (!beasts.length) return 'You have no beast out with you to ride.';
  const big = beasts.find((f) => BEAST_BY_ID[f.species!]?.mount);
  if (!big) return 'None of the beasts with you is big enough to carry you.';
  return `Your ${BEAST_BY_ID[big.species!].name} is not ready to be ridden yet.`;
}

/** How high your feet leave the ground in the saddle: where the seat is. */
export function seatHeight(ride: Ride): number {
  return ride.height * ride.seat;
}
