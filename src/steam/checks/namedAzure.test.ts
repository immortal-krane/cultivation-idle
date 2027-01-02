// The Azure Foothills: a terrace with its five houses where a bare slope was, a pool round the green line, and the things the words name.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Row { id?: string; piece?: string; model?: string; at: At; facing?: number; up?: number }
interface Place {
  entries: { mounds?: { at: At; radius: number; level: number }[]; places?: { model: string; near: At; facing: number }[]; hollows?: { at: At; rings: At[]; water: number }[] };
  run: { things: Record<string, { at: At }>; marks: Record<string, { at: At }>; changed: Row[]; motions?: Row[]; people: { day: { at: At }[] }[] };
}
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const { places } = read('shared/world/spots/azureFoothills.json') as { places: Record<string, Place> };
const stands = (read('unity/AscendantDaoSteam/Assets/World/Regions/foothills.json') as { stands?: { things: { what: string; at: At }[] }[] }).stands?.flatMap((s) => s.things) ?? [];
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('The Seclusion Terrace', () => {
  const { entries, run } = places.azureSeclusion, floor = entries.mounds ?? [], on = (p: At) => floor.some((m) => far(m.at, p) <= m.radius);
  const houses = (entries.places ?? []).filter((h) => h.model.startsWith('seclusionHouse'));
  it('is one level floor with four houses and the walled-up fifth on it', () => {
    expect(new Set(floor.map((m) => m.level)).size).toBe(1);
    expect(houses.map((h) => h.model).sort()).toEqual([...Array(4).fill('seclusionHouse'), 'seclusionHouseSealed']);
    for (const h of houses) expect(on(h.near)).toBe(true);
    for (const a of houses) for (const b of houses) if (a !== b) expect(far(a.near, b.near)).toBeGreaterThan(9.2);
  });
  it('has on it whatever one does there and everybody who is there', () => {
    for (const t of Object.values(run.things)) expect(on(t.at)).toBe(true);
    for (const p of run.people) for (const d of p.day) expect(on(d.at)).toBe(true);
    for (const id of ['house1', 'house2', 'house3', 'house4', 'house5', 'dust', 'tally', 'ricebowl', 'sill']) expect(on(run.marks[id].at)).toBe(true);
  });
  it('has steps whose upper end is on the floor and whose lower end is off it, with the four treads beside them', () => {
    const s = run.changed.find((c) => c.id === 'terraceSteps')!, b = ((s.facing! - 90) * Math.PI) / 180; // the model's high end is a quarter turn left of its front
    const end = (d: number): At => [s.at[0] + d * Math.sin(b), s.at[1] + d * Math.cos(b)];
    expect(on(end(18.9))).toBe(true);
    expect(on(end(10))).toBe(false);
    for (const id of ['tread1', 'tread2', 'tread3', 'tread4']) expect(Math.min(...[-16, -12, -8, -4, 0, 4, 8, 12, 16].map((d) => far(end(d), run.marks[id].at)))).toBeLessThan(4);
  });
});

describe('what the Foothills tell of is there', () => {
  it('the green line lies on the floor of the cold pool', () => {
    const { entries, run } = places.coldPineHollow, pool = entries.hollows![0];
    expect(far(run.motions!.find((m) => m.piece === 'greenLine')!.at, pool.at)).toBeLessThan(0.5);
    expect(pool.rings[0][1]).toBeLessThan(pool.water - 1);
    expect(far(run.things.pool.at, pool.at)).toBeLessThan(5);
  });
  it('the sand with the tracks is out of the millet', () => {
    expect(places.townHunter.run.changed.find((c) => c.id === 'trackStrip')!.at[1] - 1.5).toBeGreaterThan(638.9); // the field as built ends at 638.9 N
  });
  it.each([['coldPineHollow', 'face', 'cragCut', 5], ['witheredBoneGate', 'greatRib', 'bonesSunkA', 2.5], ['azureTrial', 'walk', 'sackPosts', 2.2]] as const)('%s, %s: a %s', (place, thing, what, near) => {
    expect(Math.min(...stands.filter((s) => s.what === what).map((s) => far(s.at, places[place].run.things[thing].at)))).toBeLessThanOrEqual(near);
  });
  it('the light of the gate burns at the ribs', () => {
    const light = places.witheredBoneGate.run.changed.find((c) => c.id === 'ribsAlight')!;
    expect(Math.min(...stands.filter((s) => s.what === 'bonesSunkA').map((s) => far(s.at, light.at)))).toBeLessThan(1);
  });
});

describe('the city yard, the poor lane, the healers and the ground round the den', () => {
  const near = (what: RegExp, at: At, within: number) => stands.filter((t) => what.test(t.what) && Math.hypot(t.at[0] - at[0], t.at[1] - at[1]) <= within).length;
  it('no piece is written in the file of the rough world, which the builder does not read for them', () => {
    expect(read('unity/AscendantDaoSteam/Assets/World/Regions/azureFoothills.json').stands).toBeUndefined();
    expect(read('unity/AscendantDaoSteam/Assets/World/Regions/foothills.json').land).toBe('azureFoothills');
    expect(near(/^stallBooks$/, [61.5, -29], 1)).toBe(1);
  });
  it('the yard of the Cauldron Ward has furnaces, and trays and a table that bring people', () => {
    expect(near(/^pillYardFurnace$/, [-198, 163], 20)).toBe(3);
    expect(near(/^(herbTrays|teaTable)$/, [-198, 163], 20)).toBe(4);
  });
  it('six thatched huts stand in two rows with a lane between them', () => {
    const huts = stands.filter((t) => /^(farm|wornFarm)HouseD$/.test(t.what) && Math.hypot(t.at[0] + 308, t.at[1] + 8) < 20), n = huts.map((h) => h.at[1]);
    expect(huts).toHaveLength(6);
    expect(Math.max(...n) - Math.min(...n) - 7.2).toBeGreaterThan(5);
  });
  it('the four healers on the west avenue have herbs out', () => { expect(near(/^herbTrays$/, [-140, 30], 25)).toBe(4); });
  it('the east lane has gardens beside it, and the den has prints and what was left', () => {
    expect(near(/^vegBed$/, [183, 36], 5)).toBe(4);
    expect(near(/^(mudPrints|clothTornRed|bonesSunkB)$/, [785, 664], 12)).toBe(4);
  });
});
