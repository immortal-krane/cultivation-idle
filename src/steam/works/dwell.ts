// The page of a ground to sit at (data/steamWorks.ts, GroundDef): how deep they have understood it, what the next depth waits for, the
// sitting, and what came of it. The rules are engine/systems/world/ground.ts.
import { about } from '../../ui/format';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { RANKED } from '../../engine/systems/blessing';
import { deeperWhy, depthOf, leftToSit, sitDown, understand } from '../../engine/systems/world/ground';
import type { GroundDef } from '../../data/steamWorks';
import { button, came, type Came, type Page } from '../page';
import { all, SPOT_BY_ID } from '../spots/run';
import type { Ask } from '../spots/types';
import { DEF } from './defs';
import { keyOf, type Ctx, type Handler } from './registry';

/** Whether what a definition asks for holds, where it is pressed. An ordinary house has nobody and nothing of its own to ask about. */
export const meets = (s: GameState, c: Ctx, asks: Ask[] | undefined): boolean => all(s, SPOT_BY_ID.get(c.place) ?? { id: c.place, people: [], things: [] }, asks);

type Ground = GroundDef<Ask>;
const may = (s: GameState, c: Ctx, def: Ground): boolean => meets(s, c, def.depths[depthOf(s, keyOf(c, def), def)]?.when);

function groundPage(s: GameState, c: Ctx, def: Ground): Page {
  const key = keyOf(c, def), depth = depthOf(s, key, def), next = def.depths[depth];
  const why = deeperWhy(s, key, def, may(s, c, def)), left = leftToSit(s, key, def);
  return {
    title: def.name, sub: depth ? `${def.depths[depth - 1].name}. Understood ${depth} of ${def.depths.length}.` : '', text: [def.says],
    notes: [why ?? (left > 0 ? `You have sat down for it already. It wants ${about(left)} more.` : left < 0 ? `The next sitting takes ${about(next.minutes * 60)}.` : '')].filter(Boolean),
    buttons: [
      ...(!why && left === 0 ? [button('see', 'See what has become clear')] : [button('sit', 'Sit down', why ? 'For the quiet alone' : '')]),
      ...(depth ? [button('past', 'What you have understood')] : []),
    ],
  };
}

export const dwell: Handler<'dwell'> = {
  button: (g, c, w) => {
    const s = g.state, def = DEF.grounds.get(w.ground);
    if (!def) return { label: '', hide: true };
    const key = keyOf(c, def), left = deeperWhy(s, key, def, may(s, c, def)) ? -1 : leftToSit(s, key, def), depth = depthOf(s, key, def);
    return { label: 'Sit with it a while', under: left === 0 ? 'Something has become clear' : left > 0 ? `It wants ${about(left)} more` : depth ? `Understood ${depth} of ${def.depths.length}` : '', why: s.legacy.seasonal ? RANKED : null };
  },
  press: (g: Game, c, w, inner): Came => {
    const s = g.state, def = DEF.grounds.get(w.ground);
    if (!def) return came({});
    const key = keyOf(c, def), [verb = '', x = ''] = (inner ?? '').split(':'), depth = depthOf(s, key, def);
    const back = button('home', 'Back to the place');
    if (verb === 'sit') {
      const deeper = g.world((e) => sitDown(e, key, def, may(s, c, def)));
      // The client seats them; the page goes, as on the quiet seats.
      if (s.action?.type !== 'meditate') g.meditate();
      const left = deeper ? leftToSit(s, key, def) : 0;
      return came({ sits: true, toast: left > 0 ? `You sit down. In ${about(left)}, look again.` : deeper ? 'You sit down. It is quite clear to you already.' : 'You sit down. Nothing new comes, and it is quiet.' });
    }
    if (verb === 'see') {
      const got = g.world((e) => understand(e, key, def, may(s, c, def)));
      if (got) return came({ page: { title: def.name, sub: def.depths[got.depth - 1].name, text: [got.says], notes: got.said, buttons: [back] } });
    }
    if (verb === 'past' && depth) {
      const n = Number(x) - 1;
      if (x && Number.isInteger(n) && n >= 0 && n < depth) return came({ page: { title: def.depths[n].name, sub: def.name, text: [def.depths[n].says], notes: [], buttons: [...(depth > 1 ? [button('past', 'What else you have understood')] : []), back] } });
      // Seven depths are the most, and they fit with the way back that the page of the place adds.
      return came({ page: { title: 'What you have understood', sub: def.name, text: [], notes: [], buttons: def.depths.slice(0, Math.min(depth, 7)).map((d, i) => button(`past:${i + 1}`, d.name)) } });
    }
    return came({ page: groundPage(s, c, def) });
  },
};
