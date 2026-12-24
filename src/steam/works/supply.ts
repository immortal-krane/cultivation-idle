// Goods for a house (engine/systems/world/supply.ts): what it wants this week, what is paid for it, and what they call them there by now.
import { itemName } from '../../data/itemNames';
import { SUPPLY_AT, type Goods, type SupplyDef } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import { haveAnyGrade } from '../../engine/systems/inventory';
import { ordersLeft } from '../../engine/systems/orders';
import { boardDaysLeft, boardWeek } from '../../engine/systems/wilds';
import { suppliedNow, supplyHouse, supplyPay, supplyRank, supplyWhy, timesSupplied, wantNow } from '../../engine/systems/world/supply';
import { fmtInt } from '../../ui/format';
import { button, came, type Page } from '../page';
import { DEF } from './defs';
import { keyOf, type Ctx, type Handler } from './registry';

const and = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);
const wantsOf = (def: SupplyDef): Goods[] => def.wants.map((x) => x.goods);

/** `says`: told instead of what the house is, once something was brought. */
function home(g: Game, c: Ctx, def: SupplyDef, says?: string): Page {
  const s = g.state, key = keyOf(c, def), times = timesSupplied(s, key), rank = supplyRank(times);
  const want = def.wants[wantNow(s, key, def.wants.length)], had = suppliedNow(s, key), why = supplyWhy(s, key, c.land, wantsOf(def)), left = ordersLeft(s, c.land), days = boardDaysLeft(s);
  const next = rank < SUPPLY_AT.length ? SUPPLY_AT[rank] - times : 0;
  return {
    title: def.name, sub: rank ? def.ranks[rank - 1] : '',
    text: says ? [says] : had ? [def.says] : times ? [want.says] : [def.says, want.says],
    notes: [
      ...(had ? [`They have what they need. In ${days === 1 ? 'a day' : `${days} days`} they want something else.`] : [
        `This week: ${and(want.goods.map(([id, n]) => `${n} ${itemName(id)} (you have ${fmtInt(haveAnyGrade(s, id))})`))}. It pays ${fmtInt(supplyPay(c.land, want.goods))} spirit stones.`,
        `It is one of the requests this land has in a week. ${left ? `${left} ${left === 1 ? 'is' : 'are'} left.` : 'None are left.'}`,
      ]),
      ...(times ? [`You have supplied them ${times === 1 ? 'once' : `${times} times`}.${next ? ` ${next === 1 ? 'Once' : `${next} times`} more, and they have another name for you: ${def.ranks[rank]}.` : ''}`] : []),
    ],
    // The week stands in the press: a page left open since then hands over nothing that was not asked about.
    buttons: had ? [] : [button(`give:${boardWeek(s)}`, 'Hand it over', why ?? '', !why)],
  };
}

export const supply: Handler<'supply'> = {
  button(g, c, w) {
    const def = DEF.supplies.get(w.house);
    if (!def?.wants.length) return { label: '', hide: true };
    const key = keyOf(c, def), want = def.wants[wantNow(g.state, key, def.wants.length)];
    return { label: 'Bring them supplies', under: suppliedNow(g.state, key) ? 'They have what they need for this week' : `They want ${and(want.goods.map(([id, n]) => `${n} ${itemName(id)}`))}` };
  },
  press(g, c, w, inner) {
    const def = DEF.supplies.get(w.house);
    if (!def?.wants.length) return came({});
    if (inner !== `give:${boardWeek(g.state)}`) return came({ page: home(g, c, def) });
    const key = keyOf(c, def), why = supplyWhy(g.state, key, c.land, wantsOf(def));
    const done = why ? null : g.world((x) => supplyHouse(x, key, c.land, wantsOf(def)));
    if (!done) return came({ toast: why ?? '', page: home(g, c, def) });
    return came({ toast: `You are paid ${fmtInt(done.paid)} spirit stones.`, page: home(g, c, def, done.up ? def.thanks[done.rank - 1] : 'It is counted, carried in and written down.') });
  },
};
