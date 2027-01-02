// The Soul Valley: a pool, a road and a bank of plum trees of their own, a sign on each of the four gates, and the things the words name.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Thing { what: string; at: At; face?: number; up?: number }
interface Place { entries: { places?: { model: string; near: At; facing: number }[] }; run: { things: Record<string, { at: At; reach?: number }>; changed?: { id?: string; model?: string; at: At }[]; motions?: { piece: string; at?: At }[] } }
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const { places } = read('shared/world/spots/soulValley.json') as { places: Record<string, Place> };
const region = read('unity/AscendantDaoSteam/Assets/World/Regions/soulValley.json') as { places: { id: string; model: string }[]; stands: { set: string; things: Thing[] }[] };
const stands = region.stands.flatMap((s) => s.things);
const set = (name: string) => region.stands.find((s) => s.set === name)?.things ?? [];
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nearest = (what: string, at: At) => Math.min(...stands.filter((s) => s.what === what).map((s) => far(s.at, at)));

describe('what the Soul Valley tells of is there', () => {
  it.each([
    ['homesteadThatStayed', 'stove', 'goodsStove', 2],
    ['wickhouse', 'loftRail', 'candleRack', 2.2],
    ['nettleGlen', 'river', 'trees/roundLeaf', 3],
    ['nettleGlen', 'basin', 'ringedPool', 2],
    ['nettleGlen', 'seedlings', 'nature/flowers', 2],
    ['nettleGlen', 'soupPot', 'hearthBanked', 2],
    ['lampNames', 'tray', 'findsTray', 2],
    ['listenerOnTheNorthLip', 'slate', 'saucerSlate', 2],
    ['lampOuter', 'wellBench', 'stoneBench', 1.5],
    ['lampInner', 'cell', 'oilLampLit', 2],
    ['lampOld', 'step', 'stepsStone05', 1.5],
    ['lampOld', 'pump', 'wallPegs', 1.5],
    ['lampOld', 'larder', 'larderMouth', 2.2],
    ['lampOld', 'swingTree', 'trees/roundLeaf', 3],
    ['spadeCamp', 'pit', 'footBoards', 2.2],
    ['townPlumbank', 'trees', 'trees/plumBlossom', 4.5],
  ] as const)('%s, %s: a %s', (place, thing, what, near) => {
    expect(nearest(what, places[place].run.things[thing].at)).toBeLessThanOrEqual(near);
  });
  it('fourteen door stones lie out on the plain', () => {
    expect(stands.filter((s) => s.what === 'stepsStonePad' && far(s.at, [-3505, 547]) < 16)).toHaveLength(14);
  });
  it('the pit is closed with turf where its boards lay', () => {
    const turf = places.spadeCamp.run.changed!.find((c) => c.id === 'pitTurfed')!;
    expect(turf.model).toBe('turfPatch');
    expect(far(turf.at, places.spadeCamp.run.things.pit.at)).toBeLessThan(2.2);
    expect(readFileSync('src/steam/spots/more/soulValley.ts', 'utf8')).toContain("spadeCamp.wall` }], model: 'turfPatch'");
  });
});

describe('the pool, the pond, the road and the gates', () => {
  it('the Pool Without a Reflection is no stillPool any more', () => {
    expect(region.places.find((x) => x.id === 'stillPool')!.model).toBe('slabPool');
  });
  it('the lantern pond lies behind the houses, with its lamps on it and its bank beside it', () => {
    const { motions, things } = places.townLanternRest.run, pond = motions!.find((m) => m.piece === 'restPond')!.at!;
    expect(far(pond, [-2623.65, 1986.38])).toBeGreaterThan(20); // there two houses had their fences through it
    for (const m of motions!.filter((x) => x.piece.startsWith('lamp') && x.at)) expect(far(m.at!, pond)).toBeLessThan(2.5);
    expect(far(things.bank.at, pond)).toBeLessThan(5);
  });
  it('the funeral road has something at both edges every 26 metres, and nothing on it', () => {
    const row = set('the funeral road');
    expect(row.length).toBeGreaterThan(120);
    for (let i = 0; i < row.length; i += 2) expect(far(row[i].at, row[i + 1].at)).toBeCloseTo(8.4, 1);
  });
  it('each of the four gates has a sign of its own, low down at its front', () => {
    const gates = places.starGate.entries.places!.filter((g) => g.model === 'starGate' || g.model === 'starGateFalse'), signs = set('signs on the four gates');
    expect(new Set(signs.map((s) => s.what)).size).toBe(4);
    for (const g of gates) expect(signs.filter((s) => far(s.at, g.near) < 4 && Math.abs(s.face! - g.facing) < 1)).toHaveLength(1);
  });
  it('the odd lamp of the Lamp Road keeps off the doors, and its light with it', () => {
    expect(far(places.lampRoad.run.motions!.find((m) => m.piece === 'oddLight')!.at!, places.lampRoad.run.things.oddLamp.at)).toBeLessThan(1);
    expect(far(places.lampRoad.run.things.oddLamp.at, [-3178.7, 2157.8])).toBeGreaterThan(8); // the cottage as built
  });
  it('the Master’s Tower has a wall on the rim behind it', () => {
    const wall = stands.filter((s) => s.what === 'lowWallDry');
    expect(wall.length).toBeGreaterThanOrEqual(7);
    for (let i = 1; i < wall.length; i++) expect(far(wall[i - 1].at, wall[i].at)).toBeLessThan(6.1);
  });
});

describe('the six cups of the Listener’s wall', () => {
  const { things } = places.listenerOnTheNorthLip.run, ids = Object.keys(things).filter((id) => id.startsWith('cup') && id !== 'cups');
  // As the game picks (School.Beside): the one whose way is the smallest part of its reach.
  const picked = (at: At) => Object.entries(things).map(([id, x]) => ({ id, d: far(x.at, at) / x.reach! })).filter((x) => x.d < 1).sort((a, b) => a.d - b.d)[0]?.id;
  it('each has a cup of its own before it, within an arm’s length', () => {
    expect(ids).toHaveLength(6);
    const cups = set('the wall of cups').filter((x) => x.what === 'teaCup' || x.what === 'rainCupFree');
    expect(cups).toHaveLength(6);
    expect(new Set(ids.map((id) => cups.reduce((a, b) => (far(a.at, things[id].at) < far(b.at, things[id].at) ? a : b)))).size).toBe(6);
    for (const id of ids) expect(Math.min(...cups.map((c) => far(c.at, things[id].at)))).toBeLessThan(0.9);
  });
  it('each is the one that is offered anywhere within a step of 35 cm of it, and so are the older ones at their own spots', () => {
    for (const id of ids) for (let a = 0; a < 360; a += 15) expect(picked([things[id].at[0] + 0.35 * Math.cos((a * Math.PI) / 180), things[id].at[1] + 0.35 * Math.sin((a * Math.PI) / 180)])).toBe(id);
    for (const id of ['cups', 'sand', 'stool', 'slate']) expect(picked(things[id].at)).toBe(id);
  });
  it('the highest stands above a head, and the lowest at one’s feet', () => {
    const up = (id: string) => set('the wall of cups').filter((x) => x.what === 'rainCupFree').reduce((a, b) => (far(a.at, things[id].at) < far(b.at, things[id].at) ? a : b)).up!;
    expect(up('cupHigh')).toBeGreaterThan(1.9);
    expect(up('cupLow')).toBeLessThan(0.15);
  });
});
