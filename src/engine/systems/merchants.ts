import { KINDNESS_DISCOUNT } from '../../data/carry';
import { buyHeld, holdListing } from './imprintExtras';
import { ITEMS } from '../../data/items';
import { MERCHANT_BY_ID, MERCHANT_LOTS, MERCHANT_REALM_PRICE, MERCHANT_ROAD_DAYS, MERCHANT_STAY_DAYS, MERCHANTS, type MerchantDef } from '../../data/merchants';
import { SETTLEMENT_BY_ID, type SettlementDef } from '../../data/settlements';
import { DAY_REAL_SEC } from '../../data/time';
import { addStat, type GameContext, type GameState, spendStones } from '../state';
import { addItem } from './inventory';
import { currentRegionId, isTravelling } from './place';
import { amount } from '../numText';

/**
 * Travelling merchants (data/merchants.ts). Where each one is comes from the world's clock alone,
 * so it is the same for everyone and needs nothing saved; what you have bought from them this
 * visit is saved, so a lot bought is gone until they come round again.
 */

const CYCLE = MERCHANT_STAY_DAYS + MERCHANT_ROAD_DAYS;

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export interface MerchantWhere {
  merchant: MerchantDef;
  /** In a town now (true), or on the road to it (false). */
  here: boolean;
  town: SettlementDef;
  /** Which visit of theirs this is (or the one they are on the road to): what you buy is kept per visit. */
  visit: number;
  /** Real seconds until they leave the town they are in, or reach the one they are going to. */
  secondsLeft: number;
}

export function merchantWhere(state: GameState, m: MerchantDef): MerchantWhere {
  const t = today(state) + m.offset;
  const into = ((t % CYCLE) + CYCLE) % CYCLE;
  const visit = Math.floor(t / CYCLE);
  const here = into < MERCHANT_STAY_DAYS;
  const nextVisit = here ? visit : visit + 1;
  const town = SETTLEMENT_BY_ID[m.route[((nextVisit % m.route.length) + m.route.length) % m.route.length]];
  const changeDay = today(state) + (here ? MERCHANT_STAY_DAYS - into : CYCLE - into);
  return { merchant: m, here, town, visit: nextVisit, secondsLeft: Math.max(0, changeDay * DAY_REAL_SEC - state.time.worldSec) };
}

export function allMerchants(state: GameState): MerchantWhere[] {
  return MERCHANTS.map((m) => merchantWhere(state, m));
}

/** The merchants in the town where you stand (not on the road yourself). */
export function merchantsHere(state: GameState): MerchantWhere[] {
  if (isTravelling(state)) return [];
  const region = currentRegionId(state);
  return allMerchants(state).filter((w) => w.here && w.town.regionId === region);
}

function seeded(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string): number {
  return [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) | 0;
}

export interface MerchantOffer {
  itemId: string;
  qty: number;
  price: number;
  sold: boolean;
}

/** The highest realm a merchant's goods are made for: past it, they sell their top shelf. */
export function merchantTopRealm(m: MerchantDef): number {
  return Math.max(...m.goods.map((g) => g.maxRealm));
}

/** Carrying an introduction from a debt repaid (data/carry.ts), good for one purchase. */
export const introduced = (state: GameState): boolean => !!state.legacy.carry?.active.kindness?.discount;

/**
 * What a merchant lays out on a visit, for the cultivator you are: up to MERCHANT_LOTS of the goods
 * that suit your realm, picked by the visit (the same for that visit however often you look).
 */
export function merchantStock(state: GameState, m: MerchantDef, visit: number): MerchantOffer[] {
  // The realm the visit was laid out at, so breaking through mid-visit does not reshuffle the stall
  // (a visit with none recorded, from an older save, uses the realm you have now).
  const rec = state.merchants[m.id];
  const realm = rec && rec.visit === visit && typeof rec.realm === 'number' ? rec.realm : state.player.realm;
  // Past the top of a merchant's goods (mrityunjay, 2026-12-03: they stopped selling to him at all),
  // they lay out their top shelf, the goods for the last realm they carry, priced on at 1.35 a realm
  // as before: never cheaper than at the top of the band, and never goods above it.
  const shelf = Math.min(realm, merchantTopRealm(m));
  const fit = m.goods.filter((g) => shelf >= g.minRealm && shelf <= g.maxRealm && ITEMS[g.itemId]);
  const rand = seeded(hash(`${m.id}:${visit}`));
  const pool = [...fit];
  const picked = [];
  while (picked.length < MERCHANT_LOTS && pool.length) picked.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  const record = state.merchants[m.id];
  const bought = record && record.visit === visit ? record.bought : [];
  return picked.map((g) => ({
    itemId: g.itemId,
    qty: g.qty,
    // Dearer the further into the good's own band you are, as at the auction (openingBid): late
    // goods are already priced for their realm, and counting from realm 0 made them 30-100x too dear.
    price: Math.max(50, Math.round(ITEMS[g.itemId].sellPrice * g.qty * m.markup * Math.pow(MERCHANT_REALM_PRICE, Math.max(0, realm - g.minRealm)) * (introduced(state) ? 1 - KINDNESS_DISCOUNT : 1))),
    sold: bought.includes(g.itemId),
  }));
}

/**
 * Fix the realm of every visit in town now, once, as the visit begins (called each step: it only writes
 * when a visit has none recorded). What was bought this visit is kept, if any.
 */
export function layOutStalls(state: GameState): void {
  if (!state.created) return;
  for (const m of MERCHANTS) {
    const w = merchantWhere(state, m);
    if (!w.here) continue;
    const rec = state.merchants[m.id];
    if (!rec || rec.visit !== w.visit) state.merchants[m.id] = { visit: w.visit, bought: [], realm: state.player.realm };
    else if (typeof rec.realm !== 'number') rec.realm = state.player.realm;
  }
}

/** Why you cannot buy this lot from this merchant now, or null when you can. */
export function merchantBlocker(state: GameState, merchantId: string, itemId: string): string | null {
  const m = MERCHANT_BY_ID[merchantId];
  if (!m) return 'Nobody by that name.';
  const where = merchantsHere(state).find((w) => w.merchant.id === merchantId);
  if (!where) return `${m.name} is not here.`;
  const offer = merchantStock(state, m, where.visit).find((o) => o.itemId === itemId);
  if (!offer) return 'Not among their goods this time.';
  if (offer.sold) return 'Sold to you already. They will have more next time round.';
  if (state.spiritStones < offer.price) return `${amount(offer.price)} spirit stones.`;
  return null;
}

export function buyFromMerchant(ctx: GameContext, merchantId: string, itemId: string): boolean {
  const s = ctx.state;
  if (merchantBlocker(s, merchantId, itemId)) return false;
  const m = MERCHANT_BY_ID[merchantId];
  const where = merchantsHere(s).find((w) => w.merchant.id === merchantId)!;
  const offer = merchantStock(s, m, where.visit).find((o) => o.itemId === itemId)!;
  spendStones(s, offer.price, 'Wandering merchants');
  if (introduced(s)) s.legacy.carry!.active.kindness!.discount = false;
  addItem(s, itemId, offer.qty);
  addStat(s, 'merchantBuys');
  const record = s.merchants[m.id];
  if (!record || record.visit !== where.visit) s.merchants[m.id] = { visit: where.visit, bought: [itemId], realm: s.player.realm };
  else record.bought.push(itemId);
  ctx.log(`🛒 You buy ${offer.qty > 1 ? `${offer.qty} ` : ''}${ITEMS[itemId].name} from ${m.name}, ${m.title}, for ${amount(offer.price)} spirit stones.`, 'loot');
  ctx.invalidate();
  return true;
}

/**
 * Where an item stands with a merchant now, from the same timetable and stall the buying reads
 * (merchantWhere, merchantStock), so "Comes from" never says one thing and the stall another:
 * - `onStall`: in a town, with one laid out and not yet bought.
 * - `onRoadWithIt`: on the road, and the stall they will lay out on arrival has one.
 * - `soldOut`: you bought this visit's one.
 * - `otherStock`: they carry other goods this visit; `next` is the next visit that has one.
 * - `outOfBand`: not carried for a cultivator of your realm (`band`: the realms it is carried for).
 * A future visit is read at your realm now: a breakthrough before then can change it.
 */
export interface MerchantItemStatus {
  kind: 'onStall' | 'onRoadWithIt' | 'soldOut' | 'otherStock' | 'outOfBand';
  where: MerchantWhere;
  next?: { town: SettlementDef; secondsUntil: number };
  band?: [number, number];
}

/** How many visits ahead to look for the next stall that carries an item. */
const LOOK_AHEAD_VISITS = 40;

export function merchantItemStatus(state: GameState, m: MerchantDef, itemId: string): MerchantItemStatus | null {
  const lot = m.goods.find((g) => g.itemId === itemId);
  if (!lot) return null;
  const where = merchantWhere(state, m);
  const shelf = Math.min(state.player.realm, merchantTopRealm(m));
  if (shelf < lot.minRealm || shelf > lot.maxRealm) return { kind: 'outOfBand', where, band: [lot.minRealm, lot.maxRealm] };
  const offer = merchantStock(state, m, where.visit).find((o) => o.itemId === itemId);
  if (offer && !offer.sold) return { kind: where.here ? 'onStall' : 'onRoadWithIt', where };
  // The next visit whose stall has one: visit v begins on world day v × CYCLE − offset.
  let next: MerchantItemStatus['next'];
  for (let v = where.visit + 1; v <= where.visit + LOOK_AHEAD_VISITS && !next; v++) {
    if (!merchantStock(state, m, v).some((o) => o.itemId === itemId)) continue;
    const town = SETTLEMENT_BY_ID[m.route[((v % m.route.length) + m.route.length) % m.route.length]];
    next = { town, secondsUntil: Math.max(0, (v * CYCLE - m.offset) * DAY_REAL_SEC - state.time.worldSec) };
  }
  return { kind: offer?.sold ? 'soldOut' : 'otherStock', where, next };
}

// ── Returning Customer (Imprint Tree, systems/imprintExtras.ts) ──────────────────────────────────

/** Hold one of this merchant's listings at their stall now, at its posted price. */
export function holdMerchantListing(ctx: GameContext, merchantId: string, itemId: string): boolean {
  const s = ctx.state;
  const m = MERCHANT_BY_ID[merchantId];
  const where = m && merchantsHere(s).find((w) => w.merchant.id === merchantId);
  if (!where) return false;
  const offer = merchantStock(s, m, where.visit).find((o) => o.itemId === itemId && !o.sold);
  return !!offer && holdListing(ctx, offer, where.visit, merchantId);
}

/** The visit this merchant is on now, wherever they are. */
export const merchantVisit = (state: GameState, merchantId: string) => (MERCHANT_BY_ID[merchantId] ? merchantWhere(state, MERCHANT_BY_ID[merchantId]).visit : -1);

/** Collect the listing held for you, from wherever you are. */
export function buyHeldListing(ctx: GameContext, merchantId: string): boolean {
  return buyHeld(ctx, merchantVisit(ctx.state, merchantId));
}
