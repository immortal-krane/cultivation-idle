// Reading (docs/world-plan/interactions.md, "Books"): the kinds of book first, then a shelf of titles, then a title's contents
// and its short pages, drawn from the game's own records (books.ts). Free, always, and nothing comes of it but knowing: no
// gain, no price, no save.
//
// A button's id is its page and what it is about, parted by colons: "kind:<kind>", "book:<title>:<page>", "page:<title>:<entry>".
import { UNLOCK_BY_KEY, UNLOCKS } from '../data/unlocks';
import type { Game } from '../engine/game';
import { isUnlocked } from '../engine/systems/tutorial';
import { BOOK_BY_ID, BOOKS, SHELVES, type Book, type Kind } from './books';
import { button, came, LONG, plain, type Came, type Page } from './page';
import { steamWords } from './words';

const said = (t: string): string => plain(steamWords(t));
const opened = (g: Game, b: Book): boolean => isUnlocked(g.state, b.page);
/** What a shut book waits for, as the website's page about the same things says it. */
const wants = (b: Book): string => `${UNLOCK_BY_KEY[b.page].name} opens: ${UNLOCK_BY_KEY[b.page].requirement}.`;
/** The next of some books to open, in the order the website's pages do. */
const next = (g: Game, books: Book[]): Book | undefined => UNLOCKS.flatMap((u) => books.filter((b) => b.page === u.key && !opened(g, b)))[0];

export function readHome(g: Game): Page {
  const open = SHELVES.map((k) => ({ ...k, titles: BOOKS.filter((b) => b.shelf === k.id && opened(g, b)).length })).filter((k) => k.titles);
  return {
    title: 'Your books', sub: 'Read them wherever you are, as often as you like', text: [], notes: [],
    buttons: open.map((k) => button(`kind:${k.id}`, k.name, `${k.titles} ${k.titles === 1 ? 'title' : 'titles'}`)),
  };
}

export function readPress(g: Game, id: string): Came {
  const [verb, which, ...rest] = id.split(':');
  const shelf = SHELVES.find((k) => k.id === which);
  if (shelf && verb === 'kind') return came({ page: shelfPage(g, shelf.id) });
  const book = Object.hasOwn(BOOK_BY_ID, which ?? '') ? BOOK_BY_ID[which] : undefined;
  if (book && verb === 'book') return came({ page: contentsPage(g, book, Number(rest[0]) || 0) });
  if (book && verb === 'page') return came({ page: entryPage(g, book, rest.join(':')) });
  return came({ page: readHome(g) });
}

const shelfName = (id: Kind): string => SHELVES.find((k) => k.id === id)!.name;

function shelfPage(g: Game, id: Kind): Page {
  const all = BOOKS.filter((b) => b.shelf === id);
  const shut = next(g, all);
  return {
    title: shelfName(id), sub: 'Your books', text: [], notes: shut ? [`Next on this shelf is ${shut.title}. ${wants(shut)}`] : [],
    buttons: [...all.filter((b) => opened(g, b)).map((b) => button(`book:${b.id}:0`, b.title, b.holds)), button('home', 'Back to your books')],
  };
}

function contentsPage(g: Game, book: Book, n: number): Page {
  const page: Page = { title: book.title, sub: book.kind, text: [book.opening ?? `${book.holds}.`], notes: [], buttons: [] };
  const shelf = button(`kind:${book.shelf}`, `Back to the shelf: ${shelfName(book.shelf)}`);
  // Shut while the website's page about the same things is, and it says so as that page does.
  if (!opened(g, book)) return { ...page, text: [`${book.holds}.`], notes: [`You cannot follow it yet. ${wants(book)}`], buttons: [shelf] };
  if (book.words) return { ...page, text: book.words, buttons: [shelf] };
  const all = book.entries(g);
  const missing = book.missing(g);
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(Math.max(0, Math.floor(n)), last);
  return {
    ...page, notes: missing ? [missing] : [],
    buttons: [
      ...all.slice(at * LONG, (at + 1) * LONG).map((e) => button(`page:${book.id}:${e.id}`, said(e.name), said(e.under))),
      ...(last ? [button(`book:${book.id}:${at === last ? 0 : at + 1}`, at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : []),
      shelf,
    ],
  };
}

function entryPage(g: Game, book: Book, id: string): Page {
  const all = opened(g, book) ? book.entries(g) : [];
  const i = all.findIndex((e) => e.id === id);
  if (i < 0) return contentsPage(g, book, 0);
  const e = all[i];
  const turn = (to: number, words: string) => (all[to] ? [button(`page:${book.id}:${all[to].id}`, `${words}: ${said(all[to].name)}`)] : []);
  return {
    title: said(e.name), sub: book.title, text: e.quote ? [said(e.quote)] : [], notes: e.facts.map(said),
    buttons: [...turn(i + 1, 'Next'), ...turn(i - 1, 'Before it'), button(`book:${book.id}:${Math.floor(i / LONG)}`, 'Contents'), button('home', 'Back to your books')],
  };
}
