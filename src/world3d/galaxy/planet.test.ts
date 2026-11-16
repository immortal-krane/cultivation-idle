import { describe, expect, it } from 'vitest';
import { REGION_KINDS, WORLD_KIND_NAMES, type WorldKind } from '../../data/worldGrowth';
import { WORLD_REGIONS } from '../../data/worlds';
import { WORLDS } from './catalogue';
import { planetLook, worldKind } from './planet';

// How a world looks up close (roadmap stage 42, release 3): one of twenty kinds, by its Dao's name or
// its region, and fuller at every step from seed to sanctuary.

const byDao = (id: string) => WORLDS.find((w) => w.daoId === id)!;

describe('the worlds up close', () => {
  it('the ten rule worlds look like what they are', () => {
    expect(worldKind(byDao('fire'))).toBe('volcanic');
    expect(worldKind(byDao('water'))).toBe('ocean');
    expect(worldKind(byDao('sword'))).toBe('bladeMountains');
    expect(worldKind(byDao('time'))).toBe('clockwork');
    expect(worldKind(byDao('lightning'))).toBe('storm');
    expect(worldKind(byDao('life'))).toBe('jungle');
    expect(worldKind(byDao('death'))).toBe('shadowVeins');
    expect(worldKind(byDao('star'))).toBe('starlit');
    expect(worldKind(byDao('dream'))).toBe('dreamIslands');
    expect(worldKind(byDao('void'))).toBe('voidFragments');
  });

  it('every region draws from kinds that exist, and all twenty kinds turn up among the three thousand', () => {
    for (const r of WORLD_REGIONS) for (const k of REGION_KINDS[r.name]) expect(WORLD_KIND_NAMES[k], r.name).toBeTruthy();
    const seen = new Set<WorldKind>(WORLDS.map(worldKind));
    expect(seen.size).toBe(Object.keys(WORLD_KIND_NAMES).length);
  });

  it('a world grows from a small bare seed to a whole sanctuary with its halo', () => {
    const w = byDao('water');
    const seed = planetLook(w, 0);
    const grown = planetLook(w, 2);
    const sanctuary = planetLook(w, 4);
    expect(seed.scale).toBeLessThan(grown.scale);
    expect(seed.sea).toBe(0);
    expect(grown.sea).toBeGreaterThan(0);
    expect(seed.cities).toBe(0);
    expect(planetLook(w, 3).cities).toBeGreaterThan(0);
    expect(sanctuary.halo).toBe(true);
    expect(grown.halo).toBe(false);
  });

  it('is the same world on every visit', () => {
    const w = WORLDS[500];
    expect(planetLook(w, 2)).toEqual(planetLook(w, 2));
    for (const c of planetLook(w, 2).colours) expect(c).toMatch(/^#[0-9a-f]{6}$/);
  });
});
