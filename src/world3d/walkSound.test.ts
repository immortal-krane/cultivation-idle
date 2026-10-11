import { describe, expect, it } from 'vitest';
import { siteFor, TOWN_RADIUS } from './site';
import { ambienceLevels, strideFor, surfaceAt, waterPoints } from './walkSound';

// What the walk sounds like (walkSound.ts): the ground underfoot, and the place's loops.

const calm = { weather: 'clear' as const, strength: 0 };

describe('footfalls', () => {
  it('ring on a town’s paving, crunch in Frostpeak’s snow, knock on a pier, and fall soft on grass', () => {
    const town = siteFor('azureFoothills');
    expect(surfaceAt(town, 0, 0)).toBe('concrete');
    expect(surfaceAt(town, 120, 120)).toBe('grass');
    expect(surfaceAt(siteFor('frostpeak'), 120, 120)).toBe('snow');
    const coast = siteFor('leviathanCoast');
    const pier = coast.decks[0];
    if (pier) expect(surfaceAt(coast, pier.x, pier.z)).toBe('wood');
  });

  it('come further apart running than walking', () => {
    expect(strideFor(10)).toBeGreaterThan(strideFor(4));
  });
});

describe('the place’s ambience', () => {
  it('birdsong by day and crickets by night, where things live', () => {
    const site = siteFor('azureFoothills');
    const noon = ambienceLevels(site, { x: 100, z: 100 }, { ...calm, night: 0, water: [] });
    const midnight = ambienceLevels(site, { x: 100, z: 100 }, { ...calm, night: 1, water: [] });
    expect(noon['amb-birds']).toBeGreaterThan(0.3);
    expect(midnight['amb-birds'] ?? 0).toBeLessThan(0.05);
    expect(midnight['amb-night']).toBeGreaterThan(0.3);
    expect(noon['amb-night'] ?? 0).toBeLessThan(0.05);
  });

  it('none of that in the wastes, but the crackle of lava and harder wind', () => {
    const wastes = ambienceLevels(siteFor('emberWastes'), { x: 100, z: 100 }, { ...calm, night: 0, water: [] });
    expect(wastes['amb-birds']).toBeUndefined();
    expect(wastes['amb-fire']).toBeGreaterThan(0);
    const foothills = ambienceLevels(siteFor('azureFoothills'), { x: 100, z: 100 }, { ...calm, night: 0, water: [] });
    expect(wastes['amb-wind']).toBeGreaterThan(foothills['amb-wind']);
  });

  it('a town’s crowd louder in its middle than at its edge; rain in the rain; water as you near it', () => {
    const site = siteFor('azureFoothills');
    const R = TOWN_RADIUS[site.town!.tier];
    const middle = ambienceLevels(site, { x: 0, z: 0 }, { ...calm, night: 0, water: [] });
    const edge = ambienceLevels(site, { x: R, z: 0 }, { ...calm, night: 0, water: [] });
    expect(middle['amb-town']).toBeGreaterThan(edge['amb-town']);
    expect(ambienceLevels(site, { x: 0, z: 0 }, { weather: 'rain', strength: 1, night: 0, water: [] })['amb-rain']).toBeGreaterThan(0.5);
    const water = waterPoints(site);
    expect(water.length).toBeGreaterThan(0);
    const w = water[0];
    const by = ambienceLevels(site, { x: w.x + 2, z: w.z }, { ...calm, night: 0, water });
    expect(by['amb-river']).toBeGreaterThan(0.4);
  });
});
