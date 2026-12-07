import { describe, expect, it } from 'vitest';
import { DECOR, DECOR_BY_KIND, ROOM_LAYOUT } from '../data/abodeRooms';
import { marketStock, SETTLEMENTS } from '../data/settlements';
import { SKILL_ACTIONS } from '../data/skills';
import { LOT_POOL } from '../data/auction';
import { FESTIVAL_REALMS, SECRET_REALMS } from '../data/secretRealms';
import { standTreasures } from '../world3d/trophies';
import { newSimGame } from './balance/sim';
import { computeTotals } from './modifiers';
import { deserialize } from './save';
import { furnitureModifierSources, LAYOUTS_MAX, layoutMissing, pairsMade, roomCutOff, roomLayouts, roomPieces } from './systems/furniture';
import { addItem, itemCount, removeItem } from './systems/inventory';

// Furniture in the cave abode's rooms (systems/furniture.ts): yours placed from the Storage Ring
// and put back, the room's own moved but kept, and what yours gives while it stands.

const cushion = DECOR_BY_KIND.cushion!.itemId;
const incense = DECOR_BY_KIND.incense!.itemId;

describe('furniture of your own', () => {
  it('is placed from the Storage Ring, and goes back there when put away', () => {
    const game = newSimGame(5);
    const s = game.state;
    expect(game.placeFurniture('hall', cushion, 3, -1, 0), 'placed with none in the ring').toBe(false);
    addItem(s, cushion, 1);
    expect(game.placeFurniture('hall', cushion, 3, -1, 0)).toBe(true);
    expect(itemCount(s, cushion)).toBe(0);
    const at = roomPieces(s, 'hall').findIndex((p) => p.own);
    expect(game.storeFurniture('hall', at)).toBe(true);
    expect(itemCount(s, cushion)).toBe(1);
    expect(roomPieces(s, 'hall').some((p) => p.own)).toBe(false);
  });

  it('never stands in another piece, through a wall or in the doorway', () => {
    const game = newSimGame(5);
    addItem(game.state, incense, 3);
    const table = ROOM_LAYOUT.hall.find((p) => p.kind === 'lowTable')!;
    expect(game.placeFurniture('hall', incense, table.x, table.z, 0), 'in the table').toBe(false);
    expect(game.placeFurniture('hall', incense, 6.9, 0, 0), 'through the wall').toBe(false);
    expect(game.placeFurniture('hall', incense, 0, -3.8, 0), 'in the doorway').toBe(false);
    expect(game.placeFurniture('forge', incense, 2, -1, 0), 'in a room not built').toBe(false);
    expect(itemCount(game.state, incense)).toBe(3);
  });

  it('moves the room’s own pieces, but never puts them in the Storage Ring', () => {
    const game = newSimGame(5);
    const s = game.state;
    const at = roomPieces(s, 'hall').findIndex((p) => p.kind === 'lantern');
    expect(game.moveFurniture('hall', at, -4, -1.5, Math.PI / 2)).toBe(true);
    expect(roomPieces(s, 'hall')[at]).toMatchObject({ x: -4, z: -1.5 });
    expect(game.storeFurniture('hall', at)).toBe(false);
    // The room's layout as built is left as it was: the change is the save's, not the game's.
    expect(ROOM_LAYOUT.hall[at]).not.toMatchObject({ x: -4, z: -1.5 });
  });

  it('gives each kind once, and a pair only set side by side', () => {
    const game = newSimGame(5);
    const s = game.state;
    addItem(s, cushion, 2);
    addItem(s, incense, 1);
    const before = computeTotals(s).stabilityPct ?? 0;
    game.placeFurniture('hall', cushion, 3, -1, 0);
    game.placeFurniture('hall', cushion, -3, -1.6, 0);
    expect((computeTotals(s).stabilityPct ?? 0) - before, 'two cushions count as one').toBeCloseTo(DECOR_BY_KIND.cushion!.bonus[0].value, 5);
    game.placeFurniture('hall', incense, 5.5, -3.4, 0);
    expect(pairsMade(s)).toHaveLength(0);
    const at = roomPieces(s, 'hall').findIndex((p) => p.kind === 'incense' && p.own);
    expect(game.moveFurniture('hall', at, 3, 0.2, 0)).toBe(true);
    expect(pairsMade(s).map((p) => p.name)).toEqual(['A seat before the smoke']);
    expect(furnitureModifierSources(s).map((x) => x.source)).toContain('A seat before the smoke');
  });

  it('is sold in the towns, the finer pieces only where the shelves run deep', () => {
    const sold = (id: string) => SETTLEMENTS.filter((t) => marketStock(t).some((e) => e.itemId === id)).map((t) => t.tier);
    for (const d of DECOR.filter((x) => !x.source)) expect(sold(d.itemId).length, `${d.itemId} is sold nowhere`).toBeGreaterThan(0);
    expect(sold(DECOR_BY_KIND.crystal!.itemId)).toEqual(expect.not.arrayContaining(['village', 'town']));
  });

  it('the pieces that are made, won or found are sold nowhere, and each has its way to you', () => {
    const sold = (id: string) => SETTLEMENTS.some((t) => marketStock(t).some((e) => e.itemId === id));
    const made = new Set(Object.values(SKILL_ACTIONS).flatMap((a) => a.outputs.map((o) => o.itemId)));
    const won = new Set(LOT_POOL.map((l) => l.id));
    const found = new Set(SECRET_REALMS.flatMap((r) => r.treasures.map((t) => t.itemId)));
    const kept = new Set(FESTIVAL_REALMS.flatMap((r) => r.guardianLoot.map((t) => t.itemId)));
    for (const d of DECOR.filter((x) => x.source)) {
      expect(sold(d.itemId), `${d.itemId} is on a shelf`).toBe(false);
      const from = d.source === 'craft' ? made : d.source === 'auction' ? won : d.source === 'festival' ? kept : found;
      expect(from.has(d.itemId), `${d.itemId} has no way to you`).toBe(true);
    }
    expect(DECOR.filter((x) => x.source).map((x) => x.source)).toEqual(expect.arrayContaining(['craft', 'auction', 'realm', 'festival']));
  });

  it('a treasure stand shows one of your treasures, attuned ones first, none in two places', () => {
    const game = newSimGame(5);
    const s = game.state;
    s.abode.rooms.meditation = 1;
    s.treasures.owned.push(
      { uid: 501, defId: 'void_devouring_flame', subdued: true, devourPoints: 0, devoured: 0, foundAt: 0, temperedDay: -1 },
      { uid: 502, defId: 'primordial_chaos_water', subdued: true, devourPoints: 0, devoured: 0, foundAt: 0, temperedDay: -1 },
      { uid: 503, defId: 'primordial_chaos_water', subdued: false, devourPoints: 0, devoured: 0, foundAt: 0, temperedDay: -1 },
    );
    s.treasures.attuned[0] = 502;
    const stand = DECOR_BY_KIND.stand!.itemId;
    addItem(s, stand, 2);
    expect(game.placeFurniture('hall', stand, -2, 0, 0)).toBe(true);
    expect(game.placeFurniture('meditation', stand, -2, -1, 0)).toBe(true);
    // The attuned one in the hall, the next in the meditation room; the one not yet subdued nowhere.
    expect(standTreasures(s, 'hall').map((t) => t.uid)).toEqual([502]);
    expect(standTreasures(s, 'meditation').map((t) => t.uid)).toEqual([501]);
  });

  it('keeps a room as you left it through a save, and gives an old save its rooms as built', () => {
    const game = newSimGame(5);
    addItem(game.state, cushion, 1);
    game.placeFurniture('hall', cushion, 3, -1, 0);
    const back = deserialize(JSON.stringify(game.state));
    expect(roomPieces(back, 'hall').filter((p) => p.own)).toHaveLength(1);
    const old = JSON.parse(JSON.stringify(game.state));
    old.version = 64;
    delete old.abode.placed;
    expect(roomPieces(deserialize(JSON.stringify(old)), 'hall')).toEqual(ROOM_LAYOUT.hall);
    expect(roomLayouts(deserialize(JSON.stringify(old)), 'hall')).toEqual([]);
  });
});

describe('a room arranged before an update', () => {
  it('gets the pieces the update gave it, where they were built, and keeps yours where you left them', () => {
    const game = newSimGame(5);
    const s = game.state;
    addItem(s, cushion, 1);
    game.placeFurniture('hall', cushion, 3, -1, 0);
    // As if arranged before the hall had its stove.
    s.abode.placed!.hall = s.abode.placed!.hall!.filter((p) => p.kind !== 'stove');
    const stove = ROOM_LAYOUT.hall.find((p) => p.kind === 'stove')!;
    const pieces = roomPieces(s, 'hall');
    expect(pieces.filter((p) => p.kind === 'stove')).toEqual([stove]);
    expect(pieces.find((p) => p.own)).toMatchObject({ kind: 'cushion', x: 3, z: -1 });
    // And it can be moved like any other.
    const at = pieces.findIndex((p) => p.kind === 'stove');
    expect(game.moveFurniture('hall', at, stove.x, stove.z - 0.5, stove.rot)).toBe(true);
    expect(roomPieces(s, 'hall').filter((p) => p.kind === 'stove')).toHaveLength(1);
    expect(roomPieces(s, 'hall')[at]).toMatchObject({ kind: 'stove', z: stove.z - 0.5 });
  });
});

describe('layouts of a room', () => {
  const lantern = (s: ReturnType<typeof newSimGame>['state']) => roomPieces(s, 'hall').find((p) => p.kind === 'lantern')!;

  it('keeps a room as it stands, and sets it out that way again', () => {
    const game = newSimGame(5);
    const s = game.state;
    addItem(s, cushion, 1);
    addItem(s, incense, 1);
    game.placeFurniture('hall', cushion, 3, -1, 0);
    game.placeFurniture('hall', incense, 3, 0.2, 0);
    game.moveFurniture('hall', roomPieces(s, 'hall').indexOf(lantern(s)), -4, -1.5, 0);
    game.saveRoomLayout('hall', 0, '  A seat before the smoke  ');
    expect(roomLayouts(s, 'hall').map((l) => l.name)).toEqual(['A seat before the smoke']);

    // Rearranged afterwards: the incense put away, the lantern moved again.
    game.storeFurniture('hall', roomPieces(s, 'hall').findIndex((p) => p.kind === 'incense' && p.own));
    game.moveFurniture('hall', roomPieces(s, 'hall').indexOf(lantern(s)), -4, 2, 0);
    expect(itemCount(s, incense)).toBe(1);

    game.setOutRoomLayout('hall', 0);
    expect(itemCount(s, incense), 'the incense comes back out of the ring').toBe(0);
    expect(itemCount(s, cushion)).toBe(0);
    expect(roomPieces(s, 'hall').filter((p) => p.own).map((p) => [p.kind, p.x, p.z])).toEqual([['cushion', 3, -1], ['incense', 3, 0.2]]);
    expect(lantern(s)).toMatchObject({ x: -4, z: -1.5 });
    expect(pairsMade(s).map((p) => p.name)).toEqual(['A seat before the smoke']);
  });

  it('leaves out, and names, the pieces of yours you no longer have', () => {
    const game = newSimGame(5);
    const s = game.state;
    addItem(s, cushion, 1);
    addItem(s, incense, 1);
    game.placeFurniture('hall', cushion, 3, -1, 0);
    game.placeFurniture('hall', incense, 3, 0.2, 0);
    game.saveRoomLayout('hall', 0, '');
    expect(roomLayouts(s, 'hall')[0].name).toBe('Layout 1');
    game.storeFurniture('hall', roomPieces(s, 'hall').findIndex((p) => p.kind === 'incense' && p.own));
    removeItem(s, incense, 1);
    expect(layoutMissing(s, 'hall', 0)).toEqual(['Incense burner']);
    game.setOutRoomLayout('hall', 0);
    expect(roomPieces(s, 'hall').filter((p) => p.own).map((p) => p.kind)).toEqual(['cushion']);
    expect(s.log.at(-1)?.text).toContain('Left out: Incense burner');
  });

  it('puts the room back as built, yours back in the Storage Ring', () => {
    const game = newSimGame(5);
    const s = game.state;
    addItem(s, cushion, 2);
    game.placeFurniture('hall', cushion, 3, -1, 0);
    game.placeFurniture('hall', cushion, -3, -1.6, 0);
    game.moveFurniture('hall', roomPieces(s, 'hall').indexOf(lantern(s)), -4, -1.5, 0);
    game.resetRoom('hall');
    expect(roomPieces(s, 'hall')).toEqual(ROOM_LAYOUT.hall);
    expect(itemCount(s, cushion)).toBe(2);
  });

  it('keeps no more than its few, in rooms you have built', () => {
    const game = newSimGame(5);
    for (let i = 0; i < LAYOUTS_MAX + 1; i++) game.saveRoomLayout('hall', i, `Layout ${i}`);
    expect(roomLayouts(game.state, 'hall')).toHaveLength(LAYOUTS_MAX);
    game.saveRoomLayout('forge', 0, 'Not built');
    expect(roomLayouts(game.state, 'forge')).toHaveLength(0);
    game.deleteRoomLayout('hall', 0);
    expect(roomLayouts(game.state, 'hall').map((l) => l.name)).toEqual(['Layout 1', 'Layout 2']);
    expect(roomLayouts(deserialize(JSON.stringify(game.state)), 'hall')).toHaveLength(2);
  });
});

describe('a room walled in by an older version', () => {
  it('Clear the way opens it, putting back as few of yours as will do, and loses none', () => {
    const game = newSimGame(5);
    const s = game.state;
    const screen = DECOR_BY_KIND.screen!.itemId;
    const lanternItem = DECOR_BY_KIND.lantern!.itemId;
    const before = { screen: itemCount(s, screen), lantern: itemCount(s, lanternItem) };
    // As the old rule allowed: four pieces each clear of the next, across the room before the stove.
    s.abode.placed = {
      hall: [
        ...ROOM_LAYOUT.hall.map((p) => ({ ...p })),
        { kind: 'screen', x: 4.6, z: 3.35, rot: Math.PI / 2, own: true },
        { kind: 'screen', x: 4.6, z: 0.5, rot: Math.PI / 2, own: true },
        { kind: 'screen', x: 4.6, z: -2.35, rot: Math.PI / 2, own: true },
        { kind: 'lantern', x: 4.6, z: -4.2, rot: 0, own: true },
      ],
    };
    expect(roomCutOff(s, 'hall')).toEqual(['Stove']);
    game.clearTheWay('hall');
    expect(roomCutOff(s, 'hall')).toEqual([]);
    const own = roomPieces(s, 'hall').filter((p) => p.own);
    // One piece put away opens it; the other three stay where they stood.
    expect(own).toHaveLength(3);
    const back = itemCount(s, screen) - before.screen + itemCount(s, lanternItem) - before.lantern;
    expect(back).toBe(1);
    expect(s.log.at(-1)?.text).toMatch(/The way through Main Hall is clear\. Back in your Storage Ring: /);
  });
});
