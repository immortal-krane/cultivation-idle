import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { createInitialState } from './state';
import { planRoute } from './systems/map';
import { saleRoute } from './systems/saleRoute';
import { recipeFor } from './systems/skills';
import { sellValue } from './systems/unions';
import { addItem } from './systems/inventory';

// The storage ring names the nearest market the player knows and the road there (the Foundations
// audit, 8 Dec 2026): only places they have been, never a sale from afar.

function game(regionId: string, visited: string[]): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 3;
  g.state.map.regionId = regionId;
  g.state.map.visited = visited;
  return g;
}

describe('sale route', () => {
  it('names the nearest known market and the road there', () => {
    const g = game('soulValley', ['azureFoothills', 'soulValley']);
    const r = saleRoute(g.state, 'frost_jade')!;
    expect(r.hereOpen).toBe(false);
    expect(r.each).toBe(ITEMS.frost_jade.sellPrice);
    expect(r.pedlarEach).toBe(Math.floor(ITEMS.frost_jade.sellPrice * 0.5));
    // Frostpeak is next door too, but never visited: it is not offered.
    expect(r.nearest?.town).toBe('Cloudrest Town');
    expect(r.nearest?.days).toBe(planRoute(g.state, 'azureFoothills')!.days);
    expect(r.nearest!.seconds).toBeGreaterThan(0);
  });

  it('offers nothing it does not know, and the market here when one is open', () => {
    expect(saleRoute(game('soulValley', ['soulValley']).state, 'frost_jade')!.nearest).toBeNull();
    const town = saleRoute(game('azureFoothills', ['azureFoothills']).state, 'frost_jade')!;
    expect(town.hereOpen).toBe(true);
    expect(town.nearest).toBeNull();
  });

  it('the ring and the market counter pay one price, the one the ring shows, hallmark included', () => {
    // A crafted item whose union has passed you: the ring showed the hallmark's share, but the
    // counter left it out.
    const id = Object.keys(ITEMS).find((i) => ITEMS[i].sellPrice >= 10 && !ITEMS[i].equip && recipeFor(i))!;
    const ring = game('azureFoothills', ['azureFoothills']);
    const counter = game('azureFoothills', ['azureFoothills']);
    for (const g of [ring, counter]) {
      (g.state.unions ??= {})[recipeFor(id)!.skill] = { joined: true, hallmark: true, passedYear: 0 };
      addItem(g.state, id, 2);
    }
    const shown = sellValue(ring.state, id);
    expect(shown).toBeGreaterThan(ITEMS[id].sellPrice);
    const before = ring.state.spiritStones;
    ring.sell(id, 2);
    expect(ring.state.spiritStones - before).toBe(shown * 2);
    const was = counter.state.spiritStones;
    counter.sellGoods(id, 2);
    expect(counter.state.spiritStones - was).toBe(shown * 2);
    expect(saleRoute(counter.state, id)!.each).toBe(shown);
  });
});
