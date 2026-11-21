import { describe, expect, it } from 'vitest';
import { courtyard, GALLERY, run, SNAPS, toWorld, UNIT, type PartKind } from './sets';

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const angle = (a: number) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

describe('the building sets', () => {
  it('join end to end with no gap: three straights, a corner and a stair', () => {
    for (const kinds of [
      ['galleryRun', 'galleryRun', 'galleryRun', 'galleryCorner', 'galleryStair'],
      ['terraceWall', 'terraceWall', 'terraceWall', 'terraceCorner', 'terraceStair'],
    ] as PartKind[][]) {
      const parts = run({ x: 3, y: 2, z: -5, rot: 0.3 }, kinds);
      for (let i = 1; i < parts.length; i++) {
        const out = toWorld(parts[i - 1], SNAPS[parts[i - 1].kind].out);
        const inn = toWorld(parts[i], SNAPS[parts[i].kind].in);
        expect(close(out.x, inn.x) && close(out.y, inn.y) && close(out.z, inn.z), `${kinds[i]} meets ${kinds[i - 1]}`).toBe(true);
        expect(close(angle(out.rot), angle(inn.rot))).toBe(true);
      }
    }
  });

  it('climb a terrace step on the stair, and turn a quarter at a corner', () => {
    const [a, b] = run({ x: 0, y: 0, z: 0, rot: 0 }, ['galleryStair', 'galleryRun']);
    expect(b.y - a.y).toBeCloseTo(1.6);
    const [, after] = run({ x: 0, y: 0, z: 0, rot: 0 }, ['galleryCorner', 'galleryRun']);
    expect(angle(after.rot)).toBeCloseTo(Math.PI / 2);
  });

  it('close the courtyard\'s wall round on itself', () => {
    const { parts, half } = courtyard(5);
    const wall = parts.filter((p) => p.kind.startsWith('terrace'));
    const first = toWorld(wall[0], SNAPS[wall[0].kind].in);
    const last = toWorld(wall[wall.length - 1], SNAPS[wall[wall.length - 1].kind].out);
    expect(Math.hypot(first.x - last.x, first.z - last.z)).toBeLessThan(1e-9);
    // Every length of wall stands just outside the yard's edge.
    for (const p of wall.filter((x) => x.kind !== 'terraceCorner')) expect(Math.max(Math.abs(p.x), Math.abs(p.z))).toBeCloseTo(half + 0.3, 6);
    // The stairs in the middle of the front.
    const stair = wall.find((p) => p.kind === 'terraceStair')!;
    expect(stair.x).toBeCloseTo(0, 6);
    expect(stair.z).toBeGreaterThan(0);
  });

  it('keep the courtyard\'s gallery inside its wall, on the grid, with the yard open in the middle', () => {
    const { parts, half } = courtyard(5);
    const gallery = parts.filter((p) => p.kind.startsWith('gallery'));
    expect(gallery.filter((p) => p.kind === 'galleryCorner')).toHaveLength(2);
    expect(gallery.filter((p) => p.kind === 'galleryEnd')).toHaveLength(2);
    for (const p of gallery) expect(Math.max(Math.abs(p.x), Math.abs(p.z)) + GALLERY.width / 2).toBeLessThanOrEqual(half);
    // Bay to bay along each side, a whole unit apart.
    const bays = gallery.filter((p) => p.kind !== 'galleryCorner');
    for (let i = 1; i < bays.length; i++) {
      const d = Math.hypot(bays[i].x - bays[i - 1].x, bays[i].z - bays[i - 1].z);
      if (d < UNIT + 0.01) expect(d).toBeCloseTo(UNIT, 6);
    }
    for (const p of gallery) expect(Math.hypot(p.x, p.z)).toBeGreaterThan(UNIT);
  });
});

describe('the sword courtyard in the foothills', async () => {
  const { siteFor } = await import('./site');
  const { heightAt } = await import('./terrain');
  const { standHeight } = await import('./walker');
  const site = siteFor('azureFoothills');
  const place = site.places.find((p) => p.name === 'The Sword Courtyard')!;
  const parts = site.pieces.filter((p) => /^(gallery|terrace)/.test(p.kind));
  const floor = parts[0]?.top ?? 0;

  it('stands in the foothills, walled, galleried and with its stairs', () => {
    expect(place).toBeDefined();
    expect(parts.filter((p) => p.kind === 'terraceStair')).toHaveLength(1);
    expect(parts.filter((p) => p.kind === 'galleryCorner')).toHaveLength(2);
    expect(siteFor('blackwindMarsh').places.some((p) => p.name === 'The Sword Courtyard')).toBe(false);
  });

  it('has a level yard, raised above the ground in front of it', () => {
    for (const [dx, dz] of [[0, 0], [5, 5], [-6, 3], [7, -7], [-8, -8]]) expect(heightAt(site.land, place.x + dx, place.z + dz)).toBeCloseTo(floor, 1);
    const stair = parts.find((p) => p.kind === 'terraceStair')!;
    expect(stair.steps!.to - stair.steps!.from).toBeGreaterThan(0.8);
  });

  it('can be climbed by its stairs, and not up its walls', () => {
    const stair = parts.find((p) => p.kind === 'terraceStair')!;
    // Out from the wall along the stairs' line, the ground falls evenly to the foot.
    const out = { x: -Math.cos(stair.rot), z: Math.sin(stair.rot) };
    let last = Infinity;
    for (let d = 0; d <= 2.6; d += 0.4) {
      const h = standHeight(site, stair.x + out.x * d, stair.z + out.z * d);
      expect(h).toBeLessThanOrEqual(last + 1e-6);
      if (Number.isFinite(last)) expect(last - h).toBeLessThan(0.45);
      last = h;
    }
    // The walls are solid; the stairs are not.
    const solid = (x: number, z: number) => site.solids.some((s) => {
      const c = Math.cos(s.rot);
      const sn = Math.sin(s.rot);
      const lx = (x - s.x) * c - (z - s.z) * sn;
      const lz = (x - s.x) * sn + (z - s.z) * c;
      return Math.abs(lx) <= s.hw && Math.abs(lz) <= s.hd;
    });
    for (const w of parts.filter((p) => p.kind === 'terraceWall')) expect(solid(w.x, w.z)).toBe(true);
    expect(solid(stair.x, stair.z)).toBe(false);
  });

  it('lets you stand on the gallery\'s floor', () => {
    for (const g of parts.filter((p) => p.kind.startsWith('gallery'))) expect(standHeight(site, g.x, g.z)).toBeCloseTo(floor + GALLERY.floor, 5);
  });
});
