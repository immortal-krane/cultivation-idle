import { describe, expect, it } from 'vitest';
import { DECOR_BY_KIND, ROOM_LAYOUT } from '../data/abodeRooms';
import { newSimGame, SIM_ROOT } from './balance/sim';
import type { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { roomLayouts, roomPieces } from './systems/furniture';
import { addItem, itemCount } from './systems/inventory';
import { abodeCarried, endLife, rebirthLedger } from './systems/legacy';

// A furnished cave abode through a save, a reload and the wheel (2026-12-06): two named layouts set out
// in turn, then rebirth with and without Soul-Bound Abode, each checked against what the rebirth
// screen promised before it.

const lantern = DECOR_BY_KIND.lantern!.itemId;
const screen = DECOR_BY_KIND.screen!.itemId;
const reload = (g: Game) => {
  g.state = upgradeRaw(JSON.parse(serialize(g.state)));
  g.invalidate();
};

function furnished(soulBound: boolean): Game {
  const g = newSimGame(11);
  const s = g.state;
  s.player.realm = 8;
  s.legacy.highestRealm = 8;
  if (soulBound) s.legacy.perks.soulBoundAbode = 1;
  s.abode.location = 'cloudPeak';
  s.abode.rooms = { ...s.abode.rooms, meditation: 2, herbGarden: 1 };
  s.abode.expansions = 1;
  addItem(s, lantern, 2);
  addItem(s, screen, 1);
  g.invalidate();
  // "Study": a lantern by the bed, turned. "Open": the same lantern across the hall, square.
  expect(g.placeFurniture('hall', lantern, -4, -1.5, Math.PI / 2)).toBe(true);
  g.saveRoomLayout('hall', 0, 'Study');
  const at = roomPieces(s, 'hall').findIndex((p) => p.own);
  expect(g.moveFurniture('hall', at, 3, -1.5, 0)).toBe(true);
  g.saveRoomLayout('hall', 1, 'Open');
  return g;
}

const mine = (g: Game) => roomPieces(g.state, 'hall').filter((p) => p.own);

describe('a furnished cave abode', () => {
  it('sets out two layouts in turn, and a reload keeps the room, the turn of each piece and the ring', () => {
    const g = furnished(false);
    g.setOutRoomLayout('hall', 0);
    expect(mine(g)).toEqual([{ kind: 'lantern', x: -4, z: -1.5, rot: Math.PI / 2, own: true }]);
    expect(itemCount(g.state, lantern)).toBe(1);
    g.setOutRoomLayout('hall', 1);
    expect(mine(g)).toEqual([{ kind: 'lantern', x: 3, z: -1.5, rot: 0, own: true }]);
    // Setting a layout out moves yours; it never makes or loses one.
    expect(itemCount(g.state, lantern)).toBe(1);
    const room = roomPieces(g.state, 'hall');
    reload(g);
    expect(roomPieces(g.state, 'hall')).toEqual(room);
    expect(roomLayouts(g.state, 'hall').map((l) => l.name)).toEqual(['Study', 'Open']);
    expect(itemCount(g.state, lantern)).toBe(1);
    expect(itemCount(g.state, screen)).toBe(1);
  });

  it.each([true, false])('goes through the wheel as the rebirth screen said it would (Soul-Bound Abode: %s)', (soulBound) => {
    const g = furnished(soulBound);
    g.setOutRoomLayout('hall', 0);
    const before = structuredClone(g.state.abode);
    const said = abodeCarried(g.state);
    const ledger = rebirthLedger(g.state);
    expect(said).toEqual({ where: 'Cloud-Piercing Peak', rooms: 2, expansions: 1, standing: 1, layouts: 2, stored: 2 });
    endLife(g, 'voluntary');
    g.reincarnate();
    g.createCharacter({ name: 'Second', root: SIM_ROOT, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    reload(g);
    const a = g.state.abode;
    // The ring is emptied either way: it held one lantern and one screen.
    expect(itemCount(g.state, lantern)).toBe(0);
    expect(itemCount(g.state, screen)).toBe(0);
    if (soulBound) {
      expect(ledger.keep).toContain('Your cave abode: Cloud-Piercing Peak, 2 rooms, 1 expansion, 1 piece of your own furniture where it stands and 2 saved layouts');
      expect(ledger.lose).toContain('2 pieces of furniture in your Storage Ring: only what stands in the abode is kept. Set it out before you go');
      expect(a.location).toBe(before.location);
      expect(a.rooms).toEqual(before.rooms);
      expect(a.expansions).toBe(before.expansions);
      expect(a.placed).toEqual(before.placed);
      expect(a.layouts).toEqual(before.layouts);
      expect(mine(g)).toEqual([{ kind: 'lantern', x: -4, z: -1.5, rot: Math.PI / 2, own: true }]);
      expect(roomLayouts(g.state, 'hall').map((l) => l.name)).toEqual(['Study', 'Open']);
    } else {
      expect(ledger.lose).toContain('Your cave abode, its 2 rooms, 1 piece of your own furniture in it, 2 saved layouts: the next life starts in Mountain Hollow');
      expect(ledger.keep.some((l) => l.startsWith('Your cave abode'))).toBe(false);
      expect(a.location).toBe('hollow');
      expect(a.rooms).toEqual({});
      expect(a.expansions).toBe(0);
      expect(roomPieces(g.state, 'hall')).toEqual(ROOM_LAYOUT.hall);
      expect(roomLayouts(g.state, 'hall')).toEqual([]);
    }
  });
});

describe('what works under the furniture', () => {
  it('a station, a field, a treasure stand and the residents stay what they were when the room is rearranged and set out again', async () => {
    const { fieldPlots } = await import('../data/abodeRooms');
    const { STATION_OF } = await import('../world3d/handStations');
    const { standTreasures } = await import('../world3d/trophies');
    const { residentsOf } = await import('../world3d/residents');
    const { grantTreasure } = await import('./systems/treasures');
    const { TREASURES } = await import('../data/treasures');
    const g = furnished(false);
    const s = g.state;
    // A treasure subdued, on a stand of your own in the hall.
    const t = grantTreasure(g, TREASURES[0].id, 0)!;
    t.subdued = true;
    addItem(s, DECOR_BY_KIND.stand!.itemId, 1);
    expect(g.placeFurniture('hall', DECOR_BY_KIND.stand!.itemId, -2, 1.5, 0)).toBe(true);
    expect(standTreasures(s, 'hall').map((x) => x.uid)).toEqual([t.uid]);
    const residents = residentsOf(s, 'hall').map((r) => r.key);
    // The stove (a station) moved and turned, the stand moved; then a layout set out and back.
    const stove = roomPieces(s, 'hall').findIndex((p) => p.kind === 'stove');
    expect(g.moveFurniture('hall', stove, 3, -2.6, 0)).toBe(true);
    const stand = roomPieces(s, 'hall').findIndex((p) => p.kind === 'stand');
    expect(g.moveFurniture('hall', stand, -2.5, 3, Math.PI / 2)).toBe(true);
    g.saveRoomLayout('hall', 2, 'Kitchen by the door');
    g.setOutRoomLayout('hall', 0);
    g.setOutRoomLayout('hall', 2);
    const hall = roomPieces(s, 'hall');
    expect(STATION_OF[hall.find((p) => p.kind === 'stove')!.kind]).toBe('cuisine');
    expect(hall.find((p) => p.kind === 'stove')).toMatchObject({ x: 3, z: -2.6, rot: 0 });
    expect(standTreasures(s, 'hall').map((x) => x.uid)).toEqual([t.uid]);
    expect(residentsOf(s, 'hall').map((r) => r.key)).toEqual(residents);
    // The herb garden's first field moved: it is still your first plot, crop and all.
    s.farming.plots[0] = { ...s.farming.plots[0], crop: 'spirit_grass', growthSec: 30 } as typeof s.farming.plots[0];
    const field = roomPieces(s, 'herbGarden').findIndex((p) => p.kind === 'field');
    expect(g.moveFurniture('herbGarden', field, -3.6, -2, 0)).toBe(true);
    expect(fieldPlots(roomPieces(s, 'herbGarden')).get(field)).toBe(0);
    expect(s.farming.plots[0].crop).toBe('spirit_grass');
  });
});
