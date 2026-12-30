// Something made to order (engine/systems/world/commission.ts): the maker's list, one thing of it with its price, and what is ready.
// What was ordered of a maker who is in the game no more waits at every other one.
import { itemName } from '../../data/itemNames';
import { BOND_NAMES, type MadeDef, type MakerDef } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import { haveAnyGrade } from '../../engine/systems/inventory';
import { canTakeBack, feeBack, orderedWhy, ordersAt, placeOrder, priceOf, takeBack, takeOrders, type OrderView } from '../../engine/systems/world/commission';
import { PLEDGED } from '../../engine/systems/world/state';
import { about, fmtInt } from '../../ui/format';
import { tells } from '../doorAuction';
import { part } from '../doorCraft';
import { button, came, type Page } from '../page';
import { SPOT_BY_ID } from '../spots/run';
import { bondStage } from './bonds';
import { DEF } from './defs';
import { wasRead } from './read';
import { keyOf, type Ctx, type Handler } from './registry';

const and = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);
/** How well the maker knows them. One who has no name in the definition knows nobody. */
function stage(g: Game, c: Ctx, def: MakerDef): number {
  const spot = SPOT_BY_ID.get(c.place);
  return spot && def.who ? bondStage(g.state, spot, def.who) : 0;
}
/** This maker, and every one that is gone from the game with something of theirs. */
function makers(g: Game, c: Ctx, def: MakerDef): string[] {
  const ids = [...DEF.makers.keys()];
  const gone = g.state.kept.world.orders.map((o) => o.maker).filter((m) => m !== PLEDGED && !ids.some((id) => m === id || m.endsWith(`.${id}`)));
  return [...new Set([keyOf(c, def), ...gone])];
}
const views = (g: Game, c: Ctx, def: MakerDef): OrderView[] => makers(g, c, def).flatMap((m) => ordersAt(g.state, m));
const soonest = (all: OrderView[]): number => Math.min(...all.filter((v) => !v.ready).map((v) => v.nextSec));
/** So many of a thing, as a button says it. What does not fit goes by its own name, without that of its kind: "Formation Disc: ". */
const LABEL = 42;
function labelOf(m: MadeDef): string {
  const all = `${m.n > 1 ? `${m.n} ` : ''}${itemName(m.what)}`;
  return all.length > LABEL ? all.replace(/[^:]*: /, m.n > 1 ? `${m.n} ` : '') : all;
}
const known = (bond: number): string => (bond >= 5 ? 'Only for family' : `Only for ${bond === 1 ? 'an' : 'a'} ${BOND_NAMES[bond].toLowerCase()}`);

function home(g: Game, c: Ctx, def: MakerDef, page: number, says = def.says): Page {
  const all = views(g, c, def), ready = all.filter((v) => v.ready), waits = all.filter((v) => !v.ready), bond = stage(g, c, def);
  const { shown, more } = part(def.makes, page, (p) => `more:${p}`);
  return {
    title: def.name, sub: '', text: [says],
    notes: [
      ...(ready.length ? [`Ready for you: ${and(ready.map((v) => `${v.n} ${itemName(v.what)}`))}.`] : []),
      ...(waits.length ? [`Being made: ${and(waits.map((v) => `${v.n} ${itemName(v.what)} (${about(v.nextSec)})`))}.`] : []),
    ],
    buttons: [
      ...(ready.length ? [button('take', ready.length > 1 ? 'Fetch what is ready' : 'Fetch it')] : []),
      ...shown.map((m) => button(`pick:${m.what}`, labelOf(m), bond < (m.bond ?? 0) ? known(m.bond!) : `${fmtInt(priceOf(m))} spirit stones, ${about(m.hours * 3600)}`)),
      ...more,
    ],
  };
}
function pick(g: Game, c: Ctx, def: MakerDef, m: MadeDef): Page {
  const s = g.state, why = orderedWhy(s, keyOf(c, def), m, stage(g, c, def)), waits = wasRead('takeBack') && views(g, c, def).some((v) => v.ready && v.what === m.what);
  const [words = '', ...numbers] = tells(m.what);
  return {
    title: itemName(m.what), sub: def.name, text: [words, numbers.join('; ')].filter(Boolean),
    notes: [
      `It takes ${and(m.uses.map(([id, n]) => `${n} ${itemName(id)} (you have ${fmtInt(haveAnyGrade(s, id))})`))}.`,
      `The work costs ${fmtInt(priceOf(m))} spirit stones, and you have ${fmtInt(s.spiritStones)}. It takes ${about(m.hours * 3600)}, and then it waits for you.`,
      def.who ? 'Now and then it turns out better than you asked. For a friend it does so more often.' : 'Now and then it turns out better than you asked.',
      ...(wasRead('takeBack') ? ['You can take the order back until it is ready. Your materials come back in their plainest grade. Your stones come back only in the first hour, before the work begins.'] : []),
    ],
    // How many are being made stands in the press: a second press of the same page orders nothing more.
    buttons: [button(`make:${s.kept.world.orders.length}:${m.what}`, m.n > 1 ? `Order ${m.n} of them` : 'Order it', why ?? '', !why), ...(waits ? [button('take', 'Fetch what is ready')] : []), ...(wasRead('takeBack') && canTakeBack(s, keyOf(c, def), m) ? [button(`back:${m.what}`, 'Take an order back')] : []), button('home', 'See the rest')],
  };
}
/** Asked once more, with all that is lost by it. */
function back(g: Game, c: Ctx, def: MakerDef, m: MadeDef): Page {
  const fee = feeBack(g.state, keyOf(c, def), m);
  return {
    title: 'Take an order back', sub: def.name, text: [`${m.n} ${itemName(m.what)}, not ready yet.`],
    notes: [`You get back ${and(m.uses.map(([id, n]) => `${n} ${itemName(id)}`))}, in the plainest grade. If you gave better ones, the difference is lost.`, fee ? `The work has not begun, so you get back your ${fmtInt(fee)} spirit stones too.` : `The work has begun, so the ${fmtInt(priceOf(m))} spirit stones that you paid are lost.`],
    // As with ordering: a second press of the same page takes nothing more back. What comes back stands in the press too, so that nobody
    // loses stones by a page that still promised them.
    buttons: [button(`undo:${g.state.kept.world.orders.length}:${fee}:${m.what}`, 'Take it back'), button('home', 'Leave it')],
  };
}

export const order: Handler<'order'> = {
  button(g, c, w) {
    const def = DEF.makers.get(w.maker);
    if (!def) return { label: '', hide: true };
    const all = views(g, c, def), ready = all.filter((v) => v.ready).length;
    return { label: 'Have something made', under: ready ? `${ready} ready for you` : all.length ? `Yours is ready in ${about(soonest(all))}` : '' };
  },
  press(g, c, w, inner) {
    const def = DEF.makers.get(w.maker);
    if (!def) return came({});
    const [verb = '', ...rest] = (inner ?? 'home').split(':');
    if (verb === 'more') return came({ page: home(g, c, def, Number(rest[0])) });
    if (verb === 'take') {
      const got = makers(g, c, def).flatMap((m) => g.world((x) => takeOrders(x, m)));
      const toast = got.length ? [`You fetch ${and(got.map((x) => `${x.qty} ${itemName(x.itemId)}`))}.`, ...(got.some((x) => x.fine) ? ['It turned out better than you asked.'] : [])].join(' ') : '';
      return came({ toast, page: home(g, c, def, 0, got.length ? def.done : def.says) });
    }
    const counted = verb === 'make' || verb === 'undo', what = rest.slice(verb === 'undo' ? 2 : counted ? 1 : 0).join(':'), m = def.makes.find((x) => x.what === what);
    const undoes = wasRead('takeBack') && (verb === 'back' || verb === 'undo');
    if (!m || (verb !== 'pick' && verb !== 'make' && !undoes)) return came({ page: home(g, c, def, 0) });
    if (verb === 'pick') return came({ page: pick(g, c, def, m) });
    if (verb === 'back') return came({ page: canTakeBack(g.state, keyOf(c, def), m) ? back(g, c, def, m) : home(g, c, def, 0) });
    if (Number(rest[0]) !== g.state.kept.world.orders.length) return came({ page: home(g, c, def, 0) });
    if (verb === 'undo') {
      if (canTakeBack(g.state, keyOf(c, def), m) && Number(rest[1]) !== feeBack(g.state, keyOf(c, def), m)) return came({ page: back(g, c, def, m) });
      const got = g.world((x) => takeBack(x, keyOf(c, def), m));
      return came({ toast: !got ? '' : got.fee ? `You take the order back, with your materials and ${fmtInt(got.fee)} spirit stones.` : 'You take the order back, and your materials with it.', page: home(g, c, def, 0) });
    }
    const key = keyOf(c, def), bond = stage(g, c, def), why = orderedWhy(g.state, key, m, bond);
    if (why || !g.world((x) => placeOrder(x, key, m, bond))) return came({ toast: why ?? '', page: pick(g, c, def, m) });
    return came({ toast: `It is being made. Come back in ${about(m.hours * 3600)}, or whenever you like.`, page: home(g, c, def, 0) });
  },
};
