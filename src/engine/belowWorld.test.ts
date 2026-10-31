import { describe, expect, it } from 'vitest';
import { BELOW_GATE, BELOW_LOOK, BELOW_MAP, BELOW_POS } from '../data/belowMap';
import { REGIONS } from '../data/combat';
import { ITEMS } from '../data/items';
import { mapLayerOf, neighboursOf, REGION_MAP_BY_ID } from '../data/map';
import { BELOW_OPENS } from '../data/worldBelow';
import { MAP_HEIGHT, MAP_WIDTH } from '../data/worldMap';
import { Game } from './game';
import { createInitialState } from './state';
import { travelBlocker } from './systems/map';

// The world below on its own map (data/belowMap.ts, the owner's painting of 2026-10-31): the eight
// regions of the world below as places to go, down through the Ghost Gate under the Blackwind Marsh.

describe('the map of the world below', () => {
  it('holds every region of the world below, drawn on the painting and coloured', () => {
    const below = REGIONS.filter((r) => r.below).map((r) => r.id);
    expect(BELOW_MAP.map((r) => r.id).sort()).toEqual([...below].sort());
    for (const r of BELOW_MAP) {
      const p = BELOW_POS[r.id];
      expect(p, r.id).toBeDefined();
      expect(BELOW_LOOK[r.id], r.id).toBeDefined();
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(MAP_WIDTH);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(MAP_HEIGHT);
      expect(mapLayerOf(r.id)).toBe('below');
      for (const n of r.natives) expect(ITEMS[n.itemId], `${r.id} yields ${n.itemId}`).toBeDefined();
    }
  });

  it('goes down: the road runs deeper realm by realm, both ways, and never crosses itself', () => {
    for (const r of BELOW_MAP) {
      for (const n of r.neighbours) expect(REGION_MAP_BY_ID[n]?.neighbours, `${r.id} to ${n}`).toContain(r.id);
    }
    expect(BELOW_MAP[0].realmReq).toBe(BELOW_OPENS);
    for (let i = 1; i < BELOW_MAP.length; i++) expect(BELOW_MAP[i].realmReq).toBeGreaterThanOrEqual(BELOW_MAP[i - 1].realmReq);
    const roads: [string, string][] = [];
    for (const r of BELOW_MAP) for (const n of r.neighbours) if (r.id < n) roads.push([r.id, n]);
    const side = (a: string, b: string, c: string) => {
      const [p, q, r] = [BELOW_POS[a], BELOW_POS[b], BELOW_POS[c]];
      return Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
    };
    for (let i = 0; i < roads.length; i++) {
      for (let j = i + 1; j < roads.length; j++) {
        const [a, b] = roads[i];
        const [c, d] = roads[j];
        if (new Set([a, b, c, d]).size < 4) continue;
        const crosses = side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
        expect(crosses, `${a}-${b} crosses ${c}-${d}`).toBe(false);
      }
    }
  });

  it('is reached through the Ghost Gate under the Blackwind Marsh, and only from Core Formation', () => {
    expect(neighboursOf(BELOW_GATE.mortal)).toContain(BELOW_GATE.below);
    expect(neighboursOf(BELOW_GATE.below)).toContain(BELOW_GATE.mortal);
    const g = new Game(createInitialState(41, 0), 'test');
    g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    g.state.action = null;
    g.state.spiritStones = 1e9;
    g.state.map.regionId = BELOW_GATE.mortal;
    g.state.player.realm = BELOW_OPENS - 1;
    expect(travelBlocker(g.state, BELOW_GATE.below)).not.toBeNull();
    g.state.player.realm = BELOW_OPENS;
    expect(travelBlocker(g.state, BELOW_GATE.below)).toBeNull();
  });
});
