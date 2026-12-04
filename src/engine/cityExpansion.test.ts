import { describe, expect, it } from 'vitest';
import { OWN_TOWN_MAX, OWN_TOWN_NAMES, TOWN_TIERS } from '../data/arcs';
import { ALL_DAO_ORDER } from '../data/daos';
import { Game } from './game';
import { computeTotals } from './modifiers';
import { createInitialState } from './state';
import { growTownBlocker, ownTownTaxPerDay, townTier } from './systems/arcs';

// City expansion (docs/CITY-EXPANSION-PLAN.md; Adorian).

function game(realm = 4): Game {
  const g = new Game(createInitialState(43, 0), 'test');
  g.createCharacter({ name: 'Builder', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.save = () => {};
  g.state.player.realm = realm;
  g.state.spiritStones = 1e30;
  return g;
}

function daosAt(g: Game, n: number, level: number) {
  for (const id of ALL_DAO_ORDER.slice(0, n)) g.state.daos[id].level = level;
}

describe('a town that becomes a world', () => {
  it('has a name for every level and five tiers', () => {
    expect(OWN_TOWN_NAMES.length).toBe(OWN_TOWN_MAX);
    expect(TOWN_TIERS.map((t) => t.id)).toEqual(['town', 'city', 'kingdom', 'empire', 'world']);
    expect(townTier(10).id).toBe('town');
    expect(townTier(11).id).toBe('city');
    expect(townTier(30).id).toBe('world');
  });

  it('a tier is gated by realm and Daos at its first level only', () => {
    const g = game(4);
    g.state.arcs.town = { level: 10, taxDay: 0 };
    expect(growTownBlocker(g.state)).toMatch(/city/);
    g.state.player.realm = 5;
    expect(growTownBlocker(g.state)).toMatch(/Dao at level 3/);
    daosAt(g, 1, 3);
    expect(growTownBlocker(g.state)).toBeNull();
    expect(g.growTown()).toBe(true);
    // Within the city, stones are all it takes, even with the Dao lost.
    daosAt(g, 1, 0);
    expect(growTownBlocker(g.state)).toBeNull();
    g.state.arcs.town = { level: 15, taxDay: 0 };
    expect(growTownBlocker(g.state)).toMatch(/kingdom/);
  });

  it('taxes grow by tier, and each tier reached adds its bonus', () => {
    const g = game(15);
    g.state.arcs.town = { level: 10, taxDay: 0 };
    const town = ownTownTaxPerDay(g.state) / 10;
    const before = computeTotals(g.state);
    g.state.arcs.town = { level: 26, taxDay: 0 };
    expect(ownTownTaxPerDay(g.state) / 26).toBeCloseTo(town * 2.5, 0);
    const after = computeTotals(g.state);
    expect(after.skillXpPct - before.skillXpPct).toBeCloseTo(5);
    expect(after.attackPct - before.attackPct).toBeCloseTo(5);
    expect(after.lootChancePct - before.lootChancePct).toBeCloseTo(10);
    expect(after.cultivationPct - before.cultivationPct).toBeCloseTo(10);
  });

  it('level thirty is the last', () => {
    const g = game(17);
    g.state.arcs.town = { level: OWN_TOWN_MAX, taxDay: 0 };
    expect(growTownBlocker(g.state)).toMatch(/world of your own/);
    expect(g.growTown()).toBe(false);
  });
});
