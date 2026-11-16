import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER } from '../../data/daos';
import { SMALL_DAO_THEMES } from '../../data/smallDaos';
import { MYRIAD_DAOS_TOTAL, SMALL_DAOS_TOTAL } from '../../data/universe';
import { MAIN_DAO_REGION, WORLD_REGIONS } from '../../data/worlds';
import { GALAXY_RADIUS, regionCentres, worldPositions, worldSeed, WORLDS } from './catalogue';
import { REGION_COLOUR } from './view';

// The Three Thousand as worlds (roadmap stage 42): one world for every Dao, each in a place of its own
// that never moves.

describe('the three thousand worlds', () => {
  it('are exactly the three thousand Daos: the game’s own, then the small ones in the order they arrive', () => {
    expect(WORLDS).toHaveLength(MYRIAD_DAOS_TOTAL);
    expect(WORLDS.filter((w) => w.daoId)).toHaveLength(ALL_DAO_ORDER.length);
    expect(WORLDS.filter((w) => w.small !== undefined)).toHaveLength(SMALL_DAOS_TOTAL);
    WORLDS.forEach((w, i) => expect(w.index).toBe(i));
    expect(WORLDS[ALL_DAO_ORDER.length].small).toBe(0);
  });

  it('every region is a theme of the small Daos, and every great Dao stands in one', () => {
    const themes = SMALL_DAO_THEMES.map((t) => t.name).sort();
    expect(WORLD_REGIONS.map((r) => r.name).sort()).toEqual(themes);
    for (const id of ALL_DAO_ORDER) expect(themes, id).toContain(MAIN_DAO_REGION[id]);
    for (const r of WORLD_REGIONS) expect(REGION_COLOUR[r.name], r.name).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('keep their places: the same every time, inside the galaxy and its halo', () => {
    const a = worldPositions();
    const b = worldPositions();
    expect(Array.from(a)).toEqual(Array.from(b));
    for (let i = 0; i < WORLDS.length; i++) {
      const [x, y, z] = [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];
      expect(Number.isFinite(x + y + z), WORLDS[i].name).toBe(true);
      expect(Math.hypot(x, z), WORLDS[i].name).toBeLessThan(GALAXY_RADIUS * 1.5);
    }
    const centres = regionCentres(a);
    for (const r of WORLD_REGIONS) expect(centres[r.name].every(Number.isFinite), r.name).toBe(true);
  });

  it('a Dao that joins later takes a place of its own, and moves no world already there', () => {
    const seeds = WORLDS.map(worldSeed);
    expect(new Set(seeds).size).toBe(WORLDS.length);
    // The first small Dao kept the seed it opened with, after the first eighty-two.
    expect(worldSeed(WORLDS.find((w) => w.small === 0)!)).toBe(82);
    expect(worldSeed(WORLDS.find((w) => w.daoId === 'sword')!)).toBe(ALL_DAO_ORDER.filter((id) => id !== 'whip' && id !== 'fan').indexOf('sword'));
  });

  it('put related themes close, and Life and Death across the galaxy from each other', () => {
    const centres = regionCentres(worldPositions());
    const d = (a: string, b: string) => Math.hypot(...centres[a].map((v, i) => v - centres[b][i]));
    expect(d('Flame & Combustion', 'Metal & Minerals')).toBeLessThan(d('Flame & Combustion', 'Ice & Winter'));
    const life = centres['Life & Healing'];
    const death = centres['Death & Underworld'];
    // Opposite arms at the same distance from the heart: about as far apart as the galaxy is wide there.
    expect(Math.hypot(life[0] + death[0], life[2] + death[2])).toBeLessThan(15);
  });
});
