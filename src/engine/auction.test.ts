import { describe, expect, it } from 'vitest';
import { AUCTION_INTERVAL_DAYS, CONSIGN_SLOTS, minimumRaise } from '../data/auction';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, SAVE_VERSION } from './state';
import { serialize, upgradeRaw } from './save';
import { auctionOpen, consign, consignBlocker, daysUntilAuction, tickAuction } from './systems/auction';

// The Auction House. See docs/SPEC.md (M10).

function newGame(seed = 5): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Bidder',
    root: {
      grade: 'human',
      elements: [
        { element: 'wood', purity: 50 },
        { element: 'fire', purity: 50 },
        { element: 'earth', purity: 50 },
      ],
    },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian',
  });
  game.state.player.realm = 2;
  game.state.spiritStones = 5_000_000;
  return game;
}

/** Move the world forward until the hall opens. */
function openHall(game: Game): void {
  tickAuction(game); // sets the first date
  game.state.time.worldSec += DAY_REAL_SEC * (AUCTION_INTERVAL_DAYS + 1);
  tickAuction(game);
}

describe('auction house', () => {
  it('opens on a schedule and is shut the rest of the time', () => {
    const game = newGame();
    tickAuction(game);
    expect(auctionOpen(game.state)).toBe(false);
    expect(daysUntilAuction(game.state)).toBeGreaterThan(0);

    openHall(game);
    expect(auctionOpen(game.state)).toBe(true);
    expect(game.state.auction.lots.length).toBeGreaterThan(0);
    expect(daysUntilAuction(game.state)).toBe(0);
  });

  it('a board holds no duplicate lots', () => {
    const game = newGame();
    openHall(game);
    const ids = game.state.auction.lots.map((l) => l.defId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a bid below the standing bid is refused, and costs nothing', () => {
    const game = newGame();
    openHall(game);
    const lot = game.state.auction.lots[0];
    const before = game.state.spiritStones;

    const r = game.bidOnLot(lot.uid, Math.floor(lot.bid / 2));
    expect(r?.won).toBe(false);
    expect(game.state.spiritStones).toBe(before);
  });

  it('a bid is whole stones, and a bid that is not a number is refused', () => {
    const game = newGame();
    openHall(game);
    const lot = game.state.auction.lots[0];
    expect(game.bidOnLot(lot.uid, Number.NaN)?.won).toBe(false);
    expect(Number.isFinite(game.state.auction.lots[0].bid)).toBe(true);
    game.bidOnLot(lot.uid, lot.bid + 0.5);
    for (const l of game.state.auction.lots) expect(Number.isInteger(l.bid)).toBe(true);
  });

  it('being outbid costs nothing: you only pay when the hammer falls', () => {
    const game = newGame();
    openHall(game);
    const lot = game.state.auction.lots[0];
    const before = game.state.spiritStones;

    game.bidOnLot(lot.uid, lot.bid);
    // Whether a rival answered or not, no stones move until the lot settles.
    const after = game.state.auction.lots.find((l) => l.uid === lot.uid)!;
    if (!after.settled) expect(game.state.spiritStones).toBe(before);
  });

  it('outbidding everyone wins the lot and takes the stones exactly once', () => {
    const game = newGame();
    openHall(game);
    const lot = game.state.auction.lots[0];
    const before = game.state.spiritStones;

    // Keep raising until every rival drops out.
    let guard = 0;
    while (guard++ < 60) {
      const current = game.state.auction.lots.find((l) => l.uid === lot.uid);
      if (!current || current.settled) break;
      game.bidOnLot(current.uid, minimumRaise(current.bid));
    }

    const settled = game.state.auction.lots.find((l) => l.uid === lot.uid)!;
    expect(settled.settled).toBe(true);
    expect(settled.outcome).toBeTruthy();
    expect(game.state.spiritStones).toBeLessThan(before);
    expect(game.state.auction.lotsWon).toBe(1);
    // Winning is remembered, which is what later draws attention.
    expect(game.state.auction.renown).toBeGreaterThan(0);
  });

  it('letting a lot go settles it without charging you', () => {
    const game = newGame();
    openHall(game);
    const lot = game.state.auction.lots[0];
    const before = game.state.spiritStones;

    game.passOnLot(lot.uid);
    const settled = game.state.auction.lots.find((l) => l.uid === lot.uid)!;
    expect(settled.settled).toBe(true);
    expect(game.state.spiritStones).toBe(before);
    expect(game.state.auction.lotsWon).toBe(0);
  });

  it('a closed hall takes no bids', () => {
    const game = newGame();
    openHall(game);
    const lot = game.state.auction.lots[0];
    game.state.time.worldSec += DAY_REAL_SEC * 2;

    const r = game.bidOnLot(lot.uid, lot.bid * 10);
    expect(r?.won).toBe(false);
    expect(game.state.auction.lotsWon).toBe(0);
  });

  it('an unfinished board is cleared away before the next one opens', () => {
    const game = newGame();
    openHall(game);
    expect(game.state.auction.lots.some((l) => !l.settled)).toBe(true);

    game.state.time.worldSec += DAY_REAL_SEC * (AUCTION_INTERVAL_DAYS + 1);
    tickAuction(game);
    // A fresh board, none of it left over.
    expect(game.state.auction.lots.every((l) => !l.settled)).toBe(true);
    expect(game.state.auction.number).toBe(2);
  });

  it('consignment takes the goods now and pays at the next auction', () => {
    const game = newGame();
    tickAuction(game);
    game.state.bank.spirit_grass = 100;

    expect(consign(game, 'spirit_grass', 40)).toBe(true);
    expect(game.state.bank.spirit_grass).toBe(60);
    expect(game.state.auction.consignments).toHaveLength(1);
    const owed = game.state.auction.consignments[0].payout;
    expect(owed).toBeGreaterThan(0);

    const before = game.state.spiritStones;
    game.state.time.worldSec += DAY_REAL_SEC * (AUCTION_INTERVAL_DAYS + 1);
    tickAuction(game);
    expect(game.state.spiritStones).toBe(before + owed);
    expect(game.state.auction.consignments).toHaveLength(0);
  });

  it('consignment beats a shop, and refuses what you do not have', () => {
    const game = newGame();
    game.state.bank.spirit_grass = 5;
    expect(consignBlocker(game.state, 'spirit_grass', 50)).toMatch(/only have/);
    expect(consignBlocker(game.state, 'spirit_grass', 5)).toBeNull();

    // Four slots, and no more.
    game.state.bank.spirit_grass = 100;
    for (let i = 0; i < CONSIGN_SLOTS; i++) consign(game, 'spirit_grass', 1);
    expect(consignBlocker(game.state, 'spirit_grass', 1)).toMatch(/no more/);
  });

  it('an older save gains an auction without owing a backlog of them', () => {
    const game = newGame();
    const raw = JSON.parse(serialize(game.state));
    delete raw.auction;
    raw.version = 12;

    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.auction.number).toBe(0);
    expect(loaded.auction.nextDay).toBe(-1);

    const g2 = new Game(loaded, 'test');
    g2.state.time.worldSec = DAY_REAL_SEC * 9000;
    tickAuction(g2);
    // The clock starts now, rather than opening a thousand auctions at once.
    expect(g2.state.auction.number).toBe(0);
    expect(g2.state.auction.nextDay).toBeGreaterThan(0);
  });
});
