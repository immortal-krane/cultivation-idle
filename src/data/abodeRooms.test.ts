import { describe, expect, it } from 'vitest';
import { PLOT_LEVELS } from './farming';
import { ROOMS } from './abode';
import { cornersOf, fieldPlots, footprint, FURNITURE, overlaps, ROOM_D, ROOM_ENTRY, ROOM_LAYOUT, ROOM_W, roomName, roomSolids, roomsOpen, standBlocker, within, type RoomKey } from './abodeRooms';

// The cave abode in 3D (abodeRooms.ts): every room the abode can build has one, everything in it stands
// inside its walls without standing in anything else, and you can always get in.

describe('the cave abode, room by room', () => {
  it('draws every room the abode can build, and the main hall', () => {
    for (const r of ROOMS) expect(ROOM_LAYOUT[r.id], r.id).toBeDefined();
    expect(ROOM_LAYOUT.hall.length).toBeGreaterThan(0);
  });

  it('keeps everything in a room inside its walls', () => {
    for (const [key, layout] of Object.entries(ROOM_LAYOUT)) {
      for (const p of layout) {
        for (const c of cornersOf(footprint(p))) {
          expect(Math.abs(c.x), `${key}: the ${FURNITURE[p.kind].name} goes through a side wall`).toBeLessThanOrEqual(ROOM_W / 2 + 0.01);
          expect(Math.abs(c.z), `${key}: the ${FURNITURE[p.kind].name} goes through the back or out the front`).toBeLessThanOrEqual(ROOM_D / 2 + 0.01);
        }
      }
    }
  });

  it('never stands one solid piece in another', () => {
    for (const [key, layout] of Object.entries(ROOM_LAYOUT)) {
      const solid = layout.filter((p) => FURNITURE[p.kind].solid);
      for (let i = 0; i < solid.length; i++) {
        for (let j = i + 1; j < solid.length; j++) {
          // Any corner of one inside the other (or their centres together) is an overlap.
          const hit = overlaps(footprint(solid[i]), footprint(solid[j]), 0.02);
          expect(hit, `${key}: the ${FURNITURE[solid[i].kind].name} and the ${FURNITURE[solid[j].kind].name} stand in each other`).toBe(false);
        }
      }
    }
  });

  it('leaves the doorway clear, so you can always step in', () => {
    for (const [key, layout] of Object.entries(ROOM_LAYOUT)) {
      expect(roomSolids(layout).some((f) => within(ROOM_ENTRY.x, ROOM_ENTRY.z, f, 0.4)), key).toBe(false);
      // And every piece the room comes with may stand where it stands, by the rule placing one uses.
      layout.forEach((p, i) => expect(standBlocker(layout, p, i), `${key}: ${p.kind}`).toBeNull());
    }
  });

  it('lays out a spirit field in the herb garden for every farming plot', () => {
    expect(fieldPlots(ROOM_LAYOUT.herbGarden).size).toBe(PLOT_LEVELS.length);
    expect([...fieldPlots(ROOM_LAYOUT.herbGarden).values()]).toEqual(PLOT_LEVELS.map((_, i) => i));
  });

  it('opens the hall always, and every other room once it is built', () => {
    expect(roomsOpen({})).toEqual(['hall']);
    const open = roomsOpen({ forge: 2, meditation: 1, alchemyRoom: 0 });
    expect(open[0]).toBe('hall');
    expect(open).toContain('forge');
    expect(open).toContain('meditation');
    expect(open).not.toContain('alchemyRoom');
    for (const k of open) expect(roomName(k as RoomKey)).not.toBe(k);
  });
});
