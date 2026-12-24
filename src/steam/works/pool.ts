// The pages of the pools (data/steamWorks.ts, PoolDef): how hot each is, getting in, the herbs, and the body road's own bath. The rules
// are engine/systems/world/pool.ts.
import { itemName } from '../../data/itemNames';
import type { PoolDef } from '../../data/steamWorks';
import type { GameState } from '../../engine/state';
import { RANKED } from '../../engine/systems/blessing';
import { nextRoadRealm } from '../../engine/systems/bodyRoad';
import { haveAnyGrade } from '../../engine/systems/inventory';
import { bathHere, heatOf, herbsWhy, poolWhy, soak, soakInBath, soakWithHerbs, type Pool } from '../../engine/systems/world/pool';
import { button, came, chronicled, type Page } from '../page';
import type { Ask } from '../spots/types';
import { DEF } from './defs';
import { meets } from './dwell';
import type { Ctx, Handler } from './registry';

const HEAT = ['', 'Lukewarm', 'Warm', 'Hot', 'Very hot', 'Scalding'];
const SOAKED = {
  rest: 'You lie back until your fingers wrinkle. You get out lighter than you got in, and a little of your health is back.',
  again: 'You lie back again. It is just as warm, and you are as rested as you will get today.',
  moment: 'You stand it for nine breaths and come out red as a crab. Nobody laughs until you are dressed.',
};
const and = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);

const listPage = (s: GameState, c: Ctx, def: PoolDef<Ask>): Page => ({
  title: def.name, sub: '', text: [def.says], notes: [],
  buttons: def.pools.map((p) => { const why = poolWhy(s, p, meets(s, c, p.when)); return button(`pool:${p.id}`, p.name, why ?? HEAT[p.heat], !why); }),
});
function poolPage(s: GameState, c: Ctx, def: PoolDef<Ask>, p: Pool<Ask>, text = [p.says], notes: string[] = []): Page {
  const may = meets(s, c, p.when), why = poolWhy(s, p, may), herbs = herbsWhy(s, p, may), bath = nextRoadRealm(s)?.bath;
  const wants = p.herbs?.length ? [`The herbs for it: ${and(p.herbs.map(([id, n]) => `${n} ${itemName(id)} (you have ${Math.floor(haveAnyGrade(s, id))})`))}.`] : [];
  return {
    title: p.name, sub: `${HEAT[p.heat]}.`, text, notes: [...notes, ...(heatOf(s, p) === 'moment' ? ['It is hotter than your body can take for long.'] : []), ...wants],
    buttons: [
      button(`in:${p.id}`, 'Get in', why ?? '', !why),
      ...(p.herbs?.length ? [button(`herbs:${p.id}`, 'Put the herbs in, and get in', herbs ?? 'It is the day’s body lesson', !herbs)] : []),
      ...(bath && bathHere(s, p, may) ? [button(`bath:${p.id}`, 'Pour in the bath you carry', `${itemName(bath)}, for this stage of your body road`)] : []),
      ...(def.pools.length > 1 ? [button('home', 'Back to the pools')] : []),
    ],
  };
}

export const pool: Handler<'pool'> = {
  button: (g, _, w) => {
    const s = g.state, def = DEF.pools.get(w.pool);
    return def ? { label: 'Get into the water', why: s.legacy.seasonal ? RANKED : null } : { label: '', hide: true };
  },
  press: (g, c, w, inner) => {
    const s = g.state, def = DEF.pools.get(w.pool);
    if (!def) return came({});
    const cut = inner?.indexOf(':') ?? -1, verb = cut < 0 ? '' : inner!.slice(0, cut), id = cut < 0 ? '' : inner!.slice(cut + 1);
    const p = def.pools.find((x) => x.id === id) ?? (def.pools.length === 1 ? def.pools[0] : undefined);
    if (!p) return came({ page: listPage(s, c, def) });
    const may = meets(s, c, p.when), why = poolWhy(s, p, may);
    const show = (toast = '', text?: string[], notes?: string[]) => came({ toast, page: poolPage(s, c, def, p, text, notes) });
    if (why) return def.pools.length > 1 ? came({ toast: why, page: listPage(s, c, def) }) : show(verb ? why : '');
    if (verb === 'in') { const got = g.world((e) => soak(e, p, may)); return got ? show('', [SOAKED[got]]) : show(); }
    if (verb === 'herbs') {
      const not = herbsWhy(s, p, may), said = not ? [] : g.world((e) => soakWithHerbs(e, p, may));
      return said.length ? show('', ['The water turns the colour of old tea, and bites. You stay in until it stops.'], said) : show(not ?? '');
    }
    if (verb === 'bath') return show(chronicled(g, () => { g.world((e) => soakInBath(e, p, may)); }));
    return show();
  },
};
