import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { costIds, haveForCost, payCost } from './systems/inventory';
import { canTemper } from './systems/physique';

// A cost in pills takes any grade alchemy made, lowest first (engine/systems/inventory.ts).

function newGame(): Game {
  const game = new Game(createInitialState(3, 0), 'test');
  game.createCharacter({
    name: 'Alchemist',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }, { element: 'earth', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'quan',
  });
  game.state.action = null;
  return game;
}

describe('paying a cost in pills', () => {
  it('a pill cost is answered by every grade of it, lowest first; anything else only by itself', () => {
    expect(costIds('body_tempering_pill')).toEqual(['body_tempering_pill_low', 'body_tempering_pill', 'body_tempering_pill_high', 'body_tempering_pill_peak', 'body_tempering_pill_heaven']);
    expect(costIds('iron_ore')).toEqual(['iron_ore']);
    // A cost that names a particular grade asks for that grade.
    expect(costIds('body_tempering_pill_high')).toEqual(['body_tempering_pill_high']);
  });

  it('counts every grade, and spends the lowest first so the best are kept', () => {
    const s = newGame().state;
    s.bank = { body_tempering_pill_low: 1, body_tempering_pill_high: 3, body_tempering_pill_peak: 2 };
    expect(haveForCost(s, 'body_tempering_pill')).toBe(6);
    expect(payCost(s, 'body_tempering_pill', 3)).toBe(true);
    expect(s.bank).toEqual({ body_tempering_pill_high: 1, body_tempering_pill_peak: 2 });
  });

  it('takes nothing when it cannot pay it all', () => {
    const s = newGame().state;
    s.bank = { body_tempering_pill_high: 2 };
    expect(payCost(s, 'body_tempering_pill', 3)).toBe(false);
    expect(s.bank).toEqual({ body_tempering_pill_high: 2 });
  });

  it('tempering the Iron Bone Body takes the High-Grade pills a furnace made', () => {
    const game = newGame();
    const s = game.state;
    s.player.realm = 1;
    s.physique.learned.push('ironBone');
    game.beginForging('ironBone');
    s.bank = { boar_tusk: 5, iron_ore: 10, body_tempering_pill_high: 5 };
    game.invalidate();
    s.player.hp = playerStats(s, game.mods()).maxHp;
    expect(canTemper(game).ok).toBe(true);
    game.temper();
    game.simulate(25, 0.5);
    expect(s.bank.body_tempering_pill_high).toBe(4);
  });

  it('every recipe that takes a pill takes any grade of it', () => {
    const withPills = Object.values(SKILL_ACTIONS).filter((a) => (a.inputs ?? []).some((i) => ITEMS[i.itemId]?.pill));
    for (const a of withPills) {
      for (const i of a.inputs!.filter((x) => ITEMS[x.itemId]?.pill && !ITEMS[x.itemId].baseId)) {
        expect(costIds(i.itemId).length, `${a.id} takes ${i.itemId}`).toBeGreaterThan(1);
      }
    }
  });
});
