import {
  AUCTION_INTERVAL_DAYS,
  AUCTION_OPEN_DAYS,
  BIDDERS,
  bidderPurse,
  consignmentValue,
  CONSIGN_SLOTS,
  LOT_POOL,
  LOTS_PER_AUCTION,
  minimumRaise,
  renownForWin,
  rivalLimit,
  treasureOpeningBid,
  HOUSE_LEAN,
  houseLikes,
  type LotDef,
} from '../../data/auction';
import { impNow, impOf } from './imprints';
import { abilityValue, atUnity } from './daoAbilities';
import { ITEMS } from '../../data/items';
import { DAY_REAL_SEC } from '../../data/time';
import { TREASURE_BY_ID } from '../../data/treasures';
import { chance, nextFloat, randInt } from '../rng';
import { addStat, type AuctionLotState, type GameContext, type GameState, earnStones, spendStones } from '../state';
import { awareness } from './sense';
import { playerDuelStats, playerProgress, statsAtProgress } from './rivals';
import { simulateFight } from './quickFight';
import { addItem, itemCount, removeItem } from './inventory';
import { partingBlocker } from './natal';
import { SETTLEMENT_BY_ID, SETTLEMENTS } from '../../data/settlements';
import { currentRegionId, roadsBetween } from './map';
import { here, tradeBlocker } from './settlement';
import { grantTreasure } from './treasures';
import { noteMissed } from './seclusion';
import { readyThisLife, spendThisLife } from './carryRecords';
import { amount, amount as stones } from '../numText';

// The Auction House. See docs/SPEC.md (M10).

/**
 * The hall stands in a town. It always did in the fiction; it simply had no geography before
 * settlements existed, so it followed you into the swamp. Now it does not: the schedule still runs
 * wherever you are, and the board still settles without you, but bidding means being there.
 */
export function auctionBlocker(state: GameState): string | null {
  const town = state.auction.townId;
  if (town && here(state)?.id !== town) return `This board is called in ${SETTLEMENT_BY_ID[town]?.name ?? 'another town'}.`;
  return tradeBlocker(state, 'auction');
}

/**
 * The hall that holds the next board: the one you are standing in, or the nearest by road, so
 * choosing where to wait for an auction is choosing what it sells (data/auction.ts, HOUSE_TASTES).
 */
export function nearestHall(state: GameState): string | null {
  const standing = here(state);
  if (standing?.venues.includes('auction')) return standing.id;
  const from = currentRegionId(state);
  let best: string | null = null;
  let bestRoads = Infinity;
  for (const t of SETTLEMENTS) {
    if (!t.venues.includes('auction')) continue;
    const roads = roadsBetween(from, t.regionId);
    if (roads < bestRoads) {
      bestRoads = roads;
      best = t.id;
    }
  }
  return best;
}

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export function auctionOpen(state: GameState): boolean {
  const a = state.auction;
  if (a.openedDay < 0) return false;
  return dayIndex(state) < a.openedDay + AUCTION_OPEN_DAYS;
}

/** In-game days until the hall opens again. Zero while it is open. */
export function daysUntilAuction(state: GameState): number {
  if (auctionOpen(state)) return 0;
  return Math.max(0, state.auction.nextDay - dayIndex(state));
}

/**
 * The realms an item can come up at auction in, widest band across its lots, or null if no hall ever
 * sells it: what the Codex's "Watch for it at auction" is offered on (a review, 2026-11-18).
 */
export function auctionBand(itemId: string): { minRealm: number; maxRealm: number } | null {
  const lots = LOT_POOL.filter((l) => l.kind === 'item' && l.id === itemId);
  if (!lots.length) return null;
  return { minRealm: Math.min(...lots.map((l) => l.minRealm)), maxRealm: Math.max(...lots.map((l) => l.maxRealm)) };
}

/** Lots you are watching for that stand on the open board, unsold. Empty while the hall is shut. */
export function watchedLots(state: GameState, watching: readonly string[]): AuctionLotState[] {
  if (!watching.length || !auctionOpen(state)) return [];
  return state.auction.lots.filter((l) => !l.settled && l.kind === 'item' && watching.includes(l.defId));
}

/** Seconds until the open hall closes (it closes at the end of its day), or 0 while it is shut. */
export function auctionClosesIn(state: GameState): number {
  if (!auctionOpen(state)) return 0;
  return Math.max(0, (state.auction.openedDay + AUCTION_OPEN_DAYS) * DAY_REAL_SEC - state.time.worldSec);
}

function eligibleLots(realm: number): LotDef[] {
  return LOT_POOL.filter((l) => realm >= l.minRealm && realm <= l.maxRealm);
}

function openingBid(state: GameState, def: LotDef): number {
  if (def.kind === 'treasure') {
    const t = TREASURE_BY_ID[def.id];
    return treasureOpeningBid(t?.potency ?? 20, state.player.realm);
  }
  const price = ITEMS[def.id]?.sellPrice ?? 10;
  // Dearer the further into its band you are, not the further into the game: a late band's goods
  // are already priced for their realm, and counting every realm from the first again made an
  // immortal's lot cost a hundred times what it was worth.
  const into = Math.max(0, state.player.realm - def.minRealm);
  return Math.max(50, Math.round(price * def.qty * def.openMult * Math.pow(1.35, into)));
}

function buildLot(state: GameState, def: LotDef, uid: number): AuctionLotState {
  const rng = state.rng;
  // Two to four bidders take an interest in any given lot.
  const count = randInt(rng, 2, 4);
  const pool = [...BIDDERS];
  const rivals: AuctionLotState['rivals'] = [];
  for (let i = 0; i < count && pool.length; i++) {
    const b = pool.splice(randInt(rng, 0, pool.length - 1), 1)[0];
    rivals.push({
      id: b.id,
      purse: bidderPurse(b, state.player.realm, nextFloat(rng)),
      // Tenacity times a private roll: the player cannot read this, only probe it.
      // What Wanting Makes: they want it less.
      interest: b.tenacity * (0.6 + nextFloat(rng) * 0.9) * (1 - abilityValue(state, 'desire') / 100),
      out: false,
    });
  }
  // The Coveted: one of them thinks better of it.
  if (atUnity(state, 'desire') && rivals.length > 1) rivals[0].out = true;
  return {
    uid,
    kind: def.kind,
    defId: def.id,
    qty: def.qty,
    bid: openingBid(state, def),
    leader: null,
    rivals,
    settled: false,
    outcome: null,
  };
}

/** Open a new board. Any consignment from a previous auction pays out here. */
function openAuction(ctx: GameContext): void {
  const s = ctx.state;
  const a = s.auction;
  a.number++;
  a.openedDay = dayIndex(s);
  a.nextDay = a.openedDay + AUCTION_INTERVAL_DAYS;
  a.lots = [];
  a.townId = nearestHall(s);

  const pool = eligibleLots(s.player.realm);
  const weight = (l: LotDef) => l.weight * (houseLikes(a.townId, l, ITEMS[l.id]?.category) ? HOUSE_LEAN : 1);
  const used = new Set<string>();
  for (let i = 0; i < LOTS_PER_AUCTION && pool.length; i++) {
    // Weighted draw, without repeating a lot on the same board.
    const open = pool.filter((l) => !used.has(l.id));
    if (!open.length) break;
    const total = open.reduce((sum, l) => sum + weight(l), 0);
    let n = nextFloat(s.rng) * total;
    let pick = open[open.length - 1];
    for (const l of open) {
      n -= weight(l);
      if (n <= 0) {
        pick = l;
        break;
      }
    }
    used.add(pick.id);
    a.lots.push(buildLot(s, pick, a.nextLotUid++));
  }

  // One More Bid: the lot the second seller held for you is on the board again, at the price they named.
  const held = impNow(s).reserve;
  if (held) {
    delete impOf(s).reserve;
    a.lots.push({ uid: a.nextLotUid++, kind: held.kind, defId: held.lot, qty: held.qty, bid: held.price, leader: null, rivals: [], settled: false, outcome: null, second: true, reserved: true });
    ctx.log(`🔨 The second seller kept their word: ${held.qty > 1 ? `${held.qty}× ` : ''}${held.kind === 'treasure' ? (TREASURE_BY_ID[held.lot]?.name ?? held.lot) : (ITEMS[held.lot]?.name ?? held.lot)} waits on the board at ${amount(held.price)}.`, 'loot');
  }

  // Anything consigned for an earlier auction is paid now.
  const due = a.consignments.filter((c) => c.readyAt <= a.number);
  if (due.length) {
    const total = due.reduce((sum, c) => sum + c.payout, 0);
    earnStones(s, total, 'Auctions');
    a.consignments = a.consignments.filter((c) => c.readyAt > a.number);
    ctx.log(`💰 The auction house settles your consignments: ${amount(total)} spirit stones.`, 'loot');
  }

  noteMissed(s, `Auction ${a.number} opened and closed without you.`);
  const hall = a.townId ? SETTLEMENT_BY_ID[a.townId]?.name : null;
  ctx.log(`🔔 The auction house${hall ? ` in ${hall}` : ''} has opened. It closes at the end of the day.`, 'info');
  ctx.invalidate();
}

/** Called from the tick. The hall runs on the in-game calendar, so it opens while you are away too. */
export function tickAuction(ctx: GameContext): void {
  const s = ctx.state;
  const a = s.auction;
  const today = dayIndex(s);

  // A save from before the auction existed starts its clock now rather than owing a century.
  if (a.nextDay < 0) {
    a.nextDay = today + AUCTION_INTERVAL_DAYS;
    return;
  }
  if (auctionOpen(s)) return;

  // The board is stale: settle anything the player left unfinished before opening a new one.
  if (a.lots.length && a.openedDay >= 0 && today >= a.openedDay + AUCTION_OPEN_DAYS) {
    for (const lot of a.lots) if (!lot.settled) settleLot(ctx, lot, false, true);
    a.lots = [];
    ctx.invalidate();
  }

  if (today >= a.nextDay) openAuction(ctx);
}

/**
 * What a lot opened at. The board keeps only the standing bid, so this is worked out again from the
 * lot's own entry, which gives the same number for as long as you are in the realm the board was
 * drawn at. Break through while it is open and the room prices everything for the cultivator you
 * have become, as the next board would. A lot the house no longer lists is priced at its plain worth.
 */
export function lotOpeningBid(state: GameState, lot: AuctionLotState): number {
  const def = LOT_POOL.find((l) => l.kind === lot.kind && l.id === lot.defId);
  return openingBid(state, def ?? { kind: lot.kind, id: lot.defId, qty: lot.qty, minRealm: state.player.realm, maxRealm: state.player.realm, openMult: 1, weight: 0 });
}

/** The highest a given rival is willing to go on this lot: fixed when the lot opens, whatever is bid after. */
export function rivalLimitFor(state: GameState, lot: AuctionLotState, rival: AuctionLotState['rivals'][number]): number {
  return rivalLimit(lotOpeningBid(state, lot), rival.interest, rival.purse);
}

export interface BidResult {
  text: string;
  won: boolean;
  outbid: boolean;
}

/**
 * Place a bid. Rivals answer immediately, so every raise is a real decision: you learn what they
 * are willing to pay only by making them pay it.
 */
export function placeBid(ctx: GameContext, uid: number, amount: number): BidResult | null {
  const s = ctx.state;
  const lot = s.auction.lots.find((l) => l.uid === uid);
  if (!lot || lot.settled) return null;
  if (!auctionOpen(s)) return { text: 'The hall has closed.', won: false, outbid: false };
  const away = auctionBlocker(s);
  if (away) return { text: away, won: false, outbid: false };

  const floor = lot.leader === null ? lot.bid : minimumRaise(lot.bid);
  // Whole stones only, and never a number that is not one (the bid box can send 100.5).
  amount = Math.floor(amount);
  if (!Number.isFinite(amount) || amount < floor) return { text: `The auctioneer ignores you. The bid stands at ${stones(lot.bid)}.`, won: false, outbid: false };
  if (amount > s.spiritStones) return { text: 'You do not have that many spirit stones.', won: false, outbid: false };

  lot.bid = amount;
  lot.leader = 'you';
  lot.youBid = true;

  // The first rival still in the room answers, if the raise is within what the lot is worth to them.
  const counter = minimumRaise(amount);
  for (const r of lot.rivals) {
    if (r.out) continue;
    if (counter <= rivalLimitFor(s, lot, r)) {
      lot.bid = counter;
      lot.leader = r.id;
      ctx.invalidate();
      return { text: `${bidderName(r.id)} raises to ${stones(counter)}.`, won: false, outbid: true };
    }
    // They have reached their limit and stop chasing this lot.
    r.out = true;
  }

  // Nobody answered, which means nobody is left in the room for it: the hammer falls for you.
  settleLot(ctx, lot, true);
  return { text: lot.outcome ?? 'Yours.', won: true, outbid: false };
}

export function bidderName(id: string): string {
  if (id === 'you') return 'You';
  return BIDDERS.find((b) => b.id === id)?.name ?? 'Someone';
}

/** Stop chasing a lot. The standing bidder takes it. */
export function passLot(ctx: GameContext, uid: number): string | null {
  const s = ctx.state;
  if (auctionBlocker(s)) return null;
  const lot = s.auction.lots.find((l) => l.uid === uid);
  if (!lot || lot.settled) return null;
  settleLot(ctx, lot, false);
  return lot.outcome;
}

function lotName(lot: AuctionLotState): string {
  if (lot.kind === 'treasure') return TREASURE_BY_ID[lot.defId]?.name ?? lot.defId;
  const item = ITEMS[lot.defId];
  return `${lot.qty > 1 ? `${lot.qty}× ` : ''}${item?.name ?? lot.defId}`;
}

function settleLot(ctx: GameContext, lot: AuctionLotState, forceWin: boolean, closing = false): void {
  const s = ctx.state;
  lot.settled = true;
  const playerWins = forceWin || lot.leader === 'you';

  if (!playerWins) {
    // One More Bid (Imprint Tree): the second seller's lot, left unbought, is held for your next visit.
    if (closing && lot.second && !lot.youBid && !lot.reserved) {
      impOf(s).reserve = { kind: lot.kind, lot: lot.defId, qty: lot.qty, price: lot.bid };
      lot.outcome = `The second seller holds ${lotName(lot)} for you at ${amount(lot.bid)}, until the hall opens again.`;
      ctx.invalidate();
      return;
    }
    lot.outcome = lot.leader
      ? `${bidderName(lot.leader)} takes ${lotName(lot)} for ${amount(lot.bid)}.`
      : `${lotName(lot)} goes unsold.`;
    // One More Bid (Imprint Tree): once a life, a lot you bid on and lost has a second seller.
    if (lot.youBid && lot.leader && !lot.second && auctionOpen(s) && readyThisLife(s, 'oneMoreBid')) {
      spendThisLife(s, 'oneMoreBid');
      const uid = Math.max(0, ...s.auction.lots.map((l) => l.uid)) + 1;
      const again: AuctionLotState = { uid, kind: lot.kind, defId: lot.defId, qty: lot.qty, bid: 0, leader: null, rivals: [], settled: false, outcome: null, second: true };
      again.bid = lotOpeningBid(s, again);
      s.auction.lots.push(again);
      ctx.log(`🔨 A second seller steps up: ${lotName(again)}, at its opening price of ${amount(again.bid)}, and nobody else is bidding.`, 'loot');
    }
    ctx.invalidate();
    return;
  }

  // A lead held to the close is paid in full or not at all. The hall used to take whatever stones
  // were left, so a lead on stones since spent won the lot for less than the bid.
  if (!forceWin && s.spiritStones < lot.bid) {
    const opening = lotOpeningBid(s, lot);
    let best: { id: string; limit: number } | null = null;
    for (const r of lot.rivals) {
      const limit = rivalLimitFor(s, lot, r);
      if (limit >= opening && (!best || limit > best.limit)) best = { id: r.id, limit };
    }
    const owed = lot.bid;
    if (best) {
      lot.leader = best.id;
      lot.bid = Math.min(best.limit, owed);
    } else lot.leader = null;
    lot.outcome = best
      ? `You could not pay ${amount(owed)}; ${bidderName(best.id)} takes ${lotName(lot)} for ${amount(lot.bid)}.`
      : `You could not pay ${amount(owed)}; ${lotName(lot)} goes unsold.`;
    ctx.log(`🔨 ${lot.outcome}`, 'warning');
    ctx.invalidate();
    return;
  }

  // Paying happens at the hammer, not at every raise, so an outbid costs you nothing.
  const price = lot.bid;
  spendStones(s, price, 'Auctions');
  s.auction.totalSpent += price;
  s.auction.lotsWon++;
  s.auction.renown += renownForWin(price, s.player.realm);

  if (lot.kind === 'treasure') {
    grantTreasure(ctx, lot.defId, s.lastUpdate);
  } else {
    addItem(s, lot.defId, lot.qty);
  }

  lot.outcome = `Yours, for ${amount(price)} spirit stones.`;
  ctx.log(`🔨 You win ${lotName(lot)} for ${amount(price)} spirit stones.`, 'loot');
  if (rollAuctionAmbush(ctx)) followedHome(ctx, price);
  ctx.invalidate();
}

/** The share of what you paid that a robber who beats you takes, and what one who loses carries. */
const ROBBED_SHARE = 0.1;
const ROBBER_PURSE_SHARE = 0.15;

/**
 * Somebody followed you home from the auction (auctionAmbushChance). The page showed the chance and
 * nothing ever came of it (☯ Fĕ̈r ☯ asked whether it did anything). Now: a sharp enough spiritual
 * sense sees them coming and you are gone before they are close; otherwise you fight a cultivator a
 * little past your own stage. Win, and their purse is yours; lose, and they take a tenth of what you
 * paid, and leave you hurt. The lot itself is never taken.
 */
function followedHome(ctx: GameContext, price: number): void {
  const s = ctx.state;
  if (chance(s.rng, awareness(s))) {
    ctx.log('🕯️ Somebody followed you from the auction house. Your spiritual sense caught them a street away, and you were gone before they closed in.', 'info');
    return;
  }
  const me = playerDuelStats(ctx);
  const robber = statsAtProgress(playerProgress(s) + 0.1, 1, null, 'physical', 'human');
  const fight = simulateFight(s.rng, me, me.maxHp, robber, robber.maxHp, 600);
  if (fight.won) {
    const purse = Math.round(price * ROBBER_PURSE_SHARE);
    earnStones(s, purse, 'Ambushes');
    ctx.log(`⚔️ Somebody followed you from the auction house and tried their luck in an alley. You left them there, and their purse of ${amount(purse)} spirit stones came with you.`, 'loot');
  } else {
    const taken = Math.min(s.spiritStones, Math.round(price * ROBBED_SHARE));
    spendStones(s, taken, 'Ambushes');
    s.player.hp = Math.max(1, Math.round(s.player.hp * 0.5));
    ctx.log(`⚔️ Somebody followed you from the auction house and caught you in an alley. They took ${amount(taken)} spirit stones and left you bleeding. Your new prize, they never found.`, 'danger');
  }
  addStat(s, 'auctionAmbushes');
}

// ── Consignment ──────────────────────────────────────────────────────

export function consignBlocker(state: GameState, itemId: string, qty: number): string | null {
  const away = auctionBlocker(state);
  if (away) return away;
  const item = ITEMS[itemId];
  if (!item) return 'No such thing.';
  if (!item.sellPrice) return 'The house will not take that.';
  if ((state.locked ?? []).includes(item.baseId ?? itemId)) return 'It is locked in your ring. Unlock it there first.';
  if (!Number.isInteger(qty) || qty <= 0) return 'How many?';
  if (itemCount(state, itemId) < qty) return `You only have ${itemCount(state, itemId)}.`;
  // The copy a natal bond lives in never goes to the house; a spare of it may (systems/natal.ts).
  const kept = partingBlocker(state, itemId, qty);
  if (kept) return kept;
  if (state.auction.consignments.length >= CONSIGN_SLOTS) return 'The house will hold no more for you.';
  return null;
}

/** Hand goods to the house. They sell at the next auction, for more than a shop would pay. */
export function consign(ctx: GameContext, itemId: string, qty: number): boolean {
  const s = ctx.state;
  if (consignBlocker(s, itemId, qty)) return false;
  const payout = consignmentValue(ITEMS[itemId].sellPrice, qty);
  removeItem(s, itemId, qty);
  s.auction.consignments.push({ itemId, qty, payout, readyAt: s.auction.number + 1 });
  ctx.log(`You consign ${qty}× ${ITEMS[itemId].name}. It sells at the next auction.`, 'info');
  ctx.invalidate();
  return true;
}

/** Renown draws attention. Occasionally someone follows you home. */
export function auctionAmbushChance(state: GameState): number {
  return Math.min(0.35, state.auction.renown / 400);
}

export function rollAuctionAmbush(ctx: GameContext): boolean {
  const s = ctx.state;
  if (!chance(s.rng, auctionAmbushChance(s) * (1 - abilityValue(s, 'snow') / 100))) return false;
  s.auction.renown = Math.max(0, s.auction.renown - 20);
  return true;
}
