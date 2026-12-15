import { describe, expect, it } from 'vitest';
import { REGION_MAP } from '../data/map';
import { BODY_RADIUS, inside, step, type Round } from './controller';
import { createInitialState } from '../engine/state';
import { growsWild, plantsOf, rocksOf, treesOf, trunksOf } from './forest';
import { ownSectPeople, peopleFor } from './people';
import { hiddenLayout, OWN_SECT_REGION, ownSectSite, siteFor } from './site';
import { maskOf, strokesOf } from './streets';
import { alongSegment, WALK_RADIUS } from './terrain';
import { Walker } from './walker';

const THICK = 1.6;
const THIN = 0.9;

const founder = createInitialState(1, 0);
Object.assign(founder.ownSect, { founded: true, name: 'Cloud-Piercing Sect', halls: { discipleHall: 2, scripturePavilion: 3 } });

function woods(id: string, many: number) {
  const site = id === OWN_SECT_REGION ? ownSectSite(founder) : siteFor(id);
  const strokes = strokesOf(site);
  const clear = growsWild(site, strokes.length ? maskOf(strokes) : null);
  const trees = treesOf(site, clear, many);
  return { site, trunks: trunksOf(site, trees, rocksOf(site, clear, many), many === THICK ? plantsOf(site, clear, many, trees) : []) };
}

describe.each([...REGION_MAP.map((r) => r.id), OWN_SECT_REGION])('%s: the woods you walk round', (id) => {
  const { site, trunks } = woods(id, THICK);
  const near = (x: number, z: number, gap: number) => trunks.find((t: Round) => Math.hypot(t.x - x, t.z - z) < t.r + gap);

  it('stops you at a trunk or a big stone, and lets you slide round it', () => {
    const w = new Walker(site);
    w.setTrunks(trunks);
    let tried = 0;
    for (const t of trunks) {
      const out = { x: t.x, z: t.z + 2.5 };
      if (Math.hypot(t.x, t.z) > WALK_RADIUS - 4 || inside(t.x, t.z, site.solids, 3) || trunks.some((o) => Math.hypot(o.x - t.x, o.z - t.z) > 0.01 && Math.hypot(o.x - t.x, o.z - t.z) < o.r + 4)) continue;
      // Lava beside it is a wall of its own.
      const burns = (x: number, z: number) => !!w.ground.lava && w.ground.height(x, z) < w.ground.waterLevel + 0.1;
      if ([-3, -1.5, 0, 1.5, 3].some((a) => [-3, -1.5, 0, 1.5, 3].some((b) => burns(t.x + a, t.z + b)))) continue;
      tried++;
      // Walked at a little off its middle: never through, and past it in the end.
      let m = { ...w.mover, x: out.x + 0.15, z: out.z, y: w.ground.height(out.x, out.z), vx: 0, vz: 0 };
      let closest = Infinity;
      for (let i = 0; i < 180; i++) {
        m = step(m, { forward: 1, right: 0, sprint: false, jump: false }, Math.PI, 1 / 30, w.ground);
        closest = Math.min(closest, Math.hypot(m.x - t.x, m.z - t.z));
      }
      expect(closest, `at ${t.x}, ${t.z}`).toBeGreaterThan(t.r + BODY_RADIUS - 0.01);
      expect(m.z, `at ${t.x}, ${t.z}: walked round`).toBeLessThan(t.z - 1);
    }
    expect(tried).toBeGreaterThan(10);
  });

  it('leaves clear every door, road, find, person and the place you arrive', () => {
    const at = [
      ...site.doors.map((d) => ({ what: 'a door', x: d.x, z: d.z, gap: 1 })),
      ...site.spots.map((s) => ({ what: 'a gathering spot', x: s.x, z: s.z, gap: 1 })),
      ...site.secrets.map((s) => ({ what: 'a secret', x: s.x, z: s.z, gap: 1 })),
      ...site.waystones.map((s) => ({ what: 'a waystone', x: s.x, z: s.z, gap: 1 })),
      ...(id === OWN_SECT_REGION ? ownSectPeople(founder, site) : peopleFor(site)).npcs.map((n) => ({ what: n.name, x: n.x, z: n.z, gap: 0.8 })),
      ...(id === OWN_SECT_REGION ? [] : hiddenLayout(site)).map((h) => ({ what: 'a hidden place', x: h.x, z: h.z, gap: 0.5 })),
      { what: 'where you arrive', x: site.spawn.x, z: site.spawn.z, gap: 1 },
    ];
    for (const p of at) expect(near(p.x, p.z, p.gap), `${p.what} at ${p.x}, ${p.z}`).toBeUndefined();
    for (const r of site.land.roads ?? []) for (const t of trunks) expect(alongSegment(t.x, t.z, r.a, r.b).d - t.r, `a trunk at ${t.x}, ${t.z} stands in a road`).toBeGreaterThan(r.width / 2);
  });

  it('stands fewer in the lighter drawing, and each where the fuller one has it', () => {
    const light = woods(id, THIN).trunks;
    expect(light.length).toBeLessThan(trunks.length);
    for (const t of light) expect(trunks.some((o) => o.x === t.x && o.z === t.z)).toBe(true);
  });
});
