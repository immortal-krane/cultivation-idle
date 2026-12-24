// The pages of a contest (data/steamWorks.ts, ContestDef): when it is held, who else is there, the decisions of the day, and the list
// at the end of it. The rules are engine/systems/world/contest.ts.
import { SKILLS } from '../../data/skills';
import { CRAFTS, type CraftId } from '../../data/steamCrafts';
import type { ContestDef } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { RANKED } from '../../engine/systems/blessing';
import { walkDay } from '../../engine/systems/known';
import { contestOf, contestToday, decide, enterContest, measureOf, rivalsOn, type Against } from '../../engine/systems/world/contest';
import { daysTo, EVENT_BY_ID, eventOn, isOn, nextWords, onWords } from '../living/run';
import { button, came, type Came, type Page } from '../page';
import { TASK_BY_ID } from '../tasks/list';
import { DEF } from './defs';
import { keyOf, type Ctx, type Handler } from './registry';

const PLACES = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
const heldNow = (s: GameState, def: ContestDef): boolean => ('event' in def.on ? eventOn(s, def.on.event) : isOn(s, def.on));
function nextHeld(s: GameState, def: ContestDef): string {
  if ('event' in def.on) { const e = EVENT_BY_ID.get(def.on.event); return e ? nextWords(s, e) : 'It is not held at present.'; }
  const d = daysTo(s, def.on);
  return `Held ${onWords(def.on)}.${d === 0 ? ' It is today.' : d === 1 ? ' The next is tomorrow.' : ` The next is in ${d} days.`}`;
}
/** Measured by the ladder or the eye of this town, when they stand in every house of a kind. */
function here(c: Ctx, def: ContestDef): { def: ContestDef; against: Against } {
  const { by } = def;
  if ('course' in by) return { def, against: { course: TASK_BY_ID.get(by.course)?.course } };
  if ('ladder' in by) { const l = DEF.ladders.get(by.ladder); return { def: l ? { ...def, by: { ladder: keyOf(c, l) } } : def, against: { rungs: l?.rungs.length } }; }
  if ('eye' in by) { const e = DEF.eyes.get(by.eye); return { def: e ? { ...def, by: { eye: keyOf(c, e) } } : def, against: {} }; }
  return { def, against: {} };
}
function countsHere({ by }: ContestDef): string {
  if ('skill' in by) return `your ${SKILLS[by.skill]?.name ?? 'skill'}`;
  if ('craft' in by) return `your hand at ${CRAFTS[by.craft as CraftId]?.name.toLowerCase() ?? 'the craft'}`;
  if ('course' in by) return 'your best run';
  if ('ladder' in by) return 'whom you have beaten';
  if ('eye' in by) return 'your eye';
  return 'body' in by ? 'how far your body is hardened' : 'your sword';
}
const record = (s: GameState, key: string): string => {
  const { times, won, best } = contestOf(s, key);
  return times ? `You have been in it ${times === 1 ? 'once' : `${times} times`}${won ? ` and won ${won === 1 ? 'once' : `${won} times`}` : `. Your best place is the ${PLACES[best] ?? `${best}th`}`}.` : '';
};
const others = (def: ContestDef) => button('rivals:0', 'Who else is here', def.rivals.length ? def.rivals.map((r) => r.name).slice(0, 2).join(', ') : '');

function turnPage(def: ContestDef, turn: number, before: string[] = []): Page {
  const t = def.turns[turn];
  return { title: def.name, sub: def.turns.length > 1 ? `${turn + 1} of ${def.turns.length}` : '', text: [...before, t.says], notes: [], buttons: t.options.map((o) => button(`turn:${turn}:${o.id}`, o.label)) };
}
function endPage(s: GameState, key: string, def: ContestDef, place: number, before: string[] = [], said: string[] = []): Page {
  const list = rivalsOn(key, def, walkDay(s)).map((r) => r.name);
  list.splice(place - 1, 0, 'you');
  return {
    title: def.name, sub: `You came ${PLACES[place] ?? `${place}th`}.`, text: [...before, place === 1 ? def.won : place > def.rivals.length ? def.last : def.placed],
    notes: [`The list: ${list.map((n, i) => `${i + 1} ${n}`).join(', ')}.`, ...said, record(s, key)].filter(Boolean), buttons: [],
  };
}
function homePage(s: GameState, key: string, def: ContestDef, against: Against): Page {
  const now = contestToday(s, key), on = heldNow(s, def);
  if (now?.place) return endPage(s, key, def, now.place);
  if (now && on) return turnPage(def, Math.min(now.turn, def.turns.length - 1));
  return {
    title: def.name, sub: '', text: [def.says], notes: [nextHeld(s, def), `What counts is ${countsHere(def)}: ${measureOf(s, def.by, against)} of 100 today.`, record(s, key)].filter(Boolean),
    buttons: [...(on ? [button('enter', 'Put your name down', 'Once on the day')] : []), others(def)],
  };
}
/** Two of them on a page: what is said of each may be long. */
function rivalsPage(def: ContestDef, n: number): Page {
  const pages = Math.ceil(def.rivals.length / 2), at = Math.min(Math.max(0, Math.floor(n) || 0), pages - 1);
  return { title: 'Who else is here', sub: def.name, text: def.rivals.slice(at * 2, at * 2 + 2).map((r) => `${r.name}. ${r.says}`), notes: [], buttons: [...(pages > 1 ? [button(`rivals:${(at + 1) % pages}`, at + 1 < pages ? 'The others' : 'Back to the first')] : []), button('home', 'Back to the contest')] };
}

export const contest: Handler<'contest'> = {
  button: (g, _, w) => {
    const s = g.state, def = DEF.contests.get(w.contest);
    if (!def) return { label: '', hide: true };
    return { label: def.name, under: heldNow(s, def) ? 'It is today' : nextHeld(s, def), why: s.legacy.seasonal ? RANKED : null };
  },
  press: (g: Game, c, w, inner): Came => {
    const s = g.state, found = DEF.contests.get(w.contest);
    if (!found) return came({});
    const key = keyOf(c, found), { def, against } = here(c, found), on = heldNow(s, def);
    const [verb = '', x = '', option = ''] = (inner ?? '').split(':');
    if (verb === 'rivals' && def.rivals.length) return came({ page: rivalsPage(def, Number(x)) });
    if (verb === 'enter') g.world((e) => enterContest(e, key, on));
    if (verb === 'turn') {
      const turn = Number(x), d = g.world((e) => decide(e, key, def, on, turn, option, against));
      if (d) return came({ page: d.place ? endPage(s, key, def, d.place, [d.says], d.said) : turnPage(def, turn + 1, [d.says]) });
      if (!on) return came({ toast: 'The day is over, and they have carried the tables in.', page: homePage(s, key, def, against) });
    }
    return came({ page: homePage(s, key, def, against) });
  },
};
