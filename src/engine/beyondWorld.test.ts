import { describe, expect, it } from 'vitest';
import { BEYOND_FROM, BEYOND_GATE, BEYOND_LOOK, BEYOND_MAP, BEYOND_POS, BEYOND_REGIONS } from '../data/beyondMap';
import { ITEMS } from '../data/items';
import { mapLayerOf, neighboursOf, REGION_MAP_BY_ID } from '../data/map';
import { UPPER_MAP } from '../data/upperMap';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { inPersonBlocker } from './systems/cultivation';
import { roadDaysTo, travelBlocker, travelTo } from './systems/map';

// The chart beyond the Dao (data/beyondMap.ts, the owner's painting of 2026-11-18): the thirty hunting
// grounds past Dao Ancestor as places to go, one road on from the top of the Upper Lands.

function game(realm: number, regionId: string): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.map.regionId = regionId;
  g.state.spiritStones = 1e30;
  return g;
}

describe('the chart beyond the Dao', () => {
  it('holds every hunting ground past Dao Ancestor, each on the painting and named', () => {
    expect(BEYOND_MAP.map((r) => r.id)).toEqual(BEYOND_REGIONS);
    for (const r of BEYOND_MAP) {
      expect(BEYOND_POS[r.id], r.id).toBeDefined();
      expect(BEYOND_LOOK[r.id], r.id).toBeDefined();
      expect(mapLayerOf(r.id)).toBe('beyond');
      expect(r.terrain && r.weather && r.atmosphere, r.id).toBeTruthy();
    }
    // Every place has its own words: none borrowed from another.
    expect(new Set(BEYOND_MAP.map((r) => r.atmosphere)).size).toBe(BEYOND_MAP.length);
  });

  it('climbs: one road, realm by realm, both ways, starting at Dao Sovereign', () => {
    expect(BEYOND_MAP[0].realmReq).toBe(BEYOND_FROM);
    for (let i = 1; i < BEYOND_MAP.length; i++) expect(BEYOND_MAP[i].realmReq).toBeGreaterThanOrEqual(BEYOND_MAP[i - 1].realmReq);
    for (const r of BEYOND_MAP) for (const n of r.neighbours) expect(REGION_MAP_BY_ID[n]?.neighbours, `${r.id} to ${n}`).toContain(r.id);
    // Neighbours on the road sit next to each other on the painting, never across it.
    for (const r of BEYOND_MAP) {
      for (const n of r.neighbours) {
        const [a, b] = [BEYOND_POS[r.id], BEYOND_POS[n]];
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${r.id} to ${n}`).toBeLessThan(180);
      }
    }
  });

  it('yields the highest herbs and ores, never a band’s rare drop', () => {
    const rare = ['severed_thread', 'primordial_qi', 'law_shard', 'genesis_spark', 'boundless_mote', 'abyss_pearl', 'unwritten_ink', 'dao_fragment', 'dao_seal'];
    for (const r of BEYOND_MAP) {
      expect(r.natives.length, r.id).toBeGreaterThan(0);
      for (const n of r.natives) {
        expect(ITEMS[n.itemId], `${r.id} yields ${n.itemId}`).toBeDefined();
        expect(rare, `${r.id} yields ${n.itemId}`).not.toContain(n.itemId);
      }
    }
  });

  it('is reached from the Unspoken Name at Dao Sovereign, and the road runs back', () => {
    expect(UPPER_MAP.some((r) => r.id === BEYOND_GATE.upper)).toBe(true);
    expect(neighboursOf(BEYOND_GATE.upper)).toContain(BEYOND_GATE.beyond);
    expect(neighboursOf(BEYOND_GATE.beyond)).toContain(BEYOND_GATE.upper);
    expect(travelBlocker(game(BEYOND_FROM - 1, BEYOND_GATE.upper).state, BEYOND_GATE.beyond)).toMatch(/would kill you/);
    const g = game(BEYOND_FROM, BEYOND_GATE.upper);
    expect(travelBlocker(g.state, BEYOND_GATE.beyond)).toBeNull();
    expect(travelTo(g, BEYOND_GATE.beyond)).toBe(true);
    g.simulate((roadDaysTo(g.state, BEYOND_GATE.beyond) + 1) * DAY_REAL_SEC, 5);
    expect(g.state.map.regionId).toBe(BEYOND_GATE.beyond);
    g.state.action = null;
    expect(travelBlocker(g.state, BEYOND_GATE.upper)).toBeNull();
  });

  it('a storm cannot be met in person there, where nobody walks', () => {
    expect(inPersonBlocker(game(BEYOND_FROM, BEYOND_GATE.beyond).state)).toMatch(/beyond the Dao/);
  });
});
