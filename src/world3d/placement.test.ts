import { describe, expect, it } from 'vitest';
import { wornBoards } from './architecture';
import { besideTrunks, fits, keepTo, prominence, windBent, WIND } from './placement';
import { PROP_KINDS, siteFor, TOWN_RADIUS, type Site } from './site';
import { OUTSKIRTS } from './townPlan';
import { heightAt, scatter, slopeAt, WALK_RADIUS } from './terrain';
import { GROW, growRule, undergrowthFor } from './undergrowth';

const foothills = siteFor('azureFoothills');
const marsh = siteFor('blackwindMarsh');
/** A region's own buildings: not what its map sheet adds round it (townPlan.ts, OUTSKIRTS), which outskirts.test.ts holds. */
const OUTSKIRT_IDS = new Set(Object.values(OUTSKIRTS).flatMap((o) => [...o.buildings.map((b) => b.id), ...(o.extras ?? []).map((e) => e.id)]));
// (A bridge the map sheet adds is laid in spans, each with the bridge's id and its own number.)
const ownOf = (site: Site) => site.pieces.filter((p) => !p.id || !OUTSKIRT_IDS.has(p.id.replace(/\.span\d+$/, '')));
/** A seat laid out from the world map (site.ts, SEAT_PLAN) and its bridge, which have their own tests. */
const SEAT_MODELS = new Set(['moonGate', 'palaceHall', 'palaceTower', 'palaceSideHall', 'bloodAltar', 'lanternBridge', 'blackKeep', 'emberHall', 'gatehouse', 'thunderGate', 'thunderBellTower', 'thunderHall']);
// Red Dust City's and Cinderforge's great buildings, built for their maps (art/blender/redcity.py,
// emberfort.py): they stand in no plot of a house.
const CITY_MODELS = new Set(['cityPagoda', 'cityPagodaWest', 'marketTower', 'cityGate', 'wallTower', 'tollTower', 'fortressGate', 'emberTower', 'emberBridge', 'holdGate', 'holdTower', 'holdTowerRoofed', 'greatLodge']);
/**
 * A prop in the sect's grounds, not one before a house of its town: a seat inside its city's wall
 * (Cinderforge's Black Keep) has the town's houses round its court.
 */
const ofTheSect = (site: Site, p: Site['pieces'][number]) =>
  !!site.sect && Math.abs(p.x - site.sect.x) < 30 && Math.abs(p.z - site.sect.z) < 30 &&
  !site.pieces.some((q) => q.kind === 'house' && Math.hypot(p.x - q.x, p.z - q.z) < 7);
const townOf = (site: Site) =>ownOf(site).filter((p) => !p.model || (!SEAT_MODELS.has(p.model) && !CITY_MODELS.has(p.model)));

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

  it('are drawn as the farmhouse with its yard, on ground levelled for all of it', () => {
    const farms = foothills.pieces.filter((p) => p.model === 'farmhouse');
    expect(farms.length).toBe(3);
    for (const f of farms) {
      expect(f.kind).toBe('house');
      // The corners of its footprint stand within a hand's breadth of its middle.
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const x = f.x + (Math.cos(f.rot) * sx * f.w) / 2 + (Math.sin(f.rot) * sz * f.d) / 2;
        const z = f.z - (Math.sin(f.rot) * sx * f.w) / 2 + (Math.cos(f.rot) * sz * f.d) / 2;
        expect(Math.abs(heightAt(foothills.land, x, z) - f.y)).toBeLessThan(0.25);
      }
    }
  });
});

/** The buildings made in Blender (docs/NEW-BUILDINGS-PLACEMENT.md): which towns have which, in place of plain houses. */
describe('the new town buildings', () => {
  const drawnAs = (site: typeof foothills, model: string) => site.pieces.filter((p) => p.model === model);

  it('gives Cloudrest an apothecary, a pair of shophouses and a well, and takes no house away for nothing', () => {
    expect(drawnAs(foothills, 'apothecary').length).toBe(1);
    expect(drawnAs(foothills, 'shophouse').length).toBe(2);
    expect(foothills.pieces.filter((p) => p.kind === 'well').length).toBe(1);
    // Eight plots along the street: two venues, five houses' worth of plots besides the shophouses' one.
    const street = foothills.pieces.filter((p) => (p.kind === 'house' || p.venue === 'restaurant' || p.venue === 'teahouse') && p.model !== 'farmhouse');
    expect(street.length).toBe(9);
  });

  it('stands the two shophouses wall to wall on one plot, facing the street together', () => {
    const [a, b] = drawnAs(foothills, 'shophouse');
    expect(a.rot).toBe(b.rot);
    expect(a.x).toBeCloseTo(b.x);
    const apart = Math.abs(a.z - b.z);
    // Further apart than their footprints are wide, so you never stand in both; closer than a plot.
    expect(apart).toBeGreaterThan(a.w);
    expect(apart).toBeLessThan(a.w * 1.25);
  });

  it('keeps each a house to everything else: solid, with no door, no name and no venue', () => {
    for (const p of [...drawnAs(foothills, 'apothecary'), ...drawnAs(foothills, 'shophouse')]) {
      expect(p.kind).toBe('house');
      expect(p.solid).toBe(true);
      expect(p.venue).toBeUndefined();
      expect(p.label).toBeUndefined();
    }
  });

  /** What each town, village and city has, by the model that draws it (releases 2 and 3). */
  const GIVEN: Record<string, Record<string, number>> = {
    kingsHunt: { inn: 1, smithy: 1 },
    // Laid from its map (docs/map-sheets/ember-wastes.md): rows of houses round the keep's court.
    emberWastes: { inn: 1, smithy: 2, house: 20, apothecary: 6 },
    // Laid from its map (docs/map-sheets/red-dust.md): blocks of houses between its streets. Four went
    // out to the suburbs when the pagodas got their courts (BUILT-REGIONS-FIXES.md, Red Dust 4).
    redDust: { inn: 1, wineShop: 1, house: 22, earthHouse: 28, apothecary: 7 },
    ascensionGate: { inn: 1, apothecary: 1 },
    jadeCourt: { shophouse: 8, wineShop: 1, apothecary: 1 },
    // Laid from its map (docs/map-sheets/frostpeak.md): about a dozen homes inside Frostmarch Hold's wall.
    frostpeak: { snowLodge: 5, house: 6, smithy: 1 },
    leviathanCoast: { inn: 1, wineShop: 1, fisherHut: 1 },
    mirageSands: { earthHouse: 4 },
    thousandIsles: { shophouse: 2, fisherHut: 1 },
    cloudpiercer: { snowLodge: 2, mountainTemple: 1 },
    blackwindMarsh: { fisherHut: 1 },
    venomJungle: { bambooHouse: 3, beastGate: 1 },
    // Stage 62: the mill, its granary and house, and the ferry house joined the village.
    // The village, its farmstead, manor, hamlets and fishers from its map sheet (towns/willowmere.json).
    willowmere: { thatchCottage: 24, granary: 6, fisherHut: 5, inn: 1, apothecary: 1, smithy: 1, house: 2, wineShop: 2, farmhouse: 4 },
    kunlun: { snowLodge: 3 },
    ghostlightFens: { thatchCottage: 2 },
    southernWilds: { bambooHouse: 3 },
  };

  it.each(Object.entries(GIVEN))('gives %s the buildings its land builds, and no others', (regionId, given) => {
    const site = siteFor(regionId);
    const counts: Record<string, number> = {};
    // The buildings only: a prop names its model too, and has its own tests below; so does a landmark
    // drawn by a model (a stele, the Mother Tree), and a bridge's spans over a gorge (Cloudpiercer's).
    for (const p of townOf(site)) if (p.model && p.kind !== 'prop' && p.kind !== 'stele' && p.kind !== 'oldTree' && p.kind !== 'pier') counts[p.model] = (counts[p.model] ?? 0) + 1;
    expect(counts).toEqual(given);
  });

  it('builds Red Dust City as the map paints it: a wide wall, four gates, two pagodas behind the Market Tower', () => {
    // docs/map-sheets/red-dust.md: the wall's twelve towers, the South Gate, the pagodas, the Market
    // Tower in the city, the Toll Fort's tower outside it.
    const site = siteFor('redDust');
    const counts: Record<string, number> = {};
    for (const p of site.pieces) if (p.model && CITY_MODELS.has(p.model)) counts[p.model] = (counts[p.model] ?? 0) + 1;
    expect(counts).toEqual({ cityGate: 1, wallTower: 12, cityPagoda: 1, cityPagodaWest: 1, marketTower: 1, tollTower: 1 });
    expect(site.pieces.filter((p) => p.kind === 'gatehouse').length).toBe(4);
    // Wider than it is deep, the pagodas north of the square and the Market Tower between them and it.
    const walls = site.pieces.filter((p) => p.kind === 'wall' && !p.id);
    const xs = walls.map((p) => p.x);
    const zs = walls.map((p) => p.z);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(1.5 * (Math.max(...zs) - Math.min(...zs)));
    const at = (model: string) => site.pieces.find((p) => p.model === model)!;
    expect(at('cityPagoda').z).toBeLessThan(at('marketTower').z);
    expect(at('cityPagodaWest').z).toBeLessThan(at('marketTower').z);
    expect(at('marketTower').z).toBeLessThan(0);
    // You still arrive outside the South Gate, on the main street's line.
    const gate = at('cityGate');
    expect(Math.abs(gate.x)).toBeLessThan(0.01);
    expect(site.spawn.z).toBeGreaterThan(gate.z + gate.d / 2);
    // Every house in the city stands inside its wall.
    for (const p of site.pieces.filter((q) => q.kind === 'house')) {
      expect(p.x, p.model).toBeGreaterThan(Math.min(...xs));
      expect(p.x, p.model).toBeLessThan(Math.max(...xs));
      expect(p.z, p.model).toBeGreaterThan(Math.min(...zs));
      expect(p.z, p.model).toBeLessThan(Math.max(...zs));
    }
  });

  it('builds Cinderforge as the map paints it: a black fortress on its rock, the keep at its back, the bridge over the lava', () => {
    // docs/map-sheets/ember-wastes.md: six towers on the wall, the Fortress Gate, the bridgehead
    // tower outside, four spans of the Ember Bridge; the Hundred Pills seat in the Black Keep.
    const site = siteFor('emberWastes');
    const counts: Record<string, number> = {};
    for (const p of site.pieces) if (p.model && (CITY_MODELS.has(p.model) || SEAT_MODELS.has(p.model))) counts[p.model] = (counts[p.model] ?? 0) + 1;
    expect(counts).toEqual({ fortressGate: 1, emberTower: 7, emberBridge: 4, blackKeep: 1, emberHall: 2, gatehouse: 1 });
    const at = (model: string) => site.pieces.find((p) => p.model === model)!;
    // The keep at the back, north of the square, and the sect's place in front of it.
    expect(at('blackKeep').z).toBeLessThan(-40);
    expect(site.sect?.id).toBe('hundredPills');
    expect(Math.abs(site.sect!.x)).toBeLessThan(1);
    expect(site.sect!.z).toBeGreaterThan(at('blackKeep').z);
    // The city stands on its rock, higher than where you arrive's land round it, and the bridge's
    // deck is level with it, over the lava: a channel under every span, braided round the rock
    // its piers stand on, and the rock kept below the deck.
    const deck = site.decks.find((d) => d.hd > 20)!;
    expect(deck.h).toBeGreaterThan(site.land.waterLevel + 4);
    const spans = site.pieces.filter((p) => p.model === 'emberBridge');
    for (const s of spans) expect(heightAt(site.land, s.x, s.z), 'lava under a span').toBeLessThan(site.land.waterLevel);
    for (let i = 0; i < spans.length - 1; i++) {
      const pier = heightAt(site.land, (spans[i].x + spans[i + 1].x) / 2, (spans[i].z + spans[i + 1].z) / 2);
      expect(pier, 'a pier on rock').toBeGreaterThan(site.land.waterLevel);
      expect(pier, 'rock under the deck').toBeLessThan(deck.h - 1);
    }
    // You arrive at the bridgehead, east of the city across the lava, not outside a south gate.
    expect(site.spawn.x).toBeGreaterThan(90);
    // Every house in the city stands inside its wall.
    const walls = site.pieces.filter((p) => p.kind === 'wall' && !p.id && p.storeys !== 1);
    const xs = walls.map((p) => p.x);
    const zs = walls.map((p) => p.z);
    for (const p of site.pieces.filter((q) => q.kind === 'house')) {
      expect(p.x, p.model).toBeGreaterThan(Math.min(...xs));
      expect(p.x, p.model).toBeLessThan(Math.max(...xs));
      expect(p.z, p.model).toBeGreaterThan(Math.min(...zs));
      expect(p.z, p.model).toBeLessThan(Math.max(...zs));
    }
  });

  it('leaves the long walk to the sealed gate broken, but whole to walk on', () => {
    const site = siteFor('blackwindMarsh');
    const worn = site.pieces.filter((p) => p.worn);
    expect(worn.length).toBeGreaterThan(10);
    const boards = worn.flatMap(wornBoards);
    // Some gone, some broken, most still there, and never a gap of two together.
    const share = (b: string) => boards.filter((x) => x === b).length / boards.length;
    expect(share('gone')).toBeGreaterThan(0.08);
    expect(share('gone')).toBeLessThan(0.25);
    expect(share('broken')).toBeGreaterThan(0.04);
    for (const p of worn) {
      const own = wornBoards(p);
      expect(own.some((b, i) => b === 'gone' && own[i + 1] === 'gone')).toBe(false);
      // The deck you stand on runs its whole length, gaps or not.
      expect(site.decks.some((d) => d.x === p.x && d.z === p.z && d.hd * 2 >= p.d - 0.01)).toBe(true);
    }
    // The ways to people's own doors are kept mended.
    expect(site.pieces.filter((p) => p.kind === 'pier' && p.id && p.worn)).toEqual([]);
  });

  it('builds the Blood Moon Palace on its island as the map paints it, reached over the lantern bridge', () => {
    // docs/map-sheets/blackwind-marsh.md: the main hall, the moon gate, four towers, four halls, the altar.
    const site = siteFor('blackwindMarsh');
    const counts: Record<string, number> = {};
    for (const p of site.pieces) if (p.model && SEAT_MODELS.has(p.model)) counts[p.model] = (counts[p.model] ?? 0) + 1;
    expect(counts).toEqual({ moonGate: 1, palaceHall: 1, palaceTower: 4, palaceSideHall: 4, bloodAltar: 1, lanternBridge: 4 });
    // The bridge lands beside the east tower, and the water in front of the moon gate is open: no
    // span crosses it (docs/map-sheets/BUILT-REGIONS-FIXES.md, Blackwind 2 and 3).
    const gate = site.pieces.find((p) => p.model === 'moonGate')!;
    for (const p of site.pieces.filter((q) => q.model === 'lanternBridge')) expect(Math.abs(p.x - gate.x)).toBeGreaterThan(20);
    expect(heightAt(site.land, gate.x, gate.z + 12)).toBeLessThan(site.land.waterLevel);
    // A stone quay along the wall's foot from the bridge to the gate, and a plank walk from the
    // bridge's town foot to the sealed drain gate in the west (Blackwind 4).
    expect(site.places.some((p) => p.name === 'The Palace Quay')).toBe(true);
    const drain = site.pieces.find((p) => p.model === 'drainGate')!;
    expect(drain.x).toBeLessThan(-120);
    expect(Math.hypot(drain.x, drain.z)).toBeLessThan(WALK_RADIUS - 5);
    // The main hall carries the sect's name; the moon gate is walked through.
    const hall = site.pieces.find((p) => p.model === 'palaceHall')!;
    expect(hall.sect).toBe('bloodMoon');
    expect(site.pieces.find((p) => p.model === 'moonGate')!.solid).toBe(false);
    // Water between the palace and the landing, under the bridge's middle.
    const bridge = site.pieces.filter((p) => p.model === 'lanternBridge');
    const mid = bridge[Math.floor(bridge.length / 2)];
    expect(heightAt(site.land, mid.x, mid.z)).toBeLessThan(site.land.waterLevel);
    // The deck is level with the shore and the palace's ground at each end.
    const deck = site.decks.find((d) => Math.hypot(d.x - mid.x, d.z - mid.z) < 15)!;
    expect(Math.abs(deck.h - site.sect!.y)).toBeLessThan(0.5);
    expect(Math.abs(deck.h - heightAt(site.land, 0, 0))).toBeLessThan(0.5);
  });

  it('stands a well in Ninewells Oasis and Lampwick, and a watchtower in Redcord Watch', () => {
    const count = (regionId: string, kind: string) => siteFor(regionId).pieces.filter((p) => p.kind === kind).length;
    expect(count('mirageSands', 'well')).toBe(1);
    expect(count('ghostlightFens', 'well')).toBe(1);
    expect(count('southernWilds', 'tower')).toBe(1);
    // (Frostmarch Hold's towers are its wall's, docs/map-sheets/frostpeak.md.)
    expect(count('frostpeak', 'well') + siteFor('frostpeak').pieces.filter((p) => p.kind === 'tower' && !p.model?.startsWith('hold')).length).toBe(0);
  });

  it('keeps every venue, and every swapped building the house, hut or hall it was', () => {
    for (const regionId of Object.keys(GIVEN)) {
      const site = siteFor(regionId);
      // (A landmark tree built as a model, the Mother Tree or the Elder Banyan, is no house, nor is a sect's own gate.)
      for (const p of townOf(site).filter((x) => x.model && x.kind !== 'prop' && x.kind !== 'stele' && x.kind !== 'oldTree' && x.kind !== 'gate')) {
        expect(['house', 'hut', 'hall'], `${regionId} ${p.model}`).toContain(p.kind);
        expect(p.venue, `${regionId} ${p.model}`).toBeUndefined();
        expect(p.solid).toBe(true);
      }
    }
  });

  it('stands the monastery\'s temple where its hall was, facing the square', () => {
    const site = siteFor('cloudpiercer');
    const temple = site.pieces.find((p) => p.model === 'mountainTemple')!;
    expect(temple.kind).toBe('hall');
    expect(temple.x).toBeGreaterThan(0);
    expect(Math.abs(temple.z)).toBeLessThan(0.01);
    expect(site.pieces.filter((p) => p.kind === 'hall').length).toBe(1);
  });

  it('puts a harbour\'s fishing hut beside its pier, on ground above the water', () => {
    for (const regionId of ['leviathanCoast', 'thousandIsles']) {
      const site = siteFor(regionId);
      const hut = ownOf(site).find((p) => p.model === 'fisherHut')!;
      const pier = site.pieces.find((p) => p.kind === 'pier' && !p.id)!;
      expect(Math.hypot(hut.x - pier.x, hut.z - pier.z), regionId).toBeLessThan(26);
      expect(heightAt(site.land, hut.x, hut.z) - site.land.waterLevel, regionId).toBeGreaterThan(0.2);
    }
  });

  it('stands watchtowers in the hunting town and one of the cities, each in place of a house', () => {
    // Red Dust's and Cinderforge's towers on their walls (CITY_MODELS) are the walls', not a house's.
    const towers = (regionId: string) => siteFor(regionId).pieces.filter((p) => p.kind === 'tower' && !CITY_MODELS.has(p.model ?? ''));
    expect(towers('kingsHunt').length).toBe(1);
    expect(towers('ascensionGate').length).toBe(2);
    expect(towers('redDust').length + towers('jadeCourt').length + towers('emberWastes').length).toBe(0);
    // A city keeps its eight back-row plots, and a town its eight along the street: a tower took one, it did not add one.
    const gate = siteFor('ascensionGate');
    expect(gate.pieces.filter((p) => Math.abs(Math.abs(p.x) - 22 * 1.15) < 0.01 && (p.kind === 'house' || p.kind === 'tower')).length).toBe(8);
  });

  it('spans three cities\' main street with a memorial arch just inside the south gate, and leaves the way under it open', () => {
    for (const regionId of ['redDust', 'ascensionGate', 'jadeCourt']) {
      const site = siteFor(regionId);
      const arch = site.pieces.filter((p) => p.kind === 'paifang');
      expect(arch.length, regionId).toBe(1);
      expect(arch[0].solid, regionId).toBe(false);
      expect(Math.abs(arch[0].x), regionId).toBeLessThan(0.01);
      const gatehouse = site.pieces.find((p) => p.kind === 'gatehouse' && p.z > 0)!;
      expect(arch[0].z, regionId).toBeGreaterThan(0);
      expect(arch[0].z, regionId).toBeLessThan(gatehouse.z - 5);
      // Its four pillars are solid, and none stands within a stride of the middle of the street.
      const pillars = site.pieces.filter((p) => p.kind === 'post' && Math.abs(p.z - arch[0].z) < 0.01);
      expect(pillars.length, regionId).toBe(4);
      for (const p of pillars) expect(Math.abs(p.x) - p.w / 2, regionId).toBeGreaterThan(1.2);
    }
    expect(siteFor('emberWastes').pieces.some((p) => p.kind === 'paifang')).toBe(false);
  });

  it('gives a land where nobody lives none of them', () => {
    // (Soul Valley's Soul Gate is a gate over the road, not a house: docs/map-sheets/soul-valley.md.)
    for (const regionId of ['soulValley', 'fallenBattlefield']) {
      expect(ownOf(siteFor(regionId)).some((p) => (p.model !== undefined && p.kind !== 'prop' && p.model !== 'soulGate') || ['well', 'tower', 'paifang'].includes(p.kind)), regionId).toBe(false);
    }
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
    // The falls' pool and the washing pool its stream runs to are not terrace ponds: the pool is
    // open where the stream leaves it (mapLand.test.ts covers both).
    const falls = foothills.places.find((p) => p.name === 'Twin Falls')!;
    const wash = foothills.places.find((p) => p.name === 'The Washing Stream')!;
    const ponds = (foothills.land.lakes ?? []).filter((l) => l.surface !== undefined
      && Math.hypot(l.x - falls.x, l.z - falls.z) > l.r + 4 && Math.hypot(l.x - wash.x, l.z - wash.z) > l.r + 12);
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

/** The props (docs/PROPS-PLACEMENT.md): scenery that stands by rule, a few kinds to a place. */
describe('the props a settlement is dressed with', () => {
  /** What stands out in the wilds, not in the settlement: it has its own tests further down. */
  const WILDS = ['scarecrow', 'beehives', 'waterWheel'];
  /** A settlement's own props: those in and just outside its walls, not the sect's up the hill or the sword courtyard's. */
  const propsOf = (regionId: string) => {
    const site = siteFor(regionId);
    const reach = site.town ? TOWN_RADIUS[site.town.tier] + 8 : 0;
    return site.pieces.filter((p) => p.kind === 'prop' && !WILDS.includes(p.model!) && Math.hypot(p.x, p.z) < reach && !ofTheSect(site, p));
  };
  const kinds = (regionId: string) => [...new Set(propsOf(regionId).map((p) => p.model!))].sort();
  const SETTLED = ['azureFoothills', 'blackwindMarsh', 'emberWastes', 'frostpeak', 'leviathanCoast', 'venomJungle', 'willowmere', 'redDust', 'kunlun',
    'mirageSands', 'thousandIsles', 'ghostlightFens', 'cloudpiercer', 'southernWilds', 'ascensionGate', 'jadeCourt', 'kingsHunt'];

  it('gives Cloudrest a notice board, wine jars, crates, sacks, a herb rack and an incense burner', () => {
    expect(kinds('azureFoothills')).toEqual(['crates', 'grainSacks', 'herbRackOutdoor', 'incenseBurner', 'noticeBoard', 'wineJars']);
  });

  it('gives a village its board, its well, firewood and a wheelbarrow, and wine jars where there is a restaurant', () => {
    expect(kinds('willowmere')).toEqual(['firewood', 'noticeBoard', 'villageWell', 'wheelbarrow', 'wineJars']);
    // Lampwick has the well pavilion, so no plain well; and a teahouse, so no wine jars.
    expect(kinds('ghostlightFens')).toEqual(['firewood', 'noticeBoard', 'wheelbarrow']);
  });

  it.each(SETTLED)('gives %s a notice board, and never more than six kinds', (regionId) => {
    expect(kinds(regionId)).toContain('noticeBoard');
    expect(kinds(regionId).length).toBeLessThanOrEqual(PROP_KINDS);
  });

  it('keeps the kinds that show most where the rules ask for more than six', () => {
    // Kingsrest Lodge has an inn and a smithy as well as a market, a restaurant and a shrine.
    expect(kinds('kingsHunt')).toEqual(['barrels', 'crates', 'grainSacks', 'incenseBurner', 'noticeBoard', 'wineJars']);
  });

  it('stands wine jars at every restaurant, on the side of the door its host does not stand', () => {
    for (const regionId of SETTLED) {
      const site = siteFor(regionId);
      const restaurant = site.pieces.find((p) => p.venue === 'restaurant');
      const jars = propsOf(regionId).filter((p) => p.model === 'wineJars');
      expect(jars.length, regionId).toBe(restaurant ? 1 : 0);
      if (!restaurant) continue;
      // Left of the door as you face out of it: negative along the building's own right-hand axis.
      const dx = jars[0].x - restaurant.x;
      const dz = jars[0].z - restaurant.z;
      expect(dx * Math.cos(restaurant.rot) - dz * Math.sin(restaurant.rot), regionId).toBeLessThan(0);
    }
  });

  it('keeps every door clear of them, and every prop off the street', () => {
    for (const regionId of SETTLED) {
      const site = siteFor(regionId);
      for (const p of propsOf(regionId)) {
        for (const d of site.doors) expect(Math.hypot(p.x - d.x, p.z - d.z), `${regionId} ${p.model} by ${d.name}`).toBeGreaterThan(d.r * 0.6 + 0.8);
        // The townsfolk walk the main street within two metres of its middle.
        expect(Math.abs(p.x) - Math.max(p.w, p.d) / 2, `${regionId} ${p.model}`).toBeGreaterThan(2);
      }
    }
  });

});

/** Props release 3 (docs/PROPS-PLACEMENT.md): the sects, the sword courtyard and the wayside shrines. */
describe('the props in the places of cultivation', () => {
  const HELD = ['azureFoothills', 'blackwindMarsh', 'emberWastes', 'frostpeak', 'leviathanCoast', 'venomJungle', 'willowmere', 'redDust', 'kunlun',
    'mirageSands', 'thousandIsles', 'ghostlightFens', 'cloudpiercer', 'southernWilds', 'ascensionGate', 'jadeCourt', 'kingsHunt', 'soulValley', 'fallenBattlefield'].filter((id) => siteFor(id).sect);
  const count = (list: { model?: string }[], model: string) => list.filter((p) => p.model === model).length;

  it('finds sects to dress', () => {
    expect(HELD.length).toBeGreaterThan(3);
  });

  it.each(HELD)('gives the sect in %s three dummies, a weapon rack and a burner either side of its hall', (regionId) => {
    const site = siteFor(regionId);
    const sect = site.sect!;
    const inSect = site.pieces.filter((p) => p.kind === 'prop' && p.model !== 'stoneLion' && ofTheSect(site, p));
    expect(count(inSect, 'practiceDummy')).toBe(3);
    expect(count(inSect, 'outdoorWeaponRack')).toBe(1);
    expect(count(inSect, 'incenseBurner')).toBe(2);
    expect(inSect.length).toBe(6);
    const door = site.doors.find((d) => d.sect)!;
    for (const p of inSect) {
      // On the plateau, off the lantern path up its middle, and clear of the hall's door.
      expect(Math.abs(p.y - sect.y), p.model).toBeLessThan(0.15);
      expect(Math.abs(p.x - sect.x) - Math.max(p.w, p.d) / 2, p.model).toBeGreaterThan(4);
      expect(Math.hypot(p.x - door.x, p.z - door.z), p.model).toBeGreaterThan(door.r + 2);
      // Not built into anything else.
      for (const q of site.pieces) {
        if (q === p || !q.solid || q.kind === 'wall') continue;
        expect(Math.hypot(p.x - q.x, p.z - q.z), `${p.model} in ${q.kind}`).toBeGreaterThan(Math.min(q.w, q.d) / 2 + Math.min(p.w, p.d) / 2);
      }
    }
  });

  it.each(HELD)('sets a pair of stone lions before the gate of the sect in %s, one either side of its way', (regionId) => {
    const site = siteFor(regionId);
    const lions = site.pieces.filter((p) => p.model === 'stoneLion');
    if (lions.length === 0) return;
    // The way in: a sect's own gate, or a planned seat's gate hall, whichever stands nearest them.
    const mid = { x: (lions[0].x + lions[1].x) / 2, z: (lions[0].z + lions[1].z) / 2 };
    const gate = site.pieces
      .filter((p) => p.kind === 'gate' || p.model === 'gateHall')
      .sort((a, b) => Math.hypot(a.x - mid.x, a.z - mid.z) - Math.hypot(b.x - mid.x, b.z - mid.z))[0];
    expect(lions.length).toBe(2);
    for (const l of lions) expect(Math.hypot(l.x - gate.x, l.z - gate.z)).toBeLessThan(gate.w / 2 + 6);
    // One either side of the way in.
    const side = (l: (typeof lions)[number]) => Math.sign((l.x - gate.x) * Math.cos(gate.rot) - (l.z - gate.z) * Math.sin(gate.rot));
    expect(side(lions[0]) * side(lions[1])).toBe(-1);
  });

  it('stands three dummies and a rack in the sword courtyard, on its floor and off its galleries', () => {
    const yard = foothills.places.find((p) => p.name === 'The Sword Courtyard')!;
    const inYard = foothills.pieces.filter((p) => p.kind === 'prop' && Math.hypot(p.x - yard.x, p.z - yard.z) < 9);
    expect(count(inYard, 'practiceDummy')).toBe(3);
    expect(count(inYard, 'outdoorWeaponRack')).toBe(1);
    const floor = foothills.pieces.find((p) => p.kind === 'terraceWall')!.top!;
    for (const p of inYard) {
      expect(Math.abs(p.y - floor), p.model).toBeLessThan(0.05);
      for (const d of foothills.decks) {
        // A gallery's floor is a deck: nothing stands on one.
        const dx = p.x - d.x;
        const dz = p.z - d.z;
        const lx = dx * Math.cos(d.rot) - dz * Math.sin(d.rot);
        const lz = dx * Math.sin(d.rot) + dz * Math.cos(d.rot);
        expect(Math.abs(lx) > d.hw + 0.3 || Math.abs(lz) > d.hd + 0.3, p.model).toBe(true);
      }
    }
  });

  it.each(['soulValley', 'fallenBattlefield'])('hangs the cracked bell beside the wayside shrine of %s, and nothing else', (regionId) => {
    const site = siteFor(regionId);
    // Down where you arrive, not up in the sect that holds the land.
    const props = ownOf(site).filter((p) => p.kind === 'prop' && Math.hypot(p.x, p.z) < 30);
    expect(props.map((p) => p.model)).toEqual(['crackedBell']);
    const shrine = ownOf(site).find((p) => p.kind === 'shrine')!;
    expect(Math.hypot(props[0].x - shrine.x, props[0].z - shrine.z)).toBeLessThan(6);
    expect(Math.abs(props[0].y - shrine.y)).toBeLessThan(0.3);
    // Clear of where you arrive and of the way north.
    expect(Math.hypot(props[0].x - site.spawn.x, props[0].z - site.spawn.z)).toBeGreaterThan(6);
    expect(Math.abs(props[0].x) - 1.7).toBeGreaterThan(2);
  });
});

/** Props release 2 (docs/PROPS-PLACEMENT.md): the farms, the water wheel and the steles out in the wilds. */
describe('the props out in the wilds', () => {
  const modelled = (site: typeof foothills, model: string) => site.pieces.filter((p) => p.model === model);

  it('stands a scarecrow and beehives at each terrace farm, on its levelled ground', () => {
    const farms = modelled(foothills, 'farmhouse');
    expect(modelled(foothills, 'scarecrow').length).toBe(farms.length);
    expect(modelled(foothills, 'beehives').length).toBe(farms.length);
    for (const farm of farms) {
      for (const model of ['scarecrow', 'beehives']) {
        const near = modelled(foothills, model).filter((p) => Math.hypot(p.x - farm.x, p.z - farm.z) < 7);
        expect(near.length, model).toBe(1);
        expect(Math.abs(near[0].y - farm.y), model).toBeLessThan(0.15);
      }
    }
  });

  it('stands one water wheel over a terrace channel, down in it, clear of everything else', () => {
    const wheels = modelled(foothills, 'waterWheel');
    expect(wheels.length).toBe(1);
    const w = wheels[0];
    // Its middle is on the channel's bed; the banks either side stand about half a metre above it.
    const across = { x: Math.sin(w.rot), z: Math.cos(w.rot) };
    for (const side of [-1, 1]) {
      const bank = heightAt(foothills.land, w.x + across.x * side * 1.5, w.z + across.z * side * 1.5);
      expect(bank - w.y, `bank ${side}`).toBeGreaterThan(0.35);
      expect(bank - w.y, `bank ${side}`).toBeLessThan(0.8);
    }
    for (const p of foothills.pieces) if (p !== w) expect(Math.hypot(p.x - w.x, p.z - w.z), `${p.kind} ${p.model ?? ''}`).toBeGreaterThan(Math.max(p.w, p.d) / 2 + 5);
    // No channels, no wheel.
    expect(modelled(marsh, 'waterWheel').length).toBe(0);
  });

  it('keeps what is hidden and what is gathered clear of them', () => {
    const out = foothills.pieces.filter((p) => ['scarecrow', 'beehives', 'waterWheel'].includes(p.model ?? ''));
    for (const p of out) {
      for (const s of foothills.spots) expect(Math.hypot(p.x - s.x, p.z - s.z), `${p.model} on a gathering spot`).toBeGreaterThan(2);
      for (const s of foothills.secrets) expect(Math.hypot(p.x - s.x, p.z - s.z), `${p.model} on ${s.id}`).toBeGreaterThan(2);
    }
  });

  it('draws the five blank steles as the stele on its tortoise, and leaves the two that show something as they were', () => {
    const steleOf = (regionId: string) => siteFor(regionId).pieces.filter((p) => p.kind === 'stele');
    for (const regionId of ['frostpeak', 'willowmere', 'redDust', 'thousandIsles', 'cloudpiercer']) {
      const s = steleOf(regionId);
      expect(s.length, regionId).toBe(1);
      expect(s[0].model, regionId).toBe('stele');
    }
    for (const regionId of ['blackwindMarsh', 'soulValley']) {
      const s = steleOf(regionId);
      expect(s.length, regionId).toBe(1);
      expect(s[0].model, regionId).toBeUndefined();
    }
  });
});
