import { describe, expect, it } from 'vitest';
import { AUCTION_OPEN_DAYS, LOT_POOL } from '../data/auction';
import { DAY_REAL_SEC } from '../data/time';
import { newSimGame } from './balance/sim';
import { auctionBand, auctionClosesIn, auctionOpen, watchedLots } from './systems/auction';

// Watch for an item at auction (a review, 2026-11-18): only what a hall ever sells can be watched,
// and a watched lot on the open board is found, with how long the hall has left.

const lot = LOT_POOL.find((l) => l.kind === 'item')!;

function openBoard() {
  const game = newSimGame(3);
  const s = game.state;
  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  s.auction.openedDay = today;
  s.auction.lots = [{ uid: 1, kind: 'item', defId: lot.id, qty: lot.qty, bid: 100, leader: null, rivals: [], settled: false, outcome: null }];
  return s;
}

describe('watching for an item at auction', () => {
  it('is offered only for what a hall ever sells, with the realms it comes up in', () => {
    const band = auctionBand(lot.id)!;
    expect(band.minRealm).toBeLessThanOrEqual(lot.minRealm);
    expect(band.maxRealm).toBeGreaterThanOrEqual(lot.maxRealm);
    expect(auctionBand('no_such_item')).toBeNull();
  });

  it('finds a watched lot on the open board, and not one that is sold or not watched', () => {
    const s = openBoard();
    expect(auctionOpen(s)).toBe(true);
    expect(watchedLots(s, [lot.id]).map((l) => l.defId)).toEqual([lot.id]);
    expect(watchedLots(s, ['something_else'])).toEqual([]);
    expect(watchedLots(s, [])).toEqual([]);
    s.auction.lots[0].settled = true;
    expect(watchedLots(s, [lot.id])).toEqual([]);
  });

  it('says how long the hall has left, and nothing once it has shut', () => {
    const s = openBoard();
    const left = auctionClosesIn(s);
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThanOrEqual(AUCTION_OPEN_DAYS * DAY_REAL_SEC);
    s.time.worldSec += left + 1;
    expect(auctionClosesIn(s)).toBe(0);
    expect(watchedLots(s, [lot.id])).toEqual([]);
  });
});
