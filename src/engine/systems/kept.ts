// What the Steam world keeps for somebody while they are away (docs/world-plan/TWO-LANDS-PLAN.md, S7 and S9): what was left
// there to ripen, the small house at Whistling Canes, and a boat of their own. One store, so that the save changed shape once.
// Apart from leftThere.ts because the state is made with this file, and that one needs the state.
//
// It lasts through every life: a jar of thirty years would be worth nothing otherwise.
import { FIRING_MOST, HONEYS, LEFT, PIECE_BY_ID, type LeftKind } from '../../data/steamCrafts';
import { WINES } from '../../data/steamGoods';
import type { GameState } from '../state';
import { newWorld, repairWorld, type WorldKept } from './world/state';

export interface LeftThing {
  /** The exact spot, in the words of whoever asks. One thing stands at each. */
  at: string;
  kind: LeftKind;
  /** The flowers, the piece in the kiln or the wine. */
  what: string;
  /** How many of one piece are in the firing. 1 for the others. */
  n: number;
  /** When it was left, or last emptied, by the world's clock (time.worldSec). */
  since: number;
  /** A jar of humming clay. */
  spirit?: true;
}
export type BoatChange = 'sail' | 'tank' | 'lantern';
export interface KeptState {
  left: LeftThing[];
  /** The small bamboo house at Whistling Canes. */
  house: boolean;
  boat: { own: boolean } & Record<BoatChange, boolean>;
  /** The second layer of the places: records, books, bonds, orders and the rest (world/state.ts). */
  world: WorldKept;
}
export const newKept = (): KeptState => ({ left: [], house: false, boat: { own: false, sail: false, tank: false, lantern: false }, world: newWorld() });

const SPOT = /^[A-Za-z][\w:.-]{0,59}$/;
export const isSpot = (at: unknown): at is string => typeof at === 'string' && SPOT.test(at) && !(at in Object.prototype);
/** More than anybody can have: two hives, a kiln, six jars and three pots. */
export const LEFT_MOST = 12;
export const POT_WATER = 'lake';

/** Whether this can be left in this kind of thing at all. */
export function fits(kind: LeftKind, what: string): boolean {
  if (kind === 'hive') return Object.hasOwn(HONEYS, what);
  if (kind === 'jar') return Object.hasOwn(WINES, what);
  if (kind === 'pot') return what === POT_WATER;
  return Object.hasOwn(PIECE_BY_ID, what) && PIECE_BY_ID[what].from === 'kiln';
}

/** A store from outside, made safe to read (save.ts, repair). */
export function repairKept(s: GameState): void {
  const raw = (typeof s.kept === 'object' && s.kept ? s.kept : {}) as Partial<KeptState>;
  const now = Number.isFinite(s.time.worldSec) ? s.time.worldSec : 0;
  const seen = new Set<string>();
  const left: LeftThing[] = [];
  for (const x of (Array.isArray(raw.left) ? raw.left : []) as (Partial<LeftThing> | null)[]) {
    if (!x || typeof x !== 'object' || !isSpot(x.at) || seen.has(x.at) || typeof x.kind !== 'string' || !Object.hasOwn(LEFT, x.kind) || typeof x.what !== 'string' || !fits(x.kind, x.what)) continue;
    if (left.length >= LEFT_MOST) break;
    seen.add(x.at);
    // A time that cannot be read starts it again: what it holds is not lost, and not older than it is.
    const since = typeof x.since === 'number' && Number.isFinite(x.since) ? Math.min(now, Math.max(0, x.since)) : now;
    const n = x.kind === 'kiln' && typeof x.n === 'number' && Number.isFinite(x.n) ? Math.min(FIRING_MOST, Math.max(1, Math.floor(x.n))) : 1;
    left.push({ at: x.at, kind: x.kind, what: x.what, n, since, ...(x.kind === 'jar' && x.spirit === true && { spirit: true as const }) });
  }
  const boat = (typeof raw.boat === 'object' && raw.boat ? raw.boat : {}) as Partial<KeptState['boat']>;
  const own = boat.own === true;
  s.kept = { left, house: raw.house === true, boat: { own, sail: own && boat.sail === true, tank: own && boat.tank === true, lantern: own && boat.lantern === true }, world: repairWorld(raw.world, now) };
}
