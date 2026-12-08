import { describe, expect, it } from 'vitest';
import { siteFor } from './site';
import { alongSegment, wetness } from './terrain';
import { OUTSKIRTS, rectsOverlap } from './townPlan';

// What a region's map sheet paints round its town (townPlan.ts, OUTSKIRTS; outskirts/*.json).
const ids = Object.keys(OUTSKIRTS);

/** How far a point is from a piece's footprint (0 inside it). */
function dist(x: number, z: number, p: { x: number; z: number; w: number; d: number; rot: number }): number {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const lx = (x - p.x) * c - (z - p.z) * s;
  const lz = (x - p.x) * s + (z - p.z) * c;
  return Math.hypot(Math.max(0, Math.abs(lx) - p.w / 2), Math.max(0, Math.abs(lz) - p.d / 2));
}

describe.each(ids)('%s outskirts', (regionId) => {
  const out = OUTSKIRTS[regionId];
  for (const edition of ['all', 'steam'] as const) {
    const site = siteFor(regionId, { edition, plan: undefined });
    const mine = site.pieces.filter((p) => p.id?.startsWith(`${regionId}.`));

    it(`keeps every gathering spot, landmark, hunting ground and secret where it was (${edition})`, () => {
      // Pinned to the centimetre.
      const near = (a: { x: number; z: number }, b: [number, number] | undefined, what: string) => expect(b && Math.hypot(a.x - b[0], a.z - b[1]), `${what} at ${a.x.toFixed(2)}, ${a.z.toFixed(2)}, pinned ${b}`).toBeLessThan(0.02);
      expect(site.spots.length).toBe(out.pinned.spots?.length);
      site.spots.forEach((s, i) => near(s, out.pinned.spots?.[i], `spot ${i}`));
      for (const l of site.landmarks) near(l, out.pinned.landmarks?.[l.id], l.id);
      for (const g of site.grounds) near(g, out.pinned.grounds?.[g.id], g.id);
      for (const s of site.secrets) near(s, out.pinned.secrets?.[s.id], s.id);
    });

    it(`stands its buildings on dry ground, off the roads and clear of what you walk to (${edition})`, () => {
      const seen = new Set<string>();
      for (const b of out.buildings) {
        expect(seen.has(b.id), `${b.id} used twice`).toBe(false);
        seen.add(b.id);
      }
      const dots = [
        ...site.spots.map((s) => ({ ...s, r: 2.5, what: 'a gathering spot' })),
        ...site.secrets.map((s) => ({ ...s, r: 2.5, what: 'a secret' })),
        ...site.landmarks.map((s) => ({ ...s, r: 6, what: s.name })),
        ...site.waystones.map((s) => ({ ...s, r: 3, what: `the waystone to ${s.to}` })),
      ];
      for (const p of mine.filter((q) => q.kind !== 'prop' && q.kind !== 'wall' && q.kind !== 'pier' && q.kind !== 'boat')) {
        expect(wetness(site.land, p.x, p.z).w, `${p.id} in water`).toBe(0);
        for (const r of site.land.roads ?? []) expect(alongSegment(p.x, p.z, r.a, r.b).d - Math.hypot(p.w, p.d) / 2, `${p.id} on a road`).toBeGreaterThan(-r.width / 2 - 0.5);
        for (const d of dots) expect(dist(d.x, d.z, p), `${p.id} on ${d.what}`).toBeGreaterThan(d.r);
      }
    });

    it(`builds nothing of its own on anything else (${edition})`, () => {
      const others = site.pieces.filter((p) => !['tree', 'lantern', 'bridge', 'footbridge', 'stairs'].includes(p.kind));
      for (const p of mine.filter((q) => q.kind !== 'wall')) {
        for (const o of others) if (o !== p && !(o.kind === 'wall' && o.id?.startsWith(`${regionId}.`))) expect(rectsOverlap(p, o), `${p.id} on ${o.id ?? o.kind} at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`).toBe(false);
      }
    });
  }
});
