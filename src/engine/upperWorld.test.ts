import { describe, expect, it } from 'vitest';
import { REGIONS } from '../data/combat';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { marketStock, SETTLEMENTS } from '../data/settlements';
import { UPPER_GATE, UPPER_LOOK, UPPER_MAP, UPPER_OPENS, UPPER_POS } from '../data/upperMap';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { Game } from './game';
import { completeAction } from './systems/skills';
import { createInitialState } from './state';
import { inPersonBlocker } from './systems/cultivation';
import { roadDaysTo, travelBlocker, travelTo } from './systems/map';
import { DAY_REAL_SEC } from '../data/time';

// The Upper Lands (data/upperMap.ts): the fourteen regions above Nascent Soul, on a map of their own,
// one road up from the Fallen Battlefield (the owner's choice, 2026-10-18).

function game(realm: number, regionId: string): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.map.regionId = regionId;
  g.state.spiritStones = 1e15;
  return g;
}

describe('the upper map', () => {
  it('holds every late hunting ground, drawn and coloured', () => {
    const upperIds = new Set(UPPER_MAP.map((r) => r.id));
    for (const r of UPPER_MAP) {
      expect(UPPER_POS[r.id], r.id).toBeDefined();
      expect(UPPER_LOOK[r.id], r.id).toBeDefined();
    }
    // Every high region of the Combat page is a place on the map now.
    const combatIds = REGIONS.map((r) => r.id);
    for (const id of upperIds) expect(combatIds, id).toContain(id);
    expect(upperIds.size).toBe(14);
  });

  it('climbs: the road runs upward realm by realm, both ways, and never crosses itself', () => {
    for (const r of UPPER_MAP) {
      for (const n of r.neighbours) expect(REGION_MAP_BY_ID[n]?.neighbours, `${r.id} to ${n}`).toContain(r.id);
    }
    for (let i = 1; i < UPPER_MAP.length; i++) expect(UPPER_MAP[i].realmReq).toBeGreaterThanOrEqual(UPPER_MAP[i - 1].realmReq);
    expect(UPPER_MAP[0].realmReq).toBe(UPPER_OPENS);
    const roads: [string, string][] = [];
    for (const r of UPPER_MAP) for (const n of r.neighbours) if (r.id < n) roads.push([r.id, n]);
    const cross = (a: string, b: string, c: string, d: string) => {
      const [p, q, r, s] = [UPPER_POS[a], UPPER_POS[b], UPPER_POS[c], UPPER_POS[d]];
      const o = (x: typeof p, y: typeof p, z: typeof p) => Math.sign((y.x - x.x) * (z.y - x.y) - (y.y - x.y) * (z.x - x.x));
      return o(p, q, r) !== o(p, q, s) && o(r, s, p) !== o(r, s, q);
    };
    for (let i = 0; i < roads.length; i++) {
      for (let j = i + 1; j < roads.length; j++) {
        const [a, b] = roads[i];
        const [c, d] = roads[j];
        if (new Set([a, b, c, d]).size < 4) continue;
        expect(cross(a, b, c, d), `${a}-${b} crosses ${c}-${d}`).toBe(false);
      }
    }
    const ids = Object.keys(UPPER_POS);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = UPPER_POS[ids[i]];
        const b = UPPER_POS[ids[j]];
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${ids[i]} and ${ids[j]} sit on each other`).toBeGreaterThan(110);
      }
    }
  });

  it('yields herbs and ores of its band, never the band’s rare drop', () => {
    const rare = ['spirit_shard', 'ascendant_marrow', 'immortal_jade', 'void_iron', 'dao_fragment'];
    for (const r of UPPER_MAP) {
      for (const n of r.natives) {
        expect(ITEMS[n.itemId], n.itemId).toBeDefined();
        expect(rare, `${r.id} yields ${n.itemId}`).not.toContain(n.itemId);
      }
    }
  });

  it('its towns sell no late rare material over a counter', () => {
    const rare = ['spirit_shard', 'ascendant_marrow', 'immortal_jade', 'void_iron', 'dao_fragment'];
    const upper = SETTLEMENTS.filter((t) => UPPER_POS[t.regionId]);
    expect(upper.length).toBeGreaterThanOrEqual(3);
    for (const t of upper) for (const e of marketStock(t)) expect(rare, `${t.name} sells ${e.itemId}`).not.toContain(e.itemId);
  });
});

describe('what a region yields', () => {
  it('gathering there turns up its native goods now and then, in either world', () => {
    for (const regionId of ['emberWastes', 'jadeCourt']) {
      const g = game(regionId === 'jadeCourt' ? 12 : 3, regionId);
      const native = REGION_MAP_BY_ID[regionId].natives[0].itemId;
      const before = g.state.bank[native] ?? 0;
      const def = Object.values(SKILL_ACTIONS).find((a) => SKILLS[a.skill].kind === 'gathering' && a.inputs.length === 0 && !a.realmReq)!;
      for (let i = 0; i < 300; i++) completeAction(g, def);
      expect(g.state.bank[native] ?? 0, `${regionId} gave no ${native}`).toBeGreaterThan(before);
    }
  });
});

describe('the road up', () => {
  it('opens from the Fallen Battlefield at Spirit Severing, and runs back down', () => {
    expect(travelBlocker(game(UPPER_OPENS - 1, UPPER_GATE.mortal).state, UPPER_GATE.upper)).toMatch(/would kill you/);
    const g = game(UPPER_OPENS, UPPER_GATE.mortal);
    expect(travelBlocker(g.state, UPPER_GATE.upper)).toBeNull();
    expect(travelTo(g, UPPER_GATE.upper)).toBe(true);
    // A game day is four real minutes; walk the road and a little more.
    g.simulate((roadDaysTo(g.state, UPPER_GATE.upper) + 1) * DAY_REAL_SEC, 5);
    expect(g.state.map.regionId).toBe(UPPER_GATE.upper);
    g.state.action = null;
    expect(travelBlocker(g.state, UPPER_GATE.mortal)).toBeNull();
  });

  it('a storm cannot be met in person up there, where nobody walks', () => {
    expect(inPersonBlocker(game(8, 'ascensionGate').state)).toMatch(/Upper Lands/);
  });
});
