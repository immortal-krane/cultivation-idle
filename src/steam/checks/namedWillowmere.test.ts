// Willowmere: where the words name a pen, a kiln, a hay loft or a gate, one stands there. In the land as built on 29 December these spots were bare grass.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type At = [number, number];
interface Row { id?: string; model?: string; beast?: string; after?: string; at: At }
interface Place { run: { things: Record<string, { at: At }>; changed: Row[]; motions?: Row[]; beasts?: Row[] } }
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const { places } = read('shared/world/spots/willowmere.json') as { places: Record<string, Place> };
const stands = (read('unity/AscendantDaoSteam/Assets/World/Regions/willowmere.json') as { stands: { things: { what: string; at: At }[] }[] }).stands.flatMap((s) => s.things);
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const spot = (p: string, t: string) => places[p].run.things[t].at;

describe('what Willowmere tells of is there', () => {
  it.each([
    ['thornappleHideout', 'pens', 'stockPen', 5], ['thornappleHideout', 'pens', 'beastFence', 3], ['thornappleHideout', 'drain', 'drainMouth', 2.2], ['thornappleHideout', 'kiln', 'limeKilnDoor', 4.5],
    ['hoofmarshStud', 'hay', 'hayLoft', 2.2], ['whistlingCanes', 'wall', 'villageWall', 2.2], ['camphorThatRemembers', 'tin', 'cakeBox', 1], ['lowWater', 'dyke', 'wallStumpB', 2.2],
    ['gooseDroverAtNight', 'white', 'gardenGateSmall', 2.2], ['gooseDroverAtNight', 'white', 'featherWhite', 2.2], ['gooseBlueClayPits', 'trough', 'settlingBasins', 2.2],
  ] as const)('%s, %s: a %s', (place, thing, what, near) => {
    expect(Math.min(...stands.filter((s) => s.what === what).map((s) => far(s.at, spot(place, thing))))).toBeLessThanOrEqual(near);
  });
  it('one asks at the kiln, the rail, the shed and the still cane, not beside them', () => {
    expect(far(spot('thornappleHideout', 'kiln'), [-670.48, -2199.08])).toBeLessThan(4.5);
    for (const t of ['horses', 'saddle']) expect(far(spot('hoofmarshStud', t), [-318.6, -1805.9])).toBeLessThan(2.2);
    expect(far(spot('gooseBlueClayPits', 'shed'), [-1174.66, -1277.86])).toBeLessThan(2.6);
    expect(far(spot('whistlingCanes', 'stillCane'), places.whistlingCanes.run.motions!.find((m) => (m as { piece?: string }).piece === 'still1')!.at)).toBeLessThan(1.8);
  });
  it('the stool stands at the wall one listens at, and your buffalo comes when it is grown', () => {
    expect(far(places.whistlingCanes.run.changed.find((c) => c.id === 'earStool')!.at, spot('whistlingCanes', 'wall'))).toBeLessThan(2.2);
    const own = places.hoofmarshStud.run.beasts!.find((b) => b.id === 'ownBuffalo')!;
    expect(places.hoofmarshStud.run.changed.map((c) => c.id)).toContain(own.after);
    expect(far(own.at, spot('hoofmarshStud', 'ownBuffalo'))).toBeLessThan(3);
  });
});

describe('rice along the long roads, dykes to walk on, and temples', () => {
  interface Paddy { at: [number, number]; turn: number; reach?: number; dyke?: number; late?: boolean }
  const land = JSON.parse(readFileSync('unity/AscendantDaoSteam/Assets/World/Regions/willowmere.json', 'utf8')) as { paddies: Paddy[]; stands: { things: { what: string; at: [number, number] }[] }[] };
  const late = land.paddies.filter((x) => x.late), things = land.stands.flatMap((s) => s.things);
  const apart = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  it('eight pieces of rice come last, after everything of today, and lie clear of the old ones', () => {
    expect(late).toHaveLength(8);
    expect(land.paddies.slice(-8)).toEqual(late); // in front of an old one they would turn its dice
    for (const x of late) for (const o of land.paddies) if (o !== x) expect(apart(x.at, o.at)).toBeGreaterThan((o.reach ?? 28) + 28);
  });
  it('each has its racks at the edge, none in the water', () => {
    expect(late.length).toBeGreaterThan(0);
    for (const x of late) {
      const turn = (x.turn * Math.PI) / 180, racks = things.filter((t) => t.what === 'riceRack' && apart(t.at, x.at) < 33);
      expect(racks).toHaveLength(3);
      for (const r of racks) expect(Math.abs((r.at[0] - x.at[0]) * Math.cos(turn) + (r.at[1] - x.at[1]) * Math.sin(turn))).toBeGreaterThan(29.5);
    }
  });
  it('the fields of Paddyford and those by the roads have a dyke one can walk out of the water on', () => {
    for (const x of [land.paddies[0], land.paddies[1], ...late]) expect(x.dyke).toBe(0.25);
  });
  it('two village temples stand, neither beside the other', () => {
    const temples = things.filter((t) => t.what === 'villageTemple');
    expect(temples).toHaveLength(2);
    expect(apart(temples[0].at, temples[1].at)).toBeGreaterThan(500);
  });
});
