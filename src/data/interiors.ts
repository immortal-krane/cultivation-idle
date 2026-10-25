import { ROOM_D, ROOM_W, type Furnishing, type FurnitureKind } from './abodeRooms';
import type { VenueKind } from './settlements';

/**
 * Inside the buildings you walk up to (world3d/InteriorMode.tsx): the same rooms as the cave
 * abode's (abodeRooms.ts), furnished as a town's teahouse, restaurant or auction house, with the
 * keeper behind the counter and a few of the town's people in; or as a sect's main hall, its head
 * before the screen, its elders either side, its rivals and disciples about. A market is stalls in
 * the street, with no inside to it.
 */

/** The venues with a building to step into. */
export type IndoorVenue = Exclude<VenueKind, 'market'>;
export type InteriorKind = IndoorVenue | 'sectHall';

export interface Spot {
  x: number;
  z: number;
  /** A heading from +z towards +x: 0 looks to the back wall, π out of the door. */
  facing: number;
}

export interface Interior {
  pieces: Furnishing[];
  /** Where the keeper stands, behind the counter or the auctioneer's desk, facing the door. */
  keeper: Spot;
  /** Where the town's people in here stay: at the tables, or in the rows before the desk. Unset: they browse. */
  seats?: Spot[];
}

const BACK = ROOM_D / 2 - 0.6;
const BACK_THIN = ROOM_D / 2 - 0.25;
const LEFT = -ROOM_W / 2 + 0.6;
const RIGHT = ROOM_W / 2 - 0.6;
const LEFT_THIN = -ROOM_W / 2 + 0.25;
const RIGHT_THIN = ROOM_W / 2 - 0.25;
const f = (kind: FurnitureKind, x: number, z: number, rot = 0): Furnishing => ({ kind, x, z, rot });
/** A low table with a cushion either side, and the two places to sit at it, facing across. */
const table = (x: number, z: number) => ({
  pieces: [f('lowTable', x, z), f('cushion', x, z - 1), f('cushion', x, z + 1)],
  seats: [{ x, z: z - 1, facing: 0 }, { x, z: z + 1, facing: Math.PI }],
});
const FACE_DOOR = Math.PI;

const TEA_TABLES = [table(-3.8, 1.4), table(0, 1.4), table(-1.9, -1.6), table(2.1, -1.6)];
const DINING_TABLES = [table(-3.8, 0.8), table(0, 0.8), table(3.8, 0.8), table(-2, -2), table(2, -2)];

export const INTERIORS: Record<InteriorKind, Interior> = {
  teahouse: {
    pieces: [
      f('counter', 3.8, 3.3),
      f('shelf', 3.35, BACK_THIN),
      f('shelf', 4.25, BACK_THIN),
      f('screen', -3.4, BACK - 0.2),
      f('incense', 6, 3.6),
      f('plant', LEFT + 0.3, 3.8),
      f('lantern', LEFT + 0.2, -2.6),
      f('lantern', RIGHT - 0.2, -2.6),
      ...TEA_TABLES.flatMap((t) => t.pieces),
    ],
    keeper: { x: 3.8, z: 4.35, facing: FACE_DOOR },
    seats: TEA_TABLES.flatMap((t) => t.seats),
  },
  restaurant: {
    pieces: [
      f('hearth', -3.8, BACK - 0.3),
      f('counter', 2.6, 3.3),
      f('shelf', 4.4, BACK_THIN),
      f('shelf', 5.3, BACK_THIN),
      f('lantern', LEFT + 0.2, -2.8),
      f('lantern', RIGHT - 0.2, -2.8),
      f('plant', RIGHT - 0.3, 2.4),
      ...DINING_TABLES.flatMap((t) => t.pieces),
    ],
    keeper: { x: 2.6, z: 4.35, facing: FACE_DOOR },
    seats: DINING_TABLES.flatMap((t) => t.seats),
  },
  auction: {
    pieces: [
      f('desk', 0, 3.3),
      f('screen', 0, BACK_THIN - 0.05),
      f('crystal', -3.2, 3.4),
      f('crystal', 3.2, 3.4),
      f('incense', -5.4, 3.6),
      f('incense', 5.4, 3.6),
      f('lantern', LEFT + 0.2, -2.6),
      f('lantern', RIGHT - 0.2, -2.6),
      ...[0.9, -0.7].flatMap((z) => [-3, -1.5, 0, 1.5, 3].map((x) => f('cushion', x, z))),
    ],
    keeper: { x: 0, z: 4.2, facing: FACE_DOOR },
    // In the rows, facing the auctioneer.
    seats: [0.9, -0.7].flatMap((z) => [-1.5, 1.5, -3, 3, 0].map((x) => ({ x, z, facing: 0 }))),
  },
  sectHall: {
    pieces: [
      f('screen', 0, BACK_THIN - 0.05),
      // A runner from the door to the head of the sect.
      f('rug', 0, 0.4, Math.PI / 2),
      f('incense', -1.7, 3.9),
      f('incense', 1.7, 3.9),
      f('crystal', -4, 3.8),
      f('crystal', 4, 3.8),
      f('weaponRack', LEFT_THIN, 2.6, -Math.PI / 2),
      f('weaponRack', RIGHT_THIN, 2.6, Math.PI / 2),
      f('lantern', LEFT + 0.2, -2.6),
      f('lantern', RIGHT - 0.2, -2.6),
    ],
    keeper: { x: 0, z: 3.75, facing: FACE_DOOR },
    // Its elders either side of its head, its rivals by the runner, its disciples along the walls.
    seats: [
      { x: -2.4, z: 3.1, facing: FACE_DOOR },
      { x: 2.4, z: 3.1, facing: FACE_DOOR },
      { x: -2.5, z: 0.9, facing: Math.PI / 2 },
      { x: 2.5, z: 0.9, facing: -Math.PI / 2 },
      { x: -2.5, z: -0.9, facing: Math.PI / 2 },
      { x: -5.4, z: 1.4, facing: Math.PI / 2 },
      { x: 5.4, z: 1.4, facing: -Math.PI / 2 },
      { x: -5.4, z: -0.6, facing: Math.PI / 2 },
      { x: 5.4, z: -0.6, facing: -Math.PI / 2 },
    ],
  },
};
