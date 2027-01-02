// Where one presses in Kunlun, something stands that one can see: a book, a list, a jar, robes, a gatepost, a bench, a log.
// Seen in the pictures of 31 December: bare ground at all of them, five rams in the rooms of a house, and a road mended with a stack of blocks.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Piece { id: string; model: string; near: At; facing: number; about?: { what: string; at: At }[] }
interface Place { entries: { places?: Piece[] }; run: { things: Record<string, { at: At }>; changed?: { id: string; model: string; at: At }[]; beasts?: { id: string; at: At; apart: number; n: number[] }[] } }
const { places } = JSON.parse(readFileSync('shared/world/spots/kunlun.json', 'utf8')) as { places: Record<string, Place> };
const kit = new Set((JSON.parse(readFileSync('art/models/steam/kit/kit.json', 'utf8')) as { variants: { name: string }[] }).variants.map((v) => v.name));
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Where a small piece `about` a place comes to lie: to its right, in front of it. */
const beside = (p: Piece, [side, out]: At): At => { const a = (p.facing * Math.PI) / 180, e = Math.sin(a), n = Math.cos(a); return [p.near[0] - n * side + e * out, p.near[1] + e * side + n * out]; };
const pieces = (p: Place) => (p.entries.places ?? []).flatMap((x) => [{ model: x.model, at: x.near }, ...(x.about ?? []).map((a) => ({ model: a.what, at: beside(x, a.at) }))]);

describe('what one presses in Kunlun can be seen', () => {
  it.each([
    ['unswornHouse', 'errand', 'bookOnStand'], ['unswornHouse', 'list', 'wtNoticeBoard'], ['unswornHouse', 'jar', 'slotJar'], ['unswornHouse', 'hall', 'footBoards'], ['struckTable', 'robes', 'foldedRobe'],
    ['townHornfold', 'horns', 'hornPost'], ['townUnderfall', 'spray', 'benchCut'], ['townUnderfall', 'spout', 'springRunnel'], ['townSeafoot', 'brake', 'driftwoodB'], ['douIronWoolClan', 'pen', 'beastLogTrough'],
  ])('%s, %s: a %s within reach', (place, thing, model) => {
    const p = places[place];
    expect(kit.has(model)).toBe(true);
    expect(Math.min(...pieces(p).filter((x) => x.model === model).map((x) => far(x.at, p.run.things[thing].at)))).toBeLessThan(1.3);
  });
  it('there are fourteen robes, and none lies under the stone in the row', () => {
    const p = places.struckTable, robes = pieces(p).filter((x) => x.model === 'foldedRobe'), stone = p.run.changed!.find((c) => c.id === 'gapInTheRow')!;
    expect(robes).toHaveLength(14);
    expect(Math.min(...robes.map((r) => far(r.at, stone.at)))).toBeGreaterThan(1.3);
  });
  it('the rams stand in the yard by their trough, and in no house', () => {
    const p = places.douIronWoolClan, pen = p.run.beasts!.find((b) => b.id === 'pen')!, out = pen.apart * 0.62 * Math.sqrt(pen.n[1] - 1 + 0.35); // Watch.Place, "about"
    for (const h of p.entries.places!.filter((x) => /^hm/.test(x.model))) {
      const a = (h.facing * Math.PI) / 180, d: At = [pen.at[0] - h.near[0], pen.at[1] - h.near[1]], deep = Math.abs(d[0] * Math.sin(a) + d[1] * Math.cos(a)), wide = Math.abs(d[0] * Math.cos(a) - d[1] * Math.sin(a)), [w, dp] = (h as unknown as { size: number[] }).size;
      expect(deep > dp / 2 + out || wide > w / 2 + out, `${h.id} ${deep.toFixed(1)} ${wide.toFixed(1)}`).toBe(true);
    }
    expect(far(pen.at, p.run.things.pen.at)).toBeLessThan(5);
  });
  it('the mended road lies flat, and the wall of the fourth step is broken before it is mended and whole after', () => {
    const road = places.townSeafoot.run.changed!.filter((c) => c.id === 'mendedRoad');
    expect(road.map((c) => c.model)).toEqual(['slabWalk', 'slabWalk', 'slabWalk', 'slabWalk']);
    const wall = (id: string) => places.townHornfold.run.changed!.find((c) => c.id === id)!;
    expect([wall('not:fourthWall').model, wall('fourthWall').model]).toEqual(['wallStumpB', 'lowWallDry']);
    expect(far(wall('fourthWall').at, places.townHornfold.run.things.terrace.at)).toBeLessThan(2.8);
    expect(pieces(places.townHornfold).some((x) => x.model === 'hornPost')).toBe(true);
  });
});
