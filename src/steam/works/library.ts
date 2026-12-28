// A library (data/steamWorks.ts, LibraryDef): its floors, its books and their pages, the desk, whoever keeps it, and the books that
// are the player's own, copied or borrowed, which can be read anywhere. The game's own books (books.ts) stand on the same shelves,
// and their pages are doorRead's. Every rule is the engine's (engine/systems/world/shelf.ts).
//
// A button's id is what it does, a number where it needs one, and the book last, for a book's own name has colons in it:
// "book:<book>", "read:<page>:<book>", "floor:<floor>:<part>", "game:<doorRead's own id>".
//
// registry.ts takes `library` in as it is read, so nothing is taken here from it or from doorCraft.ts but types.
import { itemName } from '../../data/itemNames';
import type { Goods, LibraryDef, WritingDef } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { unreadScrolls } from '../../engine/systems/inventory';
import { regionName } from '../../engine/systems/map';
import { isUnlocked } from '../../engine/systems/tutorial';
import {
  bringBack, buyCopy, buyWhy, copy, copyPrice, copyUses, copyWhy, daysLeft, forgetGone, isCopied, isLent, isLost, isStudied, isWhole, lend, LENT_DAYS, lentBooks, lendWhy, longLate, markOf, marked, mend, mendWhy, onDesk, openAt, putAway,
  readThrough, study, studyLeft, studyWhy, understand, type Lent,
} from '../../engine/systems/world/shelf';
import { knowsTopic } from '../../engine/systems/world/topic';
import { about } from '../../ui/format';
import { BOOKS, type Book as GameBook, type Kind as GameShelf } from '../books';
import { readPress } from '../doorRead';
import { button, came, chronicled, type Button, type Came, type Page } from '../page';
import { all, askWords, has, personOf, SPOT_BY_ID } from '../spots/run';
import type { Ask, Spot } from '../spots/types';
import { DEF } from './defs';
import type { Ctx, Handler } from './registry';

type Kind = WritingDef['kind'];
const KINDS: Record<Kind, string> = {
  history: 'History', travel: 'Travel', beasts: 'Beasts', herbs: 'Herbs and fields', craft: 'The crafts', formation: 'Arrays', sword: 'The sword', dao: 'The Dao', body: 'The body', soul: 'The soul',
  letters: 'Letters', stories: 'Stories', records: 'Records and customs',
};
/** Where the game's own books are found when somebody looks for a kind. */
const GAME_KIND: Record<GameShelf, Kind> = { teaching: 'dao', crafts: 'craft', wild: 'herbs', travel: 'travel', customs: 'records' };

/** The library they stand in. `key`: under this name its loans are kept. No library at all: their own books, wherever they are. */
interface Here { def: LibraryDef<Ask>; key: string; spot: Spot }
type Where = Here | null;
/** One book on a shelf: a writing of the place, or one of the game's own. `id`: its name in the save. */
type Stood = { id: string; floor: number; kind: Kind } & ({ w: WritingDef; own?: undefined } | { own: GameBook; w?: undefined });

const ROWS = 5;
const GAME = 'game.';
const many = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : 's'}`;
const and = (list: string[]): string => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
const goods = (list: Goods): string => and(list.map(([id, n]) => `${n} ${itemName(id)}`));
const whole = (t: string | undefined): number => (/^\d{1,3}$/.test(t ?? '') ? Number(t) : 0);
const home = (h: Where): Button => (h ? button('home', 'Back to the front desk') : button('mine:0', 'Back to your own books'));
/** The part of a long list they asked for, and the way to the next. */
function part<T>(list: T[], n: number, id: (n: number) => string): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(list.length / ROWS) - 1), at = Math.min(n, last);
  return { rows: list.slice(at * ROWS, (at + 1) * ROWS), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

// ---- What stands where

function hereOf(c: Ctx, id: string): Where {
  const def = DEF.libraries.get(id);
  if (!def) return null;
  // As keyOf of registry.ts has it: a house's library is another one in every town.
  return { def, key: def.place ? def.id : `${c.place}.${def.id}`, spot: SPOT_BY_ID.get(def.place) ?? { id: c.place, people: [], things: [] } };
}
const mayGoUp = (s: GameState, h: Here, floor: number): boolean => !!h.def.floors[floor] && all(s, h.spot, h.def.floors[floor].when);
function onFloor(g: Game, h: Here, floor: number): Stood[] {
  const f = h.def.floors[floor];
  if (!f || !mayGoUp(g.state, h, floor)) return [];
  const written = f.books.map((id) => DEF.writings.get(id)).filter((w) => w !== undefined).map((w): Stood => ({ id: w.id, floor, kind: w.kind, w }));
  const ours = BOOKS.filter((b) => f.shelves?.includes(b.shelf) && isUnlocked(g.state, b.page)).map((own): Stood => ({ id: GAME + own.id, floor, kind: own.kind === 'Bestiary' ? 'beasts' : GAME_KIND[own.shelf], own }));
  return [...written, ...ours];
}
/** All they may take down here, each once. */
function onShelves(g: Game, h: Where): Stood[] {
  const seen = new Set<string>();
  return (h?.def.floors ?? []).flatMap((_, i) => onFloor(g, h!, i)).filter((b) => !seen.has(b.id) && !!seen.add(b.id));
}
const holds = (s: GameState, id: string): boolean => isCopied(s, id) || isLent(s, id);
/** Their own books: what has to go back first, then the copies. */
const ownBooks = (s: GameState): WritingDef[] => [...new Set([...lentBooks(s).map((x) => x.book), ...s.kept.world.shelf.copied])].map((id) => DEF.writings.get(id)).filter((w) => w !== undefined);
/** A book they can open now: it is theirs, or it stands on a floor that is open to them. */
function inReach(g: Game, h: Where, id: string): WritingDef | undefined {
  const w = DEF.writings.get(id);
  return w && (holds(g.state, id) || onShelves(g, h).some((b) => b.id === id)) ? w : undefined;
}
const topicsOf = (w: WritingDef): string[] => [w.study?.topic, w.study?.gives?.topic].filter((t) => t !== undefined);

// ---- Where a borrowed book belongs

const libraryOf = (from: string): LibraryDef<Ask> | undefined => DEF.libraries.get(from) ?? [...DEF.libraries.values()].find((d) => !d.place && from.endsWith(`.${d.id}`));
const fromWhere = (x: Lent): string => { const d = libraryOf(x.from); return d ? `${d.name}, ${regionName(x.from.split(':')[0])}` : 'a library that is no more'; };
function due(x: Lent): string {
  const d = daysLeft(x);
  return d > 0 ? `${many(d, 'day')} left` : d ? `${many(-d, 'day')} late` : 'wanted back today';
}

// ---- One line about a book

function stateOf(s: GameState, w: WritingDef): string {
  const m = markOf(s, w.id);
  const read = isStudied(s, w.id) ? 'Studied' : onDesk(s) === w.id ? 'On your desk' : readThrough(s, w.id) ? 'Read to the end' : m !== null ? `At page ${m + 1} of ${w.pages.length}` : `${KINDS[w.kind]}, ${many(w.pages.length, 'page')}`;
  return [read, isWhole(s, w) ? '' : 'damaged', w.chained ? 'chained' : '', isLent(s, w.id) ? 'borrowed' : isCopied(s, w.id) ? 'you have a copy' : ''].filter(Boolean).join(', ');
}
function gameState(g: Game, b: GameBook): string {
  const m = markOf(g.state, GAME + b.id);
  return m === null ? b.holds : b.words ? 'You have read it' : `At page ${m + 1} of ${Math.max(m + 1, b.entries(g).length)}`;
}
const row = (g: Game, b: Stood): Button => (b.w ? button(`book:${b.w.id}`, b.w.title, stateOf(g.state, b.w)) : button(`game:book:${b.own.id}:0`, b.own.title, gameState(g, b.own)));

/** The last book they opened that is in reach and not at its end. */
function goOn(g: Game, h: Where): Button | null {
  const here = onShelves(g, h);
  for (const id of marked(g.state)) {
    const m = markOf(g.state, id)!, go = (to: string, title: string, of: number) => button(to, 'Go on reading', `${title}, page ${m + 1} of ${of}`);
    const own = here.find((b) => b.id === id)?.own;
    if (own && !own.words) { const e = own.entries(g); if (m < e.length - 1) return go(`game:page:${own.id}:${e[m].id}`, own.title, e.length); }
    const w = id.startsWith(GAME) ? undefined : inReach(g, h, id);
    if (w && !readThrough(g.state, id)) return go(`read:${m}:${id}`, w.title, w.pages.length);
  }
  return null;
}

// ---- The front desk, the floors, the kinds

function deskState(s: GameState): string {
  const w = DEF.writings.get(onDesk(s)), left = w && studyLeft(s, w);
  return !w || left === null || left === undefined ? '' : left ? `${w.title}: ${about(left)} left` : `${w.title}: you are at the end of it`;
}
function homePage(g: Game, h: Here): Page {
  const s = g.state, { def } = h, on = goOn(g, h), mine = ownBooks(s).length, late = longLate(s);
  return {
    title: def.name, sub: '', text: [def.says], notes: late ? [`${DEF.writings.get(late.book)?.title ?? 'A book'} is long overdue. There is no fine, and no other book until it is back.`] : [],
    buttons: [
      ...(on ? [on] : []),
      def.floors.length > 1 ? button('floors', 'Choose a floor') : button('floor:0:0', 'Look along the shelves'),
      button('find:0', 'Look for a kind of book'),
      button('ask:0', def.keeper ? 'Ask what is worth reading' : 'Look in the catalogue', def.keeper ? (personOf(h.spot, def.keeper)?.name ?? def.keeper) : ''),
      button('desk', 'The reading desk', deskState(s)),
      ...(mine ? [button('mine:0', 'Your own books', many(mine, 'book'))] : []),
    ],
  };
}
function floorsPage(g: Game, h: Here): Page {
  return {
    title: h.def.name, sub: 'The floors', text: [], notes: [],
    buttons: [...h.def.floors.map((f, i) => button(`floor:${i}:0`, f.name, mayGoUp(g.state, h, i) ? many(onFloor(g, h, i).length, 'book') : 'Shut to you. Ask why')), home(h)],
  };
}
function floorPage(g: Game, h: Here, i: number, n: number): Page {
  const s = g.state, f = h.def.floors[i], back = h.def.floors.length > 1 ? button('floors', 'Back to the stairs') : home(h);
  if (!f) return floorsPage(g, h);
  if (!mayGoUp(s, h, i)) {
    const left = (f.when ?? []).filter((a) => !has(s, h.spot, a)).map((a) => askWords(s, h.spot, a)).filter(Boolean);
    return { title: f.name, sub: h.def.name, text: f.shut ? [f.shut] : ['It is shut to you.'], notes: left.length ? [`To go in: ${left.join(', ')}.`] : [], buttons: [back] };
  }
  const books = onFloor(g, h, i), { rows, more } = part(books, n, (p) => `floor:${i}:${p}`);
  return { title: f.name, sub: h.def.name, text: books.length ? [] : ['There is nothing on these shelves that you could follow yet.'], notes: [], buttons: [...rows.map((b) => row(g, b)), ...more, back] };
}
function findPage(g: Game, h: Here, n: number): Page {
  const books = onShelves(g, h);
  const { rows, more } = part((Object.keys(KINDS) as Kind[]).filter((k) => books.some((b) => b.kind === k)), n, (p) => `find:${p}`);
  return {
    title: 'What are you looking for?', sub: h.def.name, text: rows.length ? [] : ['There is nothing here that you could follow yet.'], notes: [],
    buttons: [...rows.map((k) => button(`kind:${k}:0`, KINDS[k], many(books.filter((b) => b.kind === k).length, 'book'))), ...more, home(h)],
  };
}
function kindPage(g: Game, h: Here, kind: string, n: number): Page {
  if (!Object.hasOwn(KINDS, kind)) return findPage(g, h, 0);
  const { rows, more } = part(onShelves(g, h).filter((b) => b.kind === kind), n, (p) => `kind:${kind}:${p}`);
  return { title: KINDS[kind as Kind], sub: h.def.name, text: [], notes: [], buttons: [...rows.map((b) => row(g, b)), ...more, button('find:0', 'Look for another kind')] };
}

// ---- Whoever keeps it

function askPage(g: Game, h: Here, n: number): Page {
  const s = g.state, said = (t: string): string => (h.def.keeper ? `“${t}”` : t);
  const unread = onShelves(g, h).filter((b) => markOf(s, b.id) === null);
  // What there is to be learned from comes first, then the rest of the house's own, then the books that stand everywhere.
  const rank = (b: Stood): number => (b.own ? 2 : b.w.study && !isStudied(s, b.w.id) ? 0 : 1);
  unread.sort((a, b) => rank(a) - rank(b));
  const b = unread[n % Math.max(1, unread.length)];
  const words = !b ? 'You have opened every book here that is open to you. Read one of them again. They change.'
    : `${b.own ? b.own.title : b.w.title}. ${KINDS[b.kind]}${b.w ? `, ${many(b.w.pages.length, 'page')}` : ''}.${rank(b) ? '' : ' It is worth sitting down to properly.'}`;
  return {
    title: 'What is worth reading', sub: h.def.name, text: [said(words)], notes: [],
    buttons: [
      ...(b ? [button(row(g, b).id, 'Take it down')] : []), ...(unread.length > 1 ? [button(`ask:${(n + 1) % unread.length}`, 'Something else')] : []),
      button('teach:0', 'Which book teaches what?'), home(h),
    ],
  };
}
function teachPage(g: Game, h: Here, n: number): Page {
  const s = g.state;
  const lacks = (w: WritingDef | undefined) => (w && !isStudied(s, w.id) ? topicsOf(w).filter((t) => DEF.topics.has(t) && !knowsTopic(s, t)) : []);
  const { rows, more } = part(onShelves(g, h).filter((b) => lacks(b.w).length), n, (p) => `teach:${p}`);
  const shut = h.def.floors.some((f, i) => !mayGoUp(s, h, i) && f.books.some((id) => lacks(DEF.writings.get(id)).length));
  return {
    title: 'Which book teaches what?', sub: h.def.name, text: rows.length ? [] : ['Nothing on the shelves open to you teaches anything you do not know.'],
    notes: shut ? ['There is more to be learned on a floor that is shut to you.'] : [],
    buttons: [...rows.map((b) => button(`book:${b.id}`, DEF.topics.get(lacks(b.w)[0])!.name, b.w!.title)), ...more, home(h)],
  };
}

// ---- The desk

const toStudy = (g: Game, h: Here): WritingDef[] => [...new Set([...onShelves(g, h).map((b) => b.w), ...ownBooks(g.state)])].filter((w) => w !== undefined).filter((w) => w.study && !isStudied(g.state, w.id));
function deskPage(g: Game, h: Here): Page {
  const s = g.state, w = DEF.writings.get(onDesk(s)), left = w && studyLeft(s, w), scrolls = unreadScrolls(s).length;
  const says = !w ? 'The lamp is trimmed, and somebody has wiped the ink off the wood, or most of it.' : left !== 0 ? `${w.title} lies open. There is ${about(left ?? 0)} of it left, and it passes whatever else you do.` : `${w.title} lies open at its last page. You have been looking at that page for some time.`;
  return {
    title: 'The reading desk', sub: h.def.name, text: [says], notes: [],
    buttons: [
      ...(w ? [left !== 0 ? button(`away:${w.id}`, 'Put the book away', 'The hours it has had are lost') : button(`done:${w.id}`, 'Close it, and think it over')] : toStudy(g, h).length ? [button('choose:0', 'Choose a book to study')] : []),
      button('sit', 'Sit here and cultivate'),
      ...(scrolls ? [button('scrolls', 'Read the scrolls you carry', `${scrolls} unread. Reading uses a scroll up`)] : []),
      home(h),
    ],
  };
}
function choosePage(g: Game, h: Here, n: number): Page {
  const { rows, more } = part(toStudy(g, h), n, (p) => `choose:${p}`);
  return {
    title: 'Which book?', sub: 'The reading desk', text: rows.length ? [] : ['There is nothing here for you to study.'], notes: [],
    buttons: [...rows.map((w) => button(`book:${w.id}`, w.title, studyWhy(g.state, w) ?? many(w.study!.hours, 'hour'))), ...more, button('desk', 'Back to the desk')],
  };
}

// ---- A book

function bookPage(g: Game, h: Where, w: WritingDef): Page {
  const s = g.state, m = markOf(s, w.id), read = readThrough(s, w.id), sound = isWhole(s, w), id = w.id;
  const loan = lentBooks(s).find((x) => x.book === id), stands = onShelves(g, h).find((b) => b.id === id);
  const does = (verb: string, label: string, why: string | null, under: string) => button(`${verb}:${id}`, label, why ?? under, !why);
  const left = studyLeft(s, w), shop = stands ? h?.def.sells : undefined;
  const progress = isStudied(s, id) ? 'You have studied it.' : read ? 'You have read it to the end.' : m !== null ? `Your mark is at page ${m + 1} of ${w.pages.length}.` : 'You have not opened it yet.';
  const takes = [
    ...(!sound && stands ? [`To mend it: ${goods(w.damaged!.mend)}.`] : []),
    ...(sound && !w.chained && !isCopied(s, id) && !shop ? [`To copy it: ${goods(copyUses(w))}.`] : []),
    ...(w.chained ? ['It is on a chain, and is read here or not at all.'] : []),
    ...(loan ? [`Borrowed from ${fromWhere(loan)}: ${due(loan)}.`] : []),
  ].join(' ');
  return {
    title: w.title, sub: [w.by && `By ${w.by}`, KINDS[w.kind], many(w.pages.length, 'page')].filter(Boolean).join('. '),
    text: [progress, ...(sound ? [] : [w.damaged!.says])], notes: takes ? [takes] : [],
    buttons: [
      m && !read ? button(`read:${m}:${id}`, `Go on at page ${m + 1}`) : button(`read:0:${id}`, m === null ? 'Read it' : 'Read it again'),
      ...(m && !read ? [button(`read:0:${id}`, 'Begin again')] : []),
      ...(!w.study || isStudied(s, id) ? [] : left === 0 ? [button(`done:${id}`, 'Close it, and think it over')] : left ? [button('desk', 'It lies on your desk', `${about(left)} left`, !!h)]
        : h ? [does('study', 'Study it at the desk', studyWhy(s, w), `${many(w.study.hours, 'hour')}, whatever else you do`)] : []),
      ...(!sound && stands ? [does('mend', 'Mend it', mendWhy(s, w), 'Its lost pages can be read then')] : []),
      ...(shop && sound && !w.chained && !isCopied(s, id) ? [does('buy', `Buy it, ${copyPrice(w, shop)} spirit stones`, buyWhy(s, w, shop), 'It is read anywhere')] : []),
      ...(sound && !w.chained && !isCopied(s, id) && !shop ? [does('copy', 'Copy it out', copyWhy(s, w), 'A copy is read anywhere')] : []),
      ...(loan ? (h && (loan.from === h.key || !libraryOf(loan.from)) ? [button(`back:${id}`, 'Give it back')] : [])
        : h?.def.lends && stands && sound && !w.chained && !isCopied(s, id) ? [does('lend', 'Borrow it', lendWhy(s, w, true), `For ${LENT_DAYS} days`)] : []),
      stands && h ? button(`floor:${stands.floor}:0`, 'Back to the shelf') : button('mine:0', 'Back to your own books'),
    ],
  };
}
/** A page of it. It may be of more than one paragraph, and no more than four stand on a page. */
function paragraphs(text: string): string[] {
  const p = text.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  return p.length > 3 ? [...p.slice(0, 2), p.slice(2).join(' ')] : p;
}
function readPage(g: Game, w: WritingDef, n: number): Page {
  const last = w.pages.length - 1, at = g.world((x) => openAt(x, w.id, n, w.pages.length, isWhole(x.state, w))), lost = isLost(g.state, w, at);
  return {
    title: w.title, sub: `Page ${at + 1} of ${w.pages.length}`, text: lost ? [w.damaged!.says] : paragraphs(w.pages[at]), notes: lost ? ['This page cannot be read until the book is mended.'] : [],
    buttons: [
      ...(at < last ? [button(`read:${at + 1}:${w.id}`, 'Turn the page')] : []), ...(at ? [button(`read:${at - 1}:${w.id}`, 'The page before')] : []),
      button(`book:${w.id}`, 'Close the book', at < last ? 'Your place is kept' : ''),
    ],
  };
}

// ---- One of the game's own books: doorRead's pages, with the mark kept here and the way back to this shelf

function gamePress(g: Game, h: Here, id: string): Came {
  const [verb, which = '', ...rest] = id.split(':');
  const b = onShelves(g, h).find((x) => x.id === GAME + which);
  if (!b?.own || (verb !== 'book' && verb !== 'page')) return came({ toast: GONE, page: homePage(g, h) });
  const { own } = b, e = own.words ? [] : own.entries(g), at = own.words ? 0 : verb === 'page' ? e.findIndex((x) => x.id === rest.join(':')) : -1;
  if (at >= 0) g.world((x) => openAt(x, b.id, at, Math.max(1, e.length), false));
  const c = readPress(g, id);
  const buttons = (c.page?.buttons ?? []).filter((x) => x.id !== 'home').map((x) => (x.id.startsWith('kind:') ? button(`floor:${b.floor}:0`, 'Back to the shelf') : { ...x, id: `game:${x.id}` }));
  return { ...c, page: c.page && { ...c.page, buttons } };
}

// ---- What they have of their own

function minePage(g: Game, h: Where, n: number): Page {
  const s = g.state, books = ownBooks(s), lent = lentBooks(s).filter((x) => DEF.writings.has(x.book));
  const { rows, more } = part(books, n, (p) => `mine:${p}`);
  const under = (w: WritingDef): string => { const x = lent.find((y) => y.book === w.id); return x ? `${fromWhere(x)}, ${due(x)}` : stateOf(s, w); };
  const w = DEF.writings.get(onDesk(s));
  return {
    title: 'Your own books', sub: books.length ? `${books.length - lent.length} copied, ${lent.length} borrowed` : '',
    text: books.length ? [] : ['You have none yet. A library that lets you copy a book, or take one home, is where they come from.'], notes: deskState(s) ? [`On your desk: ${deskState(s)}.`] : [],
    buttons: [...rows.map((x) => button(`book:${x.id}`, x.title, under(x))), ...more, ...(h ? [home(h)] : w && studyLeft(s, w) === 0 ? [button(`done:${w.id}`, 'Think over what you studied')] : [])],
  };
}
/** Their own books as a page of its own, for wherever it is opened: the bag, a house, the page of their hands. */
export const collectionPage = (g: Game): Page => minePage(g, null, 0);
export const collectionPress = (g: Game, pressed: string): Came => press(g, null, pressed);
/** Whether there is anything on it yet. */
export const collectionHolds = (s: GameState): boolean => ownBooks(s).length > 0;

// ---- The presses

const GONE = 'That book is not on the shelves open to you.';
function endOf(g: Game, h: Where, id: string): Came {
  const w = DEF.writings.get(id), news = w ? topicsOf(w).filter((t) => DEF.topics.has(t) && !knowsTopic(g.state, t)) : [];
  const said = w && g.world((x) => understand(x, w));
  if (!w || !said) return came({ page: h ? deskPage(g, h) : minePage(g, h, 0) });
  const topic = news.map((t) => DEF.topics.get(t)!).map((t) => `${t.name}: ${t.says}`).join(' ');
  return came({ page: { title: w.title, sub: 'What you understand of it', text: [w.study!.says, topic].filter(Boolean), notes: said.length ? [said.join(' ')] : [], buttons: [h ? button('desk', 'Back to the desk') : home(h)] } });
}
function press(g: Game, h: Where, pressed: string): Came {
  const s = g.state, exists = (id: string): boolean => DEF.writings.has(id);
  if (lentBooks(s).some((x) => !exists(x.book)) || (onDesk(s) && !exists(onDesk(s)))) g.world((x) => forgetGone(x, exists));
  const [verb = '', ...rest] = pressed.split(':');
  const front = (toast = ''): Came => came({ toast, page: h ? homePage(g, h) : minePage(g, null, 0) });
  if (verb === 'mine') return came({ page: minePage(g, h, whole(rest[0])) });
  if (verb === 'done') return endOf(g, h, rest.join(':'));
  if (['book', 'read', 'study', 'copy', 'buy', 'mend', 'lend', 'back'].includes(verb)) {
    const w = inReach(g, h, (verb === 'read' ? rest.slice(1) : rest).join(':'));
    if (!w) return front(GONE);
    if (verb === 'read') return came({ page: readPage(g, w, whole(rest[0])) });
    if (verb === 'book') return came({ page: bookPage(g, h, w) });
    const toast = bookDeed(g, h, w, verb);
    // Given back, it may stand on no shelf that they can reach from here.
    return inReach(g, h, w.id) ? came({ toast, page: bookPage(g, h, w) }) : front(toast);
  }
  if (!h) return front();
  switch (verb) {
    case 'floors': return came({ page: floorsPage(g, h) });
    case 'floor': return came({ page: floorPage(g, h, whole(rest[0]), whole(rest[1])) });
    case 'find': return came({ page: findPage(g, h, whole(rest[0])) });
    case 'kind': return came({ page: kindPage(g, h, rest[0] ?? '', whole(rest[1])) });
    case 'ask': return came({ page: askPage(g, h, whole(rest[0])) });
    case 'teach': return came({ page: teachPage(g, h, whole(rest[0])) });
    case 'game': return gamePress(g, h, rest.join(':'));
    case 'desk': return came({ page: deskPage(g, h) });
    case 'choose': return came({ page: choosePage(g, h, whole(rest[0])) });
    case 'away': { const w = DEF.writings.get(rest.join(':')), gone = !!w && g.world((x) => putAway(x, w)); return came({ toast: gone ? 'You put it back where it was.' : '', page: deskPage(g, h) }); }
    case 'scrolls': { const toast = unreadScrolls(s).length ? chronicled(g, () => g.comprehendAllScrolls()) : ''; return came({ toast, page: deskPage(g, h) }); }
    case 'sit':
      if (s.action?.type !== 'meditate') g.meditate();
      return came({ toast: onDesk(s) ? 'You sit with the book open before you, and let it lie.' : 'You sit down at the desk. Behind the shelves somebody turns a page.', sits: true });
    default: return front();
  }
}
/** What is done with a book, and what is told of it. */
function bookDeed(g: Game, h: Where, w: WritingDef, verb: string): string {
  if (verb === 'copy') return g.world((x) => copy(x, w)) ?? 'You copy it out, page by page. It can be read anywhere now.';
  if (!h) return '';
  const stands = onShelves(g, h).some((b) => b.id === w.id);
  if (verb === 'buy') return stands && h.def.sells ? (g.world((x) => buyCopy(x, w, h.def.sells!)) ?? 'It is yours, and can be read anywhere.') : GONE;
  if (verb === 'study') return g.world((x) => study(x, w)) ?? 'You open it on the desk. Its hours pass whatever else you do.';
  if (verb === 'mend') return stands ? (g.world((x) => mend(x, w)) ?? 'You mend it, slowly. Every page of it can be read now.') : GONE;
  if (verb === 'lend') return stands ? (g.world((x) => lend(x, w, h.key, !!h.def.lends)) ?? `It goes into your bag. They want it back in ${LENT_DAYS} days.`) : GONE;
  const x = lentBooks(g.state).find((y) => y.book === w.id), late = !!x && daysLeft(x) < 0;
  return g.world((y) => bringBack(y, w.id, h.key, !!x && !libraryOf(x.from))) ?? (late ? 'It goes back on its shelf. Nobody says a word about the date.' : 'It goes back on its shelf.');
}

export const library: Handler<'library'> = {
  button: (g, c, w) => (hereOf(c, w.library) ? { label: 'Go in among the books', under: deskState(g.state) } : { label: '', hide: true }),
  press: (g, c, w, inner) => { const h = hereOf(c, w.library); return h ? press(g, h, inner ?? 'home') : came({}); },
};
