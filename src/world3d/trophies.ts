import { ROOM_D, ROOM_W, roomsOpen, type RoomKey } from '../data/abodeRooms';
import { MONSTERS } from '../data/combat';
import type { MonsterDef } from '../data/types';
import type { GameState, TreasureInstance } from '../engine/state';
import { roomPieces } from '../engine/systems/furniture';
import { effectivePotency } from '../engine/systems/treasures';

/**
 * The bosses you have slain, hung in the main hall as framed portraits (RoomMode.tsx): two rows
 * along each side wall, above the furniture, and then a row high on the back wall. They fill from
 * the back of the hall, where you look in, the lower row first and the two walls in turn, as each
 * boss falls the first time.
 *
 * Pure: which bosses, and where each frame hangs.
 */

/** Every boss you have slain at least once, the least first. A sealed vault's guardian is not hung. */
export function trophiesOf(state: GameState): { boss: MonsterDef; slain: number }[] {
  return Object.values(MONSTERS)
    .filter((m) => m.boss && !m.guardian && (state.stats[`kill_${m.id}`] ?? 0) > 0)
    .sort((a, b) => a.realm - b.realm)
    .map((boss) => ({ boss, slain: state.stats[`kill_${boss.id}`] ?? 0 }));
}

/** A frame, in metres: its width and height. */
export const FRAME = { w: 0.8, h: 0.9 };

/** How high the middle of each row hangs: the lower clear of a lantern's top, the upper under the beam. */
const ROWS = [2.35, 3.4];
/**
 * Along each side wall from the back to the door, a frame's width apart: twelve a wall, forty-eight
 * in all, which is as many as the side walls hold.
 */
const ALONG = Array.from({ length: 12 }, (_, i) => ROOM_D / 2 - 0.5 - i * 0.805);
/**
 * And across the back wall, above the shelves and the screen: thirteen more, since the realms
 * before heaven brought the bosses to fifty-one. Left to right as you look in.
 */
const ACROSS = Array.from({ length: 13 }, (_, i) => -5.4 + i * 0.9);
/**
 * Then a lower row across the back wall where nothing tall stands below it (the hall's two shelves
 * are on the left of it): nine more, seventy in all, since the last realms brought the bosses to
 * sixty-three.
 */
const ACROSS_LOW = ACROSS.filter((x) => x > -2.6);

/** Where frame `i` hangs: the lower row first, back to front, the two walls in turn; then the upper. */
export interface TrophySlot {
  x: number;
  y: number;
  z: number;
  /** The way it faces: into the room from its wall. */
  rot: number;
}

export const TROPHY_SLOTS: TrophySlot[] = [
  ...ROWS.flatMap((y) => ALONG.flatMap((z) => [-1, 1].map((side) => ({ x: side * (ROOM_W / 2 - 0.04), y, z, rot: -side * (Math.PI / 2) })))),
  ...ACROSS.map((x) => ({ x, y: ROWS[1], z: ROOM_D / 2 - 0.04, rot: Math.PI })),
  ...ACROSS_LOW.map((x) => ({ x, y: ROWS[0], z: ROOM_D / 2 - 0.04, rot: Math.PI })),
];

/**
 * Your Heaven and Earth Treasures on the abode's treasure stands (data/abodeRooms.ts, 'stand'): one
 * to a stand, the ones attuned first and then the strongest, so a new stand always shows the best
 * that is not yet out. Counted across the rooms in their order, so no treasure stands in two places.
 */
export function standTreasures(state: GameState, room: RoomKey): TreasureInstance[] {
  const attuned = new Set(state.treasures.attuned.filter((u): u is number => u !== null));
  const held = state.treasures.owned
    .filter((t) => t.subdued)
    .sort((a, b) => Number(attuned.has(b.uid)) - Number(attuned.has(a.uid)) || effectivePotency(b) - effectivePotency(a));
  const stands = (key: RoomKey) => roomPieces(state, key).filter((p) => p.kind === 'stand').length;
  const before = roomsOpen(state.abode.rooms)
    .slice(0, Math.max(0, roomsOpen(state.abode.rooms).indexOf(room)))
    .reduce((n, key) => n + stands(key), 0);
  return held.slice(before, before + stands(room));
}
