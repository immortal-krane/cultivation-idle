import { describe, expect, it } from 'vitest';
import { FOUND_COST } from '../data/ownSect';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { monthlySectStones, tickOwnSect } from './systems/ownSect';

describe('My Sect monthly spirit stones', () => {
  it('the monthly total equals what one month actually pays', () => {
    const game = new Game(createInitialState(7, 0), 'test');
    game.createCharacter({
      name: 'Test',
      root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
      physique: null,
      luck: 50,
      manual: 'azureWoodScripture',
      path: 'jian',
    });
    game.state.player.realm = 4;
    game.state.spiritStones = FOUND_COST;
    game.foundOwnSect('Monthly Test', 'neutral', 'sword');
    const s = game.state.ownSect;
    s.halls = { treasureVault: 3 };
    s.disciples = [];
    s.submitted = ['azureCloudSect'];
    s.raidDays = -100000;
    s.gateOpen = false;
    s.reputation = 180;
    s.pending.stones = 0;
    s.pending.items = {};
    s.incomeDay = 100;
    game.state.time.worldSec = (100 + DAYS_PER_MONTH) * DAY_REAL_SEC + 10;

    const expected = monthlySectStones(game.state);
    expect(expected.total).toBeGreaterThan(0);
    expect(expected.parts.length).toBe(2);
    tickOwnSect(game, 0);
    expect(s.pending.stones).toBe(expected.total);
  });
});
