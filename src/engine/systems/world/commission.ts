// Made to order (data/steamWorks.ts, MakerDef): their own materials and a price, and some hours of the world's clock, which goes on
// while they are away. When it is ready it waits. It never spoils.
//
// The price is worked out here and written nowhere: with the materials it is always at least what the best that can come of the
// order would sell for, at the best price anybody pays, so that nobody orders things to sell them.
//
// What is being made stands in the save by itself: a maker whose list has changed since hands over what was asked for then.
import { CONSIGNMENT_FEE_PCT, CONSIGNMENT_MULT } from '../../../data/auction';
import { DAO_ABILITY_BY_DAO } from '../../../data/daoAbilities';
import { gradedItemId, gradesOf, isGraded, ITEMS } from '../../../data/items';
import { ORDERS_MOST, type MadeDef } from '../../../data/steamWorks';
import { chance } from '../../rng';
import { spendStones, type GameContext, type GameState } from '../../state';
import { RANKED } from '../blessing';
import { addItem, anyGradeIds, payAnyGrade, returnToRing } from '../inventory';
import { cannotPart, type Given } from '../knownGive';
import { HALLMARK_SELL_MULT } from '../unions';
import { isKey, type MadeOrder } from './state';

/** How often it comes out better than was asked for, by how well the maker knows them (BOND_NAMES). */
export const FINE_CHANCE = [0.04, 0.08, 0.13, 0.19, 0.26, 0.35];
/** The maker's own work costs at least this share of what is made. */
export const WORK_SHARE = 0.1;
/** The work begins an hour after the order, whatever it is and however long it takes. Until then the price comes back as well. */
export const BEGINS = 1;
export const HOURS_MOST = 72, MADE_MOST = 10;

/** What anybody can ever get for a thing, over what a shop pays: a union's hallmark, gear with the Dao of Destruction, the auction house. */
const HOUSE = CONSIGNMENT_MULT * (1 - CONSIGNMENT_FEE_PCT / 100);
const UNMADE = 1 + Math.max(0, ...(DAO_ABILITY_BY_DAO.destruction?.values ?? [])) / 100;
const best = (id: string): number => Math.ceil(ITEMS[id].sellPrice * Math.max(HOUSE, HALLMARK_SELL_MULT * (ITEMS[id].equip ? UNMADE : 1)));
/** What a material is worth at the least: they may hand over the poorest grade of it. */
const poorest = (id: string): string => anyGradeIds(id).filter((x) => Object.hasOwn(ITEMS, x)).reduce((a, x) => (ITEMS[x].sellPrice < ITEMS[a].sellPrice ? x : a));
const least = (id: string): number => ITEMS[poorest(id)].sellPrice;
const given = (made: MadeDef): Given[] => made.uses.map(([itemId, qty]) => ({ itemId, qty }));

/** What comes of an order. A better one is a grade higher, and of what has no grades there is one more. */
export function madeGoods(what: string, n: number, fine: boolean): [itemId: string, qty: number] {
  if (!fine) return [what, n];
  // A sect's own gear is of a kind that has grades, and has none itself.
  const better = isGraded(what) ? gradedItemId(what, gradesOf(what).findIndex((x) => !x.suffix) + 1) : what;
  return better !== what && Object.hasOwn(ITEMS, better) ? [better, n] : [what, n + 1];
}

const plain = (id: string): boolean => Object.hasOwn(ITEMS, id) && !ITEMS[id].baseId;
/** Whether such a thing may be made to order at all. Money of any kind is not made. */
export function fairMade(made: MadeDef): boolean {
  const { what, n, uses, hours } = made;
  return isKey(what) && plain(what) && ITEMS[what].category !== 'currency' && Number.isInteger(n) && n > 0 && n <= MADE_MOST && hours >= 1 && hours <= HOURS_MOST
    && uses.length > 0 && new Set(uses.map(([id]) => id)).size === uses.length && uses.every(([id, qty]) => plain(id) && id !== what && Number.isInteger(qty) && qty > 0);
}
/** The price in spirit stones, beside the materials. */
export function priceOf(made: MadeDef): number {
  const worth = Math.max(...[false, true].map((fine) => { const [id, qty] = madeGoods(made.what, made.n, fine); return best(id) * qty; }));
  const theirs = made.uses.reduce((sum, [id, qty]) => sum + least(id) * qty, 0);
  return Math.max(1, Math.ceil(worth * WORK_SHARE), worth - theirs);
}

const readyAt = (o: MadeOrder): number => o.since + o.hours * 3600;
export interface OrderView { what: string; n: number; ready: boolean; /** Seconds of the world's clock until it is. */ nextSec: number }
/** What is being made or waits at this maker, by the name its state is kept under. Nothing is told of how it came out. */
export const ordersAt = (s: GameState, maker: string): OrderView[] =>
  s.kept.world.orders.filter((o) => o.maker === maker && Object.hasOwn(ITEMS, o.what)).map((o) => { const left = Math.max(0, Math.ceil(readyAt(o) - s.time.worldSec)); return { what: o.what, n: o.n, ready: !left, nextSec: left }; });

/** Why this cannot be ordered here now, or null. `bond`: how well the maker knows them, 0 to 5. */
export function orderedWhy(s: GameState, maker: string, made: MadeDef, bond: number): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!isKey(maker) || !fairMade(made)) return 'That is not made to order.';
  if (bond < (made.bond ?? 0)) return 'That is made for people they know better.';
  if (s.kept.world.orders.length >= ORDERS_MOST) return `You have ${ORDERS_MOST} things being made already. Fetch one of them first.`;
  const part = cannotPart(s, given(made));
  if (part) return part;
  const price = priceOf(made);
  return s.spiritStones < price ? `It costs ${price.toLocaleString('en-US')} spirit stones, and you have not got them.` : null;
}

/** Order it: the materials and the price go now, and whether it comes out better is settled now. */
export function placeOrder(g: GameContext, maker: string, made: MadeDef, bond: number): boolean {
  const s = g.state;
  if (orderedWhy(s, maker, made, bond)) return false;
  for (const { itemId, qty } of given(made)) payAnyGrade(s, itemId, qty);
  spendStones(s, priceOf(made), 'Made to order');
  const stage = Math.min(FINE_CHANCE.length - 1, Math.max(0, Math.floor(bond) || 0));
  s.kept.world.orders.push({ maker, what: made.what, n: made.n, since: s.time.worldSec, hours: made.hours, fine: chance(s.rng, FINE_CHANCE[stage]) });
  g.invalidate();
  return true;
}

/** The newest order of this thing at this maker that can still be taken back: it is not ready, and is made as it was when it was asked for. */
const undone = (s: GameState, maker: string, made: MadeDef): MadeOrder | undefined =>
  s.legacy.seasonal || !fairMade(made) ? undefined : s.kept.world.orders.findLast((o) => o.maker === maker && o.what === made.what && o.n === made.n && o.hours === made.hours && readyAt(o) > s.time.worldSec);
export const canTakeBack = (s: GameState, maker: string, made: MadeDef): boolean => undone(s, maker, made) !== undefined;
/**
 * What comes back of the price now: all of it in the first hour, before the work has begun, then nothing. What is ready is not taken
 * back at all, so of a thing that takes an hour the price comes back until it is ready. The price is one number for a thing, the same on
 * every day and for everybody, so it can never be more than was paid.
 */
export function feeBack(s: GameState, maker: string, made: MadeDef): number {
  const o = undone(s, maker, made);
  return o && s.time.worldSec < o.since + BEGINS * 3600 ? priceOf(made) : 0;
}
/**
 * Take an order back before it is ready. Every material returns, each in its poorest grade, for the save does not say in which they
 * were given: never more than was laid down. Nobody is told how an order comes out, so ordering again and again gains nothing.
 * The price comes back off what was spent, and is nothing earned.
 */
export function takeBack(g: GameContext, maker: string, made: MadeDef): { fee: number } | null {
  const s = g.state, order = undone(s, maker, made);
  if (!order) return null;
  const fee = feeBack(s, maker, made);
  s.kept.world.orders = s.kept.world.orders.filter((o) => o !== order);
  for (const { itemId, qty } of given(made)) returnToRing(s, poorest(itemId), qty);
  if (fee) spendStones(s, -fee, 'Made to order');
  g.invalidate();
  return { fee };
}

export interface Fetched { itemId: string; qty: number; fine: boolean }
/** Fetch everything that is ready at this maker. What the game no longer knows stays where it is. */
export function takeOrders(g: GameContext, maker: string): Fetched[] {
  const s = g.state, { world } = s.kept;
  if (s.legacy.seasonal) return [];
  const ready = world.orders.filter((o) => o.maker === maker && Object.hasOwn(ITEMS, o.what) && readyAt(o) <= s.time.worldSec);
  if (!ready.length) return [];
  world.orders = world.orders.filter((o) => !ready.includes(o));
  const out = ready.map((o): Fetched => { const [itemId, qty] = madeGoods(o.what, o.n, o.fine); return { itemId, qty, fine: o.fine }; });
  for (const x of out) { addItem(s, x.itemId, x.qty); g.log(`You fetch what was made for you: ${x.qty} ${ITEMS[x.itemId].name}.`, 'loot'); }
  g.invalidate();
  return out;
}
