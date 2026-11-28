import { describe, expect, it } from 'vitest';
import { gradedItemId } from '../data/items';
import { OPPORTUNITY_BY_ID } from '../data/opportunities';
import { Game } from './game';
import { createInitialState } from './state';
import { addItem, itemCount } from './systems/inventory';
import { rollLoot } from './systems/combat';
import { canAfford } from './systems/opportunities';
import { seclusionBlocker, wallBlocker } from './systems/seclusion';

// The Discord reports of 2026-11-25 to 2026-11-27.

function game(realm = 4): Game {
  const g = new Game(createInitialState(31, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  return g;
}

describe('Cornered takes a Fireball Talisman of any grade (Agralian)', () => {
  const choice = OPPORTUNITY_BY_ID.companionDanger.choices.find((c) => c.id === 'talisman')!;

  it('a Masterwork one answers where only a plain one did', () => {
    const g = game();
    expect(canAfford(g, choice, 4).ok).toBe(false);
    const fine = gradedItemId('fireball_talisman', 2);
    expect(fine).not.toBe('fireball_talisman');
    addItem(g.state, fine, 1);
    expect(canAfford(g, choice, 4).ok).toBe(true);
  });

  it('spends the plainest first, so the best are kept', () => {
    const g = game();
    const fine = gradedItemId('fireball_talisman', 2);
    addItem(g.state, fine, 1);
    addItem(g.state, 'fireball_talisman', 1);
    g.state.opportunities.inbox.push({ uid: 9001, id: 'companionDanger', realm: 4, foundAt: Date.now() } as (typeof g.state.opportunities.inbox)[number]);
    g.resolveOpportunity(9001, 'talisman');
    expect(itemCount(g.state, 'fireball_talisman')).toBe(0);
    expect(itemCount(g.state, fine)).toBe(1);
  });
});

describe('no door is sealed on the road (WhirlyKing)', () => {
  it('seclusion and the wall are refused while travelling, and allowed again on arriving', () => {
    const g = game(4);
    g.state.player.karma = 20;
    g.state.action = { type: 'meditate' };
    const before = seclusionBlocker(g.state, g, 'short');
    g.state.map.travellingTo = 'somewhere';
    g.state.map.arrivesOnDay = 1e9;
    expect(seclusionBlocker(g.state, g, 'short')).toMatch(/on the road/);
    expect(wallBlocker(g.state)).toMatch(/on the road/);
    g.state.map.travellingTo = null;
    expect(seclusionBlocker(g.state, g, 'short')).toBe(before);
    expect(wallBlocker(g.state)).toBeNull();
  });
});

describe('a rare drop is news once (Agralian)', () => {
  it('the first of its kind is a find worth keeping, and the ones after are repeating finds', () => {
    const g = game();
    const loot = [{ itemId: 'beast_core_2', chance: 0.05, min: 1, max: 1 }];
    g.state.log.length = 0;
    delete g.state.codex.items.beast_core_2;
    // Chance is rolled: keep rolling until two have dropped.
    for (let i = 0; i < 5000 && g.state.log.length < 2; i++) rollLoot(g, loot, 'The shaman');
    expect(g.state.log.map((e) => e.kind)).toEqual(['loot', 'find']);
    expect(g.state.log[0].text).toMatch(/The first you have held\.$/);
    expect(g.state.log[1].text).not.toMatch(/first/);
  });
});
