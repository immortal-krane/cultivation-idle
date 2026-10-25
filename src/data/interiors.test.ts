import { describe, expect, it } from 'vitest';
import { cornersOf, footprint, FURNITURE, overlaps, ROOM_D, ROOM_ENTRY, ROOM_W, within } from './abodeRooms';
import { INTERIORS } from './interiors';

// Inside a town's buildings (interiors.ts): laid out as the abode's rooms are, with the keeper behind
// the counter and the town's people in places they can stand.

describe("a town's buildings, inside", () => {
  for (const [venue, room] of Object.entries(INTERIORS)) {
    it(`furnishes the ${venue} inside its walls, nothing in anything, the door clear`, () => {
      for (const p of room.pieces) {
        expect(cornersOf(footprint(p)).every((c) => Math.abs(c.x) <= ROOM_W / 2 && Math.abs(c.z) <= ROOM_D / 2), `${p.kind} through a wall`).toBe(true);
        expect(within(ROOM_ENTRY.x, ROOM_ENTRY.z, footprint(p), 0.6), `${p.kind} in the doorway`).toBe(false);
      }
      const solid = room.pieces.filter((p) => FURNITURE[p.kind].solid);
      solid.forEach((a, i) => solid.slice(i + 1).forEach((b) => expect(overlaps(footprint(a), footprint(b)), `${a.kind} in ${b.kind}`).toBe(false)));
    });

    it(`stands the ${venue}'s keeper and its people clear of anything solid`, () => {
      const solid = room.pieces.filter((p) => FURNITURE[p.kind].solid).map(footprint);
      for (const s of [room.keeper, ...(room.seats ?? [])]) {
        expect(solid.some((p) => within(s.x, s.z, p, 0.2)), `someone stands in something at ${s.x}, ${s.z}`).toBe(false);
        expect(Math.abs(s.x) < ROOM_W / 2 && Math.abs(s.z) < ROOM_D / 2).toBe(true);
      }
    });
  }
});
