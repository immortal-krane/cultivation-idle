// The auction hall: the lots on the board, bidding against the room, and what they hand the house to sell. The website's
// auction page (ui/pages/AuctionPage.tsx), as pages. Who bids, how high they go, what a lot costs and when the doors open are
// the engine's (engine/systems/auction.ts), and every press is that page's button.
//
// A button's id is its page and what it is about, parted by colons, an item last: "bid:<lot>:<stones>", "hand:<how many>:<kind>:<page>:<item>".
import { CONSIGN_SLOTS, CONSIGNMENT_FEE_PCT, consignmentValue, HOUSE_TASTES, minimumRaise } from '../data/auction';
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { ELEMENT_INFO } from '../data/roots';
import { DAY_REAL_SEC } from '../data/time';
import { TREASURE_BY_ID } from '../data/treasures';
import type { Game } from '../engine/game';
import type { AuctionLotState, GameState } from '../engine/state';
import { auctionAmbushChance, auctionBlocker, auctionClosesIn, auctionOpen, bidderName, consignBlocker, daysUntilAuction } from '../engine/systems/auction';
import { isUpgrade } from '../engine/systems/gearCompare';
import { natalSpares } from '../engine/systems/natal';
import { spendableMatters, spendableStones } from '../engine/systems/planningClarity';
import { isLocked } from '../engine/systems/settlement';
import { about, describeModifier, duration, fmtInt } from '../ui/format';
import { ITEM_GROUPS, itemGroup } from '../ui/itemGroups';
import { itemStatLines } from '../ui/itemStats';
import { chancePct } from '../ui/oddsText';
import type { TownDoor } from './doors';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const AMOUNTS = [1, 10, 100];
/** What they can bid at a press, against the least the house takes: a menu has no box to write a number in. */
const RAISES = [1, 1.25, 1.5, 2, 3, 5];
const ALL = 'All';
const back = button('home', 'Back to the hall');

export const stones = (n: number): string => `${fmtInt(n)} spirit ${Math.floor(n) === 1 ? 'stone' : 'stones'}`;
/** What they carry, and what of it is promised already. `except`: the lot they are looking at. */
export function purse(s: GameState, except?: number): string[] {
  const sp = spendableStones(s, except);
  if (!spendableMatters(sp)) return [`You carry ${stones(s.spiritStones)}.`];
  return [
    `You carry ${stones(s.spiritStones)}${sp.promised.length ? `, and ${stones(sp.have - sp.spendable)} of it is promised on ${sp.promised.map((p) => p.label).join(', ')}` : ''}.`,
    ...(sp.due ? [`Your standing order takes ${stones(sp.due.stones)} in ${duration(sp.due.inSec)}.`] : []),
  ];
}
/** What a thing is, in the website's words, and whether it would only raise their numbers. */
export const tells = (id: string): string[] => [ITEMS[id].description, ...itemStatLines(id)].map(plain).filter(Boolean);
export const better = (s: GameState, id: string): string[] => (isUpgrade(s, id) ? ['Better than what you wear: it raises your numbers and lowers none.'] : []);
/** The part of a long list on this page, and the way to the next. */
export function part<T>(all: T[], n: number, id: (page: number) => string): { shown: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const page = Math.min(Math.max(0, n), last);
  return { shown: all.slice(page * LONG, (page + 1) * LONG), more: last ? [button(id(page === last ? 0 : page + 1), page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : [] };
}
/** How many of a thing to offer: the usual steps, and all they can pay for when that is another number. */
export function steps(usual: number[], most: number): number[] {
  const n = Number.isFinite(most) ? Math.floor(most) : 0;
  return [...new Set([...usual, ...(n > 0 ? [n] : [])])].sort((a, b) => a - b);
}
/** A page's number out of a button's id. */
export const whole = (t: string | undefined): number => (/^\d{1,4}$/.test(t ?? '') ? Number(t) : 0);

/** Tonight's lots, when the hall is open and the board is called in this town. */
const board = (s: GameState): AuctionLotState[] => (auctionOpen(s) && !auctionBlocker(s) ? s.auction.lots : []);
const lotOf = (s: GameState, uid: string | undefined): AuctionLotState | undefined => board(s).find((l) => !l.settled && String(l.uid) === uid);
const lotName = (l: AuctionLotState): string => plain(l.kind === 'treasure' ? (TREASURE_BY_ID[l.defId]?.name ?? l.defId) : `${l.qty > 1 ? `${l.qty}× ` : ''}${itemName(l.defId)}`);
const least = (l: AuctionLotState): number => (l.leader === null ? l.bid : minimumRaise(l.bid));

export function auctionHome(g: Game, door: TownDoor, words: string): Page {
  const s = g.state;
  const lots = board(s);
  const gone = lots.filter((l) => l.settled).length;
  const held = s.auction.consignments.length;
  return {
    title: 'The auction hall', sub: door.town.name, text: words ? [words] : [], notes: [...hours(s), ...purse(s)],
    buttons: [
      ...lots.filter((l) => !l.settled).map((l) => button(`lot:${l.uid}`, `${lotName(l)}, ${stones(l.bid)}`, l.leader ? `Held by ${bidderName(l.leader)}` : 'Nobody has bid on it yet')),
      ...(gone ? [button('gone', `What has gone (${gone})`)] : []),
      button('give', 'Hand something to the house to sell', held ? `It holds ${held} of the ${CONSIGN_SLOTS} it will take from you` : ''),
      button('name', 'Your name in this hall', `Unwanted attention: ${chancePct(auctionAmbushChance(s))}`),
    ],
  };
}

/** Whether the hall is open, until when, or how long it is shut for. */
function hours(s: GameState): string[] {
  if (auctionOpen(s)) return [auctionBlocker(s) ?? `The hall is open, and closes in ${duration(auctionClosesIn(s))}. What is not settled by then goes to whoever stands highest.`];
  const n = daysUntilAuction(s);
  if (n < 1) return ['The hall is shut. The doors are about to open.'];
  return [`The hall is shut. The auctioneer opens the doors in ${n === 1 ? 'a day' : `${n} days`} of the world (${about(n * DAY_REAL_SEC)}), in the hall nearest you then.`];
}

export function auctionPress(g: Game, door: TownDoor, id: string): Came {
  const s = g.state;
  const [verb, ...rest] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  const lot = lotOf(s, rest[0]);
  if (verb === 'lot' && lot) return show(lotPage(s, lot));
  if (verb === 'bid' && lot) {
    const bid = Number(rest[1]);
    if (!(bid >= least(lot)) || bid > s.spiritStones) return show(lotPage(s, lot));
    let said = '';
    const told = chronicled(g, () => (said = g.bidOnLot(lot.uid, bid)?.text ?? ''));
    const still = lotOf(g.state, rest[0]);
    return show(still ? lotPage(g.state, still) : auctionHome(g, door, ''), told || plain(said));
  }
  if (verb === 'pass' && lot) return show(passPage(s, lot));
  // The button names who led when it was shown: a lot they were to let go is not one they buy.
  if (verb === 'leave' && lot && (rest[1] ?? '') === (lot.leader === 'you' ? 'mine' : '')) {
    let said = '';
    const told = chronicled(g, () => (said = g.passOnLot(lot.uid) ?? ''));
    return show(auctionHome(g, door, ''), [plain(said), told].filter(Boolean).join('\n'));
  }
  if (verb === 'gone') return show(gonePage(g, door));
  if (verb === 'name') return show(namePage(s, door));
  if (verb === 'give') return show(rest.length ? shelfPage(s, rest[0], whole(rest[1])) : givePage(s));
  const at = (from: number) => ({ kind: rest[from] ?? ALL, n: whole(rest[from + 1]), item: rest.slice(from + 2).join(':') });
  if (verb === 'offer') return show(offerPage(s, at(0)));
  if (verb === 'hand') {
    const { item, kind, n } = at(1);
    const many = Number(rest[0]);
    if (!takes(s, item) || consignBlocker(s, item, many)) return show(offerPage(s, { item, kind, n }));
    const toast = chronicled(g, () => g.consignItem(item, many));
    return show(givePage(g.state), toast);
  }
  return show(auctionHome(g, door, ''));
}

// ---- One lot

function lotPage(s: GameState, l: AuctionLotState): Page {
  const t = l.kind === 'treasure' ? TREASURE_BY_ID[l.defId] : undefined;
  const item = l.kind === 'item' ? ITEMS[l.defId] : undefined;
  const floor = least(l);
  const inRoom = l.rivals.filter((r) => !r.out).length;
  const bids = [...new Set(RAISES.map((x) => Math.ceil(floor * x)))].filter((n, i) => i === 0 || n <= s.spiritStones);
  return {
    title: lotName(l), sub: t ? `Rank ${t.rank}, ${ELEMENT_INFO[t.element].name}` : '',
    text: t ? [plain(t.description), t.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')].filter(Boolean) : item ? tells(l.defId) : [],
    notes: [
      `The bid stands at ${stones(l.bid)}${l.leader ? `, held by ${bidderName(l.leader)}` : '. Nobody holds it yet'}.`,
      inRoom ? `${inRoom} still in the room against you. If none of them answers your bid, it is yours and you pay at once.` : 'Nobody is left in the room against you: your bid wins it, and you pay at once.',
      ...(item ? better(s, l.defId) : []), ...purse(s, l.uid),
    ],
    buttons: [
      ...bids.map((n) => button(`bid:${l.uid}:${n}`, `Bid ${stones(n)}`, n > s.spiritStones ? 'More than you have.' : n === floor ? 'The least the house will take' : '', n <= s.spiritStones)),
      button(`pass:${l.uid}`, l.leader === 'you' ? 'Let the hammer fall' : 'Let it go'),
      back,
    ],
  };
}

/**
 * The lots of the sale as they lie in the viewing room (rooms/types.ts, `viewing`). Nothing is bid here. `rank`: how good their eye is,
 * 0 to 3: first what it is, then what a shop would give, then who wants it most, then whether the bid still lies under a shop's price.
 */
export function viewing(s: GameState, rank: number, inner: string | null): Page {
  const lots = board(s).filter((l) => !l.settled), l = lotOf(s, inner?.startsWith('look:') ? inner.slice(5) : undefined);
  if (!l) return {
    title: 'The lots of this sale', sub: '', text: [lots.length ? 'Each lies on its own cloth, with its number. You may look at them for as long as you like.' : 'The cloths are laid out, and there is nothing on them.'], notes: lots.length ? [] : hours(s),
    buttons: lots.map((x) => button(`look:${x.uid}`, lotName(x), `Lot ${lots.indexOf(x) + 1}`)),
  };
  const t = l.kind === 'treasure' ? TREASURE_BY_ID[l.defId] : undefined, shop = l.kind === 'item' ? ITEMS[l.defId].sellPrice * l.qty : 0;
  const keen = l.rivals.filter((r) => !r.out).sort((a, b) => b.interest - a.interest)[0];
  return {
    title: lotName(l), sub: t ? `Rank ${t.rank}, ${ELEMENT_INFO[t.element].name}` : '',
    text: t ? [plain(t.description), t.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')].filter(Boolean) : tells(l.defId),
    notes: [
      ...(rank >= 1 ? [shop ? `A shop would give ${stones(shop)} for it.` : 'No shop would put a price on it.'] : ['With a better eye you would see more. It is practised at the other tables here.']),
      ...(rank >= 2 ? [keen ? `${bidderName(keen.id)} has come back to it three times.` : 'Nobody else has stopped in front of it.'] : []),
      ...(rank >= 3 && shop ? [l.bid <= shop ? 'The bid is still below what a shop would give.' : 'The bid has gone past what a shop would give.'] : []),
    ],
    buttons: [button('lots', 'The other lots')],
  };
}

function passPage(s: GameState, l: AuctionLotState): Page {
  if (l.leader === 'you') return {
    title: `${lotName(l)}, and the hammer`, sub: '', notes: purse(s, l.uid),
    text: [s.spiritStones >= l.bid ? `The hammer falls now. You lead, so it is yours for ${stones(l.bid)}, paid at once.` : `The hammer falls now. You lead, but cannot pay ${stones(l.bid)}, so it goes to somebody else or unsold.`],
    buttons: [button(`lot:${l.uid}`, 'Wait'), button(`leave:${l.uid}:mine`, 'Let it fall')],
  };
  return {
    title: `Let ${lotName(l)} go`, sub: '', notes: [],
    text: [l.leader ? `The hammer falls now, and ${bidderName(l.leader)} takes it for ${stones(l.bid)}. You cannot bid on it again.` : 'The hammer falls now, and it goes unsold. You cannot bid on it again.'],
    buttons: [button(`lot:${l.uid}`, 'Stay in the room'), button(`leave:${l.uid}`, 'Let it go')],
  };
}

function gonePage(g: Game, door: TownDoor): Page {
  const gone = board(g.state).filter((l) => l.settled);
  if (!gone.length) return auctionHome(g, door, '');
  return { title: 'What has gone', sub: door.town.name, text: gone.map((l) => plain(l.outcome?.startsWith('Yours') ? `${lotName(l)}: ${l.outcome}` : (l.outcome ?? lotName(l)))), notes: [], buttons: [back] };
}

function namePage(s: GameState, door: TownDoor): Page {
  const a = s.auction;
  return {
    title: 'Your name in this hall', sub: door.town.name,
    text: [
      'Every lot you win in front of a full room is remembered, and a name worth robbing is a name worth following home. A sharp spiritual sense sees them coming. Otherwise you fight them, for their purse or a tenth of what you paid. The lot is never taken, and each ambush cools your renown.',
      ...(Object.hasOwn(HOUSE_TASTES, door.town.id) ? [plain(HOUSE_TASTES[door.town.id].note)] : []),
    ],
    notes: [`Renown ${fmtInt(a.renown)}. The chance that somebody follows you after a lot you win: ${chancePct(auctionAmbushChance(s))}.`, `Auctions held: ${fmtInt(a.number)}. Lots you have won: ${fmtInt(a.lotsWon)}, for ${stones(a.totalSpent)}.`],
    buttons: [back],
  };
}

// ---- What they hand the house

const spare = (s: GameState, id: string): number => Math.floor(natalSpares(s, id));
/** Whether they carry this and the house would take it. */
const takes = (s: GameState, id: string): boolean => s.bank[id] > 0 && !!ITEMS[id]?.sellPrice && !isLocked(s, id) && spare(s, id) > 0;
const sellable = (s: GameState): string[] => Object.keys(s.bank).filter((id) => takes(s, id));
/** The things of one kind, the dearest stack first. */
const ofKind = (s: GameState, kind: string): string[] => sellable(s)
  .filter((id) => kind === ALL || itemGroup(id) === kind)
  .sort((a, b) => ITEMS[b].sellPrice * s.bank[b] - ITEMS[a].sellPrice * s.bank[a] || compareItems(a, b));
/** Why the house takes nothing from them now, whatever it is, or empty. */
const full = (s: GameState): string => auctionBlocker(s) ?? (s.auction.consignments.length >= CONSIGN_SLOTS ? 'The house will hold no more for you.' : '');

function givePage(s: GameState): Page {
  const why = full(s);
  const all = sellable(s);
  const kinds = [...ITEM_GROUPS.map(([name]) => name), 'Other'].map((k) => ({ k, n: all.filter((id) => itemGroup(id) === k).length })).filter((x) => x.n);
  const rows = why ? [] : all.length <= LONG ? ofKind(s, ALL).map((id) => row(s, ALL, 0, id)) : kinds.map((x) => button(`give:${x.k}:0`, `${x.k} (${x.n})`));
  return {
    title: 'Hand something to the house', sub: '',
    text: [`The auctioneer sells it at the next auction and keeps ${CONSIGNMENT_FEE_PCT}%. Even so it beats a shop, but you wait for your stones.`],
    notes: [
      ...s.auction.consignments.map((c) => `With the house: ${fmtInt(c.qty)} ${plain(itemName(c.itemId))}, ${stones(c.payout)} when the hall next opens.`),
      ...(why ? [why] : all.length ? [] : ['You carry nothing the house would take.']),
    ],
    buttons: [...rows, back],
  };
}

const row = (s: GameState, kind: string, n: number, id: string): Button => button(`offer:${kind}:${n}:${id}`, `${plain(itemName(id))} ×${fmtInt(s.bank[id])}`, `${stones(consignmentValue(ITEMS[id].sellPrice, 1))} for one`);

function shelfPage(s: GameState, kind: string, n: number): Page {
  const all = ofKind(s, kind);
  if (full(s) || !all.length) return givePage(s);
  const { shown, more } = part(all, n, (p) => `give:${kind}:${p}`);
  return { title: 'What you carry', sub: kind === ALL ? '' : kind, text: [], notes: [], buttons: [...shown.map((id) => row(s, kind, n, id)), ...more, button('give', 'Back')] };
}

function offerPage(s: GameState, at: { kind: string; n: number; item: string }): Page {
  const id = at.item;
  if (full(s) || !takes(s, id)) return givePage(s);
  const max = spare(s, id);
  const price = ITEMS[id].sellPrice;
  const amounts = [...new Set([...AMOUNTS.filter((n) => n < max), max])];
  return {
    title: plain(itemName(id)), sub: `You hold ${fmtInt(s.bank[id])}`, text: tells(id),
    notes: [`It is sold at the next auction, and cannot be taken back.`, ...(max < Math.floor(s.bank[id]) ? ['One is your natal treasure and stays.'] : [])],
    buttons: [
      ...amounts.map((n) => button(`hand:${n}:${at.kind}:${at.n}:${id}`, `Hand over ${n === max && n > 1 ? `all ${fmtInt(n)}` : fmtInt(n)} for ${stones(consignmentValue(price, n))}`, `A shop would pay ${fmtInt(price * n)}`)),
      button(sellable(s).length <= LONG ? 'give' : `give:${at.kind}:${at.n}`, 'Back'),
    ],
  };
}
