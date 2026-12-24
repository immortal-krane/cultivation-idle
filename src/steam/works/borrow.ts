// Something lent (engine/systems/world/loan.ts): what a keeper lends, what they have of it, and bringing it back. What was lent by
// a keeper who is in the game no more, or is on no list any longer, can be left with any other.
import type { LenderDef, LentDef } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import { borrowIt, bringBack, daysLeft, isLate, lendWhy, loanOf, loansFrom, type Loan } from '../../engine/systems/world/loan';
import { part } from '../doorCraft';
import { button, came, type Page } from '../page';
import { DEF } from './defs';
import { keyOf, type Ctx, type Handler } from './registry';

const days = (n: number): string => (n === 1 ? 'a day' : `${n} days`);
/** Theirs, from here. */
const mine = (g: Game, key: string, thing: string): Loan | undefined => loansFrom(g.state, key).find((x) => x.thing === thing);
/** The definition a loan was made by, or nothing when it is gone. */
const lentBy = (x: Loan): LentDef | undefined => [...DEF.lenders.values()].find((d) => x.lender === d.id || (!d.place && x.lender.endsWith(`.${d.id}`)))?.things.find((t) => t.id === x.thing);
const lost = (g: Game): Loan[] => g.state.kept.world.loans.filter((x) => !lentBy(x));

function stands(g: Game, key: string, t: LentDef): string {
  const loan = mine(g, key, t.id);
  if (!loan) return '';
  const left = daysLeft(g.state, loan, t.days);
  return left < 0 ? `You have it, and it is ${days(-left)} late` : left ? `You have it for ${days(left)} more` : 'You have it, and it is due today';
}
function home(g: Game, c: Ctx, def: LenderDef, page = 0, says?: string): Page {
  const key = keyOf(c, def), { shown, more } = part(def.things, page, (p) => `more:${p}`);
  return {
    title: def.name, sub: '', text: [says ?? (isLate(g.state, key, def.things) ? def.late : def.says)], notes: [],
    buttons: [
      ...shown.map((t) => button(`thing:${t.id}`, t.name, stands(g, key, t) || (loanOf(g.state, t.id) ? 'You have one from somewhere else' : `Lent for ${days(t.days)}`))), ...more,
      ...(lost(g).length ? [button('lost', 'Leave what nobody asks for', 'Something borrowed, and its keeper is gone')] : []),
    ],
  };
}
function thing(g: Game, c: Ctx, def: LenderDef, t: LentDef): Page {
  const key = keyOf(c, def), here = stands(g, key, t), why = lendWhy(g.state, key, def.things, t.id);
  return {
    title: t.name, sub: def.name, text: [t.says], notes: [here ? `${here}.` : `It is lent for ${days(t.days)}, and stays theirs.`],
    buttons: [here ? button(`back:${t.id}`, 'Give it back') : button(`take:${t.id}`, 'Borrow it', why ?? '', !why), button('home', 'See the rest')],
  };
}

export const borrow: Handler<'borrow'> = {
  button(g, c, w) {
    const def = DEF.lenders.get(w.lender);
    if (!def) return { label: '', hide: true };
    const key = keyOf(c, def), n = loansFrom(g.state, key).length;
    return { label: 'Borrow something', under: isLate(g.state, key, def.things) ? 'Something you have is late' : n ? `You have ${n} ${n === 1 ? 'thing' : 'things'} from here` : '' };
  },
  press(g, c, w, inner) {
    const def = DEF.lenders.get(w.lender);
    if (!def) return came({});
    const [verb = '', ...rest] = (inner ?? 'home').split(':'), id = rest.join(':'), key = keyOf(c, def);
    if (verb === 'more') return came({ page: home(g, c, def, Number(id)) });
    if (verb === 'lost') {
      const back = g.world((x) => lost(g).map((l) => bringBack(x, l.lender, l.thing)).filter(Boolean).length);
      return came({ page: home(g, c, def, 0, back ? 'It is put on a shelf, with a note. Somebody will come for it, or nobody will.' : undefined) });
    }
    const t = def.things.find((x) => x.id === id);
    if (!t) return came({ page: home(g, c, def) });
    if (verb === 'back' && g.world((x) => bringBack(x, key, t.id))) return came({ page: home(g, c, def, 0, t.back) });
    if (verb === 'take') {
      const why = lendWhy(g.state, key, def.things, t.id);
      const got = !why && g.world((x) => borrowIt(x, key, def.things, t.id));
      return came({ toast: why ?? (got ? `${t.name}: with you for ${days(t.days)}.` : ''), page: thing(g, c, def, t) });
    }
    return came({ page: thing(g, c, def, t) });
  },
};
