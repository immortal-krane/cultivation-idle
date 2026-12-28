// A library and its books, by an invented one, through the engine's way in as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibraryDef, WritingDef } from '../../data/steamWorks';
import type { GameState } from '../../engine/state';
import { BOOKS } from '../books';
import * as steam from '../engine';
import type { Came, Page } from '../page';
import { ROOM_BY_ID } from '../rooms/run';
import { ROOM_KINDS } from '../rooms/uses';
import { YARD, YARD_ID } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import type { Ask } from '../spots/types';
import { open, reopen, setClock, state } from '../tasks/playing';
import { addDefs } from './defs';
// Whoever opens their own books may be the first to read this file, before registry.ts.
import { collectionHolds } from './library';

const book = (word: string, more: Partial<WritingDef> = {}): WritingDef => ({ id: `${YARD_ID}.${word}`, place: YARD_ID, title: `On ${word}`, kind: 'history', pages: ['One of it.', 'Two of it.', 'Three of it.'], ...more });
const TIDES = book('tides', { by: 'a ferryman', kind: 'travel', study: { hours: 2, topic: `${YARD_ID}.tide`, gives: { item: 'spirit_grass' }, says: 'It comes back, and it is never sorry.' } });
const TORN = book('mice', { damaged: { pages: [1], mend: [['talisman_paper', 1]], says: 'Mice have been here before you.' } });
const CHAINED = book('chains', { chained: true });
const SECRET = book('silence', { kind: 'sword', study: { hours: 1, topic: `${YARD_ID}.quiet`, says: 'Shh.' } });
const MANY = Array.from({ length: 7 }, (_, i) => book(`goats${i}`, { kind: 'beasts' }));
const HALL: LibraryDef<Ask> = {
  id: `${YARD_ID}.books`, place: YARD_ID, name: 'The shed of books', keeper: 'keeper', says: 'It was a goat shed. It is drier now.', lends: true,
  floors: [
    { name: 'The ground', books: [TIDES, TORN, CHAINED].map((b) => b.id), shelves: ['crafts', 'customs'] },
    { name: 'The hayloft', books: MANY.map((b) => b.id) },
    { name: 'Behind the rope', books: [SECRET.id], when: [{ realm: 6 }, { sectRank: 2 }], shut: '“Inner disciples,” says the rope, on a card.' },
  ],
};
const HOUSE: LibraryDef<Ask> = { id: 'house.books', place: '', name: 'The town library', says: 'Dust, and a cat.', lends: true, floors: [{ name: 'The room', books: [TIDES.id] }] };
const SHOP: LibraryDef<Ask> = { id: `${YARD_ID}.shop`, place: YARD_ID, name: 'Books, copied fair', says: 'On a plank.', sells: 12, floors: [{ name: 'The plank', books: [TIDES.id, TORN.id, CHAINED.id] }] };
const TOPICS = [{ id: `${YARD_ID}.tide`, place: YARD_ID, name: 'When the water turns', says: 'Twice a day, and never when asked.' }, { id: `${YARD_ID}.quiet`, place: YARD_ID, name: 'How to be quiet', says: 'Stop.' }];

const ID = `${YARD_ID}.keeper@12`;
const seen: Page[] = [];
const note = (c: Came): Came => { if (c.page) seen.push(c.page); return c; };
const speak = (kind = 'spot', id = ID) => note(JSON.parse(steam.speak(kind, id)) as Came);
const answer = (button: string, kind = 'spot', id = ID) => note(JSON.parse(steam.answer(kind, id, button)) as Came);
/** A press on the library's own pages, by the button's own id. */
const at = (inner: string) => answer(`work:0>${inner}`);
const labels = (c: Came) => c.page!.buttons.map((b) => b.label);
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${c.page?.buttons.map((x) => x.label).join(' | ')}`); return b; };
const press = (c: Came, label: string, kind = 'spot', id = ID) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id, kind, id); };
const change = (f: (s: GameState) => void) => { const s = state(); f(s); reopen(s); };
const hold = (bank: Record<string, number>) => change((s) => { Object.assign(s.bank, bank); });
const pass = (hours: number) => change((s) => { s.time.worldSec += hours * 3600; });
const shelf = () => state().kept.world.shelf;
const enter = () => press(speak(), 'Go in among the books');

let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  seen.length = 0;
  undo = addDefs({ libraries: [HALL, HOUSE, SHOP], writings: [TIDES, TORN, CHAINED, SECRET, ...MANY], topics: TOPICS });
  const x = structuredClone(YARD);
  Object.assign(x.people[0], { works: [{ is: 'library', library: HALL.id }], offers: [], serves: [], goods: undefined, asks: [] });
  SPOT_BY_ID.set(x.id, x);
  open('redDust');
});
afterEach(() => {
  SPOT_BY_ID.delete(YARD_ID);
  undo();
  vi.useRealTimers();
  // Whatever was opened: it fits on a page that does not scroll. doorRead's own pages keep doorRead's measure.
  for (const p of seen.filter((q) => !BOOKS.some((b) => b.title === q.title))) {
    expect(p.buttons.length, `${p.title}: ${p.buttons.map((b) => b.label).join(' | ')}`).toBeLessThanOrEqual(8);
    expect(p.text.length + p.notes.length, p.title).toBeLessThanOrEqual(4);
    expect(JSON.stringify(p)).not.toMatch(/undefined|NaN|\[object|—/);
  }
});

describe('the shelves', () => {
  it('are looked along floor by floor, book by book, in parts', () => {
    const c = enter();
    expect(c.page).toMatchObject({ title: 'The shed of books', text: ['It was a goat shed. It is drier now.'] });
    const loft = press(press(c, 'Choose a floor'), 'The hayloft');
    expect(labels(loft)).toEqual([...MANY.slice(0, 5).map((b) => b.title), 'More (1 of 2)', 'Back to the stairs', expect.stringContaining('Back')]);
    expect(labels(press(loft, 'More'))).toEqual(expect.arrayContaining(['On goats5', 'On goats6', 'Back to the first']));
  });

  it('are shut where the rope says so, and open to whoever has what it asks', () => {
    const shut = press(press(enter(), 'Choose a floor'), 'Behind the rope');
    expect(shut.page!.text).toEqual([HALL.floors[2].shut]);
    expect(shut.page!.notes[0]).toMatch(/^To go in: reach .+, stand as high as Inner Disciple in your sect\.$/);
    for (const old of ['book', 'study', 'copy', 'lend', 'read:0']) expect(at(`${old}:${SECRET.id}`)).toMatchObject({ toast: 'That book is not on the shelves open to you.', page: { title: HALL.name } });
    expect(shelf()).toMatchObject({ marks: {}, at: null, lent: [] });
    change((s) => { s.player.realm = 6; });
    expect(at('floor:2:0').page!.notes).toEqual(['To go in: stand as high as Inner Disciple in your sect.']);
    change((s) => { s.sect.id = 'azureCloud'; s.sect.rank = 2; });
    expect(labels(at('floor:2:0'))).toContain(SECRET.title);
    expect(at(`read:0:${SECRET.id}`).page!.text).toEqual(['One of it.']);
  });

  it('are opened by a keeper who knows them well enough', () => {
    const more = addDefs({ libraries: [{ ...HALL, floors: [HALL.floors[0], { ...HALL.floors[2], when: [{ bond: 'keeper', of: 2 }] }] }] });
    try {
      expect(at('floor:1:0').page!.notes[0]).toMatch(/^To go in: be a friend to /);
      change((s) => { s.kept.world.bonds[`${YARD_ID}.keeper`] = { p: 4, day: 0, today: 0 }; });
      expect(labels(at('floor:1:0'))).toContain(SECRET.title);
    } finally { more(); }
  });

  it('are searched by kind over the open floors only', () => {
    const kinds = press(enter(), 'Look for a kind of book');
    expect(labels(kinds)).not.toContain('The sword');
    expect(find(kinds, 'Beasts').under).toBe('7 books');
    expect(labels(press(kinds, 'Travel'))).toContain(TIDES.title);
    expect(at('kind:toString:0').page!.title).toBe('What are you looking for?');
  });

  it('hold the game’s own books too, whose pages are doorRead’s, with a mark of their own', () => {
    const own = BOOKS.find((b) => b.id === 'names')!;
    const c = at('game:book:names:0');
    expect(c.page).toMatchObject({ title: own.title, text: own.words });
    expect(labels(c).filter((l) => l.startsWith('Back to the shelf'))).toHaveLength(1);
    expect(shelf().marks).toEqual({ 'game.names': 0 });
    change((s) => { s.tutorial.announced.push('sect'); });
    const sects = at('game:book:sects:0'), second = sects.page!.buttons[1];
    answer(second.id);
    expect(shelf().marks['game.sects']).toBe(1);
    const on = find(enter(), 'Go on reading');
    expect(on.under).toMatch(/page 2 of \d+$/);
    expect(answer(on.id).page!.title).toBe(second.label);
    // Not on these shelves, or no page at all.
    for (const id of ['book:road:0', 'page:road:x', 'kind:travel', 'home', 'book:toString:0']) expect(at(`game:${id}`).page!.title).toBe(HALL.name);
  });
});

describe('a book', () => {
  it('is read page by page, keeps the place, and is gone on with from there', () => {
    let c = at(`book:${TIDES.id}`);
    expect(c.page).toMatchObject({ title: TIDES.title, sub: 'By a ferryman. Travel. 3 pages' });
    c = press(press(c, 'Read it'), 'Turn the page');
    expect(c.page).toMatchObject({ sub: 'Page 2 of 3', text: ['Two of it.'] });
    expect(find(enter(), 'Go on reading').under).toBe('On tides, page 2 of 3');
    c = press(press(enter(), 'Go on reading'), 'Turn the page');
    expect(labels(c)).not.toContain('Turn the page');
    expect(press(c, 'Close the book').page!.text[0]).toBe('You have read it to the end.');
    expect(labels(enter())).not.toContain('Go on reading');
  });

  it('that is damaged shows what is left of it, until it is mended', () => {
    expect(at(`read:1:${TORN.id}`).page).toMatchObject({ text: ['Mice have been here before you.'], notes: ['This page cannot be read until the book is mended.'] });
    expect(at(`read:2:${TORN.id}`).page!.text).toEqual(['Three of it.']);
    expect(find(at(`book:${TORN.id}`), 'Mend it')).toMatchObject({ can: false, under: 'You hold 0 of 1 Talisman Paper.' });
    hold({ talisman_paper: 3 });
    press(at(`book:${TORN.id}`), 'Mend it');
    at(`mend:${TORN.id}`);
    expect(state().bank.talisman_paper).toBe(2);
    expect(at(`read:1:${TORN.id}`).page!.text).toEqual(['Two of it.']);
  });

  it('on a chain is read here, and neither copied nor borrowed', () => {
    hold({ talisman_paper: 9, spirit_ink: 9 });
    const c = at(`book:${CHAINED.id}`);
    expect(labels(c)).toEqual(['Read it', 'Back to the shelf', expect.any(String)]);
    expect(at(`copy:${CHAINED.id}`).toast).toContain('chain');
    expect(at(`lend:${CHAINED.id}`).toast).toContain('chain');
    expect(shelf()).toMatchObject({ copied: [], lent: [] });
  });
});

describe('the desk', () => {
  it('lets one book be studied while they do other things, and what is understood comes once', () => {
    let c = press(press(enter(), 'The reading desk'), 'Choose a book to study');
    expect(labels(c)).toContain(TIDES.title);
    expect(labels(c)).not.toContain(SECRET.title);
    c = press(press(c, TIDES.title), 'Study it at the desk');
    expect(find(c, 'It lies on your desk').under).toBe('about 2 h left');
    const sat = at('sit');
    expect(sat).toMatchObject({ sits: true, page: null });
    expect(state().action?.type).toBe('meditate');
    expect(at(`done:${TIDES.id}`).page!.title).toBe('The reading desk');
    pass(2);
    expect(find(speak(), 'Go in among the books').under).toBe('On tides: you are at the end of it');
    const grass = state().bank.spirit_grass ?? 0;
    c = press(at('desk'), 'Close it, and think it over');
    expect(c.page!.text).toEqual([TIDES.study!.says, 'When the water turns: Twice a day, and never when asked.']);
    expect(c.page!.notes).toEqual(['You are given Spirit Grass.']);
    expect(at(`done:${TIDES.id}`).page!.title).toBe('The reading desk');
    expect(state().bank.spirit_grass).toBe(grass + 1);
    expect(state().kept.world.topics).toEqual([`${YARD_ID}.tide`]);
    expect(labels(at(`book:${TIDES.id}`))).not.toContain('Study it at the desk');
  });

  it('gives a book back to the shelf on asking, and says what that costs', () => {
    at(`study:${TIDES.id}`);
    expect(find(at('desk'), 'Put the book away').under).toBe('The hours it has had are lost');
    press(at('desk'), 'Put the book away');
    expect(shelf().at).toBeNull();
  });
});

describe('whoever keeps it', () => {
  it('names what is unread, what teaches comes first, and never what is behind the rope', () => {
    let c = press(enter(), 'Ask what is worth reading');
    expect(c.page!.text[0]).toBe('“On tides. Travel, 3 pages. It is worth sitting down to properly.”');
    const told = new Set<string>();
    for (let i = 0; i < 40; i++) { told.add(c.page!.text[0]); c = press(c, 'Something else'); }
    expect([...told].join()).not.toContain(SECRET.title);
    expect([...told].join()).toContain('goats6');
    press(at('ask:0'), 'Take it down');
    at(`read:0:${TIDES.id}`);
    expect(at('ask:0').page!.text[0]).not.toContain('On tides');
  });

  it('knows which book teaches what they lack', () => {
    const c = press(at('ask:0'), 'Which book teaches what?');
    expect(c.page!.notes).toEqual(['There is more to be learned on a floor that is shut to you.']);
    expect(press(c, 'When the water turns').page!.title).toBe(TIDES.title);
    change((s) => { s.kept.world.topics.push(`${YARD_ID}.tide`); });
    expect(at('teach:0').page!.text).toHaveLength(1);
  });
});

describe('their own books', () => {
  const hands = (b: string) => answer(b, 'self', 'hands');

  it('are copied for paper and ink, and read anywhere', () => {
    expect(find(at(`book:${TIDES.id}`), 'Copy it out').can).toBe(false);
    expect(collectionHolds(state())).toBe(false);
    hold({ talisman_paper: 9, spirit_ink: 9 });
    press(at(`book:${TIDES.id}`), 'Copy it out');
    expect(at(`copy:${TIDES.id}`).toast).toBe('You have a copy of it.');
    expect(state().bank).toMatchObject({ talisman_paper: 6, spirit_ink: 8 });
    let c = press(speak('self', 'hands'), 'Your own books', 'self', 'hands');
    expect(c.page).toMatchObject({ title: 'Your own books', sub: '1 copied, 0 borrowed' });
    c = press(press(press(c, TIDES.title, 'self', 'hands'), 'Read it', 'self', 'hands'), 'Turn the page', 'self', 'hands');
    expect(c.page!.text).toEqual(['Two of it.']);
    expect(press(c, 'Back', 'self', 'hands').page!.title).toBe('What your hands know');
    // Nothing of a library's is done from there.
    for (const old of [`study:${TIDES.id}`, `lend:${TIDES.id}`, `read:0:${SECRET.id}`, 'floor:0:0', 'sit', 'game:book:names:0']) hands(`books>${old}`);
    expect(shelf()).toMatchObject({ lent: [], at: null });
    expect(shelf().marks).toEqual({ [TIDES.id]: 1 });
  });

  it('are sold in a shop: a copy for stones, once, never on credit, and never one that is torn or on a chain', () => {
    const x = structuredClone(SPOT_BY_ID.get(YARD_ID)!);
    Object.assign(x.people[0], { works: [{ is: 'library', library: SHOP.id }] });
    SPOT_BY_ID.set(x.id, x);
    hold({ talisman_paper: 9, spirit_ink: 9 });
    change((s) => { s.spiritStones = 35; });
    const book = (id: string) => at(`book:${id}`);
    expect(find(book(TIDES.id), 'Buy it, 36 spirit stones')).toMatchObject({ can: false });
    expect(at(`buy:${TIDES.id}`).toast).toContain('you have not got them');
    expect(labels(book(TIDES.id))).not.toContain('Copy it out');
    change((s) => { s.spiritStones = 100; });
    const bought = press(book(TIDES.id), 'Buy it');
    expect(bought.toast).toBe('It is yours, and can be read anywhere.');
    for (const id of [TIDES.id, TORN.id, CHAINED.id, 'nothing']) at(`buy:${id}`);
    expect([shelf().copied, state().spiritStones, state().bank.talisman_paper]).toEqual([[TIDES.id], 64, 9]);
    for (const id of [TORN.id, CHAINED.id]) expect(labels(book(id)).some((l) => l.startsWith('Buy'))).toBe(false);
  });
  it('are not sold where there is no shop', () => {
    change((s) => { s.spiritStones = 100; });
    enter();
    at(`buy:${TIDES.id}`);
    expect([shelf().copied, state().spiritStones]).toEqual([[], 100]);
  });
  it('may be borrowed, read on the road, and are given back to the library they came from', () => {
    expect(press(at(`book:${TIDES.id}`), 'Borrow it').page!.notes[0]).toContain('Borrowed from The shed of books');
    expect(at(`lend:${TIDES.id}`).toast).toContain('already');
    expect(hands(`books>read:0:${TIDES.id}`).page!.text).toEqual(['One of it.']);
    expect(labels(hands(`books>book:${TIDES.id}`))).not.toContain('Give it back');
    const c = press(press(press(enter(), 'Your own books'), TIDES.title), 'Give it back');
    expect(c.toast).toBe('It goes back on its shelf.');
    expect(at(`back:${TIDES.id}`).toast).toBe('You do not have it.');
    expect(shelf().lent).toEqual([]);
    expect(hands(`books>read:0:${TIDES.id}`).toast).toContain('not on the shelves');
  });

  it('long late: no fine, and no other book until it is back', () => {
    at(`lend:${TIDES.id}`);
    change((s) => { s.kept.world.shelf.lent[0].day -= 15; });
    expect(enter().page!.notes[0]).toContain('On tides is long overdue.');
    expect(find(at(`book:${MANY[0].id}`), 'Borrow it')).toMatchObject({ can: false });
    expect(at(`back:${TIDES.id}`).toast).toContain('Nobody says a word');
    expect(find(at(`book:${MANY[0].id}`), 'Borrow it').can).toBe(true);
  });

  it('that left the game are gone from the bag and the desk, and a library that did is owed nothing', () => {
    at(`lend:${TIDES.id}`); at(`lend:${MANY[0].id}`); at(`study:${TIDES.id}`);
    change((s) => { s.kept.world.shelf.lent[1].from = 'redDust:inventedGone.books'; });
    undo(); undo = addDefs({ libraries: [HALL], writings: [TORN, CHAINED, ...MANY], topics: TOPICS });
    expect(enter().page!.title).toBe(HALL.name);
    expect(shelf()).toMatchObject({ at: null, lent: [{ book: MANY[0].id }] });
    expect(at(`book:${TIDES.id}`).toast).toContain('not on the shelves');
    expect(find(at(`book:${MANY[0].id}`), 'Give it back').can).toBe(true);
    at(`back:${MANY[0].id}`);
    expect(shelf().lent).toEqual([]);
  });
});

it('a library in an ordinary house keeps its loans town by town', async () => {
  const { keyOf } = await import('./registry');
  const kind = structuredClone(ROOM_KINDS.find((k) => k.id === 'library')!), thing = kind.things[0];
  thing.does = [{ is: 'use', work: { is: 'library', library: HOUSE.id } }];
  ROOM_BY_ID.set('library', kind);
  try {
    open('azureFoothills');
    const id = `azureFoothills/cloudrest/scriptures/${thing.id}@12#4`;
    let c = press(speak('room', id), 'Go in among the books', 'room', id);
    expect(c.page!.title).toBe('The town library');
    c = press(press(press(c, 'Look along the shelves', 'room', id), TIDES.title, 'room', id), 'Borrow it', 'room', id);
    expect(shelf().lent[0].from).toBe(keyOf({ id: '', place: 'azureFoothills:room.cloudrest.library', land: 'azureFoothills', hour: 12 }, HOUSE));
    expect(find(c, 'Give it back').can).toBe(true);
  } finally { ROOM_BY_ID.delete('library'); }
});

it('in a ranked season a book can be read, and nothing is kept of it', () => {
  change((s) => { s.legacy.seasonal = { season: 1 } as never; });
  expect(state().legacy.seasonal).toBeTruthy();
  expect(at(`read:1:${TIDES.id}`).page!.text).toEqual(['Two of it.']);
  expect(at(`study:${TIDES.id}`).toast).toContain('Ranked');
  expect(at(`lend:${TIDES.id}`).toast).toContain('Ranked');
  expect(shelf()).toEqual({ marks: {}, studied: [], copied: [], mended: [], lent: [], at: null });
});
