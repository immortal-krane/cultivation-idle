// What they kept of what they did out in the world, and what each of them is good for (tasks/keeps.ts). Reached from "What you
// have begun" (doorDeeds.ts), and the shelf also from their home (doorHome.ts). Buttons: "kept:<page>", "keep:<task>",
// "use:<task>", "shelf:<page>".
import { regionName } from '../engine/systems/map';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { part } from './doorCraft';
import { button, came, type Button, type Came, type Page } from './page';
import { personOf, SPOT_BY_ID, thingOf } from './spots/run';
import { isUsed, noteUsed, ofSet, theirs, goodFor } from './tasks/keeps';
import { TASK_BY_ID } from './tasks/list';
import { keepOf } from './tasks/run';
import type { KeepUse, Task } from './tasks/types';

const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const landOf = (id: string): string => regionName(id.slice(0, id.indexOf(':')));
const kept = (s: GameState): { t: Task; name: string }[] => [...TASK_BY_ID.values()].map((t) => ({ t, name: keepOf(s, t) })).filter((x) => x.name);
export const keptMany = (g: Game): number => kept(g.state).length;
/** The name of whoever or whatever a use is meant for, once its place is in the game. */
function whoIs(id: string): string {
  const cut = id.lastIndexOf('.');
  const spot = SPOT_BY_ID.get(id.slice(0, cut));
  return (spot && (personOf(spot, id.slice(cut + 1)) ?? thingOf(spot, id.slice(cut + 1)))?.name) ?? '';
}

/** What it is good for, in one line. Whom to show it to is said by the land and the name, for nobody should have to ask everybody. */
function good(s: GameState, t: Task, u: KeepUse): string {
  const used = isUsed(s, t.id);
  if (u.is === 'thing') return t.owns ? 'It is yours, and waits for you there.' : 'It is no memory only: you were given the thing itself.';
  if (u.is === 'show') { const who = whoIs(u.to); return used ? `You have shown it to ${who || 'somebody'}.` : `Somebody in ${landOf(u.to)} should see this${who ? `: ${who}` : ''}.`; }
  if (u.is === 'opens') return used ? `It has done what it was for, in ${landOf(u.at)}.` : `It belongs to something in ${landOf(u.at)}.`;
  if (u.is === 'shelf') return used ? 'It stands on your shelf at home.' : 'It would look well on your shelf at home.';
  if (u.is === 'map') return used ? `It showed you the way to ${u.name}, in ${landOf(u.place)}. That is on your map now.` : 'Something is scratched or drawn on it. Looked at closely, it might be a way to somewhere.';
  const n = ofSet(s, u.set);
  return n > 1 ? `It is one of a kind that belongs together, and you have ${n} of them.` : 'It is one of several that belong together.';
}

export function keptPage(g: Game, n: number): Page {
  const s = g.state;
  const { shown, more } = part(kept(s), n, (p) => `kept:${p}`);
  return {
    title: 'What you have kept', sub: '', text: shown.length ? [] : ['You have kept nothing yet.'], notes: [],
    buttons: [...shown.map(({ t, name }) => { const u = goodFor(s, t); return button(`keep:${t.id}`, capital(name), u && !isUsed(s, t.id) && u.is !== 'set' && u.is !== 'thing' ? 'It is good for something' : ''); }), ...more, button('home', 'Back')],
  };
}
function onePage(s: GameState, t: Task): Page {
  const u = goodFor(s, t);
  const now: Button[] = u && !isUsed(s, t.id) ? (u.is === 'shelf' ? [button(`use:${t.id}`, 'Put it on your shelf')] : u.is === 'map' ? [button(`use:${t.id}`, 'Look at it closely')] : []) : [];
  return {
    title: capital(keepOf(s, t)), sub: '', text: [`From ${regionName(t.land)}: ${t.title}.`, ...(u?.is === 'shelf' && isUsed(s, t.id) ? [u.line] : [])], notes: u ? [good(s, t, u)] : [],
    buttons: [...now, button('kept:0', 'Back to what you have kept')],
  };
}
/** What stands on the shelf at home, a page at a time: four paragraphs fit. */
export function shelfPage(g: Game, n: number, back: Button): Page {
  const on = onShelf(g.state), from = Math.max(0, Math.floor(n) || 0) * 4;
  return {
    title: 'Your shelf', sub: '', text: on.length ? on.slice(from, from + 4).map((x) => `${capital(x.name)}. ${x.use.line}`) : ['There is room on it.'], notes: [],
    buttons: [...(from + 4 < on.length ? [button(`keeps:${from / 4 + 1}`, 'Further along')] : []), ...(from ? [button('keeps:0', 'Back to the first')] : []), back],
  };
}
export const onShelf = (s: GameState) => theirs(s, 'shelf').filter((x) => isUsed(s, x.t.id));

/** A press on these pages, or null when it is none of theirs. */
export function keptPress(g: Game, id: string): Came | null {
  const s = g.state;
  const cut = id.indexOf(':');
  const verb = id.slice(0, cut), what = id.slice(cut + 1);
  if (verb === 'kept') return came({ page: keptPage(g, Number(what)) });
  if (verb !== 'keep' && verb !== 'use') return null;
  const t = TASK_BY_ID.get(what);
  if (!t || !keepOf(s, t)) return came({ page: keptPage(g, 0) });
  const u = goodFor(s, t);
  if (verb === 'use' && (u?.is === 'shelf' || u?.is === 'map')) noteUsed(g, t.id);
  return came({ page: onePage(s, t) });
}
