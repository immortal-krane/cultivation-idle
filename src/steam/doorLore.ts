// The Returning Lamp and the eighteen smaller orders: whoever speaks for them, what can be read there, and what they would
// like brought. The words are the owner's document's (lore/lamp.ts, lore/orders.ts); here is only which of them is shown.
//
// Nothing here pays: a thing given takes a step at its place in the save (engine/systems/knownGive.ts), and nothing else.
// A next life keeps the steps and what was read, and is a stranger to everybody.
//
// A button's id is its page and what it is about, parted by colons: "part:<page>", "give:<step>:<way>". The step is in it so
// that the same press sent twice gives once. "task:<task>" opens what they would have done, and its own buttons follow a ">".
// Somebody's id may have the hour of the walk's day after it, as a task's has (doorTask.ts).
import { ITEMS } from '../data/items';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { haveAnyGrade } from '../engine/systems/inventory';
import { hasRead, stepOf, timesMet } from '../engine/systems/known';
import { giveBlocker } from '../engine/systems/knownGive';
import { LAMP_PEOPLE, LAMP_THINGS, WELCOME, WHO_DID_IT } from './lore/lamp';
import { ORDERS } from './lore/orders';
import { taskButtons, taskHome, taskPress } from './doorTask';
import type { Gift, LorePerson, LoreThing, Wish } from './lore/types';
import { button, came, chronicled, refused, type Button, type Came, type Near, type Page } from './page';

const PEOPLE = new Map([...LAMP_PEOPLE, ...ORDERS].map((p) => [p.id, p]));
const THINGS = new Map(LAMP_THINGS.map((t) => [t.id, t]));
const HISTORY = THINGS.get('lamp.history')!;
/** Who tells how the sect began, who receives a visitor, and who is on nobody's roll and answers for nobody. */
const HEAD = 'lamp.head';
const GATE = 'lamp.registrar';
const NO_ROLL = 'lamp.oldwoman';
const WELCOMED = 'lamp.welcome';

const quoted = (t: string): string => `“${t}”`;
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** A piece of the document as a sentence of its own. */
const sentence = (t: string): string => capital(/[.”]$/.test(t) ? t : `${t}.`);
const listed = (gift: Gift[]): string => gift.map((x) => `${x.qty} ${ITEMS[x.itemId].name}`).join(' and ');
const back = (label = 'Back'): Button => button('home', label);

/** One of theirs, and another on each day of the calendar they are spoken with. */
const lineOf = (s: GameState, p: LorePerson): string => quoted(p.lines[Math.max(0, timesMet(s, p.id) - 1) % p.lines.length]);
const wishDone = (s: GameState, w: Wish): boolean => stepOf(s, w.id) >= (w.times ?? 1);

// ---- Beside one of them

export function loreNear(g: Game, asked: string): Near {
  const [id] = asked.split('@');
  const s = g.state;
  const p = PEOPLE.get(id);
  if (p) {
    const known = timesMet(s, id) > 0;
    // A stranger has no name yet, and the old woman never has.
    const line = id === NO_ROLL ? 'Speak with the old woman' : known ? `Speak with ${p.name}` : 'Speak with the stranger';
    return { line, under: refused(s, p.land) || (known ? capital(p.who) : ''), key: true, done: false };
  }
  const t = THINGS.get(id);
  return t ? { line: t.title, under: '', key: true, done: hasRead(s, id) } : { line: '', under: '', key: false, done: false };
}

/** The use key beside one of them. Somebody whose land they have not made the journey to still has a word to say. */
export function loreHome(g: Game, asked: string): Came {
  const [id] = asked.split('@');
  const s = g.state;
  const t = THINGS.get(id);
  if (t) return came({ page: readPart(g, t, 0) });
  const p = PEOPLE.get(id);
  if (!p) return came({});
  if (refused(s, p.land)) return came({ says: lineOf(s, p) });
  g.rememberPerson(id);
  return came({ page: id === GATE && !stepOf(s, WELCOMED) ? welcomePage(0) : personPage(g, p) });
}

/** A task's page under the page of whoever offers it: its buttons carry its name, and one leads back to them. */
function offered(g: Game, p: LorePerson, hour: string, pressed: string): Came {
  const [task, ...inner] = pressed.slice('task:'.length).split('>');
  if (!p.offers?.includes(task)) return came({ page: personPage(g, p) });
  const id = hour ? `${task}@${hour}` : task;
  const c = inner.length ? taskPress(g, id, inner.join('>')) : taskHome(g, id);
  return { ...c, page: c.page && { ...c.page, buttons: [...c.page.buttons.map((b) => ({ ...b, id: `task:${task}>${b.id}` })), back(`Back to ${p.name}`)] } };
}

export function lorePress(g: Game, asked: string, pressed: string): Came {
  const [id, hour = ''] = asked.split('@');
  const s = g.state;
  const [verb, a, b] = pressed.split(':');
  const t = THINGS.get(id);
  if (t) {
    if (verb === 'give') return givenAt(g, t, a, b);
    if (verb === 'asked' && t.asked) return came({ page: { title: t.title, sub: '', text: [quoted(t.asked.answer)], notes: [], buttons: [back()] } });
    return came({ page: readPart(g, t, verb === 'part' ? Number(a) : 0) });
  }
  const p = PEOPLE.get(id);
  if (!p) return came({});
  const why = refused(s, p.land);
  if (why) return came({ toast: why });
  if (id === GATE && !stepOf(s, WELCOMED)) {
    if (verb !== 'welcome') return came({ page: welcomePage(0) });
    g.rememberStep(WELCOMED, 1);
    return came({ page: welcomePage(1) });
  }
  if (verb === 'task') return offered(g, p, hour, pressed);
  if (verb === 'who' && asksWho(s, p)) return came({ page: { title: p.name, sub: capital(p.who), text: [quoted(WHO_DID_IT)], notes: [], buttons: [back()] } });
  if (verb === 'part' && id === HEAD) return came({ page: readPart(g, HISTORY, Number(a), [back('Back to Shen Gui')]) });
  if (verb === 'began' && p.order) return came({ page: { title: p.order.name, sub: p.order.kind, text: [p.order.history], notes: [], buttons: [back(`Back to ${p.name}`)] } });
  if (verb === 'wish' && p.wish && !wishDone(s, p.wish)) return came({ page: wishPage(g, p, p.wish) });
  if (verb === 'give' && p.wish && !p.wish.at) return given(g, p, p.wish, a, b, () => (wishDone(s, p.wish!) ? personPage(g, p) : wishPage(g, p, p.wish!)));
  return came({ page: personPage(g, p) });
}

// ---- The people

/** Everyone on the sect's roll is asked it, once a visitor has heard how the sect began. */
const asksWho = (s: GameState, p: LorePerson): boolean => !p.order && p.id !== NO_ROLL && hasRead(s, HISTORY.id);

/** What is told of them: what they do at once, their habit on the second day, what they want on the third. */
function aboutThem(s: GameState, p: LorePerson): string[] {
  if (p.order) return [`${p.name}, ${p.who}.`, `Custom: ${p.order.custom}`];
  const all = p.about ?? [];
  return all.slice(0, Math.max(1, all.length - 3 + timesMet(s, p.id)));
}

function personPage(g: Game, p: LorePerson): Page {
  const s = g.state;
  const w = p.wish;
  return {
    title: p.name, sub: p.order?.name ?? capital(p.who), text: [lineOf(s, p)],
    notes: [...aboutThem(s, p), ...(w && wishDone(s, w) ? ['You have brought what was asked.'] : [])],
    buttons: [
      ...(w && !wishDone(s, w) ? [button('wish', 'Ask what they need')] : []),
      ...taskButtons(g, p.offers ?? []),
      ...(p.order ? [button('began', 'Ask how it began')] : []),
      ...(p.id === HEAD ? [button('part:0', 'Ask how the sect began')] : []),
      ...(asksWho(s, p) ? [button('who', 'Ask who did it')] : []),
    ],
  };
}

const welcomePage = (n: number): Page => ({
  title: 'At the gate', sub: 'The Returning Lamp Soul Sect', text: WELCOME[n], notes: [],
  buttons: [n === 0 ? button('welcome', 'Go in') : back('Speak with the registrar')],
});

// ---- What they would like brought

/** The ways of giving it, each with what is held or why not. */
function giveButtons(s: GameState, land: string, w: Wish, label: (what: string) => string): Button[] {
  const step = stepOf(s, w.id) + 1;
  return w.gives.map((gift, i) => {
    const why = refused(s, land) || giveBlocker(s, w.id, step, gift, w.daily);
    return button(`give:${step}:${i}`, label(listed(gift)), why || `You hold ${gift.map((x) => `${Math.floor(haveAnyGrade(s, x.itemId))} ${ITEMS[x.itemId].name}`).join(' and ')}`, !why);
  });
}

function wishPage(g: Game, p: LorePerson, w: Wish): Page {
  const s = g.state;
  const did = stepOf(s, w.id);
  return {
    title: p.name, sub: p.order?.name ?? capital(p.who), text: [...(w.says ? [quoted(w.says)] : []), ...(w.does ? [sentence(w.does)] : [])],
    notes: [...(w.gives.length > 1 ? ['Either will do.'] : []), ...(did ? [`You have done this ${did} of ${w.times ?? 1} times.`] : [])],
    buttons: [...(w.at ? [] : giveButtons(s, p.land, w, (what) => `Give ${what}`)), back()],
  };
}

/** Give it, then the ending when it was the last of it, or the page it was given from. */
function given(g: Game, p: LorePerson, w: Wish, step: string, way: string, page: () => Page): Came {
  const gift = /^\d$/.test(way ?? '') ? w.gives[Number(way)] : undefined;
  if (!gift || wishDone(g.state, w)) return came({ page: page() });
  const toast = chronicled(g, () => g.giveForStep(w.id, Number(step), gift, w.daily));
  if (!w.end || !wishDone(g.state, w)) return came({ toast, page: page() });
  return came({ toast, page: { title: p.name, sub: capital(p.who), text: [sentence(w.end)], notes: [], buttons: [back()] } });
}

// ---- What is read, and what is given before it

/** What is wanted at this thing now, by somebody who has told them so, in this life or in one before. */
function wantedAt(s: GameState, t: LoreThing): { p: LorePerson; w: Wish } | null {
  const p = LAMP_PEOPLE.find((x) => x.wish?.at === t.id);
  const w = p?.wish;
  return p && w && !wishDone(s, w) && (timesMet(s, p.id) > 0 || stepOf(s, w.id) > 0) ? { p, w } : null;
}

function givenAt(g: Game, t: LoreThing, step: string, way: string): Came {
  const want = wantedAt(g.state, t);
  const why = want ? refused(g.state, t.land) : '';
  if (!want || why) return came({ toast: why, page: readPart(g, t, 0) });
  return given(g, want.p, want.w, step, way, () => readPart(g, t, 0));
}

/** A page of a thing, and the way to the next. The last page read is the thing read. */
function readPart(g: Game, t: LoreThing, n: number, after: Button[] = []): Page {
  const s = g.state;
  const last = t.parts.length - 1;
  const at = Number.isInteger(n) ? Math.min(Math.max(0, n), last) : 0;
  if (at === last) g.rememberBook(t.id);
  const want = wantedAt(s, t);
  return {
    title: t.title, sub: last ? `${at + 1} of ${last + 1}` : '', text: t.parts[at],
    notes: want && stepOf(s, want.w.id) ? [`You have done this ${stepOf(s, want.w.id)} of ${want.w.times ?? 1} times.`] : [],
    buttons: [
      ...(at < last ? [button(`part:${at + 1}`, 'Read on')] : []),
      ...(at > 0 ? [button(`part:${at - 1}`, 'Read back')] : []),
      ...(t.asked && at === 0 ? [button('asked', t.asked.label)] : []),
      ...(want ? giveButtons(s, t.land, want.w, (what) => `Set down ${what} before the lamp`) : []),
      ...after,
    ],
  };
}
