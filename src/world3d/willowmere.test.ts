import { describe, expect, it } from 'vitest';
import { SPOTS_PER_REGION, spotAction } from '../data/explore';
import { Game } from '../engine/game';
import { createInitialState } from '../engine/state';
import { spotBlocker } from '../engine/systems/explore';
import { angleDelta, step, type Ground, type Held } from './controller';
import { peopleFor } from './people';
import { deckHeight, MILL_WHEEL, siteFor, type Site } from './site';
import { heightAt } from './terrain';
import { distToLine, inPolygon, TOWN_PLANS } from './townPlan';

// Stage 62, Willowmere's first route: Ferry landing, Willow bank, the humped bridge, Mill yard, the
// Waterwheel. The village is laid out by src/world3d/towns/willowmere.json.

const plan = TOWN_PLANS.willowmere;
const site = siteFor('willowmere');
const stop = (id: string) => plan.stops!.find((s) => s.id === `willowmere.stop.${id}`)!;

/** On a bridge or a pier, where the boards carry you and the bed below does not count. */
function onDeck(s: Site, x: number, z: number, margin = 0.5): boolean {
  return s.decks.some((d) => {
    const c = Math.cos(d.rot);
    const sn = Math.sin(d.rot);
    return Math.abs((x - d.x) * c - (z - d.z) * sn) <= d.hw + margin && Math.abs((x - d.x) * sn + (z - d.z) * c) <= d.hd + margin;
  });
}

/** Walks from point to point as a player holding W would, and says how many points were reached. */
function walk(s: Site, points: { x: number; z: number }[], secs = 240): { reached: number; at: string; wet: number } {
  const g: Ground = { height: (x, z) => heightAt(s.land, x, z), waterLevel: s.land.waterLevel, lava: s.land.lava, solids: s.solids };
  let m = { x: points[0].x, y: g.height(points[0].x, points[0].z), z: points[0].z, vx: 0, vz: 0, vy: 0, facing: 0, grounded: true };
  const held: Held = { forward: 1, right: 0, sprint: true, jump: false };
  let next = 1;
  let wet = 0;
  for (let t = 0; t < secs && next < points.length; t += 1 / 30) {
    const goal = points[next];
    if (Math.hypot(goal.x - m.x, goal.z - m.z) < 1.5) {
      next++;
      continue;
    }
    const yaw = Math.atan2(goal.x - m.x, goal.z - m.z);
    m = step(m, held, m.facing + angleDelta(m.facing, yaw), 1 / 30, g);
    if (!onDeck(s, m.x, m.z)) wet = Math.max(wet, s.land.waterLevel - m.y);
  }
  return { reached: next, at: `${m.x.toFixed(1)}, ${m.z.toFixed(1)}`, wet };
}

/** The gold route as the plan gives it: the stops in order, by the lanes between them. */
function goldRoute(): { x: number; z: number }[] {
  const via = plan.routes.find((r) => r.id === 'willowmere.route.ferryToWheel')!.via;
  return via.map((v) => (typeof v === 'string' ? stop(v.replace('willowmere.stop.', '')) : { x: v[0], z: v[1] }));
}

describe('Willowmere keeps everything it had (inventory taken before the rebuild)', () => {
  it('keeps every door, place, road out, landmark, secret, hunting ground and gathering spot', () => {
    const doors = site.doors.map((d) => d.name);
    for (const name of ['the Restaurant', 'the Teleportation Array', 'Willowmere Market']) expect(doors, name).toContain(name);
    const places = site.places.map((p) => p.name);
    for (const name of ['Willowmere Market', 'Grandmother Willow', 'The Rain-Calling Stele', 'The Rice Mother', 'The Flooded Paddies', 'The Willow Weir']) expect(places, name).toContain(name);
    expect(site.waystones.map((w) => w.to).sort()).toEqual(['azureFoothills', 'blackwindMarsh', 'soulValley']);
    expect(site.landmarks.map((l) => l.id).sort()).toEqual(['grandmotherWillow', 'rainCallingStele', 'riceMother']);
    expect(site.secrets.map((s) => s.id).sort()).toEqual(['willowCairn', 'willowChest', 'willowUrn']);
    expect(site.grounds.map((g) => g.id).sort()).toEqual(['floodedPaddies', 'willowWeir']);
    expect(site.spots).toHaveLength(24);
    // The two beside the banks raised for the houses on the water (site.ts, layDryWay): a steeper bank pushed them aside.
    for (const [i, x, z] of [[2, 115.44, 7.21], [11, 59.31, -70.72]]) expect(Math.hypot(site.spots[i].x - x, site.spots[i].z - z), `spot ${i}`).toBeLessThan(0.02);
  });

  it('keeps every keeper and villager', () => {
    const ids = peopleFor(site).npcs.map((p) => p.id).sort();
    expect(ids).toEqual(['keeper:market', 'keeper:restaurant', 'townsfolk:0', 'townsfolk:1', 'townsfolk:2', 'townsfolk:noon:0']);
  });
});

describe('the five stops', () => {
  it('are all named places, in the order of the route', () => {
    const names = plan.stops!.map((s) => s.name);
    expect(names).toEqual(['Ferry landing', 'Willow bank', 'Humped stone bridge', 'Mill yard', 'The great waterwheel']);
    for (const n of names) expect(site.places.map((p) => p.name), n).toContain(n);
  });

  it('can be walked there and back, dry', () => {
    const there = goldRoute();
    const out = walk(site, there);
    expect(out.reached, `stuck at ${out.at}`).toBe(there.length);
    const back = walk(site, [...there].reverse());
    expect(back.reached, `stuck at ${back.at} coming back`).toBe(there.length);
    expect(Math.max(out.wet, back.wet), 'waded').toBeLessThan(0.3);
  });

  it('start where you arrive, and the green and its services are a walk from the wheel', () => {
    const a = stop('ferryLanding');
    expect(Math.hypot(site.spawn.x - a.x, site.spawn.z - a.z)).toBeLessThan(12);
    const green = plan.routes.find((r) => r.id === 'willowmere.route.wheelToGreen')!.via.map((v) => (typeof v === 'string' ? stop(v.replace('willowmere.stop.', '')) : { x: v[0], z: v[1] }));
    for (const name of ['the Restaurant', 'Willowmere Market']) {
      const d = site.doors.find((x) => x.name === name)!;
      const done = walk(site, [...green, { x: d.x, z: d.z }]);
      expect(done.reached, `${name}: stuck at ${done.at}`).toBe(green.length + 1);
    }
  });
});

describe('the bridge, the wheel and the race', () => {
  const bridge = plan.bridges![0];
  const deck = site.decks.find((d) => Math.hypot(d.x - bridge.x, d.z - bridge.z) < 0.5)!;

  it('the Willow Ferry bridge is humped, and carries you over the channel and the millrace both', () => {
    expect(deck.rise).toBe(bridge.rise);
    expect(deckHeight(deck, 0) - deckHeight(deck, deck.hd)).toBeCloseTo(bridge.rise, 5);
    const under = (site.land.rivers ?? []).filter((r) => r.pts.some((p, i) => i > 0 && Math.abs(p.z - bridge.z) < deck.hd + 2 && Math.abs(p.x - bridge.x) < 20));
    expect(under.length).toBeGreaterThanOrEqual(2);
    // Low water under the crown, dry ground at both feet.
    expect(heightAt(site.land, bridge.x, bridge.z)).toBeLessThan(site.land.waterLevel);
    for (const end of [-1, 1]) expect(heightAt(site.land, bridge.x, bridge.z + end * (deck.hd + 1.5))).toBeGreaterThan(site.land.waterLevel);
  });

  it('the wheel is about fourteen metres across and its foot is in the race', () => {
    const wheel = site.pieces.find((p) => p.kind === 'millWheel')!;
    expect(MILL_WHEEL.across).toBe(14);
    expect(wheel.id).toBe('willowmere.mill.wheel');
    // The hub stands half a wheel above its lowest blade, which is under the water.
    expect(wheel.top!).toBeLessThan(site.land.waterLevel);
    expect(heightAt(site.land, wheel.x, wheel.z)).toBeLessThan(site.land.waterLevel);
    const race = plan.water!.rivers.find((r) => r.race)!;
    expect(distToLine(wheel.x, wheel.z, race.points)).toBeLessThan(1);
  });

  it('the race leaves the south channel above the mill and returns to it below the crossing', () => {
    const race = plan.water!.rivers.find((r) => r.race)!;
    const first = race.points[0];
    const last = race.points[race.points.length - 1];
    expect(first[0]).toBeLessThan(stop('waterwheel').x);
    expect(last[0], 'returns downstream of the bridge').toBeGreaterThan(bridge.x);
  });
});

describe('the roads out and the ground held back', () => {
  it.each(['blackwindMarsh', 'soulValley', 'azureFoothills'])('the road to %s can be walked from the green', (to) => {
    const w = site.waystones.find((x) => x.to === to)!;
    const way = plan.ways?.[to] ?? plan.lanes.find((l) => l.to === to)!.points;
    const pts = [{ x: 0, z: 0 }, ...way.map((p) => ({ x: p[0], z: p[1] })), { x: w.x, z: w.z }];
    const done = walk(site, pts, 400);
    expect(done.reached, `stuck at ${done.at}`).toBe(pts.length);
  });

  it('nothing of the first release stands on the ground kept for the Steam districts', () => {
    expect(plan.reserved!.length).toBe(3);
    for (const r of plan.reserved!) {
      for (const b of plan.buildings.filter((x) => x.edition === 'all')) expect(inPolygon(b.x, b.z, r.points), `${b.id} on ${r.id}`).toBe(false);
      expect(r.rejoins).toBe('willowmere.stop.willowBank');
    }
  });
});

describe('an encounter on the route', () => {
  it('a gathering spot by the route pays once, then waits to grow back', () => {
    const game = new Game(createInitialState(62, 0), 'test');
    game.createCharacter({
      name: 'Walker',
      root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }, { element: 'earth', purity: 50 }] },
      physique: null,
      luck: 50,
      manual: 'azureWoodScripture',
      path: 'jian',
    });
    const s = game.state;
    s.map.regionId = 'willowmere';
    const route = goldRoute();
    const near = (i: number) => Math.min(...route.map((p) => Math.hypot(p.x - site.spots[i].x, p.z - site.spots[i].z)));
    const open = [...Array(SPOTS_PER_REGION).keys()].filter((i) => spotAction('willowmere', i) && !spotBlocker(s, 'willowmere', i));
    expect(open.length, 'no spot this character can pick').toBeGreaterThan(0);
    const i = open.sort((a, b) => near(a) - near(b))[0];
    const first = game.gatherSpot('willowmere', i);
    expect(first).not.toBeNull();
    const bank = JSON.stringify(s.bank);
    expect(game.gatherSpot('willowmere', i)).toBeNull();
    expect(JSON.stringify(s.bank)).toBe(bank);
    expect(s.stats.spotsGathered).toBe(1);
  });
});
