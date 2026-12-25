// What a town's people do for you: a counter to buy and sell at, a doctor, a kitchen, tea and the talk over it, and the
// request board. The website's town sheet (ui/pages/SettlementPanel.tsx, ui/Wilds.tsx), as pages. Every price, limit and
// payment is the engine's (engine/systems/settlement.ts, wilds.ts, aroundFights.ts), and every press is that page's button.
//
// A button's id is its page and what it is about, parted by colons, an item last: "buy:Pills:0", "take:10:Pills:0:<item>".
import { doctorFee } from '../data/aroundFights';
import { MONSTERS } from '../data/combat';
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { SETTLEMENT_BY_ID, TIERS } from '../data/settlements';
import { DAY_REAL_SEC } from '../data/time';
import { REQUEST_WORDS } from '../data/wilds';
import type { Modifier } from '../data/types';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import { wounds } from '../engine/systems/aroundFights';
import { itemCount, mealOutcome } from '../engine/systems/inventory';
import { natalSpares } from '../engine/systems/natal';
import { regionName } from '../engine/systems/place';
import { courtesyHere } from '../engine/systems/recognition';
import { fameOffHere, infamyMarkupHere } from '../engine/systems/renown';
import { isLocked, junkForSale, menuHere, spareToSell, stallsHere, teasHere } from '../engine/systems/settlement';
import { sellValue } from '../engine/systems/unions';
import { boardDaysLeft, boardFor, deliverBlocker, listenBlocker, requestProgress, requestsHeld, rumourDaysLeft, rumoursHeld, rumourText, takeBlocker } from '../engine/systems/wilds';
import { about, describeModifier, duration } from '../ui/format';
import { ITEM_GROUPS, itemGroup } from '../ui/itemGroups';
import { itemStatLines } from '../ui/itemStats';
import { askPage } from './doorAsk';
import { steps } from './doorAuction';
import type { TownDoor } from './doors';
import { hear, hearButton } from './living/run';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const AMOUNTS = [1, 10, 100];
const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
const purse = (s: GameState): string => `You carry ${stones(s.spiritStones)}.`;
const list = (mods: Modifier[]): string => mods.map((m) => describeModifier(m.key, m.value)).join(', ');
/** Days of the world, with the time they take: a day is four minutes long. */
const days = (n: number): string => `${n === 1 ? 'a day' : `${n} days`} of the world (${about(n * DAY_REAL_SEC)})`;

export function townHome(g: Game, door: TownDoor, words = ''): Page {
  const page = door.is === 'board' ? boardPage(g, door) : door.is === 'teahouse' ? teaPage(g, door) : door.is === 'restaurant' ? menuPage(g, door, 0) : marketPage(g, door);
  return words ? { ...page, text: [words, ...page.text] } : page;
}

export function townPress(g: Game, door: TownDoor, id: string): Came {
  const s = g.state;
  const [verb, ...rest] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  if (door.is === 'board') {
    if (verb === 'hand') return pressed(() => g.deliverRequest(rest.join(':')), () => boardPage(g, door));
    if (verb === 'accept') return pressed(() => g.takeRequest(door.town.id, rest.join(':')), () => boardPage(g, door));
    if (verb === 'giveUp') return show(giveUpPage(g));
    if (verb === 'drop') {
      g.dropRequest(rest.join(':'));
      return show(boardPage(g, door));
    }
  } else if (door.is === 'teahouse') {
    if (verb === 'listen') return pressed(() => g.listenInTeahouse(), () => teaPage(g, door));
    if (verb === 'hear') {
      const told = hear(g, teaId(door), door.town.regionId);
      const page = teaPage(g, door);
      return show(told ? { ...page, text: [told.says.includes('“') ? told.says : `“${told.says}”`], notes: [told.note, ...page.notes].filter(Boolean) } : page);
    }
    if (verb === 'forget') {
      g.dropRumour(Number(rest[0]));
      return show(teaPage(g, door));
    }
    if (verb === 'tea') return show(mealPage(g, 'tea', rest[0]) ?? teaPage(g, door));
    if (verb === 'order') return pressed(() => g.takeTea(rest[0]), () => teaPage(g, door));
  } else if (door.is === 'restaurant') {
    if (verb === 'menu') return show(menuPage(g, door, Number(rest[0]) || 0));
    if (verb === 'dish') return show(mealPage(g, 'dish', rest.join(':')) ?? menuPage(g, door, 0));
    if (verb === 'order') return pressed(() => g.eatOut(rest.join(':')), () => menuPage(g, door, 0));
  } else {
    const at = (from: number) => ({ kind: rest[from], n: Number(rest[from + 1]) || 0, item: rest.slice(from + 2).join(':') });
    if (verb === 'buy') return show(rest.length ? shelfPage(g, 'buy', rest[0], Number(rest[1]) || 0) : kindsPage(g, 'buy'));
    if (verb === 'sell') return show(rest.length ? shelfPage(g, 'sell', rest[0], Number(rest[1]) || 0) : kindsPage(g, 'sell'));
    if (verb === 'goods') return show(goodsPage(g, at(0)));
    if (verb === 'mine') return show(minePage(g, at(0)));
    if (verb === 'take') {
      const toast = chronicled(g, () => g.buyGoods(at(1).item, Number(rest[0])));
      return show(goodsPage(g, at(1)), toast);
    }
    if (verb === 'part') {
      const toast = chronicled(g, () => g.sellGoods(at(1).item, Number(rest[0])));
      return show(itemCount(s, at(1).item) > 0 ? minePage(g, at(1)) : shelfPage(g, 'sell', at(1).kind, at(1).n), toast);
    }
    if (verb === 'junk') return show(junkPage(g));
    if (verb === 'junkAll') return pressed(() => g.sellJunk(), () => marketPage(g, door));
    // "Ask where something is found": its pages are doorAsk.ts's, and change nothing.
    if (verb === 'ask') return show(askPage(g, door, rest));
    if (verb === 'doctor') return pressed(() => g.seeDoctor(), () => marketPage(g, door));
  }
  return show(townHome(g, door));
}

// ---- The counter

/** What they carry that a market takes, the worth of each stack first. */
function sellable(s: GameState): string[] {
  const worth = (id: string) => ITEMS[id].sellPrice * s.bank[id];
  return Object.keys(s.bank)
    .filter((id) => s.bank[id] > 0 && (ITEMS[id]?.sellPrice ?? 0) > 0 && !isLocked(s, id) && natalSpares(s, id) > 0)
    .sort((a, b) => worth(b) - worth(a) || compareItems(a, b));
}

function marketPage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const off = Math.max(courtesyHere(s), fameOffHere(s));
  const more = infamyMarkupHere(s);
  const junk = junkForSale(s);
  const hurt = wounds(s);
  const fee = doctorFee(s.player.realm);
  const mine = sellable(s).length;
  return {
    title: 'The market', sub: `${door.town.name}, ${TIERS[door.town.tier].name.toLowerCase()}`, text: [],
    notes: [purse(s), ...(off ? [`Your name is good here: ${Math.round(off * 100)}% off its goods.`] : []), ...(more ? [`You are feared here, and charged ${Math.round(more * 100)}% more for it.`] : [])],
    buttons: [
      button('buy', 'See what is on the shelves', `${stallsHere(s).length} kinds of goods`),
      button('sell', 'Sell what you carry', mine ? `${mine} ${mine === 1 ? 'kind' : 'kinds'} they would take` : 'You are carrying nothing anyone here wants.', mine > 0),
      ...(junk.length ? [button('junk', `Sell your junk for ${stones(junk.reduce((n, j) => n + j.paid, 0))}`, 'What you marked as junk, and scrolls you already know')] : []),
      ...(hurt.length ? [button('doctor', `Send for the town’s doctor, ${stones(fee)}`, `Heals ${hurt.map((b) => b.name).join(', ')}`, s.spiritStones >= fee)] : []),
      button('ask', 'Ask where something is found'),
    ],
  };
}

const HERE = 'Made here';
const ALL = 'All';
type Side = 'buy' | 'sell';

/** The goods of one kind on one side of the counter. */
function goodsOf(s: GameState, side: Side, kind: string): string[] {
  if (side === 'sell') return sellable(s).filter((id) => kind === ALL || itemGroup(id) === kind);
  return stallsHere(s).filter((e) => (kind === HERE ? e.local : kind === ALL || itemGroup(e.itemId) === kind)).sort((a, b) => a.price - b.price || compareItems(a.itemId, b.itemId)).map((e) => e.itemId);
}

/** The kinds of goods, or the goods themselves when there are few. */
function kindsPage(g: Game, side: Side): Page {
  const s = g.state;
  if (goodsOf(s, side, ALL).length <= LONG) return shelfPage(g, side, ALL, 0);
  const kinds = [...(side === 'buy' ? [HERE] : []), ...ITEM_GROUPS.map(([name]) => name), 'Other'];
  return {
    title: side === 'buy' ? 'On the shelves' : 'What you carry', sub: '', text: [], notes: [purse(s)],
    buttons: [...kinds.map((k) => ({ k, n: goodsOf(s, side, k).length })).filter((x) => x.n).map((x) => button(`${side}:${x.k}:0`, `${x.k} (${x.n})`)), button('home', 'Back to the counter')],
  };
}

/** The part of a long list on this page, and the way to the next. */
function part(all: string[], n: number, id: (page: number) => string, long = LONG): { shown: string[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / long) - 1);
  const page = Math.min(Math.max(0, n), last);
  return { shown: all.slice(page * long, (page + 1) * long), more: last ? [button(id(page === last ? 0 : page + 1), page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : [] };
}

function shelfPage(g: Game, side: Side, kind: string, n: number): Page {
  const s = g.state;
  const all = goodsOf(s, side, kind);
  const { shown, more } = part(all, n, (page) => `${side}:${kind}:${page}`);
  const price = new Map(stallsHere(s).map((e) => [e.itemId, e.price]));
  const few = goodsOf(s, side, ALL).length <= LONG;
  const row = (id: string): Button => {
    const own = Math.floor(itemCount(s, id));
    if (side === 'buy') return button(`goods:${kind}:${n}:${id}`, `${itemName(id)}, ${stones(price.get(id)!)}${own ? ` (you hold ${amount(own)})` : ''}`);
    return button(`mine:${kind}:${n}:${id}`, `${itemName(id)} ×${amount(own)}, ${stones(sellValue(s, id))} each`);
  };
  return {
    title: side === 'buy' ? 'On the shelves' : 'What you carry', sub: kind === ALL ? '' : kind, text: all.length ? [] : ['Nothing of that kind is left.'], notes: [purse(s)],
    buttons: [...shown.map(row), ...more, few ? button('home', 'Back to the counter') : button(side, 'Other goods')],
  };
}

interface At { kind: string; n: number; item: string }

const tells = (id: string): string[] => [ITEMS[id].description, ...itemStatLines(id)].map(plain).filter(Boolean);

function goodsPage(g: Game, at: At): Page {
  const s = g.state;
  const entry = stallsHere(s).find((e) => e.itemId === at.item);
  if (!entry) return shelfPage(g, 'buy', at.kind, at.n);
  return {
    title: itemName(at.item), sub: `${stones(entry.price)} each`, text: tells(at.item), notes: [`${purse(s)} You hold ${amount(Math.floor(itemCount(s, at.item)))} of these.`],
    buttons: [...steps(AMOUNTS, s.spiritStones / entry.price).map((n) => button(`take:${n}:${at.kind}:${at.n}:${at.item}`, `Buy ${amount(n)} for ${stones(entry.price * n)}`, '', s.spiritStones >= entry.price * n)), button(`buy:${at.kind}:${at.n}`, 'Back to the shelves')],
  };
}

function minePage(g: Game, at: At): Page {
  const s = g.state;
  if (!ITEMS[at.item] || itemCount(s, at.item) <= 0) return shelfPage(g, 'sell', at.kind, at.n);
  const each = sellValue(s, at.item);
  const all = Math.floor(natalSpares(s, at.item));
  const spare = spareToSell(s, at.item);
  const amounts = [...new Set([...AMOUNTS.filter((n) => n <= spare), ...(spare > 0 ? [spare] : [])])].sort((a, b) => a - b);
  const sell = (n: number, label: string, under = '') => button(`part:${n}:${at.kind}:${at.n}:${at.item}`, `${label} for ${stones(each * n)}`, under);
  return {
    title: itemName(at.item), sub: `${stones(each)} each`, text: tells(at.item),
    notes: [`You hold ${amount(Math.floor(itemCount(s, at.item)))}.`, ...(spare < all ? [`${amount(all - spare)} of them are wanted by your queue or a goal of yours.`] : [])],
    buttons: [...amounts.map((n) => sell(n, n === all && n > 1 ? `Sell all ${amount(n)}` : `Sell ${amount(n)}`)), ...(all > spare ? [sell(all, `Sell all ${amount(all)}`, 'The ones you meant to keep go too')] : []), button(`sell:${at.kind}:${at.n}`, 'Back to what you carry')],
  };
}

function junkPage(g: Game): Page {
  const junk = junkForSale(g.state).sort((a, b) => b.paid - a.paid);
  const total = junk.reduce((n, j) => n + j.paid, 0);
  return {
    title: 'Sell your junk', sub: '', text: junk.slice(0, LONG).map((j) => `${amount(j.qty)} ${itemName(j.itemId)}, ${stones(j.paid)}`),
    notes: junk.length > LONG ? [`And ${junk.length - LONG} more ${junk.length - LONG === 1 ? 'kind' : 'kinds'}.`] : [],
    buttons: [button('junkAll', `Sell it all for ${stones(total)}`, '', junk.length > 0), button('home', 'Keep it')],
  };
}

// ---- The kitchen and the teahouse: one blessing at a time, from either

const MEALS_SHOWN = 6;

function menuPage(g: Game, door: TownDoor, n: number): Page {
  const s = g.state;
  const dishes = new Map(menuHere(s).map((d) => [d.itemId, d.price]));
  const { shown, more } = part([...dishes.keys()], n, (page) => `menu:${page}`);
  return {
    title: 'The kitchen', sub: door.town.name, text: [], notes: [purse(s), ...mealNow(s)],
    buttons: [...shown.map((id) => button(`dish:${id}`, `${itemName(id)}, ${stones(dishes.get(id)!)}`)), ...more],
  };
}

/** The meal's blessing they have now. */
function mealNow(s: GameState): string[] {
  const now = mealOutcome(s, '', 0);
  return now.current ? [`${now.current} is still with you, for ${duration(now.leftSec)}.`] : [];
}

/** One dish or tea, before it is ordered: what it does, and what it takes the place of. */
function mealPage(g: Game, what: 'tea' | 'dish', id: string): Page | null {
  const s = g.state;
  const tea = what === 'tea' ? teasHere(s).find((t) => t.id === id) : undefined;
  const dish = what === 'dish' ? menuHere(s).find((d) => d.itemId === id) : undefined;
  const food = dish && ITEMS[id]?.food;
  if (!tea && !(dish && food)) return null;
  const price = tea?.price ?? dish!.price;
  const buff = tea ? { name: tea.name, modifiers: tea.modifiers, durationSec: tea.durationSec } : food!.buff;
  const now = buff ? mealOutcome(s, buff.name, buff.durationSec) : null;
  return {
    title: tea?.name ?? itemName(id), sub: stones(price), text: [plain(tea?.description ?? ITEMS[id].description)],
    notes: [
      ...(food?.heal ? [`Restores ${amount(food.heal)} vitality.`] : []),
      ...(buff ? [`${list(buff.modifiers)}, for ${duration(buff.durationSec)}.`] : []),
      ...(now?.kind === 'replace' ? [`It takes the place of ${now.current}, which has ${duration(now.leftSec)} left.`] : []),
      purse(s),
    ],
    buttons: [button(`order:${id}`, 'Order it', '', s.spiritStones >= price), button('home', 'Something else')],
  };
}

/** Under this name it is kept that this town's tables have told of another place today (living/run.ts). */
const teaId = (door: TownDoor): string => `tea.${door.town.id}`;
function teaPage(g: Game, door: TownDoor): Page {
  const page = ownTeaPage(g, door);
  return page.buttons.length < LONG ? { ...page, buttons: [...page.buttons, ...hearButton(g.state, teaId(door), door.town.regionId)] } : page;
}
function ownTeaPage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const shut = listenBlocker(s);
  const held = rumoursHeld(s);
  return {
    title: 'The teahouse', sub: door.town.name, text: [], notes: [purse(s), ...mealNow(s), ...held.map((r) => `You have heard: ${plain(rumourText(r))} It goes stale in ${days(rumourDaysLeft(s, r))}.`)],
    buttons: [
      ...teasHere(s).slice(0, MEALS_SHOWN).map((t) => button(`tea:${t.id}`, `${t.name}, ${stones(t.price)}`)),
      button('listen', 'Listen to the talk at the tables', shut ?? 'One rumour a day here. Some are true. Go to the land it names to find out.', !shut),
      ...held.map((r) => button(`forget:${r.id}`, `Let the rumour about ${regionName(r.regionId)} go`)),
    ],
  };
}

// ---- The request board

type Held = ReturnType<typeof requestsHeld>[number];
const wanted = (r: Held): string => (r.kind === 'deliver' ? itemName(r.target) : (MONSTERS[r.target]?.name ?? r.target));

function boardPage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const board = boardFor(s, door.town.id);
  const held = requestsHeld(s);
  const here = held.filter((r) => r.kind === 'deliver' && r.townId === door.town.id);
  const others = held.filter((r) => !here.includes(r));
  return {
    title: 'The request board', sub: `${door.town.name}. New requests in ${days(boardDaysLeft(s))}`,
    text: board.length ? [] : ['Nothing is left on the board this week.'],
    notes: others.map((r) => `You carry: ${wanted(r)}, ${requestProgress(s, r)} of ${r.qty}, for ${stones(r.pay)}${r.kind === 'deliver' ? ` in ${SETTLEMENT_BY_ID[r.townId]?.name ?? 'its town'}` : ''}.`),
    buttons: [
      ...here.map((r) => button(`hand:${r.id}`, `Hand over ${r.qty} ${wanted(r)} for ${stones(r.pay)}`, deliverBlocker(s, r) ?? '', !deliverBlocker(s, r))),
      ...board.map((r) => button(`accept:${r.id}`, `${REQUEST_WORDS[r.kind].name}, ${stones(r.pay)}`, [plain(r.text), takeBlocker(s, r)].filter(Boolean).join(' '), !takeBlocker(s, r))),
      ...(held.length ? [button('giveUp', 'Give up a request')] : []),
    ],
  };
}

function giveUpPage(g: Game): Page {
  const s = g.state;
  return {
    title: 'Give up a request', sub: '', text: ['It does not come back to the board.'], notes: [],
    buttons: [...requestsHeld(s).map((r) => button(`drop:${r.id}`, `Give up: ${wanted(r)}, ${requestProgress(s, r)} of ${r.qty}`, plain(r.text))), button('home', 'Keep them')],
  };
}
