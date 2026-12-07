// The cave abode, for the Steam game (roadmap stage 62): the same rooms, furniture kinds, built-in
// layouts and placing rules the website uses (src/data/abodeRooms.ts), so one cultivator's home is one
// home. What the player has moved or set out is the save's (abode.placed, abode.layouts), keyed by the
// same room and furniture ids. Also writes the cases the Steam client's port of the placing rules must
// answer word for word (unity/Core.Tests).
//
//   npm run abode-layout
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DECOR_BY_KIND, FURNITURE, PLACE_RULES, placeProblem, REACHED, ROOM_D, ROOM_ENTRY, ROOM_LAYOUT, ROOM_W, roomName, WALL_H, type Furnishing, type RoomKey } from '../src/data/abodeRooms';

const RUN = import.meta.env.MODE === 'layout';
const ROOT = resolve(__dirname, '..');
const write = (file: string, text: string) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};

/** Cases for the port: built rooms, pieces pushed into walls, doorways, each other, and the way through. */
function cases(): { room: RoomKey | Furnishing[]; piece: Furnishing; ignore: number; me: { x: number; z: number } | null; want: string | null }[] {
  const out: ReturnType<typeof cases> = [];
  const wall: Furnishing[] = [
    { kind: 'screen', x: 4.6, z: 3.35, rot: Math.PI / 2, own: true },
    { kind: 'screen', x: 4.6, z: 0.5, rot: Math.PI / 2, own: true },
    { kind: 'screen', x: 4.6, z: -2.35, rot: Math.PI / 2, own: true },
  ];
  // A built room goes by its key (the port reads it from abode.json); any other, whole.
  const add = (room: RoomKey | Furnishing[], piece: Furnishing, ignore = -1, me: { x: number; z: number } | null = null) =>
    out.push({ room, piece, ignore, me, want: placeProblem(typeof room === 'string' ? ROOM_LAYOUT[room] : room, piece, ignore, me ?? undefined) });
  for (const key of Object.keys(ROOM_LAYOUT) as RoomKey[]) {
    ROOM_LAYOUT[key].forEach((p, i) => {
      add(key, p, i);
      for (const [x, z] of [[0, -3.8], [6.9, 0], [-2, -1.5], [3, 2], [0, 0.5]]) for (const rot of [0, Math.PI / 2]) add(key, { ...p, x, z, rot }, i);
    });
    for (const kind of ['lantern', 'screen', 'stand', 'cushion'] as const) for (const [x, z] of [[3, -1.5], [-4, -1.5], [0, -3.8], [6.8, 4.8]]) add(key, { kind, x, z, rot: 0, own: true });
  }
  const hall = [...ROOM_LAYOUT.hall, ...wall];
  add(hall, { kind: 'lantern', x: 4.6, z: -4.2, rot: 0, own: true });
  add(hall, { kind: 'lantern', x: 4.6, z: -4.2, rot: 0, own: true }, -1, { x: 6, z: -1 });
  add(hall, { kind: 'lantern', x: 3, z: -2, rot: 0, own: true }, -1, { x: 3.1, z: -2 });
  add([...hall, { kind: 'lantern', x: 4.6, z: -4.2, rot: 0, own: true }], { kind: 'cushion', x: -2, z: -2, rot: 0, own: true });
  return out;
}

describe.runIf(RUN)('the cave abode layout', () => {
  it('writes shared/layout/abode.json and shared/vectors/abode-place.json', () => {
    const rooms = Object.fromEntries(Object.entries(ROOM_LAYOUT).map(([key, pieces]) => [key, { name: roomName(key as RoomKey), pieces }]));
    const furniture = Object.fromEntries(Object.entries(FURNITURE).map(([kind, def]) => [kind, { ...def, itemId: DECOR_BY_KIND[kind as keyof typeof FURNITURE]?.itemId ?? null }]));
    const out = {
      note: "Made by npm run abode-layout from src/data/abodeRooms.ts. Do not edit. x east, z towards the back wall, metres from the room's middle; rot radians, 0 faces the door. A save's abode.placed[room] replaces a room's pieces whole; a piece with own:true is the player's. rules: the figure's width (body), how near it works a piece (arm), the floor grid (cell), the doorway's clearance (door) and the pieces walked up to (reached).",
      room: { w: ROOM_W, d: ROOM_D, h: WALL_H, entry: ROOM_ENTRY },
      rules: { ...PLACE_RULES, reached: [...REACHED] },
      rooms,
      furniture,
    };
    write(join(ROOT, 'shared/layout/abode.json'), JSON.stringify(out));
    const list = cases();
    write(join(ROOT, 'shared/vectors/abode-place.json'), JSON.stringify({ note: 'Made by npm run abode-layout: placeProblem (src/data/abodeRooms.ts) on each case. The Steam client must answer each the same.', cases: list }));
    expect(Object.keys(rooms)).toContain('hall');
    expect(list.filter((c) => c.want === null).length).toBeGreaterThan(20);
    expect(new Set(list.map((c) => c.want)).size).toBeGreaterThan(5);
  });
});
