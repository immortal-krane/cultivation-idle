import { ROOM_D, ROOM_W } from '../data/abodeRooms';
import { MONSTERS } from '../data/combat';
import type { MonsterDef } from '../data/types';
import type { GameState } from '../engine/state';

/**
 * The bosses you have slain, hung in the main hall as framed portraits (RoomMode.tsx): two rows
 * along each side wall, above the furniture. They fill from the back of the hall, where you look
 * in, the lower row first and the two walls in turn, as each boss falls the first time.
 *
 * Pure: which bosses, and where each frame hangs.
 */

/** Every boss you have slain at least once, the least first. */
export function trophiesOf(state: GameState): { boss: MonsterDef; slain: number }[] {
  return Object.values(MONSTERS)
    .filter((m) => m.boss && (state.stats[`kill_${m.id}`] ?? 0) > 0)
    .sort((a, b) => a.realm - b.realm)
    .map((boss) => ({ boss, slain: state.stats[`kill_${boss.id}`] ?? 0 }));
}

/** A frame, in metres: its width and height. */
export const FRAME = { w: 0.8, h: 0.9 };

/** How high the middle of each row hangs: the lower clear of a lantern's top, the upper under the beam. */
const ROWS = [2.35, 3.4];
/** Along each side wall from the back to the door, a frame's width and a little apart. */
const ALONG = Array.from({ length: 8 }, (_, i) => ROOM_D / 2 - 1.25 - i * 1.05);

/** Where frame `i` hangs: the lower row first, back to front, the two walls in turn; then the upper. */
export interface TrophySlot {
  x: number;
  y: number;
  z: number;
  /** The way it faces: into the room from its wall. */
  rot: number;
}

export const TROPHY_SLOTS: TrophySlot[] = ROWS.flatMap((y) =>
  ALONG.flatMap((z) => [-1, 1].map((side) => ({ x: side * (ROOM_W / 2 - 0.04), y, z, rot: -side * (Math.PI / 2) }))),
);
