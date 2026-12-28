import { earnStones, spendStones } from '../state';
import { SKILL_ACTIONS } from '../../data/skills';
import { REFINING_STONE } from '../../data/crafting';
import { chance } from '../rng';
import { CORE_MARKUP, coresBelow } from '../../data/beastCores';
import { atUnity } from './daoAbilities';
import { sellValue } from './unions';
import { ITEMS } from '../../data/items';
import {
  TEAS,
  type TeaDef,
  marketPays,
  marketStock,
  restaurantMenu,
  teaList,
  type VenueKind,
} from '../../data/settlements';
import type { GameContext, GameState } from '../state';
import { here, tradeBlocker as placeTradeBlocker, VENUE_NAMES } from './place';
import { barredHere, fameOffHere, infamyMarkupHere } from './renown';
import { addItem, alreadyKnows, haveAnyGrade, itemCount, MEAL_BUFF_ID, removeItem } from './inventory';
import { queueShortages, readQueue, runsAt, safeToRemove, type QueueReading } from './queueProjection';
import { playerStats } from '../stats';
import { inSeclusion } from './seclusion';
import { festivalDish } from './festivals';
import { courtesyHere } from './recognition';
import { lastNatalCopy, NATAL_KEPT, natalKeptLine, natalSpares } from './natal';
import { amount } from '../numText';
import { wallClock } from '../clock';
import { RANKED } from './blessing';
import { metToday, noteMet } from './known';

// Where you are standing lives in `place`, which imports nothing else in the engine, because the
// storage ring has to ask it too and half the engine reaches the ring.
export { here, VENUE_NAMES };

/** Why a counter here is shut to you: the place's own reasons, then a door your infamy has barred (systems/renown.ts). */
export function tradeBlocker(state: GameState, venue: VenueKind): string | null {
  return placeTradeBlocker(state, venue) ?? barredHere(state, venue);
}

// Cities, towns and villages. See src/data/settlements.ts for why they exist.
//
// Every transaction here goes through one door, `canTrade`, because all four venues fail for the
// same three reasons: you are on the road, there is nobody living where you are standing, or this
// particular place has no such building. Writing that check once means a venue cannot be added
// later that quietly forgets one of them.

/**
 * Whether this counter is open to you, saying why in the chronicle when it is not. A sale that was
 * refused in silence looked like a broken button (El, on a phone, in a town taken by invaders).
 */
function canTrade(g: GameContext, venue: VenueKind): boolean {
  const why = tradeBlocker(g.state, venue);
  if (why) g.log(why, 'warning');
  return why === null;
}

// ── The market ───────────────────────────────────────────

/** What this settlement has on its shelves, or nothing at all if you are not in one. */
export function stallsHere(state: GameState) {
  const town = here(state);
  if (!town) return [];
  // A land well below you keeps a courtesy price for you on its goods (systems/recognition.ts). Not
  // on gear: the Dao of Destruction's To Unmake sells gear back for up to 60% more, and a courtesy
  // price on it would all but pay for buying it back and forth.
  // Your fame here softens prices too; the larger of the two counts, never both (systems/renown.ts).
  const off = Math.max(courtesyHere(state), fameOffHere(state));
  // And where you are more feared than famed, the market goes quiet and charges you for it.
  const markup = infamyMarkupHere(state);
  // Every core below your realm's, whatever the market's shelves usually reach (data/beastCores.ts).
  const shelf = marketStock(town);
  const cores = coresBelow(state.player.realm)
    .filter((core) => ITEMS[core] && !shelf.some((e) => e.itemId === core))
    .map((core) => ({ itemId: core, price: Math.round(ITEMS[core].sellPrice * CORE_MARKUP), local: false }));
  const stock = cores.length ? [...shelf, ...cores] : shelf;
  const shifted = markup ? stock.map((e) => ({ ...e, price: Math.max(1, Math.round(e.price * (1 + markup))) })) : stock;
  return off ? shifted.map((e) => (ITEMS[e.itemId]?.equip ? e : { ...e, price: Math.max(1, Math.round(e.price * (1 - off))) })) : shifted;
}

/** What the market here would sell you to feed a queued craft, and the price of it all. */
export interface QueueBuys {
  buys: { itemId: string; qty: number; cost: number }[];
  cost: number;
}

/**
 * The materials a queued craft will be short of that are on the shelves where you stand (players,
 * 2026-12-14: "buy what's missing"), at this market's prices. Counted as its row counts it; what the
 * jobs ahead are short of too is bought along, since they take their share first. Empty when the
 * market is shut to you or sells none of it.
 */
export function queueMarketBuys(state: GameState, index: number): QueueBuys {
  const none: QueueBuys = { buys: [], cost: 0 };
  const missing = runsAt(state, index)?.missing ?? [];
  if (!missing.length || tradeBlocker(state, 'market')) return none;
  const prices = new Map(stallsHere(state).map((e) => [e.itemId, e.price]));
  const wanted = new Set(missing.map((m) => m.itemId).filter((id) => prices.has(id)));
  if (!wanted.size) return none;
  const bank = { ...state.bank };
  const bought = new Map<string, number>();
  // A few passes: what a job ahead leaves over after its own share can leave this one a little short.
  for (let pass = 0; pass < 8; pass++) {
    const after = { ...state, bank, activityQueue: state.activityQueue.slice(0, index + 1) } as GameState;
    const short = queueShortages(after);
    if (!short[index].some((m) => wanted.has(m.itemId))) break;
    for (const m of short.flat()) {
      if (!wanted.has(m.itemId)) continue;
      bank[m.itemId] = (bank[m.itemId] ?? 0) + m.qty;
      bought.set(m.itemId, (bought.get(m.itemId) ?? 0) + m.qty);
    }
  }
  const buys = [...bought].map(([itemId, qty]) => ({ itemId, qty, cost: prices.get(itemId)! * qty }));
  return { buys, cost: buys.reduce((n, b) => n + b.cost, 0) };
}

export function buyFromMarket(g: GameContext, itemId: string, qty = 1): boolean {
  const s = g.state;
  if (!canTrade(g, 'market')) return false;
  if (!Number.isFinite(qty) || qty < 1) return false;
  const n = Math.floor(qty);

  const entry = stallsHere(s).find((e) => e.itemId === itemId);
  if (!entry) return false;

  const cost = entry.price * n;
  if (s.spiritStones < cost) return false;

  spendStones(s, cost, 'Markets');
  addItem(s, itemId, n);
  g.log(`You buy ${n}× ${ITEMS[itemId].name} for ${amount(cost)} spirit stones.`, 'info');
  g.invalidate();
  return true;
}

/**
 * Selling what you are carrying. A market pays an item's plain worth and charges a markup on the
 * way back out, which is the spread that keeps its doors open — and the reason hauling loot to a
 * city is worth doing once rather than round and round.
 */
export function sellToMarket(g: GameContext, itemId: string, qty = 1): boolean {
  const s = g.state;
  if (!canTrade(g, 'market')) return false;
  if (!Number.isFinite(qty) || qty < 1) return false;
  const held = Math.min(Math.floor(qty), itemCount(s, itemId));
  if (held <= 0) return false;
  if (isLocked(s, itemId)) {
    g.log(`${ITEMS[itemId].name} is locked in your ring. Unlock it there to sell it.`, 'warning');
    return false;
  }
  // The copy a natal bond lives in is never sold; a spare of it is (systems/natal.ts).
  const n = Math.min(held, natalSpares(s, itemId));
  if (n <= 0) {
    g.log(natalKeptLine(itemId), 'warning');
    return false;
  }

  // One price wherever it is sold: a hallmark's share, and To Unmake on gear (systems/unions.ts).
  const paid = sellValue(g.state, itemId) * n;
  // Ashes to Runes.
  if (ITEMS[itemId]?.equip && atUnity(g.state, 'destruction') && chance(g.state.rng, 0.2)) addItem(g.state, REFINING_STONE, 1);
  if (!removeItem(s, itemId, n)) return false;
  earnStones(s, paid, 'Markets');
  g.log(`You sell ${n}× ${ITEMS[itemId].name} for ${amount(paid)} spirit stones.`, 'info');
  g.invalidate();
  return true;
}

// ── Junk ─────────────────────────────────────────────────
//
// A player wanted to sell off what they no longer need without a click per kind, and knew that an
// automatic seller would make things too easy. So the player decides what is junk, once, in the
// storage ring, and a market sells all of it together. A scroll whose teaching you already know is
// junk without being marked: there is nothing left in it for you.

export function isJunk(state: GameState, itemId: string): boolean {
  if (isLocked(state, itemId)) return false;
  // The last copy of a natal treasure is never junk, whatever mark it carries (systems/natal.ts).
  if (lastNatalCopy(state, itemId)) return false;
  return state.junk.includes(itemId) || alreadyKnows(state, itemId);
}

/** Whether an item is locked in the ring, any grade of it (state.locked). */
export function isLocked(state: GameState, itemId: string): boolean {
  const locked = state.locked ?? [];
  return locked.includes(itemId) || locked.includes(ITEMS[itemId]?.baseId ?? itemId);
}

/** Lock or unlock an item, every grade of it together. A locked thing is no longer junk. */
export function toggleLock(g: GameContext, itemId: string): void {
  const s = g.state;
  const base = ITEMS[itemId]?.baseId ?? itemId;
  if (!ITEMS[base]) return;
  s.locked ??= [];
  if (s.locked.includes(base)) s.locked = s.locked.filter((id) => id !== base);
  else {
    s.locked = [...s.locked, base];
    s.junk = s.junk.filter((id) => (ITEMS[id]?.baseId ?? id) !== base);
  }
}

/** What a market would take as junk right now, with what it pays. */
export function junkForSale(state: GameState): { itemId: string; qty: number; paid: number }[] {
  // What a goal, a low-stock suggestion or the queue still needs is kept back (roadmap stage 52):
  // marked junk or not, it is never sold out from under them.
  const keep = new Map<string, number>();
  return Object.entries(state.bank)
    .filter(([id, qty]) => qty > 0 && ITEMS[id] && marketPays(id) > 0 && isJunk(state, id))
    .map(([itemId, qty]) => {
      const base = ITEMS[itemId].baseId ?? itemId;
      if (!keep.has(base)) keep.set(base, keptFor(state, base).qty);
      const held = Math.min(qty, keep.get(base)!);
      keep.set(base, keep.get(base)! - held);
      // The copy a natal bond lives in stays with whatever is kept back; only its spares are junk.
      const sold = Math.min(qty - held, natalSpares(state, itemId));
      return { itemId, qty: sold, paid: sellValue(state, itemId) * sold };
    })
    .filter((j) => j.qty > 0);
}

/**
 * How many of an item to keep out of any junk sale, and for what: a tracked goal, a low-stock
 * suggestion, or crafts in the queue that will use it. 0 when nothing wants it.
 */
export function keptFor(state: GameState, itemId: string): { qty: number; why: string | null } {
  const base = ITEMS[itemId]?.baseId ?? itemId;
  const goal = state.goals.find((g) => g.itemId === base)?.qty ?? 0;
  const restock = state.restock.find((r) => r.itemId === base)?.to ?? 0;
  let queued = 0;
  for (const job of state.activityQueue) {
    if (job.kind !== 'craft') continue;
    const def = SKILL_ACTIONS[job.actionId];
    const inp = def?.inputs.find((i) => (ITEMS[i.itemId]?.baseId ?? i.itemId) === base);
    if (inp) queued += inp.qty * Math.max(0, (job.until !== undefined ? 1 : job.qty - job.made)) + (job.keep ?? 0);
  }
  const qty = Math.max(goal, restock, queued);
  const why = qty === 0 ? null : qty === queued ? 'the queue' : qty === goal ? 'your goal' : 'a low-stock suggestion';
  return { qty, why };
}

/**
 * How many of this exact stack can be sold without touching what you asked to keep (stage 67, "Sell
 * spare"): the queue's runs, reserves kept (queueProjection.ts, safeToRemove); a goal or a low-stock
 * suggestion, counted across every grade you hold; and the copy a natal bond lives in. A locked item has
 * none spare.
 */
export function spareToSell(state: GameState, itemId: string, reading?: QueueReading): number {
  if (isLocked(state, itemId)) return 0;
  const held = Math.floor(itemCount(state, itemId));
  const base = ITEMS[itemId]?.baseId ?? itemId;
  const want = Math.max(state.goals.find((g) => g.itemId === base)?.qty ?? 0, state.restock.find((r) => r.itemId === base)?.to ?? 0);
  const elsewhere = haveAnyGrade(state, base) - held;
  const forGoal = Math.max(0, held - Math.max(0, want - Math.max(0, elsewhere)));
  return Math.max(0, Math.min(forGoal, natalSpares(state, itemId), safeToRemove(state, itemId, reading ?? readQueue(state))));
}

/**
 * Why this cannot be marked as junk, or null: the last copy of a natal treasure never is. A mark it
 * already carries can still be taken off, and a piece with a spare can be marked, so that the spares
 * go in the junk sale and the bonded copy stays (junkForSale).
 */
export function junkMarkBlocker(state: GameState, itemId: string): string | null {
  return !state.junk.includes(itemId) && lastNatalCopy(state, itemId) ? NATAL_KEPT : null;
}

export function toggleJunk(g: GameContext, itemId: string): void {
  const s = g.state;
  if (!ITEMS[itemId] || isLocked(s, itemId) || junkMarkBlocker(s, itemId)) return;
  s.junk = s.junk.includes(itemId) ? s.junk.filter((id) => id !== itemId) : [...s.junk, itemId];
}

/**
 * A pedlar takes your junk wherever you are, from the storage ring, for half what a market pays. A
 * player wanted to sell from the ring without the walk; the walk to a market is still worth it.
 */
export const PEDLAR_SHARE = 0.5;

/** What a pedlar would pay for all your junk. */
export function pedlarPays(state: GameState, junk = junkForSale(state)): number {
  return junk.reduce((sum, j) => sum + Math.floor(j.paid * PEDLAR_SHARE), 0);
}

export function sellJunkToPedlar(g: GameContext): number {
  const s = g.state;
  if (inSeclusion(s)) return 0;
  let total = 0;
  let kinds = 0;
  for (const { itemId, qty, paid } of junkForSale(s)) {
    if (!removeItem(s, itemId, qty)) continue;
    const got = Math.floor(paid * PEDLAR_SHARE);
    earnStones(s, got, 'Markets');
    total += got;
    kinds++;
  }
  if (kinds) {
    g.log(`A pedlar takes your junk, ${kinds} ${kinds === 1 ? 'kind' : 'kinds'} of it, for ${amount(total)} spirit stones. A market would have paid twice that.`, 'info');
    g.invalidate();
  }
  return total;
}

export function sellJunk(g: GameContext): number {
  const s = g.state;
  if (!canTrade(g, 'market')) return 0;
  let total = 0;
  let kinds = 0;
  for (const { itemId, qty, paid } of junkForSale(s)) {
    if (!removeItem(s, itemId, qty)) continue;
    earnStones(s, paid, 'Markets');
    total += paid;
    kinds++;
  }
  if (kinds) {
    g.log(`You sell your junk, ${kinds} ${kinds === 1 ? 'kind' : 'kinds'} of it, for ${amount(total)} spirit stones.`, 'info');
    g.invalidate();
  }
  return total;
}

// ── The restaurant ───────────────────────────────────────

/** What the restaurant here serves, the festival's dish first while one is on (systems/festivals.ts). */
export function menuHere(state: GameState, now = wallClock()) {
  const town = here(state);
  if (!town) return [];
  const dish = festivalDish(now);
  return dish ? [dish, ...restaurantMenu(town)] : restaurantMenu(town);
}

/**
 * Eating out. The plate is served, eaten and cleared: it never enters your storage ring, so this is
 * a way to spend stones on an effect rather than a way to stock up cheaply on food you could cook.
 */
export function dine(g: GameContext, itemId: string, now = wallClock()): boolean {
  const s = g.state;
  if (!canTrade(g, 'restaurant')) return false;

  const dish = menuHere(s, now).find((d) => d.itemId === itemId);
  const food = ITEMS[itemId]?.food;
  if (!dish || !food) return false;
  if (s.spiritStones < dish.price) return false;

  spendStones(s, dish.price, 'Restaurants and teahouses');
  const stats = playerStats(s, g.mods());
  s.player.hp = Math.min(stats.maxHp, s.player.hp + food.heal);
  if (food.buff) {
    s.buffs = s.buffs.filter((b) => b.id !== MEAL_BUFF_ID);
    s.buffs.push({
      id: MEAL_BUFF_ID,
      name: food.buff.name,
      kind: 'pill',
      modifiers: food.buff.modifiers,
      remainingSec: food.buff.durationSec,
    });
  }
  g.log(`You sit down to ${ITEMS[itemId].name}.`, 'info');
  g.invalidate();
  return true;
}

// ── The teahouse ─────────────────────────────────────────

export function teasHere(state: GameState) {
  const town = here(state);
  return town ? teaList(town) : [];
}

/**
 * Tea takes the meal slot, the same one food does. A cultivator who has just eaten a Dragon Blood
 * Feast does not also get a pot of Spirit Vein Reserve working on them: the choice between fighting
 * better and cultivating faster is the whole point of the cup.
 */
export function drinkTea(g: GameContext, teaId: string): boolean {
  const s = g.state;
  if (!canTrade(g, 'teahouse')) return false;

  const tea = teasHere(s).find((t) => t.id === teaId);
  if (!tea || s.spiritStones < tea.price) return false;

  spendStones(s, tea.price, 'Restaurants and teahouses');
  s.buffs = s.buffs.filter((b) => b.id !== MEAL_BUFF_ID);
  s.buffs.push({
    id: MEAL_BUFF_ID,
    name: tea.name,
    kind: 'pill',
    modifiers: tea.modifiers,
    remainingSec: tea.durationSec,
  });
  g.log(`You sit a while over ${tea.name}.`, 'info');
  g.invalidate();
  return true;
}

/** Under this name the day is kept on which a shrine gave its blessing: one a day, whichever shrine it was. */
const SHRINE = 'room.shrine.blessing';
/** What it is worth: a village's plainest tea, to the number, and for as long. */
export const shrineGives = (): TeaDef => TEAS.find((t) => t.tier === 'village')!;
export const shrineWhy = (s: GameState): string => (s.legacy.seasonal ? RANKED : metToday(s, SHRINE) ? 'You have been given a blessing today.' : '');
/** The blessing of a shrine. It takes the meal's place, as a tea does, so it is never had on top of one. */
export function shrineBless(g: GameContext, name: string): boolean {
  const s = g.state;
  if (shrineWhy(s) || !noteMet(s, SHRINE)) return false;
  const { modifiers, durationSec } = shrineGives();
  s.buffs = s.buffs.filter((b) => b.id !== MEAL_BUFF_ID);
  s.buffs.push({ id: MEAL_BUFF_ID, name, kind: 'pill', modifiers, remainingSec: durationSec });
  g.log(`${name} goes with you for a while.`, 'info');
  g.invalidate();
  return true;
}

// ── For the pages that need to talk about all of this ────
