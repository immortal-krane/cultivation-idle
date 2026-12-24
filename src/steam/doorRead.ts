// Reading (docs/world-plan/interactions.md, "Books"): a shelf of ten titles, each a list of contents and short pages drawn
// from the game's own records (books.ts). Free, always, and nothing comes of it but knowing: no gain, no price, no save.
//
// A button's id is its page and what it is about, parted by colons: "book:<title>:<page>", "page:<title>:<entry>".
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { isUnlocked } from '../engine/systems/tutorial';
import { BOOK_BY_ID, BOOKS, type Book } from './books';
import { button, came, LONG, plain, type Came, type Page } from './page';

export function readHome(_g: Game): Page {
  return { title: 'Your books', sub: 'Read them wherever you are, as often as you like', text: [], notes: [], buttons: BOOKS.map((b) => button(`book:${b.id}:0`, b.title, b.holds)) };
}

export function readPress(g: Game, id: string): Came {
  const [verb, which, ...rest] = id.split(':');
  const book = Object.hasOwn(BOOK_BY_ID, which ?? '') ? BOOK_BY_ID[which] : undefined;
  if (book && verb === 'book') return came({ page: contentsPage(g, book, Number(rest[0]) || 0) });
  if (book && verb === 'page') return came({ page: entryPage(g, book, rest.join(':')) });
  return came({ page: readHome(g) });
}

function contentsPage(g: Game, book: Book, n: number): Page {
  const page: Page = { title: book.title, sub: book.kind, text: [`${book.holds}.`], notes: [], buttons: [] };
  const shelf = button('home', 'Back to your books');
  // Shut while the website's page about the same things is, and it says so as that page does.
  if (!isUnlocked(g.state, book.page)) return { ...page, notes: [`You cannot follow it yet. ${UNLOCK_BY_KEY[book.page].name} opens: ${UNLOCK_BY_KEY[book.page].requirement}.`], buttons: [shelf] };
  const all = book.entries(g);
  const missing = book.missing(g);
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(Math.max(0, Math.floor(n)), last);
  return {
    ...page, notes: missing ? [missing] : [],
    buttons: [
      ...all.slice(at * LONG, (at + 1) * LONG).map((e) => button(`page:${book.id}:${e.id}`, plain(e.name), plain(e.under))),
      ...(last ? [button(`book:${book.id}:${at === last ? 0 : at + 1}`, at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : []),
      shelf,
    ],
  };
}

function entryPage(g: Game, book: Book, id: string): Page {
  const all = isUnlocked(g.state, book.page) ? book.entries(g) : [];
  const i = all.findIndex((e) => e.id === id);
  if (i < 0) return contentsPage(g, book, 0);
  const e = all[i];
  const turn = (to: number, words: string) => (all[to] ? [button(`page:${book.id}:${all[to].id}`, `${words}: ${plain(all[to].name)}`)] : []);
  return {
    title: plain(e.name), sub: book.title, text: e.quote ? [plain(e.quote)] : [], notes: e.facts.map(plain),
    buttons: [...turn(i + 1, 'Next'), ...turn(i - 1, 'Before it'), button(`book:${book.id}:${Math.floor(i / LONG)}`, 'Contents'), button('home', 'Back to your books')],
  };
}
