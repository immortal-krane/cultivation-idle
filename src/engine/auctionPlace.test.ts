import { describe, expect, it } from 'vitest';
import { AUCTION_OPEN_DAYS, HOUSE_TASTES, houseLikes, LOT_POOL } from '../data/auction';
import { ITEMS } from '../data/items';
import { SETTLEMENT_BY_ID } from '../data/settlements';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { auctionBlocker, nearestHall, tickAuction } from './systems/auction';

// Each auction hall leans to its own town's goods (XjoeCZ: every house sold the same lots), and the
// board is called in the hall nearest you when it opens.

function game(regionId: string, realm = 3): Game {
  const g = new Game(createInitialState(31, 0), 'test');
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
  return g;
}

/** Open a fresh board, as the calendar would. */
function openBoard(g: Game) {
  const a = g.state.auction;
  g.state.time.worldSec += (AUCTION_OPEN_DAYS + 1) * DAY_REAL_SEC;
  a.openedDay = -1;
  a.nextDay = 0;
  tickAuction(g);
}

/** The share of a hall's lots it likes, over many boards. */
function likedShare(regionId: string, houseId: string): number {
  const g = game(regionId);
  let liked = 0;
  let all = 0;
  for (let i = 0; i < 60; i++) {
    openBoard(g);
    for (const lot of g.state.auction.lots) {
      const def = LOT_POOL.find((l) => l.id === lot.defId)!;
      all++;
      if (houseLikes(houseId, def, ITEMS[def.id]?.category)) liked++;
    }
  }
  return liked / all;
}

describe('auction halls by place', () => {
  it('every hall in a town has a taste of its own', () => {
    for (const id of Object.keys(HOUSE_TASTES)) expect(SETTLEMENT_BY_ID[id]?.venues, id).toContain('auction');
  });

  it('the board is called in the hall you stand in, or the nearest', () => {
    expect(nearestHall(game('emberWastes').state)).toBe('cinderforge');
    expect(nearestHall(game('azureFoothills').state)).toBe('cloudrest');
    // Frostpeak has no hall; one is a road away.
    expect(nearestHall(game('frostpeak').state)).not.toBeNull();
  });

  it('a hall draws far more of what it likes than another hall would', () => {
    const forge = likedShare('emberWastes', 'cinderforge');
    const forgeElsewhere = likedShare('azureFoothills', 'cinderforge');
    expect(forge).toBeGreaterThan(forgeElsewhere * 1.5);
  });

  it('you bid in the hall that holds the board, and are told where it is from anywhere else', () => {
    const g = game('emberWastes');
    openBoard(g);
    expect(g.state.auction.townId).toBe('cinderforge');
    expect(auctionBlocker(g.state)).toBeNull();
    g.state.map.regionId = 'azureFoothills';
    expect(auctionBlocker(g.state)).toMatch(/Cinderforge/);
  });
});
