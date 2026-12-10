import { currentMaster, guidanceReady } from '../engine/systems/lineage';
import { ageOf } from '../engine/systems/clan';
import { BEAST_BY_ID } from '../data/beasts';
import { CULTIVATE_AGE, GROWN_AGE } from '../data/clan';
import { ROOM_D, ROOM_ENTRY, ROOM_W, roomSolids, within, type Footprint, type Furnishing, type RoomKey } from '../data/abodeRooms';
import type { GameState } from '../engine/state';
import { angleDelta } from './controller';
import { followersOf, type Follower } from './followers';
import type { Look } from './people';

/**
 * Who lives in the cave abode's rooms (RoomMode.tsx): your Dao companion and the disciple at your
 * side in the hall, and your beasts in the Beast Pen, each going from one free spot in the room to
 * another and staying there a while, a beast curling up in a nest. The walk's followers
 * (followers.ts), drawn the same way (FollowersScene.tsx), at home.
 *
 * Pure: who is in which room, where a free spot is, and a step towards it.
 */

/**
 * Somebody in a room: the walk's followers at home, and the town's people in its buildings, who
 * `stay` in one place (behind the counter, at a table) and have a line or two (`lines`) for you.
 */
export type Resident = Follower & { stay?: { x: number; z: number; facing: number }; lines?: string[] };

/**
 * A master as drawn without a model: plain grey robes, white hair, a little taller than you remember.
 * One written as neither he nor she comes under a wide hat, and the game does not decide for them.
 */
function masterLook(figure: 'male' | 'female' | undefined): Look {
  return { robe: '#6f7378', trim: '#c9a24a', hair: '#e8e4dc', gender: figure ?? 'male', hat: !figure, height: 1.02 };
}

/** As many beasts as the pen shows at once; the rest are out of sight in the back. */
export const PEN_MAX = 6;

/** As many of your children as are about the hall at once; the rest are at their duties. */
export const HALL_CHILDREN = 3;

/**
 * Your children about the hall (the roadmap's clan extras): in the family's jade, as tall as their
 * years, a babe in arms knee-high and a grown child your own height.
 */
function childLook(gender: 'male' | 'female', years: number): Look {
  return { robe: gender === 'female' ? '#3f6a5e' : '#355e58', trim: '#c9a24a', hair: '#1b1614', gender, height: 0.5 + 0.47 * Math.min(1, years / 16) };
}

function childModel(gender: 'male' | 'female', years: number): string | undefined {
  if (years < CULTIVATE_AGE) return undefined;
  if (years < 12) return gender === 'male' ? 'childBoy' : 'childGirl';
  if (years < GROWN_AGE) return gender === 'male' ? 'youthMale' : 'youthFemale';
  return gender === 'male' ? 'discipleMale' : 'discipleFemale';
}

/** Who is in `room` now. */
export function residentsOf(state: GameState, room: RoomKey): Follower[] {
  if (room === 'beastPen') {
    return state.beasts.owned
      .filter((b) => BEAST_BY_ID[b.species])
      .slice(0, PEN_MAX)
      .map((b) => {
        const def = BEAST_BY_ID[b.species];
        return { key: `beast:${b.uid}`, kind: 'beast', name: def.name, species: b.species, icon: def.icon, monsterId: def.eggSource?.monsterId };
      });
  }
  // Beasts are only ever out with you once the pen is built, and they live there. Your master
  // comes to the hall on the days they have guidance for you, and goes once it is given.
  if (room === 'hall') {
    const master = currentMaster(state);
    const visiting: Follower[] = master && guidanceReady(state) ? [{ key: `master:${master.id}`, kind: 'master', name: master.name, look: masterLook(master.figure) }] : [];
    const children: Follower[] = state.clan.children
      .slice(0, HALL_CHILDREN)
      .map((c) => {
        const years = ageOf(state, c);
        return { key: `child:${c.uid}`, kind: 'child', name: c.name, look: childLook(c.gender, years), model: childModel(c.gender, years) };
      });
    return [...followersOf(state).filter((f) => f.kind !== 'beast'), ...visiting, ...children];
  }
  return [];
}

/** Somebody going about a room: where they are, where they are going, and how long they stay there. */
export interface Wander {
  x: number;
  z: number;
  facing: number;
  moving: boolean;
  tx: number;
  tz: number;
  /** Seconds left standing where they are before going on. */
  wait: number;
}

/** How far from anything solid a body keeps. */
const BODY = 0.45;

/** What a resident walks round: the walls and the solid furniture, except the nests a beast lies in. */
export function residentSolids(layout: Furnishing[], beast: boolean): Footprint[] {
  return roomSolids(beast ? layout.filter((p) => p.kind !== 'nest') : layout);
}

/** Whether a body can stand at (x, z): inside the room, clear of the doorway and of everything solid. */
export function freeAt(solids: Footprint[], x: number, z: number, body = BODY): boolean {
  if (Math.abs(x) > ROOM_W / 2 - body || Math.abs(z) > ROOM_D / 2 - body) return false;
  if (Math.hypot(x - ROOM_ENTRY.x, z - ROOM_ENTRY.z) < 1.4) return false;
  return !solids.some((s) => within(x, z, s, body));
}

/**
 * Whether the straight way from a to b is clear all along: looked at every quarter metre with a
 * little to spare, so a corner between two looks is not clipped on the way.
 */
export function clearWay(solids: Footprint[], a: { x: number; z: number }, b: { x: number; z: number }): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25));
  for (let i = 1; i <= n; i++) if (!freeAt(solids, a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, BODY + 0.15)) return false;
  return true;
}

type Spot = { x: number; z: number };

/** How close two residents come: they step round each other, and never share a spot or a nest. */
const APART = 0.8;
const near = (a: Spot, b: Spot, d: number) => Math.hypot(a.x - b.x, a.z - b.z) < d;

/**
 * Somewhere to go next from `from`, reached in a straight line: a nest now and then for a beast,
 * otherwise a free spot anywhere in the room, and none where somebody else is or is going
 * (`others`). Null if nothing is reachable (they wait and try again).
 */
export function nextSpot(solids: Footprint[], from: Spot, rand: () => number, nests: Spot[] = [], others: Spot[] = []): Spot | null {
  const taken = (p: Spot) => others.some((o) => near(o, p, APART + 0.3));
  if (nests.length && rand() < 0.4) {
    const n = nests[Math.floor(rand() * nests.length)];
    if (!taken(n) && clearWay(solids, from, n)) return n;
  }
  for (let i = 0; i < 24; i++) {
    const at = { x: (rand() - 0.5) * (ROOM_W - 2 * BODY), z: (rand() - 0.5) * (ROOM_D - 2 * BODY) };
    if (!near(at, from, 1.2) && !taken(at) && freeAt(solids, at.x, at.z) && clearWay(solids, from, at)) return at;
  }
  return null;
}

/** Where a resident is first seen: a free spot of their own (a nest, for a beast, if one is free), already settled there. */
export function firstSpot(solids: Footprint[], rand: () => number, nests: Spot[] = [], others: Spot[] = []): Wander {
  const free = nests.filter((n) => !others.some((o) => near(o, n, APART + 0.3)));
  const nest = free.length ? free[Math.floor(rand() * free.length)] : null;
  let at = nest ?? { x: 0, z: 1 };
  for (let i = 0; !nest && i < 60; i++) {
    const p = { x: (rand() - 0.5) * (ROOM_W - 2 * BODY), z: (rand() - 0.5) * (ROOM_D - 2 * BODY) };
    if (freeAt(solids, p.x, p.z) && !others.some((o) => near(o, p, APART + 0.3))) {
      at = p;
      break;
    }
  }
  return { x: at.x, z: at.z, facing: Math.PI + (rand() - 0.5), moving: false, tx: at.x, tz: at.z, wait: 1 + rand() * 6 };
}

/**
 * One step: standing a while, then walking to the next spot at `speed`, then standing again.
 * `others` are where everybody else in the room is and is going: a spot near them is not chosen,
 * and a step that would bring this one up against somebody stops, to choose again.
 */
export function wanderStep(w: Wander, solids: Footprint[], rand: () => number, dt: number, speed: number, nests: Spot[] = [], others: Spot[] = []): Wander {
  if (w.wait > 0) {
    const wait = w.wait - dt;
    if (wait > 0) return { ...w, wait, moving: false };
    const to = nextSpot(solids, w, rand, nests, others);
    return to ? { ...w, tx: to.x, tz: to.z, wait: 0, moving: true } : { ...w, wait: 1.5, moving: false };
  }
  const dx = w.tx - w.x;
  const dz = w.tz - w.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.08) return { ...w, x: w.tx, z: w.tz, moving: false, wait: 3 + rand() * 7 };
  const step = Math.min(d, speed * dt);
  const next = { x: w.x + (dx / d) * step, z: w.z + (dz / d) * step };
  if (others.some((o) => near(next, o, APART) && Math.hypot(next.x - o.x, next.z - o.z) < Math.hypot(w.x - o.x, w.z - o.z))) return { ...w, moving: false, wait: 0.4 + rand() * 0.8 };
  return { ...w, ...next, facing: w.facing + angleDelta(w.facing, Math.atan2(dx, dz)) * Math.min(1, dt * 6), moving: true };
}
