// Something to do at a place of the Steam world, as pages: what is asked, why not now, what is in hand and how far it is.
// The rules are tasks/run.ts, the tasks themselves tasks/list.ts.
//
// An id is the task's, and "@<hour>" after it when the client says what the walk's clock shows: "order.reed.night@21.5".
// Somebody who offers a task shows its page under their own (doorLore.ts).
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { stepOf } from '../engine/systems/known';
import { giveBlocker } from '../engine/systems/knownGive';
import { button, came, type Button, type Came, type Near, type Page } from './page';
import { orderPay } from '../engine/systems/orders';
import { stones } from './doorAuction';
import { TASK_BY_ID } from './tasks/list';
import { asksOf, begin, hand, inHand, isDone, orderOf, partNow, press, putDown, report, rightToday, whyNot, type Hand, type Told } from './tasks/run';
import type { Part, Task } from './tasks/types';

/** The task and the hour. An hour the client does not give is none: nothing that asks for one can be begun. */
export function taskOf(id: string): { t: Task | undefined; hour: number } {
  const [name, h] = id.split('@');
  const hour = h ? Number(h) : NaN;
  return { t: TASK_BY_ID.get(name), hour: hour >= 0 && hour <= 24 ? hour % 24 : NaN };
}
const find = (id: string): Task | undefined => TASK_BY_ID.get(id);
const why = (s: GameState, t: Task, hour: number): string => whyNot(s, t, hour, find);

export function taskNear(g: Game, id: string): Near {
  const { t, hour } = taskOf(id);
  if (!t) return { line: '', under: '', key: false, done: false };
  const mine = inHand(g.state, t);
  return { line: t.title, under: mine ? 'You have this in hand.' : why(g.state, t, hour), key: true, done: isDone(g.state, t) && !mine };
}

/** The buttons of a part that is done on its page. A part done out in the world has none. */
function partButtons(s: GameState, t: Task, p: Part): Button[] {
  if (p.is === 'choose') return p.options.map((o) => button(`choose:${o.id}`, o.label));
  if (p.is === 'solve') return p.turns.map((x) => button(`turn:${x.id}`, x.label));
  if (p.is === 'guess') return p.among.map((x) => { const tried = s.known.doing!.marks.includes(x.id); return button(`guess:${x.id}`, x.label, tried ? 'Not this one.' : '', !tried); });
  if (p.is !== 'give') return [];
  const step = partNow(s, t) + 1;
  return p.gives.map((gift, i) => { const no = giveBlocker(s, t.id, step, gift) ?? ''; return button(`give:${step}:${i}`, `Give ${gift.map((x) => `${x.qty} ${ITEMS[x.itemId].name}`).join(' and ')}`, no, !no); });
}

/** What gives today's answer away, for a guess that has such a thing. */
const tellOf = (s: GameState, t: Task, p: Part): string[] => (p.is === 'guess' ? [p.among.find((x) => x.id === rightToday(s, t, p))?.tell ?? ''].filter(Boolean) : []);

function progress(s: GameState, p: Part, h: Hand): string[] {
  if (p.is === 'marks') return [`${h.did} of ${h.of} done.`, ...(h.seconds >= 0 ? [`${h.seconds} seconds left.`] : [])];
  if (p.is === 'solve') return [`${s.known.doing!.marks.length} of ${p.right.length} right so far.`];
  if (p.is === 'guess') { const left = p.tries - s.known.doing!.marks.length; return [left === 1 ? 'One try left today.' : `${left} tries left today.`]; }
  return [];
}

/** What a delivery asks for and pays, before anybody sets out with it. */
function orderNotes(t: Task): string[] {
  if (!t.order) return [];
  const wants = t.order.wants?.map((x) => `${x.qty} ${itemName(x.itemId)}`).join(' and ');
  return [`${wants ? `You bring ${wants} of your own. ` : ''}It pays ${stones(orderPay(orderOf(t)))} when it arrives.`];
}

export function taskPage(g: Game, t: Task, hour: number): Page {
  const s = g.state;
  const base = { title: t.title, sub: t.sub ?? '' };
  const h = hand(s, t);
  if (h) {
    const p = t.parts[partNow(s, t)];
    return { ...base, ...(tellOf(s, t, p).length ? { shows: rightToday(s, t, p as Extract<Part, { is: 'guess' }>) } : {}), text: [...(p.says ? [p.says] : asksOf(s, t)), ...tellOf(s, t, p)], notes: progress(s, p, h), buttons: [...partButtons(s, t, p), button('down', 'Leave it for now', partNow(s, t) && !isDone(s, t) ? 'What you have finished stays finished.' : '')] };
  }
  const no = why(s, t, hour);
  const other = s.known.doing && TASK_BY_ID.get(s.known.doing.id);
  const done = isDone(s, t);
  const part = partNow(s, t);
  return {
    ...base, text: done && !t.again && t.end ? [t.end] : part && t.parts[part].says ? [...t.asks, t.parts[part].says!] : asksOf(s, t),
    notes: [...orderNotes(t), ...(no ? [no] : done ? ['You have done this before.'] : []), ...(!no && other ? [`You have something in hand: ${other.title}. Taking this up puts it down.`] : [])],
    buttons: no ? [] : [button('begin', part ? 'Go on with it' : 'Take it up')],
  };
}

const answered = (g: Game, t: Task, hour: number, r: Told): Came =>
  came(r.ended ? { page: { title: t.title, sub: t.sub ?? '', text: [r.words], notes: [], buttons: [] } } : { toast: r.fresh ? '' : r.words, page: taskPage(g, t, hour) });

export function taskHome(g: Game, id: string): Came {
  const { t, hour } = taskOf(id);
  return t ? came({ page: taskPage(g, t, hour) }) : came({});
}

/**
 * A button of its page; or the client's own word from out in the world, which opens no page: "did:<mark>", or "did:<word>" for
 * whatever ended it. The hour is in the task's id, as everywhere.
 */
export function taskPress(g: Game, id: string, pressed: string): Came {
  const { t, hour } = taskOf(id);
  if (!t) return came({});
  const [verb, a = '', b = ''] = pressed.split(':');
  if (verb === 'did') return came({ toast: report(g, t, a, hour).words });
  if (verb === 'begin') {
    const no = inHand(g.state, t) ? '' : begin(g, t, hour, find);
    // What is done out in the world is best begun with the page gone; what is done on the page stays.
    const world = !no && t.parts[partNow(g.state, t)].is === 'marks';
    return came(no ? { toast: no, page: taskPage(g, t, hour) } : world ? { toast: t.parts[partNow(g.state, t)].says ?? asksOf(g.state, t)[0] } : { page: taskPage(g, t, hour) });
  }
  if (verb === 'down') { putDown(g, t); return came({ page: taskPage(g, t, hour) }); }
  return answered(g, t, hour, press(g, t, verb, a, b));
}

/** What they have in hand now, for the client to show and light. A task that is no more is let go. */
export function taskInHand(g: Game): Hand | null {
  const d = g.state.known.doing;
  const t = d && TASK_BY_ID.get(d.id);
  if (d && !t) g.setDoing(null);
  return t ? hand(g.state, t) : null;
}

/** A task's page under the page of whoever offers it: its buttons carry its name ("task:<task>><button>"), and one leads back. */
export function taskUnder(g: Game, hour: string, pressed: string, back: Button): Came {
  const [task, ...inner] = pressed.slice('task:'.length).split('>');
  const id = hour ? `${task}@${hour}` : task;
  const c = inner.length ? taskPress(g, id, inner.join('>')) : taskHome(g, id);
  return { ...c, page: c.page && { ...c.page, buttons: [...c.page.buttons.map((b) => ({ ...b, id: `task:${task}>${b.id}` })), back] } };
}
/** Which task such a button is about. */
export const taskIn = (pressed: string): string => pressed.slice('task:'.length).split('>')[0];

/** The tasks somebody offers, as buttons of their page. */
export const taskButtons = (g: Game, ids: string[]): Button[] =>
  ids.map((id) => TASK_BY_ID.get(id)!).map((t) => button(`task:${t.id}`, t.title, isDone(g.state, t) && !t.again ? 'Done.' : stepOf(g.state, t.id) && !isDone(g.state, t) ? 'Begun.' : ''));
