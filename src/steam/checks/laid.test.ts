// What has to be gone to has a spot to go to: every mark of every task of a place, and of its days, stands in the layout the game
// reads (shared/world/spots/, written by scripts/spots-layout.py). One that is laid nowhere can never be reached, and its task never ended.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHIPPED_FACTS } from '../mapShipped';
import { LANDS, tasks } from './world';

type Marks = Record<string, { at?: number[]; inside?: string }>;
interface Laid { places: Record<string, { run?: { marks?: Marks; events?: Record<string, { marks?: Marks }> } }> }
/** Laid out by hand and not with the places: it stands in the land's own plan (Regions/willowmere.json, `run`), where it was once forgotten. */
const ELSEWHERE = new Set(['willowmere:willowStaffHall']);
const placeIn = (id: string): string => id.slice(0, id.lastIndexOf('.'));

describe('every mark of a task is laid out', () => {
  it.each(LANDS)('in %s', (land) => {
    const { places } = JSON.parse(readFileSync(`shared/world/spots/${land}.json`, 'utf8')) as Laid;
    // The errands a sect gives (`order.…`) belong to no place of the layout.
    const mine = tasks.filter((t) => t.land === land && t.id.startsWith(`${land}:`) && !ELSEWHERE.has(placeIn(t.id)));
    expect(mine.length).toBeGreaterThan(0);
    const nowhere = mine.flatMap((t) => {
      const run = places[placeIn(t.id).slice(land.length + 1)]?.run, all = [run?.marks, ...Object.values(run?.events ?? {}).map((e) => e.marks)];
      return t.parts.flatMap((p) => (p.is === 'marks' ? p.marks : [])).filter((m) => !all.some((x) => x?.[m.id]?.at ?? x?.[m.id]?.inside)).map((m) => `${t.id}: ${m.id}`);
    });
    expect(nowhere).toEqual([]);
  });
  it('and the hall that was laid by hand stands in its land', () => {
    const plan = JSON.parse(readFileSync('unity/AscendantDaoSteam/Assets/World/Regions/willowmere.json', 'utf8')) as { places: { id: string }[]; run?: { school?: string; marks?: Marks } };
    expect(plan.places.map((p) => p.id)).toEqual(expect.arrayContaining(['willowPosts', 'willowGate', 'willowHall', 'willowTerrace', 'willowBooks', 'willowKitchen', 'willowBath']));
    expect(plan.run?.school).toBe('willowStaffHall');
    const mine = tasks.filter((t) => ELSEWHERE.has(placeIn(t.id))), marks = plan.run?.marks ?? {};
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.flatMap((t) => t.parts.flatMap((p) => (p.is === 'marks' ? p.marks : [])).filter((m) => !marks[m.id]).map((m) => `${t.id}: ${m.id}`))).toEqual([]);
  });
});

// The upper gallery of Cinnabar Cut once stood at the corner of a house, in a yard: "Take a lamp, and go in", and nothing to go into.
describe('the upper gallery of Cinnabar Cut', () => {
  // Where the land's build puts the village's mine and which way it looks (redDust:mine in the built Land.asset; the build report says "the mine: 1472 E, -1586 N"). East and north.
  const mouth = [1472.49, -1585.62], out = [Math.sin((133.43 * Math.PI) / 180), Math.cos((133.43 * Math.PI) / 180)];
  const { at: town, run } = (JSON.parse(readFileSync('shared/world/spots/redDust.json', 'utf8')) as { places: Record<string, { at: number[]; run: { things: Record<string, { at: number[]; reach: number }> } }> }).places.townCinnabarCut;
  const { at, reach } = run.things.gallery;
  /** How far beside the lane into the mine a spot is, and how far out before the mouth's middle. */
  const beside = (at[0] - mouth[0]) * -out[1] + (at[1] - mouth[1]) * out[0], before = (at[0] - mouth[0]) * out[0] + (at[1] - mouth[1]) * out[1];

  it('is asked for before the mouth of the mine, in the middle of the lane that leads in', () => {
    expect(Math.abs(beside)).toBeLessThan(0.5);
    expect(before).toBeGreaterThan(3.5); // the model is 7 m deep: this is before its timbers
    expect(before).toBeLessThan(7);
    expect(before - reach).toBeGreaterThan(1.6); // whoever comes out of the mine is put down 1.6 m before its middle, and is not asked at once
  });
  it('is clear of the carts, the heaps and the lamp of the mine yard', () => {
    const yard = readFileSync('unity/AscendantDaoSteam/Assets/Editor/FoothillsVillages.cs', 'utf8').split('static void MineYard(')[1].split('for (int i')[0];
    const half: Record<string, number> = { oreCart: 1.05, oreHeap: 1.85, barrels: 1, crates: 1, woodPile: 1.5, postLanternCream: 0.5 }; // from the middle to a corner
    const pieces = [...yard.matchAll(/put\("(\w+)", (-?[\d.]+)f, (-?[\d.]+)f/g)].map((m) => ({ what: m[1], room: Math.hypot(Number(m[2]) - beside, Number(m[3]) - before) - half[m[1]] }));
    expect(pieces.length).toBe(9);
    expect(pieces.filter((p) => !(p.room > 1.5))).toEqual([]);
  });
  it('is near enough to its village to be awake, and the map knows where it is', () => {
    expect(Math.hypot(at[0] - town[0], at[1] - town[1])).toBeLessThan(150); // the game wakes a place from 200 m (LandSpots.cs, `nears`)
    expect(SHIPPED_FACTS['redDust:townCinnabarCut'].who?.gallery).toEqual(at.map(Math.round));
  });
});
