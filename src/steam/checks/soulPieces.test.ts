// Where one presses in the Soul Valley, something stands that one can see: boards of names, a vat, benches, jars, lamps.
// Seen in the pictures of 31 December: bare ground at all of them, a market in the dark, and three lamps where nobody would look for them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Piece { id: string; model: string; near: At; facing: number; size: number[] }
interface Motion { piece: string; model?: string; kind?: string; at?: At; how: string; hours?: number[] }
interface Place { entries: { places?: Piece[] }; run: { things: Record<string, { at: At }>; marks: Record<string, { at: At }>; changed?: { id: string; at: At }[]; motions?: Motion[] } }
const { places } = JSON.parse(readFileSync('shared/world/spots/soulValley.json', 'utf8')) as { places: Record<string, Place> };
const kit = new Set((JSON.parse(readFileSync('art/models/steam/kit/kit.json', 'utf8')) as { variants: { name: string }[] }).variants.map((v) => v.name));
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pieces = (p: Place) => [...(p.entries.places ?? []).map((x) => ({ model: x.model, at: x.near })), ...(p.run.motions ?? []).flatMap((m) => (m.model && m.at ? [{ model: m.model, at: m.at }] : []))];

describe('what one presses in the Soul Valley can be seen', () => {
  it.each([
    ['hallOfSmallNames', 'shelves', 'nameBoards'], ['hallOfSmallNames', 'bench', 'benchCut'], ['lampCraft', 'walkerBench', 'walkerLegs'], ['lampCraft', 'secondBench', 'fineBench'], ['lampMirror', 'waitBench', 'stoneBench'],
    ['palewater', 'smallVat', 'pulpVat'], ['palewater', 'rule', 'wtNoticeBoard'], ['starWorks', 'drawing', 'drawingBoard'], ['lampNames', 'shelf', 'benchCut'], ['lampNames', 'shelf', 'oilLampLit'], ['townPlumbank', 'jarRow', 'plumJarRow'],
  ])('%s, %s: a %s within reach', (place, thing, model) => {
    const p = places[place];
    expect(kit.has(model)).toBe(true);
    expect(Math.min(...pieces(p).filter((x) => x.model === model).map((x) => far(x.at, p.run.things[thing].at)))).toBeLessThan(1.3);
  });
  it('six boards of thirty-six names hang along the hall', () => {
    expect(pieces(places.hallOfSmallNames).filter((x) => x.model === 'nameBoards')).toHaveLength(6);
  });
  it('every mat of the night market has a lamp of its own, while the market is there', () => {
    const p = places.borrowersMarket, lamps = p.run.motions!.filter((m) => m.piece.startsWith('matLamp')), main = p.entries.places![0] as Piece & { about: { what: string; at: At }[] }, a = (main.facing * Math.PI) / 180;
    const mats: At[] = [main.near, ...main.about.filter((x) => x.what === 'goodsMat').map((x): At => [main.near[0] - Math.cos(a) * x.at[0] + Math.sin(a) * x.at[1], main.near[1] + Math.sin(a) * x.at[0] + Math.cos(a) * x.at[1]])];
    expect(mats).toHaveLength(12);
    for (const m of mats) expect(Math.min(...lamps.map((l) => far(l.at!, m)))).toBeLessThan(1.6);
    expect(new Set(lamps.map((l) => String(l.hours)))).toEqual(new Set(['18,23']));
  });
  it('the cold kiln is a kiln: its seat and its lamp are in the mouth of a cave', () => {
    const p = places.soulKilns, cave = p.entries.places!.find((x) => x.id === 'soulKilns1')!, lamp = p.run.changed!.find((c) => c.id === 'kilnLamp')!;
    expect(far(lamp.at, cave.near)).toBeLessThan(1.5);
    expect(far(p.run.things.coldKiln.at, cave.near)).toBeLessThan(4.5);
  });
  it('the light on the road below lies on the lane, well under the lip', () => {
    const p = places.lipWhereNamesComeBack, light = p.run.changed!.find((c) => c.id === 'bucketLight')!, d = far(light.at, p.run.marks.edge.at);
    expect(d).toBeGreaterThan(20);
    expect(d).toBeLessThan(35);
  });
  it('a light goes to and fro on the lamp road at night', () => {
    const m = places.lampRoad.run.motions!.filter((x) => x.piece === 'oddLight');
    expect(m.map((x) => x.how)).toEqual(['wander', 'show']);
    expect(far(m[0].at!, places.lampRoad.run.things.oddLamp.at)).toBeLessThan(2.2);
  });
});
