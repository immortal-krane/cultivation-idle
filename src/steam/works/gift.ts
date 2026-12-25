// Something for somebody who likes it (engine/systems/world/bond.ts): how close they are, in words, what would bring them closer, and
// which of the things they like are in the ring. How close is counted in bonds.ts, with everything else that was done for them.
import { itemName } from '../../data/itemNames';
import { BOND_AT, BOND_NAMES } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { haveAnyGrade } from '../../engine/systems/inventory';
import { stepOf, timesMet } from '../../engine/systems/known';
import { bondOf, GIFTS_MOST, giftShut, giftWhy, giveGift } from '../../engine/systems/world/bond';
import { fmtInt } from '../../ui/format';
import { button, came, type Page } from '../page';
import { metId, personOf, SPOT_BY_ID } from '../spots/run';
import type { Spot, SpotPerson } from '../spots/types';
import { forHere } from '../tasks/keeps';
import { TASK_BY_ID } from '../tasks/list';
import { comeTo } from '../tasks/parts';
import { isDone } from '../tasks/run';
import { bondPoints, bondStage, TALK_MOST } from './bonds';
import type { Ctx, Handler } from './registry';
import type { MoreWork } from './types';

type Gift = Extract<MoreWork, { is: 'gift' }>;
const NOW = [
  'They know you about as well as they know the weather.',
  'They know your face, and have put a name to it.',
  'They are glad when you come, and hide it badly.',
  'They tell you things now that they would not tell a neighbour.',
  'They keep the good cup for you.',
  'They no longer get up when you come in. It is the highest honour of the house.',
];
/** "a friend", "an acquaintance", "family". */
export const asBond = (stage: number): string => { const n = BOND_NAMES[stage].toLowerCase(); return stage === 5 ? n : `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`; };
const or = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} or ${all.at(-1)}`);

const who = (c: Ctx): { spot: Spot; p: SpotPerson } | null => {
  const spot = SPOT_BY_ID.get(c.place), p = spot && personOf(spot, c.id.slice(c.place.length + 1));
  return p ? { spot, p } : null;
};

/** What would bring them closer from here, as far as there is anything. Nothing they have not been shown yet is given away. */
export function nearer(s: GameState, spot: Spot, p: SpotPerson): string {
  const stage = bondStage(s, spot, p.id);
  if (stage >= BOND_AT.length) return 'There is nothing left to win here, and that is the good of it.';
  const id = `${spot.id}.${p.id}`;
  const asks = (p.offers ?? []).map((x) => TASK_BY_ID.get(x)).filter((t) => !!t && !isDone(s, t) && comeTo(s, t.id) && (t.when?.done ?? []).every((b) => { const before = TASK_BY_ID.get(b); return before ? isDone(s, before) : stepOf(s, b) > 0; }));
  const ways = [
    timesMet(s, metId(spot, p.id)) < TALK_MOST ? 'a few words on another day' : '',
    bondOf(s, id).p < GIFTS_MOST ? 'something they like' : '',
    asks.length ? 'seeing to what they ask of you' : '',
    forHere(s, id).length ? 'showing them what you kept' : '',
  ].filter(Boolean);
  if (!ways.length) return 'This is as close as it comes, for now.';
  return `To be ${asBond(stage + 1)} takes ${BOND_AT[stage] - bondPoints(s, spot, p.id) <= 3 ? 'only a little more' : 'a good deal more'}: ${or(ways)}.`;
}

function giftPage(g: Game, c: Ctx, w: Gift, spot: Spot, p: SpotPerson, text?: string[], notes: string[] = []): Page {
  const s = g.state, stage = bondStage(s, spot, p.id), shut = giftShut(s, c.id);
  return {
    title: `Something for ${p.name.replace(/^(The|An|A) /, (x) => x.toLowerCase())}`, sub: BOND_NAMES[stage], text: text ?? [NOW[stage]],
    notes: [...notes, nearer(s, spot, p), shut ?? ''].filter(Boolean),
    buttons: w.likes.map((id) => {
      const have = Math.floor(haveAnyGrade(s, id)), why = have ? giftWhy(s, c.id, w.likes, id) : 'You have none';
      return button(`give:${id}`, itemName(id), why ?? `You have ${fmtInt(have)}`, !why);
    }),
  };
}

export const gift: Handler<'gift'> = {
  button(g, c, w) {
    const a = who(c);
    return a && w.likes.length ? { label: 'Give them something', under: BOND_NAMES[bondStage(g.state, a.spot, a.p.id)] } : { label: '', hide: true };
  },
  press(g, c, w, inner) {
    const a = who(c);
    if (!a) return came({});
    const s = g.state, id = inner?.startsWith('give:') ? inner.slice(5) : '';
    if (!id) return came({ page: giftPage(g, c, w, a.spot, a.p) });
    const why = giftWhy(s, c.id, w.likes, id);
    if (why) return came({ toast: why, page: giftPage(g, c, w, a.spot, a.p) });
    const was = bondStage(s, a.spot, a.p.id);
    if (g.world((x) => giveGift(x, c.id, w.likes, id)) === null) return came({ page: giftPage(g, c, w, a.spot, a.p) });
    const is = bondStage(s, a.spot, a.p.id);
    return came({ page: giftPage(g, c, w, a.spot, a.p, [w.says], [id === w.likes[0] ? 'There is nothing they like better.' : '', is > was ? `You are ${asBond(is)} to them now.` : '']) });
  },
};
