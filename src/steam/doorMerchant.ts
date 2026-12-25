// The travelling merchants, the rough stones on the market's table, and the merchants' standing order. The website's stalls
// and rounds (ui/Merchants.tsx, ui/Finds.tsx) and its Returning Customer (ui/pages/ImprintPanel.tsx), as pages. Where each
// merchant is, what they lay out and what is in a stone are the engine's (engine/systems/merchants.ts, finds.ts,
// standingOrder.ts), and every press is the website's button.
//
// A button's id is its page and what it is about, parted by colons: "ware:<merchant>:<item>", "cut:<stone>".
import { KINDNESS_DISCOUNT } from '../data/carry';
import { ITEMS } from '../data/items';
import { itemName } from '../data/itemNames';
import { ORDER_MARKUP, ORDER_MONTH_DAYS, ORDER_REALM } from '../data/merchants';
import { DAY_REAL_SEC } from '../data/time';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { cutBlocker, lookInside, lookSenseNeeded, roughStones } from '../engine/systems/finds';
import { orderQuote } from '../engine/systems/foundationsClarity';
import { customerMerchant, heldListing } from '../engine/systems/imprintExtras';
import { impNow } from '../engine/systems/imprints';
import { itemCount } from '../engine/systems/inventory';
import { allMerchants, introduced, merchantBlocker, merchantsHere, merchantStock, merchantVisit, type MerchantOffer, type MerchantWhere } from '../engine/systems/merchants';
import { spiritualSense } from '../engine/systems/sense';
import { tradeBlocker } from '../engine/systems/settlement';
import { orderBlocker, orderFee, orderMaterials, orderPerDay } from '../engine/systems/standingOrder';
import { duration, fmtInt, pct } from '../ui/format';
import { better, part, purse, stones, tells, whole } from './doorAuction';
import type { TownDoor } from './doors';
import { button, came, chronicled, plain, type Button, type Came, type Page } from './page';

const back = button('home', 'Back');
const called = (w: MerchantWhere): string => `${w.merchant.name}, ${w.merchant.title}`;
const lot = (o: { itemId: string; qty: number }): string => `${o.qty > 1 ? `${fmtInt(o.qty)} ` : ''}${plain(itemName(o.itemId))}`;
/** The merchants with a cart open here: a town taken by invaders keeps its whole market shut, theirs with it. */
const carts = (s: GameState): MerchantWhere[] => (tradeBlocker(s, 'market') ? [] : merchantsHere(s));
const cartOf = (s: GameState, id: string): MerchantWhere | undefined => carts(s).find((w) => w.merchant.id === id);
const wareOf = (s: GameState, w: MerchantWhere, item: string): MerchantOffer | undefined => merchantStock(s, w.merchant, w.visit).find((o) => o.itemId === item);

export function merchantHome(g: Game, _door: TownDoor, words: string): Page {
  const s = g.state;
  const here = carts(s);
  const table = roughStones(s).length;
  const shut = tradeBlocker(s, 'market');
  return {
    title: 'The travelling merchants', sub: '', text: words ? [words] : [],
    notes: [
      ...(shut ? [shut] : []),
      ...allMerchants(s).filter((w) => !here.some((h) => h.merchant.id === w.merchant.id))
        .map((w) => `${called(w)}, is ${w.here ? `in ${w.town.name} for ${duration(w.secondsLeft)} more` : `on the road to ${w.town.name}, there in ${duration(w.secondsLeft)}`}.`),
    ],
    buttons: [
      ...here.map((w) => button(`cart:${w.merchant.id}`, called(w), `In town for ${duration(w.secondsLeft)} more`)),
      ...waiting(s),
      ...(table && !shut ? [button('stones', `Rough stones (${table})`, 'Bought and cut on the spot')] : []),
      ...(orderShown(s) ? [button('order:0', 'A standing order', s.standingOrder ? orderNow(s) : 'One immortal material, brought to you every day')] : []),
    ],
  };
}

export function merchantPress(g: Game, door: TownDoor, id: string): Came {
  const s = g.state;
  const [verb, ...rest] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  const home = () => merchantHome(g, door, '');
  const w = cartOf(s, rest[0]);
  const item = rest.slice(1).join(':');
  const ware = w && wareOf(s, w, item);
  if (verb === 'cart' && w) return show(cartPage(s, w));
  if (w && ware && !ware.sold) {
    if (verb === 'ware') return show(warePage(s, w, ware));
    if (verb === 'buy') return merchantBlocker(s, w.merchant.id, item) ? show(warePage(s, w, ware)) : pressed(() => g.buyFromMerchant(w.merchant.id, item), () => cartPage(g.state, w));
    if (verb === 'hold') return show(holds(s, w) ? holdPage(s, w, ware) : warePage(s, w, ware));
    if (verb === 'keep') return holds(s, w) ? pressed(() => g.holdListing(w.merchant.id, item), () => cartPage(g.state, w)) : show(warePage(s, w, ware));
  }
  if (w && (verb === 'ware' || verb === 'buy' || verb === 'hold' || verb === 'keep')) return show(cartPage(s, w));
  if (verb === 'fetch') return heldNow(s)?.itemId === item && customerMerchant(s) === rest[0] ? pressed(() => g.buyHeld(rest[0]), home) : show(home());
  if (verb === 'stones') return show(stonesPage(s));
  if (verb === 'cut') return pressed(() => g.buyAndCut(rest.join(':')), () => stonesPage(g.state));
  if (orderShown(s)) {
    const material = rest.join(':');
    if (verb === 'order') return show(orderPage(s, whole(rest[0])));
    if (s.standingOrder) {
      const o = s.standingOrder;
      // The engine lets go of a lapsed order before it looks whether the month can be paid: only the website's button knows better.
      if (verb === 'resume' && o.lapsed && s.spiritStones >= orderFee(o.itemId)) return pressed(() => g.resumeStandingOrder(), () => orderPage(g.state, 0));
      if (verb === 'cancel' && !o.ends) return show(cancelPage(s));
      if (verb === 'stop' && !o.ends) {
        g.cancelStandingOrder();
        return show(orderPage(g.state, 0), g.state.standingOrder ? 'The order is cancelled. The days already paid for still come.' : 'The order is dropped.');
      }
      return show(verb === 'material' || verb === 'place' || verb === 'resume' || verb === 'cancel' || verb === 'stop' ? orderPage(s, 0) : home());
    }
    // An order placed over another would take a second month's stones and lose the first: the website offers it only while there is none.
    if (verb === 'material') return show(materialPage(s, material));
    if (verb === 'place') return orderBlocker(s, material) ? show(materialPage(s, material)) : pressed(() => g.placeStandingOrder(material), () => orderPage(g.state, 0));
  }
  return show(home());
}

// ---- A merchant's cart

function cartPage(s: GameState, w: MerchantWhere): Page {
  const stock = merchantStock(s, w.merchant, w.visit);
  return {
    title: w.merchant.name, sub: w.merchant.title, text: [`“${plain(w.merchant.greeting)}”`, ...(stock.length ? [] : ['Nothing on the cart for somebody of your standing this time.'])],
    notes: [`In town for ${duration(w.secondsLeft)} more.`, ...purse(s), ...(introduced(s) ? [`Your letter of introduction: ${pct(KINDNESS_DISCOUNT)} off your next purchase, already in these prices.`] : [])],
    buttons: [...stock.map((o) => button(`ware:${w.merchant.id}:${o.itemId}`, `${lot(o)}, ${stones(o.price)}`, o.sold ? 'Yours. They will have more next time round.' : '', !o.sold)), back],
  };
}

function warePage(s: GameState, w: MerchantWhere, o: MerchantOffer): Page {
  const why = merchantBlocker(s, w.merchant.id, o.itemId);
  const at = `${w.merchant.id}:${o.itemId}`;
  return {
    title: lot(o), sub: stones(o.price), text: tells(o.itemId), notes: [...purse(s), `You hold ${fmtInt(itemCount(s, o.itemId))} of these.`, ...better(s, o.itemId)],
    buttons: [
      button(`buy:${at}`, `Buy ${o.qty > 1 ? 'them' : 'it'} for ${stones(o.price)}`, !why ? '' : s.spiritStones < o.price ? 'More than you have.' : why, !why),
      ...(holds(s, w) ? [button(`hold:${at}`, 'Ask them to hold it for you', 'At this price, until their next visit')] : []),
      button(`cart:${w.merchant.id}`, 'Back to the cart'),
    ],
  };
}

// ---- Returning Customer: one thing held for them

/** What is held for them now, by the merchant they are a customer of. */
function heldNow(s: GameState): ReturnType<typeof heldListing> {
  const who = customerMerchant(s);
  return who ? heldListing(s, merchantVisit(s, who)) : null;
}
/** Whether this merchant would set something aside for them now. */
const holds = (s: GameState, w: MerchantWhere): boolean => customerMerchant(s) === w.merchant.id && !heldNow(s);

function waiting(s: GameState): Button[] {
  const h = heldNow(s);
  const who = customerMerchant(s);
  const name = allMerchants(s).find((w) => w.merchant.id === who)?.merchant.name;
  if (!h || !name || !ITEMS[h.itemId]) return [];
  const can = s.spiritStones >= h.price;
  return [button(`fetch:${who}:${h.itemId}`, `Collect what ${name} holds for you, ${stones(h.price)}`, `${lot(h)}${can ? '' : '. More than you have.'}`, can)];
}

function holdPage(s: GameState, w: MerchantWhere, o: MerchantOffer): Page {
  const at = `${w.merchant.id}:${o.itemId}`;
  return {
    title: `Have ${lot(o)} held`, sub: stones(o.price),
    text: [`${w.merchant.name} sets it aside at this price until their next visit, and you can collect it from wherever you are. They hold one thing at a time.`],
    notes: impNow(s).customer ? [] : ['The first merchant to hold something for you stays the one for this life.'],
    buttons: [button(`ware:${at}`, 'Not this'), button(`keep:${at}`, 'Have it held')],
  };
}

// ---- The rough stones

function stonesPage(s: GameState): Page {
  const table = roughStones(s);
  const wants = lookSenseNeeded(s);
  const sense = spiritualSense(s);
  return {
    title: 'Rough stones', sub: '', text: [table.length ? 'Bought and cut on the spot. Most are rock. A few are not.' : 'You have cut every stone on the table today.'],
    notes: [...purse(s), ...(table.length ? [sense >= wants ? 'Your spiritual sense reaches inside them.' : `A spiritual sense of ${fmtInt(wants)} would see inside. Yours is ${fmtInt(sense)}.`] : [])],
    buttons: [
      ...table.map((st) => {
        const why = cutBlocker(s, st);
        const seen = lookInside(s, st);
        return button(`cut:${st.id}`, st.name, [seen ? `Inside: ${seen}.` : 'You cannot tell what is inside.', `Bought and cut for ${stones(st.price)}.`, why && s.spiritStones < st.price ? 'More than you have.' : why].filter(Boolean).join(' '), !why);
      }),
      back,
    ],
  };
}

// ---- The standing order

const orderShown = (s: GameState): boolean => s.player.realm >= ORDER_REALM && (orderMaterials(s).length > 0 || !!s.standingOrder);
const untilDay = (s: GameState, day: number): string => duration(Math.max(0, day * DAY_REAL_SEC - s.time.worldSec));
const daily = (id: string): string => `${fmtInt(orderPerDay(id))} ${plain(itemName(id))} a day`;
const materials = (s: GameState): string[] => orderMaterials(s).map((a) => a.outputs[0].itemId);

function orderNow(s: GameState): string {
  const o = s.standingOrder!;
  return o.lapsed ? 'Lapsed: a month’s fee could not be paid' : o.ends ? `Cancelled: ${untilDay(s, o.paidTo)} of paid days left` : daily(o.itemId);
}

/** An order's terms: what comes, how often, and what each one costs. */
function terms(id: string): string[] {
  const q = orderQuote(id);
  return q ? [`Brings ${fmtInt(q.perDelivery)} every ${duration(q.everySec)} (${fmtInt(q.perHour)} an hour), for ${stones(q.monthFee)} each month of ${duration(q.monthSec)}: ${fmtInt(q.eachPrice)} for each one brought.`] : [];
}

function orderPage(s: GameState, n: number): Page {
  const o = s.standingOrder;
  if (!o) {
    const { shown, more } = part(materials(s), n, (p) => `order:${p}`);
    return {
      title: 'A standing order', sub: '', notes: purse(s),
      text: [`The merchants will bring one immortal material every day, paid a month (${ORDER_MONTH_DAYS} days) ahead. It saves a trip, at ${ORDER_MARKUP} times its worth.`],
      buttons: [...shown.map((id) => button(`material:${id}`, plain(itemName(id)), `${fmtInt(orderPerDay(id))} a day, ${stones(orderFee(id))} a month`)), ...more, back],
    };
  }
  const fee = orderFee(o.itemId);
  return {
    title: 'A standing order', sub: daily(o.itemId), text: terms(o.itemId),
    notes: [
      o.lapsed ? 'Lapsed: a month’s fee could not be paid. Nothing comes until you take it up again.'
        : o.ends ? `Cancelled: the paid days come for ${untilDay(s, o.paidTo)} more, then it ends. Nothing more is charged.`
          : `Next delivery in ${untilDay(s, o.deliveredTo)}, next charge in ${untilDay(s, o.paidTo)}. A month you cannot pay lapses the order.`,
      `You carry ${stones(s.spiritStones)}.`,
    ],
    buttons: [
      ...(o.lapsed ? [button('resume', `Take it up again for ${stones(fee)}`, s.spiritStones < fee ? 'More than you have.' : '', s.spiritStones >= fee)] : []),
      ...(o.ends ? [] : [button('cancel', o.lapsed ? 'Drop the order' : 'Cancel the order')]),
      back,
    ],
  };
}

function materialPage(s: GameState, id: string): Page {
  if (!materials(s).includes(id)) return orderPage(s, 0);
  const why = orderBlocker(s, id);
  return {
    title: plain(itemName(id)), sub: daily(id), text: [plain(ITEMS[id].description), ...terms(id)], notes: ['The first month is paid now, and the first delivery comes tomorrow.', ...purse(s)],
    buttons: [button(`place:${id}`, `Place the order for ${stones(orderFee(id))}`, why ?? '', !why), button('order:0', 'Back')],
  };
}

function cancelPage(s: GameState): Page {
  const lapsed = !!s.standingOrder?.lapsed;
  return {
    title: lapsed ? 'Drop the order' : 'Cancel the order', sub: '', text: [lapsed ? 'It is gone, and you would place a new one.' : 'The days already paid for still come. Nothing more is charged.'], notes: [],
    buttons: [button('order:0', 'Keep it'), button('stop', lapsed ? 'Drop it' : 'Cancel it')],
  };
}
