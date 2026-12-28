// The page of a house of pledges (engine/systems/world/pledge.ts): what they would lend for each thing, and what is there of theirs. One
// thing at a time, asked once more with both prices before it goes. Every such house has every ticket.
//
// "give:<page>" is the list, "ask:<item>" one of it, "leave:<so many there>:<item>" leaves it, "fetch:<so many there>:<item>" has it back.
import { ITEMS } from '../../data/items';
import { itemName } from '../../data/itemNames';
import type { GameState } from '../../engine/state';
import { pledge as leave, pledged, pledgePays, pledgeWhy, redeem, redeemCosts, redeemWhy } from '../../engine/systems/world/pledge';
import { purse, stones } from '../doorAuction';
import { part } from '../doorCraft';
import { button, came, type Page } from '../page';
import { wasRead } from './read';
import type { Handler } from './registry';

const count = (s: GameState): number => s.kept.world.orders.length;
function home(s: GameState): Page {
  const mine = pledged(s);
  return {
    title: 'Pledges', sub: '', text: ['You leave a thing here and are given half of what a shop would pay for it. The house keeps it for you as long as you live, and wants a quarter more to give it back.'], notes: purse(s),
    buttons: [button('give:0', 'Leave something here'), ...mine.map((id) => { const why = redeemWhy(s, id); return button(`fetch:${count(s)}:${id}`, `Fetch ${itemName(id)}`, why ?? stones(redeemCosts(id)), !why); })],
  };
}
function list(s: GameState, n: number): Page {
  const all = Object.keys(s.bank).filter((id) => ITEMS[id] && pledgePays(id) > 0 && ITEMS[id].category !== 'currency').sort((a, b) => pledgePays(b) - pledgePays(a)), { shown, more } = part(all, n, (p) => `give:${p}`);
  return { title: 'Leave something here', sub: 'Pledges', text: all.length ? [] : ['You have nothing with you that they would lend for.'], notes: [], buttons: [...shown.map((id) => { const why = pledgeWhy(s, id); return button(`ask:${id}`, itemName(id), why ?? `They lend ${stones(pledgePays(id))}`, !why); }), ...more, button('home', 'Back')] };
}
const ask = (s: GameState, id: string): Page => ({
  title: itemName(id), sub: 'Pledges', text: [`They give you ${stones(pledgePays(id))} for it now. To have it back costs ${stones(redeemCosts(id))}.`], notes: ['Nothing that is pledged comes with you into another life.'],
  buttons: [button(`leave:${count(s)}:${id}`, 'Leave it here'), button('give:0', 'Keep it')],
});

export const pledge: Handler<'pledge'> = {
  button: (g) => (wasRead('pledges') ? { label: 'Leave something as a pledge', under: pledged(g.state).length ? `${pledged(g.state).length} of yours here` : '' } : { label: '', hide: true }),
  press(g, _, __, inner) {
    const s = g.state, [verb = '', ...rest] = (inner ?? 'home').split(':');
    if (!wasRead('pledges')) return came({});
    if (verb === 'give') return came({ page: list(s, Number(rest[0])) });
    if (verb === 'ask') { const id = rest.join(':'), why = pledgeWhy(s, id); return came(why ? { toast: why, page: home(s) } : { page: ask(s, id) }); }
    // How many wait stands in the press: a second press of the same page does nothing.
    if ((verb === 'leave' || verb === 'fetch') && Number(rest[0]) === count(s)) {
      const id = rest.slice(1).join(':'), why = g.world((x) => (verb === 'leave' ? leave(x, id) : redeem(x, id)));
      return came({ toast: why ?? (verb === 'leave' ? `You leave it there, for ${stones(pledgePays(id))}.` : `You have it back: ${itemName(id)}.`), page: home(g.state) });
    }
    return came({ page: home(s) });
  },
};
