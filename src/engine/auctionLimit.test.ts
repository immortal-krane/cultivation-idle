import { describe, expect, it } from 'vitest';
import { AUCTION_OPEN_DAYS, minimumRaise, RIVAL_REACH, rivalLimit } from '../data/auction';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type AuctionLotState } from './state';
import { lotOpeningBid, passLot, placeBid, rivalLimitFor, tickAuction } from './systems/auction';

// A rival's limit on a lot is set by what the lot is worth to them: so many times their interest,
// times the opening bid, or their purse if that is less. It was worked out from the standing bid,
// which the player had just raised, so the limit rose with every bid, nobody dropped out until
// their purse was empty, and every lot sold for about a rival's whole purse whatever it was worth
// (audit AD-0068: a lot opening at 1,516 went for 217,088). scripts/auction-report.test.ts
// (`npm run auction`) plays the boards and writes the prices.

const DEEP = 1e15;
const SEATS = ['fatMerchant', 'veiledWoman', 'youngMaster', 'sectElder'];

function game(realm = 3, seed = 68): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Bidder',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.map.regionId = 'azureFoothills';
  g.state.spiritStones = DEEP;
  return g;
}

/** Open a fresh board, as the calendar would. */
function openBoard(g: Game): void {
  const a = g.state.auction;
  g.state.time.worldSec += (AUCTION_OPEN_DAYS + 1) * DAY_REAL_SEC;
  a.openedDay = -1;
  a.nextDay = 0;
  tickAuction(g);
}

/** A real lot off a fresh board, with the room replaced by the rivals a test wants in it. */
function stage(g: Game, rivals: { interest: number; purse?: number }[]): AuctionLotState {
  openBoard(g);
  const lot = g.state.auction.lots.find((l) => l.kind === 'item')!;
  lot.rivals = rivals.map((r, i) => ({ id: SEATS[i], purse: r.purse ?? DEEP, interest: r.interest, out: false }));
  return lot;
}

const least = (lot: AuctionLotState) => (lot.leader === null ? lot.bid : minimumRaise(lot.bid));

interface Played {
  /** What the player paid. */
  price: number;
  /** How many bids the player placed. */
  bids: number;
  /** The highest each rival bid, by seat (0 if they never did). */
  highest: number[];
  /** The player's bid each rival gave up at, by seat (null if they were never asked). */
  gaveUpAt: (number | null)[];
}

/** Bid the least allowed until the hammer falls. */
function playOut(g: Game, lot: AuctionLotState): Played {
  const spentBefore = g.state.auction.totalSpent;
  const highest = lot.rivals.map(() => 0);
  const gaveUpAt: (number | null)[] = lot.rivals.map(() => null);
  let bids = 0;
  while (!lot.settled && bids < 500) {
    const amount = least(lot);
    const wasOut = lot.rivals.map((r) => r.out);
    const r = placeBid(g, lot.uid, amount)!;
    bids++;
    // An accepted bid ends one of two ways: somebody raises, or the hammer falls for you.
    expect(r.won !== r.outbid, r.text).toBe(true);
    lot.rivals.forEach((rival, i) => {
      if (rival.out && !wasOut[i]) gaveUpAt[i] = amount;
      if (lot.leader === rival.id) highest[i] = Math.max(highest[i], lot.bid);
    });
  }
  expect(lot.settled).toBe(true);
  return { price: g.state.auction.totalSpent - spentBefore, bids, highest, gaveUpAt };
}

describe('what a lot is worth to a rival', () => {
  it('the opening bid can be worked out again at any point in the bidding', () => {
    for (const realm of [1, 4, 9, 17]) {
      const g = game(realm);
      for (let board = 0; board < 5; board++) {
        openBoard(g);
        for (const lot of g.state.auction.lots) {
          const opened = lot.bid;
          expect(lotOpeningBid(g.state, lot), `${lot.defId} at realm ${realm}`).toBe(opened);
          placeBid(g, lot.uid, opened * 3);
          expect(lotOpeningBid(g.state, lot), `${lot.defId} at realm ${realm}, after a bid`).toBe(opened);
        }
      }
    }
  });

  it('a rival never bids past their limit for the lot', () => {
    for (const realm of [1, 2, 3, 5, 8]) {
      const g = game(realm);
      for (let board = 0; board < 8; board++) {
        openBoard(g);
        for (const lot of g.state.auction.lots) {
          const opened = lot.bid;
          const limits = lot.rivals.map((r) => rivalLimit(opened, r.interest, r.purse));
          const played = playOut(g, lot);
          played.highest.forEach((bid, i) => expect(bid, `${lot.defId} at realm ${realm}, rival ${i}`).toBeLessThanOrEqual(limits[i]));
          // So the room is beaten one raise past its keenest bidder, and no later.
          expect(played.price).toBeLessThanOrEqual(Math.max(opened, minimumRaise(Math.max(...limits))));
        }
      }
    }
  });

  it('raising your own bid does not raise their limit', () => {
    const g = game();
    const lot = stage(g, [{ interest: 1 }]);
    const opened = lot.bid;
    const limit = Math.round(opened * RIVAL_REACH);
    expect(rivalLimitFor(g.state, lot, lot.rivals[0])).toBe(limit);

    // They answer the opening bid.
    expect(placeBid(g, lot.uid, opened)?.outbid).toBe(true);
    expect(rivalLimitFor(g.state, lot, lot.rivals[0])).toBe(limit);

    // A bid already past what they would pay: the limit is where it was, and they are out.
    const r = placeBid(g, lot.uid, limit * 4);
    expect(rivalLimitFor(g.state, lot, lot.rivals[0])).toBe(limit);
    expect(lot.rivals[0].out).toBe(true);
    expect(r?.won).toBe(true);
    expect(g.state.auction.lotsWon).toBe(1);
  });

  it('a rival answers a raise that is within their limit and lets one past it go', () => {
    const g = game();
    const lot = stage(g, [{ interest: 1 }]);
    const limit = rivalLimitFor(g.state, lot, lot.rivals[0]);

    // The largest bid whose answer is still inside the limit, then the first that is not.
    let within = lot.bid;
    while (minimumRaise(within + 1) <= limit) within++;
    expect(placeBid(g, lot.uid, within)?.outbid).toBe(true);
    expect(lot.bid).toBeLessThanOrEqual(limit);
    expect(lot.leader).toBe(SEATS[0]);

    const r = placeBid(g, lot.uid, minimumRaise(lot.bid));
    expect(r?.won).toBe(true);
  });

  it('a rival with low interest drops out early and one with high interest chases further', () => {
    const g = game();
    const lot = stage(g, [{ interest: 0.6 }, { interest: 2.2 }]);
    const opened = lot.bid;
    const played = playOut(g, lot);

    // Each gives up at the first bid whose answer would pass their own limit.
    const [low, high] = [0, 1].map((i) => Math.round(opened * lot.rivals[i].interest * RIVAL_REACH));
    expect(played.gaveUpAt[0]).not.toBeNull();
    expect(played.gaveUpAt[1]).not.toBeNull();
    expect(minimumRaise(played.gaveUpAt[0]!)).toBeGreaterThan(low);
    expect(minimumRaise(played.gaveUpAt[1]!)).toBeGreaterThan(high);
    expect(played.gaveUpAt[0]!).toBeLessThan(played.gaveUpAt[1]!);

    // The keen one set the price: within two raises of their limit, and nowhere near the purse.
    expect(played.price).toBeGreaterThan(high / 1.21);
    expect(played.price).toBeLessThanOrEqual(minimumRaise(high));
    expect(played.price).toBeLessThan(DEEP / 1000);
    expect(played.highest[1]).toBeGreaterThan(played.highest[0]);
  });

  it('a rival to whom the lot is worth no more than its opening bid never bids at all', () => {
    const g = game();
    // Whatever the reach is set to. At 2.2 the least interest the pool can roll (0.48: tenacity 0.8
    // on the lowest roll) falls just short of the first raise too, so a few rivals only watch.
    const lot = stage(g, [{ interest: 1 / RIVAL_REACH }]);
    const opened = lot.bid;
    expect(rivalLimitFor(g.state, lot, lot.rivals[0])).toBe(opened);
    expect(rivalLimitFor(g.state, lot, lot.rivals[0])).toBeLessThan(minimumRaise(opened));

    const r = placeBid(g, lot.uid, opened);
    expect(r?.won).toBe(true);
    expect(g.state.auction.totalSpent).toBe(opened);
  });

  it('the purse still caps everyone', () => {
    const g = game();
    const lot = stage(g, [{ interest: 2.4 }]);
    const opened = lot.bid;
    const purse = Math.round(opened * 1.5);
    lot.rivals[0].purse = purse;
    expect(rivalLimitFor(g.state, lot, lot.rivals[0])).toBe(purse);

    const played = playOut(g, lot);
    expect(played.highest[0]).toBeGreaterThan(0);
    expect(played.highest[0]).toBeLessThanOrEqual(purse);
    expect(minimumRaise(played.gaveUpAt[0]!)).toBeGreaterThan(purse);
    expect(played.price).toBeLessThanOrEqual(minimumRaise(purse));
  });

  it('a patient bidder pays a few times the opening bid at every realm, not a rival\'s purse', () => {
    // The keenest a rival can be: the highest tenacity (1.6) on the highest roll (1.5).
    const keenest = RIVAL_REACH * 1.6 * 1.5;
    for (const realm of [1, 3, 5, 8, 12, 17]) {
      const g = game(realm, 680 + realm);
      const ratios: number[] = [];
      for (let board = 0; board < 12; board++) {
        openBoard(g);
        for (const lot of g.state.auction.lots) {
          const opened = lot.bid;
          const played = playOut(g, lot);
          expect(played.price).toBeGreaterThanOrEqual(opened);
          // One raise past the keenest limit there can be (a little over, for whole stones).
          expect(played.price / opened, `${lot.defId} at realm ${realm}`).toBeLessThanOrEqual(keenest * 1.1 + 0.05);
          ratios.push(played.price / opened);
        }
      }
      ratios.sort((a, b) => a - b);
      const median = ratios[Math.floor(ratios.length / 2)];
      // Dearer than the opening bid, so there is a room to beat; and inside the keenest limit.
      expect(median, `realm ${realm}`).toBeGreaterThan(1.2);
      expect(median, `realm ${realm}`).toBeLessThan(keenest);
    }
  });

  it('a lot the house no longer lists still has a limit that no bid moves', () => {
    const g = game();
    const lot = stage(g, [{ interest: 1 }]);
    lot.defId = 'spirit_grass';
    lot.qty = 40;
    const opened = lotOpeningBid(g.state, lot);
    expect(opened).toBeGreaterThan(0);
    lot.bid = opened;

    placeBid(g, lot.uid, opened);
    placeBid(g, lot.uid, opened * 50);
    expect(lotOpeningBid(g.state, lot)).toBe(opened);
    expect(lot.settled).toBe(true);
  });
});

// One More Bid (Imprint Tree, stage 69): once a life, a lot you bid on and lost has a second seller.
describe('one more bid', () => {
  it('brings a second seller at the opening price, once a life, only for a lot you bid on', () => {
    const g = game();
    g.state.legacy.perks.oneMoreBid = 1;
    openBoard(g);
    const lot = g.state.auction.lots[0];
    lot.rivals = [{ id: SEATS[0], purse: DEEP, interest: 1000, out: false }];
    placeBid(g, lot.uid, lot.bid);
    passLot(g, lot.uid);
    const second = g.state.auction.lots.find((l) => l.second)!;
    expect(second.defId).toBe(lot.defId);
    expect(second.bid).toBe(lotOpeningBid(g.state, second));
    expect(placeBid(g, second.uid, second.bid)?.won).toBe(true);
    // Not a second time.
    const other = g.state.auction.lots.find((l) => !l.settled)!;
    other.rivals = [{ id: SEATS[1], purse: DEEP, interest: 1000, out: false }];
    placeBid(g, other.uid, other.bid);
    passLot(g, other.uid);
    expect(g.state.auction.lots.filter((l) => l.second)).toHaveLength(1);
  });
});
