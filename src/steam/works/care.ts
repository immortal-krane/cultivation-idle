// A kept animal (engine/systems/world/beastCare.ts): fed out of the hand, groomed, sat beside. What is seen of it changes as it comes to
// know them, and it holds nothing against anybody who was away.
import { itemName } from '../../data/itemNames';
import { BOND_AT, BOND_NAMES, type BeastDef } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import { haveAnyGrade } from '../../engine/systems/inventory';
import { beastStage, careFor, CARES, careWhy, seenOf, type Care } from '../../engine/systems/world/beastCare';
import { fmtInt } from '../../ui/format';
import { button, came, type Page } from '../page';
import { DEF } from './defs';
import { asBond } from './gift';
import { keyOf, type Handler } from './registry';

const WORDS = { groom: 'Brush it', sit: 'Sit down beside it' };
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

function beastPage(g: Game, key: string, def: BeastDef, text?: string[], notes: string[] = []): Page {
  const s = g.state, stage = beastStage(s, key);
  const acts = CARES.filter((a) => def.does[a]), waits = acts.some((a) => !careWhy(s, key, def, a));
  return {
    title: def.name, sub: `${capital(def.kind)}. ${BOND_NAMES[stage]}.`, text: text ?? [seenOf(def, stage)],
    notes: [...notes, stage >= BOND_AT.length ? 'It has made up its mind about you, and does not mean to change it.'
      : waits ? 'Every visit counts a little. It does not mind how long you stay away.' : 'It has had enough of you for today, and means nothing by it.'].filter(Boolean),
    buttons: [
      ...def.eats.map((id) => {
        const have = Math.floor(haveAnyGrade(s, id)), why = careWhy(s, key, def, 'feed') ?? (have ? careWhy(s, key, def, 'feed', id) : 'You have none');
        return button(`feed:${id}`, `Feed it ${itemName(id)}`, why ?? `You have ${fmtInt(have)}`, !why);
      }),
      ...(['groom', 'sit'] as const).filter((a) => def.does[a]).map((a) => { const why = careWhy(s, key, def, a); return button(a, WORDS[a], why ?? '', !why); }),
    ],
  };
}

export const care: Handler<'care'> = {
  button(g, c, w) {
    const def = DEF.beasts.get(w.beast);
    return def ? { label: def.name, under: BOND_NAMES[beastStage(g.state, keyOf(c, def))] } : { label: '', hide: true };
  },
  press(g, c, w, inner) {
    const def = DEF.beasts.get(w.beast);
    if (!def) return came({});
    const key = keyOf(c, def), cut = (inner ?? '').indexOf(':');
    const act = (cut < 0 ? inner : inner!.slice(0, cut)) as Care | null, item = cut < 0 ? '' : inner!.slice(cut + 1);
    if (!act || !CARES.includes(act)) return came({ page: beastPage(g, key, def) });
    const why = careWhy(g.state, key, def, act, item);
    const r = why ? null : g.world((x) => careFor(x, key, def, act, item));
    if (!r) return came({ toast: why ?? '', page: beastPage(g, key, def) });
    const up = r.stage > r.was;
    return came({
      page: beastPage(g, key, def, [def.does[act]!, up ? seenOf(def, r.stage) : ''].filter(Boolean), [r.liked ? 'That is what it likes best.' : '', up ? `You are ${asBond(r.stage)} to it now.` : '', ...r.said]),
    });
  },
};
