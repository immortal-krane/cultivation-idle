// Reading in the Steam world (data/steamWorks.ts, WritingDef): the page they are at in every book, one book studied at a time, and what
// was copied, mended and borrowed. The words of a book are the caller's, who hands the book over: this file knows only what the save
// keeps of it. Whether a book stands on a shelf that is open to them is for the caller too (steam/works/library.ts).
//
// Every rule answers with why not, or with null when it was done.
import { BOOKS_LENT_MOST, COPY_USES, type Goods, type WritingDef } from '../../../data/steamWorks';
import { wallClock } from '../../clock';
import { spendStones, type GameContext, type GameState } from '../../state';
import { RANKED } from '../blessing';
import { localDay } from '../festivals';
import { payAnyGrade } from '../inventory';
import { hasRead, noteRead } from '../known';
import { gainAt } from '../knownGain';
import { cannotPart, type Given } from '../knownGive';
import { isKey, WORLD_MOST } from './state';
import { learnTopic } from './topic';

export type Book = Pick<WritingDef, 'id' | 'pages' | 'study' | 'damaged' | 'chained'>;
/** Days of the player's own calendar a book is lent for, and how many after that they are asked for it before anything new is lent. */
export const LENT_DAYS = 7;
export const LATE_DAYS = 7;
/** An hour of study, by the world's clock, which goes on while the game is shut: the same hour as a hive's or a kiln's. */
export const STUDY_HOUR_SEC = 3600;

const shelf = (s: GameState) => s.kept.world.shelf;
const given = (all: Goods): Given[] => all.map(([itemId, qty]) => ({ itemId, qty }));
/** The store of what was read and given takes names of sixty letters, and a book's own may be longer: then its end is told by a number. */
function named(id: string, end: string): string {
  const most = 53 - end.length;
  if (id.length <= most) return `${id}.${end}`;
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return `${id.slice(0, most - 8)}-${(h >>> 0).toString(36)}.${end}`;
}

// ---- Pages

/** The page they are at, 0 the first, or null when they never opened it. */
export const markOf = (s: GameState, id: string): number | null => (Object.hasOwn(shelf(s).marks, id) ? shelf(s).marks[id] : null);
/** The books with a mark in them, the last one opened first. */
export const marked = (s: GameState): string[] => Object.keys(shelf(s).marks).reverse();
export const isWhole = (s: GameState, w: Book): boolean => !w.damaged || shelf(s).mended.includes(w.id);
export const isLost = (s: GameState, w: Book, page: number): boolean => !isWhole(s, w) && w.damaged!.pages.includes(page);
/** Read to its last page, with none missing. */
export const readThrough = (s: GameState, id: string): boolean => hasRead(s, named(id, 'end'));

/** They open it at this page, and the mark stays there. Gives the page it is really open at. `pages`: how many it has. */
export function openAt(g: GameContext, id: string, page: number, pages: number, whole = true): number {
  const s = g.state, { marks } = shelf(s);
  const at = Math.min(Math.max(0, Math.floor(page) || 0), Math.max(0, pages - 1));
  if (s.legacy.seasonal || !isKey(id)) return at;
  if (Object.hasOwn(marks, id) || Object.keys(marks).length < WORLD_MOST) {
    delete marks[id]; // The last one opened stands last.
    marks[id] = Math.min(99, at);
  }
  if (whole && at >= pages - 1) noteRead(s, named(id, 'end'));
  g.invalidate();
  return at;
}

// ---- Study: one book on a desk, and its hours

export const isStudied = (s: GameState, id: string): boolean => shelf(s).studied.includes(id);
export const onDesk = (s: GameState): string => shelf(s).at?.book ?? '';
/** Seconds of the world's clock that are still in it, 0 when they can close it, or null when it does not lie on their desk. */
export function studyLeft(s: GameState, w: Book): number | null {
  const { at } = shelf(s);
  if (!w.study || at?.book !== w.id) return null;
  return Math.max(0, at.since + w.study.hours * STUDY_HOUR_SEC - s.time.worldSec);
}
export function studyWhy(s: GameState, w: Book): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!w.study) return 'It is a book to read, and not one to study.';
  if (isStudied(s, w.id)) return 'You have studied it. It has no more to tell you.';
  if (onDesk(s) === w.id) return 'It lies open on your desk already.';
  if (onDesk(s)) return 'Another book lies open on your desk. One at a time.';
  if (!isWhole(s, w)) return 'Nobody can study pages that are not there. It wants mending first.';
  if (!isKey(w.id) || shelf(s).studied.length >= WORLD_MOST) return 'You cannot take in any more.';
  return null;
}
export function study(g: GameContext, w: Book): string | null {
  const why = studyWhy(g.state, w);
  if (why) return why;
  shelf(g.state).at = { book: w.id, since: g.state.time.worldSec };
  g.invalidate();
  return null;
}
/** Put away what lies on the desk. The hours that went into it are lost, so one whose hours are over is not put away but understood. */
export function putAway(g: GameContext, w: Book): boolean {
  if (g.state.legacy.seasonal || onDesk(g.state) !== w.id || studyLeft(g.state, w) === 0) return false;
  shelf(g.state).at = null;
  g.invalidate();
  return true;
}
/** The hours are over: what is understood comes now, and once. Null while they are not, or when it is another book that lies there. */
export function understand(g: GameContext, w: Book): string[] | null {
  const s = g.state;
  if (s.legacy.seasonal || studyLeft(s, w) !== 0) return null;
  shelf(s).at = null;
  if (isStudied(s, w.id)) return [];
  shelf(s).studied.push(w.id);
  if (w.study!.topic) learnTopic(s, w.study!.topic);
  const said = w.study!.gives ? gainAt(g, named(w.id, 'book'), w.study!.gives) : [];
  g.invalidate();
  return said;
}

// ---- A copy of their own

export const isCopied = (s: GameState, id: string): boolean => shelf(s).copied.includes(id);
/** A sheet of talisman paper for each page and spirit ink for every four: the first two things a hand at talismans makes (skills.ts, ins_paper, ins_ink). */
export const copyUses = (w: Book): Goods => (COPY_USES.length ? COPY_USES : [['talisman_paper', w.pages.length], ['spirit_ink', Math.ceil(w.pages.length / 4)]]);
/** Why no copy of it can be theirs, however they come by it. */
function noCopy(s: GameState, w: Book): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (isCopied(s, w.id)) return 'You have a copy of it.';
  if (w.chained) return 'It is on a chain, and is not to be copied.';
  if (!isWhole(s, w)) return 'It wants mending before anybody can copy it.';
  if (!isKey(w.id) || shelf(s).copied.length >= WORLD_MOST) return 'You have no room for another.';
  return null;
}
export const copyWhy = (s: GameState, w: Book): string | null => noCopy(s, w) ?? cannotPart(s, given(copyUses(w)));
export function copy(g: GameContext, w: Book): string | null {
  const why = copyWhy(g.state, w);
  if (why) return why;
  for (const [id, n] of copyUses(w)) payAnyGrade(g.state, id, n);
  shelf(g.state).copied.push(w.id);
  g.invalidate();
  return null;
}

/** A copy bought in a shop: the same as one they made, for stones. It is no item, so it cannot be sold again. */
export const copyPrice = (w: Book, aPage: number): number => w.pages.length * Math.max(1, Math.floor(aPage) || 1);
export function buyWhy(s: GameState, w: Book, aPage: number): string | null {
  const price = copyPrice(w, aPage);
  return noCopy(s, w) ?? (s.spiritStones < price ? `It costs ${price} spirit stones, and you have not got them.` : null);
}
export function buyCopy(g: GameContext, w: Book, aPage: number): string | null {
  const why = buyWhy(g.state, w, aPage);
  if (why) return why;
  spendStones(g.state, copyPrice(w, aPage), 'Books');
  shelf(g.state).copied.push(w.id);
  g.invalidate();
  return null;
}

// ---- Mending

export function mendWhy(s: GameState, w: Book): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (isWhole(s, w)) return 'There is nothing to mend in it.';
  if (!isKey(w.id) || shelf(s).mended.length >= WORLD_MOST) return 'You cannot mend any more.';
  return cannotPart(s, given(w.damaged!.mend));
}
export function mend(g: GameContext, w: Book): string | null {
  const why = mendWhy(g.state, w);
  if (why) return why;
  for (const [id, n] of w.damaged!.mend) payAnyGrade(g.state, id, n);
  shelf(g.state).mended.push(w.id);
  g.invalidate();
  return null;
}

// ---- Borrowing

export interface Lent { book: string; from: string; day: number }
export const lentBooks = (s: GameState): readonly Lent[] => shelf(s).lent;
export const isLent = (s: GameState, id: string): boolean => shelf(s).lent.some((x) => x.book === id);
/** Days until it is asked back; below 0 it is late. A clock set back makes nothing late. */
export const daysLeft = (x: Lent): number => LENT_DAYS - Math.max(0, localDay(wallClock()) - x.day);
export const longLate = (s: GameState): Lent | undefined => shelf(s).lent.find((x) => daysLeft(x) < -LATE_DAYS);

/** `lends`: whether the house lends at all. */
export function lendWhy(s: GameState, w: Book, lends: boolean): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (isLent(s, w.id)) return 'You have borrowed it already.';
  if (w.chained) return 'It is on a chain, and the chain is on the wall.';
  if (!lends) return 'Books do not leave this house.';
  if (isCopied(s, w.id)) return 'You have a copy of your own. Leave this one for somebody else.';
  if (!isWhole(s, w)) return 'It would not live through a journey. It wants mending first.';
  if (longLate(s)) return 'You have had another book for far too long. Bring that one back first.';
  if (shelf(s).lent.length >= BOOKS_LENT_MOST) return `You have ${BOOKS_LENT_MOST} borrowed books. Bring one back first.`;
  return isKey(w.id) ? null : 'It cannot be lent.';
}
/** `from`: the name of the library, and it goes back there. */
export function lend(g: GameContext, w: Book, from: string, lends: boolean): string | null {
  const why = lendWhy(g.state, w, lends) ?? (isKey(from) ? null : 'It cannot be lent.');
  if (why) return why;
  shelf(g.state).lent.push({ book: w.id, from, day: localDay(wallClock()) });
  g.invalidate();
  return null;
}
/** `anywhere`: the library it came from is no more, and any other takes it in. */
export function bringBack(g: GameContext, book: string, here: string, anywhere = false): string | null {
  const s = g.state, x = shelf(s).lent.find((y) => y.book === book);
  if (s.legacy.seasonal) return RANKED;
  if (!x) return 'You do not have it.';
  if (x.from !== here && !anywhere) return 'It belongs to another library.';
  shelf(s).lent = shelf(s).lent.filter((y) => y !== x);
  g.invalidate();
  return null;
}
/** A book that is in the game no more is asked for by nobody: it goes off the desk and out of the bag. Marks and copies stay, in case it comes back. */
export function forgetGone(g: GameContext, exists: (book: string) => boolean): void {
  const s = g.state, kept = shelf(s).lent.filter((x) => exists(x.book)), desk = onDesk(s);
  if (s.legacy.seasonal || (kept.length === shelf(s).lent.length && (!desk || exists(desk)))) return;
  shelf(s).lent = kept;
  if (desk && !exists(desk)) shelf(s).at = null;
  g.invalidate();
}
