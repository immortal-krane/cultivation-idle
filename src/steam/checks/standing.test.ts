// People of the new places stand where one can stand. At Verdigris Cut two stood on the bare rock wall, and four walks turned on it.
// The heights beside this file are those of the built land; when the land's ground changes there, they have to be read again.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Turn = { hours: number[]; at?: number[]; walk?: number[][]; facing?: number };
type Place = { run: { people: { id: string; day: Turn[] }[]; crowd: (Turn & { look: string })[] } };
type Field = { place: string; east: number; north: number; cm: string[] };

const places = (JSON.parse(readFileSync('shared/world/spots/venomJungle.json', 'utf8')) as { places: Record<string, Place> }).places;
const fields = (JSON.parse(readFileSync('src/steam/checks/standing.ground.json', 'utf8')) as { fields: Field[] }).fields;
/** A person walks up 25 degrees and still looks upright; the wall at the Cut has 45 to 73. */
const MOST = 25;

/** The height at a spot, in metres, between the four measured points round it; NaN where nothing was measured. */
function height(f: Field, e: number, n: number): number {
  const x = e - f.east, y = f.north - n, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const at = (a: number, b: number) => Number(f.cm[b]?.split(' ')[a] ?? NaN) / 100;
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
/** How steep it is under two feet, in degrees. */
const steep = (f: Field, [e, n]: number[]) => (Math.atan(Math.hypot(height(f, e + 0.5, n) - height(f, e - 0.5, n), height(f, e, n + 0.5) - height(f, e, n - 0.5))) * 180) / Math.PI;
const field = (place: string) => fields.find((f) => f.place === place)!;
/** Everybody of a place, each turn of their day by itself. */
const turns = (place: string) => [
  ...places[place].run.people.flatMap((p) => p.day.map((t) => ({ who: p.id, ...t }))),
  ...places[place].run.crowd.map((t, i) => ({ who: `${t.look} ${i}`, ...t })),
];
/** Those of these spots that are too steep, or were never measured. */
const wrong = (place: string, spots: { who: string; at: number[] }[]) => spots.map((s) => ({ ...s, deg: steep(field(place), s.at) })).filter((s) => !(s.deg <= MOST)).map((s) => `${s.who} at ${s.at.join('/')}: ${s.deg.toFixed(0)} degrees`);

describe('the people of the Venom Jungle stand on ground one can stand on', () => {
  it('at Verdigris Cut, wherever they stand and wherever a walk turns', () => {
    const spots = turns('verdigrisCut').flatMap((t) => (t.at ? [t.at] : (t.walk ?? [])).map((at) => ({ who: t.who, at })));
    expect(spots.length).toBeGreaterThan(50);
    expect(wrong('verdigrisCut', spots)).toEqual([]);
  });

  it('Dun Yishi does not climb a wall on his way either', () => {
    const walk = turns('verdigrisCut').find((t) => t.who === 'dun' && t.walk)!.walk!;
    const steps = walk.flatMap((a, i) => { const b = walk[(i + 1) % walk.length]; return Array.from({ length: 21 }, (_, k) => ({ who: 'dun', at: [a[0] + ((b[0] - a[0]) * k) / 20, a[1] + ((b[1] - a[1]) * k) / 20] })); });
    expect(wrong('verdigrisCut', steps)).toEqual([]);
  });

  it('nobody who stands at Verdigris Cut stands in another', () => {
    const still = turns('verdigrisCut').filter((t) => t.at), awake = (t: Turn, h: number) => h >= t.hours[0] && h < t.hours[1];
    const close = still.flatMap((a, i) => still.slice(i + 1).filter((b) => Array.from({ length: 48 }, (_, h) => h / 2).some((h) => awake(a, h) && awake(b, h)) && Math.hypot(a.at![0] - b.at![0], a.at![1] - b.at![1]) < 1.5).map((b) => `${a.who} and ${b.who}`));
    expect(close).toEqual([]);
  });

  it.each([['ninthJarHouse', 'townswoman 5', 5.5], ['lastDryBed', 'driver', 17.3], ['beastCamp', 'mengtu', 16.5]])('at %s: %s', (place, who, from) => {
    const t = turns(place).find((x) => x.who === who && x.hours[0] === from)!;
    expect(wrong(place, [{ who, at: t.at! }])).toEqual([]);
  });
});
