import { describe, expect, it } from 'vitest';
import { BANQUET_EVERY_DAYS, BANQUET_LOYALTY, DISBAND_WAIT_DAYS, FOUND_COST } from '../data/ownSect';
import { VEINS } from '../data/veins';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type DiscipleState } from './state';
import { banquetBlocker, banquetCost, foundBlocker } from './systems/ownSect';

// Players' asks (2026-10-19): a banquet to raise loyalty, and disbanding a sect at the owner's price.

function disciple(uid: number, over: Partial<DiscipleState> = {}): DiscipleState {
  return { uid, name: `Disciple ${uid}`, gender: 'female', grade: 'human', realm: 2, progress: 0, loyalty: 50, duty: 'gathering', joinedAt: 0, trait: 'quiet', story: [], away: null, bond: null, ...over };
}

function sect(): Game {
  const game = new Game(createInitialState(9, 0), 'test');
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
  game.foundOwnSect('Feast Test', 'neutral', 'sword');
  game.state.ownSect.halls = { discipleHall: 3, treasureVault: 2 };
  game.state.ownSect.disciples = [disciple(1), disciple(2, { away: { kind: 'leave', regionId: null, untilDay: 999 } })];
  game.state.ownSect.nextDiscipleUid = 3;
  game.state.time.worldSec = 100 * DAY_REAL_SEC + 10;
  return game;
}

describe('a banquet', () => {
  it('buys loyalty for everyone at home, once in ten days', () => {
    const g = sect();
    g.state.spiritStones = banquetCost(g.state) * 3;
    const before = g.state.spiritStones;
    expect(g.holdBanquet()).toBe(true);
    expect(g.state.spiritStones).toBe(before - banquetCost(g.state));
    expect(g.state.ownSect.disciples.map((d) => d.loyalty)).toEqual([50 + BANQUET_LOYALTY, 50]);
    expect(banquetBlocker(g.state)).toMatch(/Again in/);
    g.state.time.worldSec += BANQUET_EVERY_DAYS * DAY_REAL_SEC;
    expect(banquetBlocker(g.state)).toBeNull();
  });
});

describe('disbanding a sect', () => {
  it('collects what was waiting, loses the rest, gives back the veins, and waits a season', () => {
    const g = sect();
    g.state.ownSect.pending.stones = 777;
    g.state.veins.held[VEINS[0].id] = 'you';
    g.state.ownSect.relations.bloodMoon = { regard: -40, pact: 'war', giftDay: -1, strikeDay: -1, wins: 1 };
    const stones = g.state.spiritStones;
    expect(g.disbandSect()).toBe(true);
    expect(g.state.ownSect.founded).toBe(false);
    expect(g.state.ownSect.disciples).toEqual([]);
    expect(g.state.ownSect.halls).toEqual({});
    expect(g.state.spiritStones).toBe(stones + 777);
    expect(g.state.veins.held[VEINS[0].id]).toBe(VEINS[0].heldBy);
    expect(g.state.ownSect.relations.bloodMoon.pact).toBeNull();
    expect(g.state.ownSect.relations.bloodMoon.regard).toBe(-40);
    g.state.spiritStones = FOUND_COST;
    expect(foundBlocker(g.state)).toMatch(/more days/);
    g.state.time.worldSec += DISBAND_WAIT_DAYS * DAY_REAL_SEC;
    expect(foundBlocker(g.state)).toBeNull();
    expect(g.state.ownSect.nextDiscipleUid).toBe(3);
  });
});

describe('save migration to version 58', () => {
  it('a version 57 save has held no banquet and disbanded nothing', () => {
    const g = sect();
    const raw = JSON.parse(serialize(g.state));
    delete raw.ownSect.banquetDay;
    delete raw.ownSect.disbandedDay;
    raw.version = 57;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.ownSect.banquetDay).toBe(-1);
    expect(loaded.ownSect.disbandedDay).toBe(-1);
  });
});
