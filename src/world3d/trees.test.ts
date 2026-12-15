import { describe, expect, it } from 'vitest';
import { LAND } from './regions';
import { siteFor } from './site';
import { scatter } from './terrain';
import { bulkOf, GROVE, groveFor, sortGrove, standTree, TREE_HEIGHT, treeModelUrl } from './trees';
import { grassAt, grassColours, grassFor, GRASS } from './grass';
import { GROUND_HEIGHT, groundModelUrl, UNDERGROWTH, undergrowthFor } from './undergrowth';

// Each region's own trees, and the grass (trees.ts, grass.ts).

describe('what grows under the trees', () => {
  it('every region with a profile has its own, every model shipped and sized', () => {
    for (const id of Object.keys(LAND)) {
      const mix = UNDERGROWTH[id];
      expect(mix, id).toBeDefined();
      for (const [model, count] of mix) {
        expect(groundModelUrl(model), model).not.toBeNull();
        expect(GROUND_HEIGHT[model], model).toBeGreaterThan(0);
        expect(count, `${id} ${model}`).toBeGreaterThan(0);
      }
      // One kind once: two lines of the same thing would lay two scatters over each other.
      expect(new Set(mix.map(([m]) => m)).size, id).toBe(mix.length);
    }
    expect(undergrowthFor('nowhere')).toBe(UNDERGROWTH.azureFoothills);
  });
});

describe('each region’s trees', () => {
  it('every region with a profile has a grove, its shares making the whole forest, every model shipped', () => {
    for (const id of Object.keys(LAND)) {
      const grove = GROVE[id];
      expect(grove, id).toBeDefined();
      expect(grove.reduce((s, g) => s + g.share, 0), id).toBeCloseTo(1, 5);
      for (const g of grove) expect(treeModelUrl(g.model), g.model).not.toBeNull();
    }
    expect(groveFor('nowhere')).toBe(GROVE.azureFoothills);
  });

  it('mixes the forest in about its shares, the same way every visit', () => {
    const land = LAND.azureFoothills;
    const trees = scatter(land, 600, 1);
    const sorted = sortGrove(GROVE.azureFoothills, trees);
    expect([...sorted.values()].reduce((s, l) => s + l.length, 0)).toBe(trees.length);
    for (const g of GROVE.azureFoothills) expect(sorted.get(g.model)!.length / trees.length, g.model).toBeCloseTo(g.share, 1);
    expect(sortGrove(GROVE.azureFoothills, trees).get('plumBlossom')).toEqual(sorted.get('plumBlossom'));
  });

  it('the Ember Wastes’ burnt trunks never stand in the lava', () => {
    const land = LAND.emberWastes;
    for (const t of scatter(land, land.trees.count, 1, { inWater: false })) expect(t.y).toBeGreaterThanOrEqual(land.waterLevel);
  });

  it('stands a model on its foot, at its height', () => {
    // A leaning tree: its foot at x 2, its crown off to x 6, from y -1 to y 3.
    const pos = [2, -1, 0, 2.1, -1, 0.1, 6, 3, 0, 5, 2, 1];
    const { scale, offset } = standTree(pos, 8);
    expect(scale).toBeCloseTo(2, 5);
    expect(offset[1]).toBeCloseTo(2, 5);
    expect(2 * scale + offset[0]).toBeCloseTo(-0.1, 5);
  });

  it('a crowned tree hides the figure, and a bare one by its trunk alone', () => {
    const size = { width: 6, depth: 5, height: TREE_HEIGHT.banyan };
    expect(bulkOf('banyan', size).crownR).toBeGreaterThan(1.5);
    for (const bare of ['deadTree', 'charredTrunk'] as const) {
      expect(bulkOf(bare, size).crownR).toBe(0);
      expect(bulkOf(bare, size).trunkR).toBeGreaterThan(0.4);
    }
  });
});

describe('the grass', () => {
  it('grows where things live, not in the snow or the wastes', () => {
    expect(GRASS.frostpeak).toBeNull();
    expect(GRASS.emberWastes).toBeNull();
    expect(grassFor('venomJungle', 'summer')!.density).toBeGreaterThan(grassFor('soulValley', 'summer')!.density);
    expect(grassFor('blackwindMarsh', 'summer')!.reeds).toBe(true);
  });

  it('thins in winter, and turns golden in autumn', () => {
    expect(grassFor('azureFoothills', 'winter')!.density).toBeLessThan(grassFor('azureFoothills', 'summer')!.density);
    const ground = LAND.azureFoothills.colours;
    const red = (hex: string) => parseInt(hex.slice(1, 3), 16);
    expect(red(grassColours(ground, 'autumn').tip)).toBeGreaterThan(red(grassColours(ground, 'summer').tip));
  });

  it('not on a town’s paving, in the water, on a road or on a gathering spot', () => {
    const site = siteFor('azureFoothills');
    expect(grassAt(site, 0, 0)).toBe(false);
    const land = site.land;
    const road = land.roads?.[0];
    if (road) expect(grassAt(site, (road.a.x + road.b.x) / 2, (road.a.z + road.b.z) / 2)).toBe(false);
    const spot = site.spots[0];
    expect(grassAt(site, spot.x, spot.z, [{ x: spot.x, z: spot.z, r: 2 }])).toBe(false);
    let some = 0;
    for (let x = -150; x <= 150; x += 10) for (let z = -150; z <= 150; z += 10) if (grassAt(site, x, z)) some++;
    expect(some).toBeGreaterThan(100);
  });
});
