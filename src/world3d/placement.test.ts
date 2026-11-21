import { describe, expect, it } from 'vitest';
import { besideTrunks, fits, keepTo, prominence, windBent, WIND } from './placement';
import { siteFor } from './site';
import { heightAt, scatter, slopeAt } from './terrain';
import { GROW, growRule, undergrowthFor } from './undergrowth';

const foothills = siteFor('azureFoothills');
const marsh = siteFor('blackwindMarsh');

describe('placement rules', () => {
  it('keeps flowers to level ground above the water', () => {
    const land = foothills.land;
    const kept = keepTo(GROW.flowers, { land }, scatter(land, 400, 9, { inWater: true, maxSlope: 1.6 }));
    expect(kept.length).toBeGreaterThan(20);
    for (const p of kept) {
      expect(p.y - land.waterLevel).toBeGreaterThanOrEqual(0.4);
      expect(slopeAt(land, p.x, p.z)).toBeLessThanOrEqual(0.3);
    }
  });

  it('keeps the marsh broad leaves to the water line', () => {
    const land = marsh.land;
    const rule = growRule('blackwindMarsh', 'plantBroad');
    const kept = keepTo(rule, { land }, scatter(land, 600, 9, { inWater: true, maxSlope: 1.6 }));
    expect(kept.length).toBeGreaterThan(10);
    for (const p of kept) expect(Math.abs(p.y - land.waterLevel - 0.375)).toBeLessThanOrEqual(0.53);
  });

  it('puts ferns only in a tree\'s shade', () => {
    const land = foothills.land;
    const trunks = scatter(land, 200, 1);
    const kept = keepTo(GROW.fern, { land, trunks }, scatter(land, 400, 9));
    expect(kept.length).toBeGreaterThan(10);
    for (const p of kept) expect(trunks.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 5)).toBe(true);
  });

  it('keeps bushes off the road', () => {
    const land = foothills.land;
    for (const p of keepTo(GROW.bush, { land }, scatter(land, 400, 9))) {
      expect(fits({ roadGap: 1.5 }, { land }, p.x, p.z)).toBe(true);
    }
  });

  it('grows shelf fungus against a trunk, up off the ground', () => {
    const land = marsh.land;
    const trunks = scatter(land, 100, 1, { inWater: true });
    const fungus = besideTrunks(trunks, 40, 5, 0.45, { land }, undefined, 1.4);
    expect(fungus).toHaveLength(40);
    for (const f of fungus) {
      expect(trunks.some((t) => Math.hypot(t.x - f.x, t.z - f.z) <= 0.45 * 1.1 + 1e-9)).toBe(true);
      expect(f.y).toBeGreaterThanOrEqual(heightAt(land, f.x, f.z) - 1e-9);
    }
  });

  it('tells a ridge from a hollow', () => {
    const land = foothills.land;
    const pts = scatter(land, 300, 3);
    const p = pts.map((q) => prominence(land, q.x, q.z));
    expect(Math.max(...p)).toBeGreaterThan(0.5);
    expect(Math.min(...p)).toBeLessThan(-0.5);
  });

  it('is the same every visit', () => {
    const land = foothills.land;
    const a = keepTo(GROW.clover, { land }, scatter(land, 200, 4));
    const b = keepTo(GROW.clover, { land }, scatter(land, 200, 4));
    expect(a).toEqual(b);
  });

  it('gives every undergrowth kind of every region a rule', () => {
    for (const region of ['azureFoothills', 'blackwindMarsh', 'willowmere', 'frostpeak']) {
      for (const [model] of undergrowthFor(region)) expect(growRule(region, model)).toBeDefined();
    }
  });
});

describe('wind-bent trees', () => {
  it('leans the foothills\' ridge pines one way, and leaves sheltered ones straight', () => {
    const land = foothills.land;
    const trees = windBent('azureFoothills', { land }, scatter(land, 420, 1));
    const bent = trees.filter((t) => t.lean);
    expect(bent.length).toBeGreaterThan(10);
    expect(bent.length).toBeLessThan(trees.length * 0.6);
    for (const t of bent) {
      expect(t.lean!).toBeLessThanOrEqual(WIND.azureFoothills.lean + 1e-9);
      expect(t.leanTo).toBeCloseTo(WIND.azureFoothills.from + Math.PI);
      expect(prominence(land, t.x, t.z)).toBeGreaterThan(0.4);
    }
  });

  it('bends nothing where there is no wind', () => {
    const land = marsh.land;
    const trees = scatter(land, 100, 1, { inWater: true });
    expect(windBent('blackwindMarsh', { land }, trees)).toBe(trees);
  });
});

describe('terrace farmhouses', () => {
  it('stand on level terrace ground in the foothills, off the roads', () => {
    const farms = foothills.places.filter((p) => p.name === 'A terrace farmhouse');
    expect(farms.length).toBe(3);
    const land = foothills.land;
    for (const f of farms) {
      const h = heightAt(land, f.x, f.z);
      expect(h - land.waterLevel).toBeGreaterThan(2);
      for (const r of land.roads ?? []) expect(fits({ roadGap: 5 }, { land: { ...land, roads: [r] } }, f.x, f.z)).toBe(true);
    }
  });

  it('are only in the foothills', () => {
    expect(marsh.places.some((p) => p.name === 'A terrace farmhouse')).toBe(false);
  });
});

describe('koi', () => {
  it('swim inside the foothills\' lake and nowhere else', async () => {
    const { koiOf, koiAt } = await import('./koi');
    const koi = koiOf(foothills);
    const lakes = foothills.land.lakes ?? [];
    expect(lakes.length).toBeGreaterThan(0);
    expect(koi.length).toBe(14 * lakes.length);
    for (const k of koi) {
      for (let t = 0; t < 120; t += 7) {
        const at = koiAt(k, t);
        expect(lakes.some((l) => Math.hypot(at.x - l.x, at.z - l.z) < l.r * 0.85)).toBe(true);
      }
    }
    expect(koiOf(marsh)).toEqual([]);
  });
});

describe('terrace ponds', () => {
  it('lie on the foothills\' terraces with water of their own, clear of the farmhouses', () => {
    const ponds = (foothills.land.lakes ?? []).filter((l) => l.surface !== undefined);
    expect(ponds.length).toBeGreaterThanOrEqual(2);
    const farms = foothills.places.filter((p) => p.name === 'A terrace farmhouse');
    for (const p of ponds) {
      expect(p.surface!).toBeGreaterThan(foothills.land.waterLevel);
      // The basin holds its water: the middle is under it, the rim above it.
      expect(heightAt(foothills.land, p.x, p.z)).toBeLessThan(p.surface!);
      for (let k = 0; k < 8; k++) {
        const b = (k / 8) * Math.PI * 2;
        expect(heightAt(foothills.land, p.x + Math.cos(b) * (p.r + p.bank + 1), p.z + Math.sin(b) * (p.r + p.bank + 1))).toBeGreaterThan(p.surface!);
      }
      for (const f of farms) expect(Math.hypot(f.x - p.x, f.z - p.z)).toBeGreaterThan(p.r + p.bank + 4);
    }
  });
});
