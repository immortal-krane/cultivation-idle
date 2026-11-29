import { describe, expect, it } from 'vitest';
import { FOUND_COST } from '../data/ownSect';
import { PAVILION_FLOORS, pavilionUpgradeCost } from '../data/pavilion';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { misfortuneBonus, misfortuneSources } from './systems/luck';
import { tickOwnSect } from './systems/ownSect';

// The owner's four choices of 2026-11-29 (docs/PHASE3-PLAN-2026-11-29.md). The roots' new pace is in
// roots.test.ts, beside the old one.

function born(luck: number): Game {
  const game = new Game(createInitialState(11, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

describe('hardened by misfortune', () => {
  it('gives two fifths of a percent of cultivation for each point of luck under 50', () => {
    expect(misfortuneBonus(50)).toBe(0);
    expect(misfortuneBonus(49)).toBe(0.4);
    expect(misfortuneBonus(30)).toBe(8);
    expect(misfortuneBonus(10)).toBe(16);
    expect(misfortuneBonus(1)).toBe(19.6);
  });

  it('gives the lucky nothing, so high luck is never the worse for it', () => {
    for (const luck of [50, 51, 75, 100]) expect(misfortuneBonus(luck)).toBe(0);
    expect(misfortuneSources(born(80).state)).toEqual([]);
  });

  it('reaches cultivation speed, and by exactly its share', () => {
    const plain = born(50).mods().cultivationPct;
    const unlucky = born(30).mods().cultivationPct;
    expect(unlucky - plain).toBeCloseTo(8);
    expect(misfortuneSources(born(30).state)).toEqual([{ source: 'Hardened by misfortune', modifiers: [{ key: 'cultivationPct', value: 8 }] }]);
  });

  it('counts your own luck only: the day’s fortune does not take it away', () => {
    const game = born(30);
    game.state.daily.fortune = 40;
    game.invalidate();
    expect(misfortuneSources(game.state)[0].modifiers[0].value).toBe(8);
  });
});

describe('the Scripture Pavilion, a floor at a time', () => {
  it('costs 2.1 times the floor before', () => {
    const costs = Array.from({ length: PAVILION_FLOORS - 1 }, (_, i) => pavilionUpgradeCost(i + 1));
    expect(costs).toEqual([500, 1050, 2205, 4631, 9724, 20421, 42883, 90054]);
    expect(costs.reduce((a, b) => a + b, 0)).toBe(171468);
  });
});

function sect(): Game {
  const game = born(50);
  game.state.player.realm = 4;
  game.state.spiritStones = FOUND_COST;
  game.foundOwnSect('Tribute Test', 'neutral', 'sword');
  return game;
}

describe('what your sect earns, sent on by itself', () => {
  it('waits for Collect unless asked, as it always has', () => {
    const game = sect();
    expect(game.state.ownSect.autoCollect).toBe(false);
    game.state.ownSect.pending = { stones: 500, items: { spirit_grass: 3 } };
    const before = game.state.spiritStones;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.pending).toEqual({ stones: 500, items: { spirit_grass: 3 } });
    expect(game.state.spiritStones).toBe(before);
  });

  it('turned on, sends what is waiting at once and whatever comes after', () => {
    const game = sect();
    game.state.ownSect.pending = { stones: 500, items: { spirit_grass: 3 } };
    const stones = game.state.spiritStones;
    const grass = game.state.bank.spirit_grass ?? 0;
    game.setSectAutoCollect(true);
    expect(game.state.ownSect.pending).toEqual({ stones: 0, items: {} });
    expect(game.state.spiritStones).toBe(stones + 500);
    expect(game.state.bank.spirit_grass).toBe(grass + 3);

    game.state.ownSect.pending.stones = 120;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.pending.stones).toBe(0);
    expect(game.state.spiritStones).toBe(stones + 620);
  });

  it('turned off again, waits again', () => {
    const game = sect();
    game.setSectAutoCollect(true);
    game.setSectAutoCollect(false);
    game.state.ownSect.pending.stones = 75;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.pending.stones).toBe(75);
  });

  it('is off in a save from before it, with what was waiting untouched', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(141);
    const raw = JSON.parse(JSON.stringify(sect().state));
    raw.version = 140;
    delete raw.ownSect.autoCollect;
    raw.ownSect.pending = { stones: 900, items: { spirit_grass: 2 } };
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.ownSect.autoCollect).toBe(false);
    expect(up.ownSect.pending).toEqual({ stones: 900, items: { spirit_grass: 2 } });
  });
});
