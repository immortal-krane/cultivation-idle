// Nothing that a land's own plan sets down may stand before a way down: a heap of stones lay two metres before the steps of the Dry Aqueduct, and nobody got in.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Thing { what: string; at: At; height?: number }
interface Place { run?: { down?: { at: At; facing: number }; things?: Record<string, { at?: At }>; changed?: { id: string; at?: At }[] }; entries?: { places?: { near: At }[] } }
const SPOTS = 'shared/world/spots/', LANDS = 'unity/AscendantDaoSteam/Assets/World/Regions/';
const lands = readdirSync(SPOTS).filter((f) => f.endsWith('.json') && existsSync(LANDS + f)).map((f) => f.slice(0, -5));
const spots = (land: string) => (JSON.parse(readFileSync(`${SPOTS}${land}.json`, 'utf8')) as { places: Record<string, Place> }).places;
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function things(o: unknown, out: Thing[] = []): Thing[] {
  if (Array.isArray(o)) for (const x of o) things(x, out);
  else if (o && typeof o === 'object') {
    const t = o as Thing;
    if (typeof t.what === 'string' && Array.isArray(t.at) && typeof t.at[0] === 'number') out.push(t);
    for (const x of Object.values(o)) things(x, out);
  }
  return out;
}
const plan = (land: string) => things(JSON.parse(readFileSync(`${LANDS}${land}.json`, 'utf8')));
const downs = lands.flatMap((land) => Object.entries(spots(land)).flatMap(([id, p]) => (p.run?.down ? [{ land, id, ...p.run.down }] : [])));

describe('ways down', () => {
  it('are found', () => expect(downs.length).toBeGreaterThan(10));
  it.each(downs)('$land, $id: six metres before it, four wide, are free', ({ land, at, facing }) => {
    const a = (facing * Math.PI) / 180;
    const before = plan(land).filter((t) => {
      const e = t.at[0] - at[0], n = t.at[1] - at[1], ahead = e * Math.sin(a) + n * Math.cos(a), side = Math.abs(e * Math.cos(a) - n * Math.sin(a));
      return ahead > -1.5 && ahead < 6 && side < 2;
    });
    expect(before.map((t) => `${t.what} ${t.at}`)).toEqual([]);
  });
});

describe('Red Dust', () => {
  it('Arrow Orchard is an orchard: red trees in rows, and the oldest where one leans against it', () => {
    const { things: here } = spots('redDust').arrowOrchard.run!, trees = plan('redDust').filter((t) => t.what === 'trees/redTwisted' && far(t.at, here!.oldest.at!) < 60);
    expect(trees.length).toBeGreaterThan(20);
    const oldest = trees.filter((t) => far(t.at, here!.oldest.at!) < 2.2);
    expect(oldest).toHaveLength(1);
    expect(oldest[0].height).toBeGreaterThan(Math.max(...trees.filter((t) => t !== oldest[0]).map((t) => t.height!)) + 5);
    for (const t of trees) expect(far(t.at, here!.gap.at!)).toBeGreaterThan(4);
  });
  it('the water of the mended channel falls from its wall, and not in the open field', () => {
    const { run, entries } = spots('redDust').dryAqueduct, fall = run!.changed!.find((c) => c.id === 'cityFountain')!;
    const wall = Math.min(...entries!.places!.map((p) => far(p.near, fall.at!)));
    expect(wall).toBeGreaterThan(1.3);
    expect(wall).toBeLessThan(1.9);
  });
});
