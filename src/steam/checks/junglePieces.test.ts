// The Venom Jungle: lamps on the bridges and not beside them, a rope at the ferry, a home for the woman at the herb trays, posts round the track,
// and each hall of the Strangler Court with its own thing. Read in the plan and measured in the built land, 31 December.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHIPPED_FACTS } from '../mapShipped';

type At = [number, number];
interface Laid { id: string; model: string; at: At; facing: number; up?: number }
interface Piece { id: string; model: string; near: At; facing: number }
interface Place { entries: { places?: Piece[]; posts?: { model: string; at: At; prop?: boolean }[] }; run: { things: Record<string, { at: At }>; marks?: Record<string, { at: At }>; changed?: Laid[] } }
const { places } = JSON.parse(readFileSync('shared/world/spots/venomJungle.json', 'utf8')) as { places: Record<string, Place> };
const kit = new Set((JSON.parse(readFileSync('art/models/steam/kit/kit.json', 'utf8')) as { variants: { name: string }[] }).variants.map((v) => v.name));
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** How far along a piece, from its middle to its own left, and how far aside of that line. */
const along = (p: Piece, at: At): At => { const a = (p.facing * Math.PI) / 180, e = at[0] - p.near[0], n = at[1] - p.near[1]; return [-e * Math.cos(a) + n * Math.sin(a), Math.abs(e * Math.sin(a) + n * Math.cos(a))]; };

describe('the mends of the Venom Jungle', () => {
  const top = places.highLoosetop, bridges = top.entries.places!.filter((p) => /^loosetopBridge/.test(p.model)), decks = top.entries.places!.filter((p) => /Deck$/.test(p.model));
  it('every piece that comes to High Loosetop lies as high as its decks', () => {
    for (const c of top.run.changed!) { expect(kit.has(c.model), c.model).toBe(true); expect(c.up ?? 0, c.id).toBeGreaterThan(11.9); expect(c.up, c.id).toBeLessThan(14.5); }
  });
  it('the lamps stand on the boards of three bridges, along the edge', () => {
    const lamps = top.run.changed!.filter((c) => c.id === 'lampsOnBridges'), on = lamps.map((c) => bridges.find((b) => { const [x, y] = along(b, c.at); return x > 0 && x < Number(b.model.slice(-2)) && y > 0.35 && y < 0.62; })?.id);
    expect(on).not.toContain(undefined);
    expect(new Set(on).size).toBe(3);
  });
  it('the other pieces stand on a deck, clear of the bridges', () => {
    for (const c of top.run.changed!.filter((x) => x.id !== 'lampsOnBridges')) {
      expect(decks.some((d) => far(d.near, c.at) < (d.model === 'loosetopDeck' ? 4.3 : 7.2)), c.id).toBe(true);
      for (const b of bridges) { const [x, y] = along(b, c.at); expect(x < -0.5 || x > Number(b.model.slice(-2)) || y > 0.8, `${c.id} on ${b.id}`).toBe(true); }
    }
  });
  it('the new rope runs to the tower the ferry hangs from', () => {
    const p = places.ropewater, rope = p.run.changed!.find((c) => c.id === 'ropeTurned')!, a = ((rope.facing - 90) * Math.PI) / 180, tower = p.entries.places!.find((x) => x.id === 'ropewater25')!;
    expect(tower.model).toBe('ropeFerryTower');
    expect(far([rope.at[0] + 2 * Math.sin(a), rope.at[1] + 2 * Math.cos(a)], tower.near)).toBeLessThan(4);
  });
  it('a cottage stands within a walk of the herb trays, and not at the hermit’s door', () => {
    const home = places.oldHundredPoisonsHut.entries.places!.find((p) => p.model === 'hmJungleCottage')!, m = far(home.near, [6833, -6832]);
    expect(m).toBeGreaterThan(80);
    expect(m).toBeLessThan(120);
  });
  it('a post stands by each turn of the track, and none in the way', () => {
    const p = places.beastTrack, posts = p.entries.posts!.filter((x) => x.model === 'raceTurnPost'), m = p.run.marks!;
    for (const k of ['gate', 'bend', 'ditch', 'straight', 'bend2', 'ditch2', 'post']) { const d = Math.min(...posts.map((x) => far(x.at, m[k].at))); expect(d, k).toBeLessThan(4.1); expect(d, k).toBeGreaterThan(1.4); }
    expect(posts.every((x) => x.prop)).toBe(true);
  });
  it('the things of the Strangler Court lie each at its own hall, and the map says so too', () => {
    const p = places.stranglerCourt, t = Object.entries(p.run.things), hall = (id: string) => p.entries.places!.find((x) => x.id === id)!.near, who = (SHIPPED_FACTS as unknown as Record<string, { who?: Record<string, At> }>)['venomJungle:stranglerCourt'].who!;
    for (const [a, x] of t) for (const [b, y] of t) if (a < b) expect(far(x.at, y.at), `${a} and ${b}`).toBeGreaterThan(7);
    for (const [thing, id] of [['washHouse', 'stranglerCourt2'], ['gateTower', 'stranglerCourt7'], ['kitchens', 'stranglerCourt5'], ['musicHall', 'stranglerCourt4'], ['uncleHall', 'stranglerCourt3']]) expect(far(p.run.things[thing].at, hall(id)), thing).toBeLessThan(11);
    for (const [k, x] of t) expect(far(who[k], x.at), k).toBeLessThan(1);
  });
  it('each hall has a thing that tells what it was, one step from where it is pressed, and no two touch', () => {
    const p = places.stranglerCourt, at = (model: string) => p.entries.places!.find((x) => x.model === model)!;
    const own = { throne: 'courtThrone', washHouse: 'courtBasins', records: 'courtShelves', outerCourt: 'pavingBroken', musicHall: 'courtPlayers', uncleHall: 'courtDoors', queueHall: 'courtPictures', kitchens: 'ashRing' };
    for (const [thing, model] of Object.entries(own)) expect(far(at(model).near, p.run.things[thing].at), thing).toBeLessThan(4.1);
    const all = Object.values(own).map(at); for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) expect(far(a.near, b.near), `${a.model} and ${b.model}`).toBeGreaterThan(6);
  });
  it('a hoop stands just past each of the seven ring marks, across the way to the next', () => {
    const p = places.beastTrack, hoops = p.entries.posts!.filter((x) => x.model === 'beastHoop') as { at: At; facing: number }[], m = p.run.marks!;
    expect(hoops).toHaveLength(7);
    for (const [i, k] of ['ring1', 'ring2', 'ring3', 'ring4', 'ring5', 'ring6', 'ring7'].entries()) { const h = hoops[i], a = (h.facing * Math.PI) / 180; expect(far(h.at, [m[k].at[0] + 1.3 * Math.sin(a), m[k].at[1] + 1.3 * Math.cos(a)]), k).toBeLessThan(0.1); for (const o of hoops.slice(i + 1)) expect(far(h.at, o.at), k).toBeGreaterThan(2.5); }
  });
});
