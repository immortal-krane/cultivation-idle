import { describe, expect, it } from 'vitest';
import { AUCTION_OPEN_DAYS } from '../data/auction';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { tickAuction } from './systems/auction';

// A lead held to the close is paid in full, or not at all: the hall used to take whatever stones
// were left, so a player could lead lots on stones they then spent and win each for less.

function game(): Game {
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
  g.state.player.realm = 3;
  g.state.map.regionId = 'emberWastes';
  const a = g.state.auction;
  g.state.time.worldSec += (AUCTION_OPEN_DAYS + 1) * DAY_REAL_SEC;
  a.openedDay = -1;
  a.nextDay = 0;
  tickAuction(g);
  return g;
}

/** Let the hall close, settling every lot still standing. */
function close(g: Game) {
  g.state.time.worldSec += (AUCTION_OPEN_DAYS + 1) * DAY_REAL_SEC;
  g.state.auction.nextDay = Number.MAX_SAFE_INTEGER;
  tickAuction(g);
}

describe('a lead the player cannot pay at the close', () => {
  it('is lost, not sold for the stones left', () => {
    const g = game();
    const lot = g.state.auction.lots[0];
    lot.bid = 5000;
    lot.leader = 'you';
    lot.youBid = true;
    g.state.spiritStones = 100;
    const won = g.state.auction.lotsWon;
    close(g);
    expect(g.state.spiritStones).toBe(100);
    expect(g.state.auction.lotsWon).toBe(won);
  });

  it('a lead the player can pay is paid in full', () => {
    const g = game();
    const lot = g.state.auction.lots[0];
    lot.bid = 500;
    lot.leader = 'you';
    lot.youBid = true;
    g.state.spiritStones = 2000;
    close(g);
    expect(g.state.spiritStones).toBe(1500);
    expect(g.state.auction.lotsWon).toBe(1);
  });
});
