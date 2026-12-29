// The player's home in the Steam game: what stands in a room of the cave abode, and arranging it. It adds no
// rule: every refusal, the Storage Ring and the way through the room are the website's own (systems/furniture.ts,
// data/abodeRooms.ts), so both write the same `abode.placed` into the same save.
import { cutOff, DECOR, DECOR_BY_KIND, FURNITURE, OWN_PER_ROOM, roomName, roomsOpen, type RoomKey } from '../data/abodeRooms';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { moveBlocker, placeBlocker, roomCutOff, roomPieces } from '../engine/systems/furniture';
import { itemCount } from '../engine/systems/inventory';
import { isUnlocked } from '../engine/systems/tutorial';
import { onShelf } from './doorKeeps';

/** One thing asked of a room. `index` and `kind`: a piece that stands there. `item`: one of the Storage Ring. `turns`: quarter turns from how it stands. */
export interface Arranging {
  room: string;
  do: 'move' | 'place' | 'store' | 'clear';
  index?: number;
  kind?: string;
  item?: string;
  x?: number;
  z?: number;
  turns?: number;
  me?: { x: number; z: number };
}

/** The quarter-metre grid and the quarter turn, as the website's own arranging has them (world3d/RoomMode.tsx). */
const snap = (v: number) => Math.round(v * 4) / 4 + 0;
function turned(rot: number, turns: number): number {
  let r = rot;
  for (let i = 0; i < (((Math.round(turns) % 4) + 4) % 4); i++) r = (r + Math.PI / 2) % (Math.PI * 2);
  return r;
}

const isOpen = (g: Game, room: string): room is RoomKey => (roomsOpen(g.state.abode.rooms) as string[]).includes(room);

/** A room as it stands, what the Storage Ring holds for it, and the other rooms. Null for one that is not built. */
export function homeView(g: Game, room: string) {
  const s = g.state;
  if (!isOpen(g, room)) return null;
  const pieces = roomPieces(s, room);
  return {
    room,
    name: roomName(room),
    lock: isUnlocked(s, 'abode') ? '' : UNLOCK_BY_KEY.abode.requirement,
    pieces: pieces.map((p) => ({ kind: p.kind, name: FURNITURE[p.kind].name, x: p.x, z: p.z, rot: p.rot, own: !!p.own, half: Math.max(FURNITURE[p.kind].w, FURNITURE[p.kind].d) / 2 })),
    ring: DECOR.filter((d) => itemCount(s, d.itemId) > 0).map((d) => ({ item: d.itemId, kind: d.kind, name: FURNITURE[d.kind].name, have: itemCount(s, d.itemId), half: Math.max(FURNITURE[d.kind].w, FURNITURE[d.kind].d) / 2 })),
    own: pieces.filter((p) => p.own).length,
    most: OWN_PER_ROOM,
    cut: roomCutOff(s, room),
    // What they were told to put on their shelf, by name: the client stands a small thing for each (Abode.cs).
    shelf: onShelf(s).map((x) => x.name),
    rooms: roomsOpen(s.abode.rooms).map((r) => ({ room: r, name: roomName(r) })),
  };
}

/** Where it would stand and why it may not (empty when it may). With `commit` it is done, when it may be. */
export function arrangeHome(g: Game, a: Arranging, commit: boolean): { why: string; x: number; z: number; rot: number; done: boolean } {
  const s = g.state;
  const at = { x: snap(a.x ?? 0), z: snap(a.z ?? 0), rot: 0 };
  const no = (why: string) => ({ why, ...at, done: false });
  if (!isOpen(g, a.room)) return no('That room is not built.');
  const room = a.room;
  // Somewhere to stand is never guessed: a place left out is not the middle of the room.
  if ((a.do === 'move' || a.do === 'place') && !(Number.isFinite(a.x) && Number.isFinite(a.z) && Number.isFinite(a.turns ?? 0))) return no('There is no floor there.');
  if (a.do === 'clear') {
    if (!cutOff(roomPieces(s, room)).pieces.length) return no('Nothing is in the way.');
    if (commit) g.clearTheWay(room);
    return { why: '', ...at, done: commit };
  }
  if (a.do === 'place') {
    at.rot = turned(0, a.turns ?? 0);
    const why = placeBlocker(s, room, a.item ?? '', at.x, at.z, at.rot, a.me);
    if (why) return no(why);
    return { why: '', ...at, done: commit && g.placeFurniture(room, a.item!, at.x, at.z, at.rot, a.me) };
  }
  // The room may have changed since the client last looked: the piece must still be the one it means.
  const p = roomPieces(s, room)[a.index ?? -1];
  if (!p || p.kind !== a.kind) return no('That piece is not there any more.');
  if (a.do === 'store') {
    if (!p.own || !DECOR_BY_KIND[p.kind]) return no('That belongs to the room. It can be moved, not put away.');
    return { why: '', ...at, done: commit && g.storeFurniture(room, a.index!) };
  }
  at.rot = turned(p.rot, a.turns ?? 0);
  const why = moveBlocker(s, room, a.index!, at.x, at.z, at.rot, a.me);
  if (why) return no(why);
  return { why: '', ...at, done: commit && g.moveFurniture(room, a.index!, at.x, at.z, at.rot, a.me) };
}
