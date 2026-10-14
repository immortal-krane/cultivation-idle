import { describe, expect, it } from 'vitest';
import { HERB_GARDEN_YIELD_PCT } from '../data/abode';
import { CROP_BY_ID } from '../data/farming';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { createInitialState } from './state';
import { itemCount } from './systems/inventory';
import { junkForSale, PEDLAR_SHARE, pedlarPays } from './systems/settlement';

// What players asked for on the Discord: junk sold from the ring, and farming worth the wait.

function game(): Game {
  const g = new Game(createInitialState(8, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return g;
}

describe('a pedlar for your junk', () => {
  it('takes it from the ring anywhere, for half what a market pays', () => {
    const g = game();
    const id = Object.keys(ITEMS).find((k) => ITEMS[k].category === 'ore' && ITEMS[k].sellPrice >= 4)!;
    g.state.bank[id] = 10;
    g.toggleJunk(id);
    const market = junkForSale(g.state).reduce((sum, j) => sum + j.paid, 0);
    expect(pedlarPays(g.state)).toBe(Math.floor(market * PEDLAR_SHARE));
    const before = g.state.spiritStones;
    expect(g.sellJunkToPedlar()).toBe(Math.floor(market * PEDLAR_SHARE));
    expect(g.state.spiritStones - before).toBe(Math.floor(market * PEDLAR_SHARE));
    expect(itemCount(g.state, id)).toBe(0);
  });

  it('sells nothing that is not marked as junk', () => {
    const g = game();
    const id = Object.keys(ITEMS).find((k) => ITEMS[k].category === 'ore' && ITEMS[k].sellPrice > 0)!;
    g.state.bank[id] = 10;
    expect(g.sellJunkToPedlar()).toBe(0);
    expect(itemCount(g.state, id)).toBe(10);
  });
});

describe('a harvest worth the wait', () => {
  function harvestOnce(g: Game): number {
    const crop = CROP_BY_ID.spiritGrass;
    g.state.bank[crop.seed] = 5;
    g.state.farming.auto = false;
    const before = itemCount(g.state, crop.harvest);
    g.plant(0, crop.id);
    g.state.farming.plots[0].growthSec = 1e9;
    g.harvest(0);
    return itemCount(g.state, crop.harvest) - before;
  }

  it('gives about twice what it did', () => {
    expect(CROP_BY_ID.flameLily.yield[0]).toBeGreaterThanOrEqual(6);
    expect(CROP_BY_ID.tribulationLotus.yield[0]).toBeGreaterThanOrEqual(4);
  });

  it('grows bigger with every level of the Herb Garden', () => {
    let plain = 0;
    let tended = 0;
    for (let i = 0; i < 40; i++) plain += harvestOnce(game());
    for (let i = 0; i < 40; i++) {
      const g = game();
      g.state.abode.rooms.herbGarden = 5;
      g.invalidate();
      tended += harvestOnce(g);
    }
    expect(tended / plain).toBeGreaterThan(1 + (HERB_GARDEN_YIELD_PCT * 5) / 100 - 0.25);
  });
});
