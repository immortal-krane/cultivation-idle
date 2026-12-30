// The page of an eye (data/steamWorks.ts, EyeDef): the lot before them, what it may be, and why it was that. The rules are
// engine/systems/world/eye.ts.
import { EYE_AT, LOTS_A_DAY, type EyeDef } from '../../data/steamWorks';
import type { GameState } from '../../engine/state';
import { RANKED } from '../../engine/systems/blessing';
import { eyeOf, eyeRank, eyeWhy, lotNow, lotsLeft, tellLot } from '../../engine/systems/world/eye';
import { button, came, type Page } from '../page';
import { DEF } from './defs';
import { keyOf, type Handler } from './registry';

/** An answer may be a whole sentence with a stop of its own; it gets no second one. */
const stopped = (label: string): string => (/[.!?…]$/.test(label) ? label : `${label}.`);

/** How far it is to the next rank, in words. */
function road(s: GameState, key: string, def: EyeDef): string {
  const { right } = eyeOf(s, key), r = eyeRank(right);
  if (r >= EYE_AT.length) return `You have told ${right} right. There is nobody left to ask but you.`;
  const more = EYE_AT[r] - right;
  return `${right ? `You have told ${right} right. ` : ''}${more} more, and they call you this: ${def.ranks[r]}.`;
}
function lotPage(s: GameState, key: string, def: EyeDef): Page {
  const lot = lotNow(s, key, def), r = eyeRank(eyeOf(s, key).right), left = lotsLeft(s, key);
  return {
    title: def.name, sub: r ? def.ranks[r - 1] : '', text: lot ? [...(left === LOTS_A_DAY ? [def.says] : []), lot.says] : [def.says],
    notes: [eyeWhy(s, key, def) ?? '', road(s, key, def)].filter(Boolean),
    buttons: lot ? def.answers.map((a) => button(`say:${lot.id}:${a.id}`, a.label)) : [],
  };
}

export const judge: Handler<'judge'> = {
  button: (g, c, w) => {
    const s = g.state, def = DEF.eyes.get(w.eye);
    if (!def) return { label: '', hide: true };
    const left = lotsLeft(s, keyOf(c, def));
    return { label: 'Tell one from another', under: left ? `${left} to look at today` : 'No more today', why: s.legacy.seasonal ? RANKED : null };
  },
  press: (g, c, w, inner) => {
    const s = g.state, def = DEF.eyes.get(w.eye);
    if (!def) return came({});
    const key = keyOf(c, def);
    if (inner?.startsWith('say:')) {
      // An id may have points and colons in it, an answer has none: the last colon parts them.
      const cut = inner.lastIndexOf(':'), lot = inner.slice(4, cut), answer = inner.slice(cut + 1);
      const told = g.world((e) => tellLot(e, key, def, lot, answer));
      if (told) {
        const was = def.lots.find((l) => l.id === lot)!, left = lotsLeft(s, key);
        return came({ page: {
          title: def.name, sub: told.rank ? def.ranks[told.rank - 1] : '',
          text: [told.right ? 'You have it.' : `No. It is this: ${stopped(def.answers.find((a) => a.id === was.right)?.label ?? '')}`, told.why],
          notes: [...(told.rank ? [`From now on they call you this: ${def.ranks[told.rank - 1]}.`] : []), ...told.said, ...(told.rank ? [] : [road(s, key, def)])],
          buttons: left ? [button('next', 'The next one', `${left} left today`)] : [],
        } });
      }
    }
    return came({ page: lotPage(s, key, def) });
  },
};
