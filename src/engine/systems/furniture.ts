import { cutOff, DECOR_BY_ITEM, DECOR_BY_KIND, footprint, FURNITURE, OWN_PER_ROOM, PAIR_REACH, PAIRS, placeProblem, ROOM_LAYOUT, roomName, roomsOpen, standBlocker, type Furnishing, type FurnitureKind, type RoomKey } from '../../data/abodeRooms';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState, RoomLayout } from '../state';
import { addItem, itemCount, removeItem } from './inventory';

/**
 * Furniture in the cave abode's rooms (data/abodeRooms.ts): where each piece stands, placing your
 * own from the Storage Ring, moving any piece, putting yours away again, what yours gives, and the
 * layouts you keep of a room to set it out that way again.
 */

/** What stands in a room now: as it was built until you first change it, then as you left it. */
export function roomPieces(state: GameState, room: RoomKey): Furnishing[] {
  const kept = state.abode.placed?.[room];
  if (!kept) return ROOM_LAYOUT[room];
  const missing = newSinceKept(kept, room);
  return missing.length ? [...kept, ...missing] : kept;
}

/**
 * The room's own pieces it was given after you arranged it (an update's stove in the hall), where
 * they were built: a room you have arranged still gets them, at the end of its list so nothing you
 * placed moves.
 */
function newSinceKept(kept: Furnishing[], room: RoomKey): Furnishing[] {
  const have = new Map<string, number>();
  for (const p of kept) if (!p.own) have.set(p.kind, (have.get(p.kind) ?? 0) + 1);
  const out: Furnishing[] = [];
  const seen = new Map<string, number>();
  for (const p of ROOM_LAYOUT[room]) {
    const n = (seen.get(p.kind) ?? 0) + 1;
    seen.set(p.kind, n);
    if (n > (have.get(p.kind) ?? 0)) out.push({ ...p });
  }
  return out;
}

function isOpen(state: GameState, room: RoomKey): boolean {
  return roomsOpen(state.abode.rooms).includes(room);
}

function edit(state: GameState, room: RoomKey): Furnishing[] {
  state.abode.placed ??= {};
  const kept = (state.abode.placed[room] ??= ROOM_LAYOUT[room].map((p) => ({ ...p })));
  // Kept with what the room has been given since, so the pieces are where roomPieces says they are.
  kept.push(...newSinceKept(kept, room));
  return kept;
}

/** Where you stand in the room, when you are in it: a piece must not go down on you or shut you in. */
type Me = { x: number; z: number };

/** Why a piece of yours cannot be placed here, or null. */
export function placeBlocker(state: GameState, room: RoomKey, itemId: string, x: number, z: number, rot: number, me?: Me): string | null {
  const decor = DECOR_BY_ITEM[itemId];
  if (!decor) return 'That is not furniture.';
  if (!isOpen(state, room)) return 'That room is not built.';
  if (itemCount(state, itemId) < 1) return `You have no ${FURNITURE[decor.kind].name.toLowerCase()} in your Storage Ring.`;
  const pieces = roomPieces(state, room);
  if (pieces.filter((p) => p.own).length >= OWN_PER_ROOM) return `${roomName(room)} holds ${OWN_PER_ROOM} pieces of your own.`;
  return placeProblem(pieces, { kind: decor.kind, x, z, rot, own: true }, -1, me);
}

export function placeFurniture(g: GameContext, room: RoomKey, itemId: string, x: number, z: number, rot: number, me?: Me): boolean {
  const why = placeBlocker(g.state, room, itemId, x, z, rot, me);
  if (why) {
    g.log(`Cannot place it: ${why}`, 'warning');
    return false;
  }
  removeItem(g.state, itemId, 1);
  edit(g.state, room).push({ kind: DECOR_BY_ITEM[itemId].kind, x, z, rot, own: true });
  g.invalidate();
  return true;
}

/** Why the piece at `index` cannot move here, or null. Any piece moves, the room's own as well. */
export function moveBlocker(state: GameState, room: RoomKey, index: number, x: number, z: number, rot: number, me?: Me): string | null {
  const pieces = roomPieces(state, room);
  const p = pieces[index];
  if (!p) return 'There is nothing there.';
  return placeProblem(pieces, { ...p, x, z, rot }, index, me);
}

export function moveFurniture(g: GameContext, room: RoomKey, index: number, x: number, z: number, rot: number, me?: Me): boolean {
  if (moveBlocker(g.state, room, index, x, z, rot, me)) return false;
  const p = edit(g.state, room)[index];
  Object.assign(p, { x, z, rot });
  // Moving one can make or break a pair beside it.
  if (p.own) g.invalidate();
  return true;
}

/** Puts a piece of yours back in the Storage Ring. The room's own pieces stay. */
export function storeFurniture(g: GameContext, room: RoomKey, index: number): boolean {
  const p = roomPieces(g.state, room)[index];
  const decor = p && DECOR_BY_KIND[p.kind];
  if (!p?.own || !decor) return false;
  edit(g.state, room).splice(index, 1);
  addItem(g.state, decor.itemId, 1);
  g.invalidate();
  return true;
}

/** Every room's pieces of your own, room by room. */
function ownPieces(state: GameState): Furnishing[][] {
  return roomsOpen(state.abode.rooms).map((r) => roomPieces(state, r).filter((p) => p.own));
}

/** The pairs set side by side somewhere in the abode, each counted once. */
export function pairsMade(state: GameState): typeof PAIRS {
  const rooms = ownPieces(state);
  return PAIRS.filter((pair) =>
    rooms.some((pieces) =>
      pieces.some((a) => a.kind === pair.kinds[0] && pieces.some((b) => b.kind === pair.kinds[1] && Math.hypot(a.x - b.x, a.z - b.z) <= PAIR_REACH + Math.max(footprint(a).hw, footprint(b).hw))),
    ),
  );
}

/** What your furniture gives: each kind once, wherever it stands, and each pair set side by side. */
export function furnitureModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const kinds = new Set(ownPieces(state).flat().map((p) => p.kind));
  const out: { source: string; modifiers: Modifier[] }[] = [];
  for (const k of kinds) {
    const decor = DECOR_BY_KIND[k];
    if (decor) out.push({ source: FURNITURE[k].name, modifiers: decor.bonus });
  }
  for (const pair of pairsMade(state)) out.push({ source: pair.name, modifiers: pair.bonus });
  return out;
}

// ── Layouts ──────────────────────────────────────────────────────────────────────────────────────
// A room as you arranged it, kept under a name (a study, a room for breaking through) and set out
// again with one press, the way a gear set is changed into (systems/presets.ts).

export const LAYOUTS_MAX = 3;

export function roomLayouts(state: GameState, room: RoomKey): RoomLayout[] {
  return state.abode.layouts?.[room] ?? [];
}

/** Keep the room as it stands now as layout `index` (a new one past the end). */
export function saveLayout(state: GameState, room: RoomKey, index: number, name: string): boolean {
  if (!isOpen(state, room)) return false;
  const list = roomLayouts(state, room);
  if (index < 0 || index > list.length || index >= LAYOUTS_MAX) return false;
  state.abode.layouts ??= {};
  const kept = (state.abode.layouts[room] ??= []);
  kept[index] = { name: name.trim().slice(0, 24) || `Layout ${index + 1}`, pieces: roomPieces(state, room).map((p) => ({ ...p })) };
  return true;
}

export function deleteLayout(state: GameState, room: RoomKey, index: number): void {
  const kept = state.abode.layouts?.[room];
  if (kept && index >= 0 && index < kept.length) kept.splice(index, 1);
}

/** Names, with how many where more than one, of the pieces of yours a layout asks for and you no longer have. */
export function layoutMissing(state: GameState, room: RoomKey, index: number): string[] {
  const layout = roomLayouts(state, room)[index];
  if (!layout) return [];
  const want = new Map<FurnitureKind, number>();
  for (const p of layout.pieces) if (p.own) want.set(p.kind, (want.get(p.kind) ?? 0) + 1);
  const standing = roomPieces(state, room).filter((p) => p.own);
  const missing: string[] = [];
  for (const [kind, n] of want) {
    const decor = DECOR_BY_KIND[kind];
    const have = standing.filter((p) => p.kind === kind).length + (decor ? itemCount(state, decor.itemId) : 0);
    if (have < n) missing.push(`${FURNITURE[kind].name}${n - have > 1 ? ` ×${n - have}` : ''}`);
  }
  return missing;
}

/**
 * The room's own pieces where a layout had them. Matched kind by kind, so a room given another
 * piece in an update keeps it where it was built, and one that no longer fits goes back there too.
 */
function fixturesFrom(room: RoomKey, kept: Furnishing[]): Furnishing[] {
  const spare = kept.filter((p) => !p.own);
  const out: Furnishing[] = [];
  for (const built of ROOM_LAYOUT[room]) {
    const at = spare.findIndex((p) => p.kind === built.kind);
    const moved = at >= 0 ? { ...spare.splice(at, 1)[0] } : null;
    out.push(moved && !standBlocker(out, moved) ? moved : { ...built });
  }
  return out;
}

/**
 * Sets the room out as layout `index`: yours standing now go back to the Storage Ring, then the
 * room's own move where the layout had them, then yours come out of the ring to their places.
 * A piece you no longer have, or one with no room left to stand, is left out and named.
 */
export function setOutLayout(g: GameContext, room: RoomKey, index: number): boolean {
  const s = g.state;
  const layout = roomLayouts(s, room)[index];
  if (!layout || !isOpen(s, room)) return false;
  for (const p of roomPieces(s, room)) if (p.own && DECOR_BY_KIND[p.kind]) addItem(s, DECOR_BY_KIND[p.kind]!.itemId, 1);
  const next = fixturesFrom(room, layout.pieces);
  const left: string[] = [];
  for (const p of layout.pieces.filter((q) => q.own)) {
    const decor = DECOR_BY_KIND[p.kind];
    const mine = next.filter((q) => q.own).length;
    if (!decor || itemCount(s, decor.itemId) < 1 || mine >= OWN_PER_ROOM || placeProblem(next, p)) {
      left.push(FURNITURE[p.kind].name);
      continue;
    }
    removeItem(s, decor.itemId, 1);
    next.push({ kind: p.kind, x: p.x, z: p.z, rot: p.rot, own: true });
  }
  s.abode.placed ??= {};
  s.abode.placed[room] = next;
  g.invalidate();
  g.log(`${roomName(room)} is set out as ${layout.name}.${left.length ? ` Left out: ${left.join(', ')}.` : ''}`, left.length ? 'warning' : 'info');
  return true;
}

/** Puts every piece of yours in the room back in the Storage Ring, and the room's own where they were built. */
export function resetRoom(g: GameContext, room: RoomKey): boolean {
  const s = g.state;
  if (!isOpen(s, room) || !s.abode.placed?.[room]) return false;
  for (const p of s.abode.placed[room]) if (p.own && DECOR_BY_KIND[p.kind]) addItem(s, DECOR_BY_KIND[p.kind]!.itemId, 1);
  delete s.abode.placed[room];
  g.invalidate();
  return true;
}

/** The pieces in a room you cannot walk to from its doorway, by name: a room walled in before the way through was checked. */
export function roomCutOff(state: GameState, room: RoomKey): string[] {
  const pieces = roomPieces(state, room);
  return cutOff(pieces).pieces.map((i) => FURNITURE[pieces[i].kind].name);
}

/**
 * Opens the way through a room that is walled in (an older version let pieces close it off together):
 * your own pieces go back to the Storage Ring, the fewest that will do, the one that opens most
 * first; if that is not enough, the room's own go back where they were built. Nothing is lost.
 */
export function clearTheWay(g: GameContext, room: RoomKey): boolean {
  const s = g.state;
  if (!isOpen(s, room) || !cutOff(roomPieces(s, room)).pieces.length) return false;
  const kept = edit(s, room);
  const away: string[] = [];
  const blocked = (layout: Furnishing[]) => cutOff(layout).pieces.length;
  while (blocked(kept)) {
    let best = -1;
    let left = blocked(kept);
    kept.forEach((p, i) => {
      if (!p.own || !DECOR_BY_KIND[p.kind]) return;
      const n = blocked(kept.filter((_, k) => k !== i));
      if (n < left) [best, left] = [i, n];
    });
    if (best < 0) break;
    const [p] = kept.splice(best, 1);
    addItem(s, DECOR_BY_KIND[p.kind]!.itemId, 1);
    away.push(FURNITURE[p.kind].name);
  }
  let rebuilt = false;
  if (blocked(kept)) {
    // The room's own stand where they were built, and yours that no longer fit there go to the ring.
    const next = ROOM_LAYOUT[room].map((p) => ({ ...p }));
    for (const p of kept.filter((q) => q.own)) {
      if (placeProblem(next, p)) {
        addItem(s, DECOR_BY_KIND[p.kind]!.itemId, 1);
        away.push(FURNITURE[p.kind].name);
      } else next.push(p);
    }
    s.abode.placed![room] = next;
    rebuilt = true;
  }
  g.invalidate();
  g.log(`The way through ${roomName(room)} is clear.${away.length ? ` Back in your Storage Ring: ${away.join(', ')}.` : ''}${rebuilt ? " The room's own pieces are back where they were built." : ''}`, 'info');
  return true;
}
