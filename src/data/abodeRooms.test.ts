import { describe, expect, it } from 'vitest';
import { PLOT_LEVELS } from './farming';
import { ROOMS } from './abode';
import { cornersOf, cutOff, fieldPlots, footprint, FURNITURE, overlaps, placeProblem, ROOM_D, ROOM_ENTRY, ROOM_LAYOUT, ROOM_W, roomName, roomSolids, roomsOpen, standBlocker, within, type RoomKey } from './abodeRooms';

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

// The way through (cutOff, placeProblem): pieces that each fit can still wall a room off together.
describe('the way through a room', () => {
  const wall: { kind: 'screen' | 'lantern'; x: number; z: number; rot: number; own: true }[] = [
    { kind: 'screen', x: 4.6, z: 3.35, rot: Math.PI / 2, own: true },
    { kind: 'screen', x: 4.6, z: 0.5, rot: Math.PI / 2, own: true },
    { kind: 'screen', x: 4.6, z: -2.35, rot: Math.PI / 2, own: true },
    { kind: 'lantern', x: 4.6, z: -4.2, rot: 0, own: true },
  ];

  it('leaves every station, field and stand of every room as built within walking reach of the door', () => {
    for (const [key, layout] of Object.entries(ROOM_LAYOUT)) {
      expect(cutOff(layout).pieces.map((i) => layout[i].kind), key).toEqual([]);
    }
  });

  it('refuses the piece that, with the others, walls a station off, and says which', () => {
    let room = [...ROOM_LAYOUT.hall];
    for (const p of wall.slice(0, -1)) {
      expect(placeProblem(room, p), `the ${p.kind} at z ${p.z} closes nothing yet`).toBeNull();
      room = [...room, p];
    }
    const last = wall.at(-1)!;
    // Each piece fits its own floor: the old rule let this one down too.
    expect(standBlocker(room, last)).toBeNull();
    expect(placeProblem(room, last)).toBe('It would block the way to the stove.');
  });

  it('will not put a piece down on you, or shut you in', () => {
    const room = [...ROOM_LAYOUT.hall, ...wall.slice(0, -1)];
    expect(placeProblem(room, { kind: 'lantern', x: 3, z: -2, rot: 0, own: true }, -1, { x: 3.1, z: -2 })).toBe('You are standing there.');
    expect(placeProblem(room, wall.at(-1)!, -1, { x: 6, z: -1 })).toBe('It would shut you in, away from the doorway.');
  });

  it('lets a room an older version walled in be rearranged, as long as nothing more is cut off', () => {
    const room = [...ROOM_LAYOUT.hall, ...wall];
    expect(cutOff(room).pieces.map((i) => room[i].kind)).toEqual(['stove']);
    // A cushion moved elsewhere in the open part of the room: allowed, it closes nothing new.
    expect(placeProblem(room, { kind: 'cushion', x: -2, z: -2, rot: 0, own: true })).toBeNull();
  });
});
