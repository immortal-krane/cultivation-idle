// A bed of earth of their own (engine/systems/world/plot.ts): what can be sown in it, how it stands, and bringing it in.
import { CROPS, type CropDef } from '../../data/farming';
import { itemName } from '../../data/itemNames';
import { PLOTS_MOST } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import { cropUnlocked } from '../../engine/systems/farming';
import { itemCount } from '../../engine/systems/inventory';
import { isUnlocked } from '../../engine/systems/tutorial';
import { CARE_MOST, carePlot, careWhy, digPlot, growsFor, plotView, reapPlot, sowPlot, sowWhy } from '../../engine/systems/world/plot';
import { about, fmtInt } from '../../ui/format';
import { part } from '../doorCraft';
import { button, came, type Page } from '../page';
import type { Ctx, Handler } from './registry';
import type { MoreWork } from './types';

type Bed = Extract<MoreWork, { is: 'grow' }>;
const atOf = (c: Ctx, w: Bed): string => `${c.place}.${w.as}`;
const and = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);

function empty(g: Game, at: string, w: Bed, page: number): Page {
  const s = g.state, all = CROPS.filter((x) => !w.crops || w.crops.includes(x.id)).sort((a, b) => a.level - b.level);
  const open = all.filter((x) => cropUnlocked(s, x).ok), next = all.find((x) => !cropUnlocked(s, x).ok), seeds = (x: CropDef): number => Math.floor(itemCount(s, x.seed));
  // What they hold the seed of comes first.
  const { shown, more } = part([...open.filter((x) => seeds(x) > 0), ...open.filter((x) => !seeds(x))], page, (p) => `more:${p}`);
  const n = s.kept.world.plots.length;
  return {
    title: 'A bed of earth', sub: '', text: ['It is dug over and empty. What you sow here grows slowly, and waits for you when it is ripe.'],
    notes: [
      ...(!isUnlocked(s, 'skill:farming') ? ['You have not learned Spirit Farming yet.'] : next ? [`Not yet: ${next.name}. ${cropUnlocked(s, next).reason}.`] : []),
      ...(n ? [`Something of yours grows in ${n} of ${PLOTS_MOST} beds.`] : []),
    ],
    buttons: [...shown.map((x) => { const why = sowWhy(s, at, x.id, w.crops); return button(`sow:${x.id}`, `Sow ${x.name}`, why ?? `One of your ${fmtInt(seeds(x))}. Ripe in ${about(growsFor(x))}`, !why); }), ...more],
  };
}
function home(g: Game, c: Ctx, w: Bed, page = 0): Page {
  const s = g.state, at = atOf(c, w), v = plotView(s, at);
  if (!v) return empty(g, at, w, page);
  const care = careWhy(s, at);
  return {
    title: 'A bed of earth', sub: v.name, text: [v.ready ? 'It is ripe, and it can wait.' : `It is coming up. It is ripe in ${about(v.nextSec)}.`],
    notes: v.cared ? [`You have looked after it on ${v.cared} of ${CARE_MOST} days. It will bear a little better for it.`] : v.ready ? [] : ['Looked after now and then, it bears a little better.'],
    buttons: v.ready ? [button(`reap:${v.crop}`, 'Bring it in')] : [button('care', 'Water it and weed it', care ?? '', !care), button(`dig:${v.crop}`, 'Dig it up again', 'The seed is yours again, and the time is gone')],
  };
}

export const grow: Handler<'grow'> = {
  button(g, c, w) {
    const v = plotView(g.state, atOf(c, w));
    return { label: 'See to your bed of earth', under: !v ? 'Nothing is sown in it' : v.ready ? `${v.name}: ripe` : `${v.name}: ripe in ${about(v.nextSec)}` };
  },
  press(g, c, w, inner) {
    const [verb = '', x = ''] = (inner ?? 'home').split(':'), at = atOf(c, w);
    const show = (toast = ''): ReturnType<typeof came> => came({ toast, page: home(g, c, w) });
    if (verb === 'more') return came({ page: home(g, c, w, Number(x)) });
    if (verb === 'sow') {
      const why = sowWhy(g.state, at, x, w.crops);
      return show(why ?? (g.world((y) => sowPlot(y, at, x, w.crops)) ? 'It is in the earth. The rest it does by itself.' : ''));
    }
    if (verb === 'care') { const why = careWhy(g.state, at); return show(why ?? (g.world((y) => carePlot(y, at)) ? 'You water it, and pull out what nobody sowed.' : '')); }
    if (verb === 'reap') { const got = g.world((y) => reapPlot(y, at, x)); return show(got.length ? `You bring in ${and(got.map(([id, n]) => `${fmtInt(n)} ${itemName(id)}`))}.` : ''); }
    if (verb === 'dig') return show(g.world((y) => digPlot(y, at, x)) ? 'You dig it up. The seed is no worse for it.' : '');
    return show();
  },
};
