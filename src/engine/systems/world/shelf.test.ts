import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import { BOOKS_LENT_MOST } from '../../../data/steamWorks';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState } from '../../state';
import { bringBack, copy, copyUses, daysLeft, forgetGone, isLost, isWhole, LATE_DAYS, lend, LENT_DAYS, lentBooks, longLate, markOf, marked, mend, onDesk, openAt, putAway, readThrough, study, STUDY_HOUR_SEC, studyLeft, understand, type Book } from './shelf';
import { repairWorld, worldAfterRebirth } from './state';

const HOUSE = 'redDust:inventedYard.shelves';
const book = (word: string, more: Partial<Book> = {}): Book => ({ id: `redDust:inventedYard.${word}`, pages: ['One.', 'Two.', 'Three.', 'Four.', 'Five.'], ...more });
const TIDES = book('tides', { study: { hours: 4, gives: { item: 'spirit_grass' }, topic: 'redDust:inventedYard.tide', says: 'It comes back.' } });
const TORN = book('torn', { study: { hours: 1, says: 'Glue.' }, damaged: { pages: [1, 4], mend: [['talisman_paper', 2]], says: 'Mice.' } });
const PLAIN = book('plain'), CHAINED = book('chained', { chained: true });

let now = 0, g: Game;
beforeEach(() => {
  now = Date.UTC(2026, 9, 6, 12);
  setClock(() => now);
  g = new Game(createInitialState(7, now), 'shelf-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  g.state.bank = {};
});
afterEach(() => { g.dispose(); setClock(null); });
const hours = (n: number) => { g.state.time.worldSec += n * STUDY_HOUR_SEC; };
const days = (n: number) => { now += n * 86_400_000; };
const shelf = () => g.state.kept.world.shelf;

describe('the pages of a book', () => {
  it('keep the mark by themselves, the last book opened first, and a page that is none is the nearest', () => {
    expect(markOf(g.state, PLAIN.id)).toBeNull();
    expect(openAt(g, PLAIN.id, 2, 5)).toBe(2);
    openAt(g, TIDES.id, 0, 5);
    expect(marked(g.state)).toEqual([TIDES.id, PLAIN.id]);
    expect(openAt(g, PLAIN.id, 99, 5)).toBe(4);
    expect(openAt(g, PLAIN.id, -3, 5)).toBe(0);
    expect(openAt(g, PLAIN.id, NaN, 5)).toBe(0);
    expect(marked(g.state)[0]).toBe(PLAIN.id);
    expect(openAt(g, 'constructor', 1, 5)).toBe(1);
    expect(Object.keys(shelf().marks)).toHaveLength(2);
  });

  it('are read to the end once the last is seen, and never while some are missing', () => {
    openAt(g, PLAIN.id, 3, 5);
    expect(readThrough(g.state, PLAIN.id)).toBe(false);
    openAt(g, PLAIN.id, 4, 5);
    openAt(g, PLAIN.id, 0, 5);
    expect(readThrough(g.state, PLAIN.id)).toBe(true);
    openAt(g, TORN.id, 4, 5, isWhole(g.state, TORN));
    expect(readThrough(g.state, TORN.id)).toBe(false);
  });

  it('that are lost are read for good once it is mended, for its materials and once', () => {
    expect([0, 1, 4].map((n) => isLost(g.state, TORN, n))).toEqual([false, true, true]);
    expect(mend(g, TORN)).toBe('You hold 0 of 2 Talisman Paper.');
    g.state.bank.talisman_paper = 5;
    expect(mend(g, TORN)).toBeNull();
    expect(mend(g, TORN)).toBe('There is nothing to mend in it.');
    expect(g.state.bank.talisman_paper).toBe(3);
    expect(isLost(g.state, TORN, 1)).toBe(false);
    expect(mend(g, PLAIN)).not.toBeNull();
  });
});

describe('study', () => {
  it('takes its hours by the world’s clock, one book at a time, and gives once', () => {
    expect(study(g, TIDES)).toBeNull();
    expect(study(g, TIDES)).toContain('already');
    expect(study(g, { ...PLAIN, study: { hours: 1, says: '' } })).toContain('One at a time');
    hours(3);
    expect(studyLeft(g.state, TIDES)).toBe(STUDY_HOUR_SEC);
    expect(understand(g, TIDES)).toBeNull();
    expect(g.state.bank.spirit_grass).toBeUndefined();
    hours(1);
    expect(putAway(g, TIDES)).toBe(false); // from an old page: what is finished is not thrown away
    expect(understand(g, TIDES)).toEqual(['You are given Spirit Grass.']);
    expect(understand(g, TIDES)).toBeNull();
    expect(g.state.bank.spirit_grass).toBe(1);
    expect(g.state.kept.world.topics).toEqual([TIDES.study!.topic]);
    expect(study(g, TIDES)).toContain('You have studied it');
    expect(onDesk(g.state)).toBe('');
  });

  it('is given for a book with the longest name there may be', () => {
    const long = { ...TIDES, id: `southernWilds:hallOfSharedBreath.${'a'.repeat(37)}` };
    expect(long.id).toHaveLength(70);
    study(g, long); hours(4);
    expect(understand(g, long)).toEqual(['You are given Spirit Grass.']);
    openAt(g, long.id, 4, 5);
    expect(readThrough(g.state, long.id)).toBe(true);
    expect(readThrough(g.state, `${long.id.slice(0, -1)}b`)).toBe(false);
  });

  it('is not for a book with nothing in it to study, nor for one that wants mending', () => {
    expect(study(g, PLAIN)).toContain('to read');
    expect(study(g, TORN)).toContain('mending');
    expect(onDesk(g.state)).toBe('');
  });

  it('is lost when the book is put away before its time', () => {
    study(g, TIDES); hours(2);
    expect(putAway(g, PLAIN)).toBe(false);
    expect(putAway(g, TIDES)).toBe(true);
    study(g, TIDES);
    expect(studyLeft(g.state, TIDES)).toBe(4 * STUDY_HOUR_SEC);
  });
});

describe('a copy', () => {
  it('takes paper by the page and ink, once, and never of a chained book', () => {
    expect(copyUses(PLAIN)).toEqual([['talisman_paper', 5], ['spirit_ink', 2]]);
    Object.assign(g.state.bank, { talisman_paper: 9, spirit_ink: 1 });
    expect(copy(g, PLAIN)).toBe('You hold 1 of 2 Spirit Ink.');
    expect(g.state.bank.talisman_paper).toBe(9);
    g.state.bank.spirit_ink = 9;
    expect(copy(g, CHAINED)).toContain('chain');
    expect(copy(g, TORN)).toContain('mending');
    expect(copy(g, PLAIN)).toBeNull();
    expect(copy(g, PLAIN)).toBe('You have a copy of it.');
    expect(g.state.bank).toMatchObject({ talisman_paper: 4, spirit_ink: 7 });
    expect(shelf().copied).toEqual([PLAIN.id]);
  });
});

describe('borrowing', () => {
  const others = Array.from({ length: BOOKS_LENT_MOST + 1 }, (_, i) => book(`other${i}`));

  it('is for so many at once, each once, and not where books stay or are chained', () => {
    expect(lend(g, PLAIN, HOUSE, false)).toContain('do not leave');
    expect(lend(g, CHAINED, HOUSE, true)).toContain('chain');
    expect(lend(g, TORN, HOUSE, true)).toContain('mending');
    for (const b of others.slice(0, BOOKS_LENT_MOST)) expect(lend(g, b, HOUSE, true)).toBeNull();
    expect(lend(g, others[0], HOUSE, true)).toContain('already');
    expect(lend(g, others[BOOKS_LENT_MOST], HOUSE, true)).toContain('Bring one back');
    expect(lentBooks(g.state)).toHaveLength(BOOKS_LENT_MOST);
  });

  it('goes back where it came from, once, unless that library is no more', () => {
    lend(g, PLAIN, HOUSE, true);
    expect(bringBack(g, PLAIN.id, 'redDust:elsewhere.shelves')).toContain('another library');
    expect(bringBack(g, PLAIN.id, HOUSE)).toBeNull();
    expect(bringBack(g, PLAIN.id, HOUSE)).toBe('You do not have it.');
    lend(g, PLAIN, HOUSE, true);
    expect(bringBack(g, PLAIN.id, 'redDust:elsewhere.shelves', true)).toBeNull();
  });

  it('costs nothing when late, and stops new loans only when it is long late', () => {
    const stones = g.state.spiritStones;
    lend(g, PLAIN, HOUSE, true);
    expect(daysLeft(lentBooks(g.state)[0])).toBe(LENT_DAYS);
    days(LENT_DAYS + LATE_DAYS);
    expect(longLate(g.state)).toBeUndefined();
    expect(lend(g, others[0], HOUSE, true)).toBeNull();
    days(1);
    expect(longLate(g.state)?.book).toBe(PLAIN.id);
    expect(lend(g, others[1], HOUSE, true)).toContain('far too long');
    bringBack(g, PLAIN.id, HOUSE);
    expect(lend(g, others[1], HOUSE, true)).toBeNull();
    expect(g.state.spiritStones).toBe(stones);
  });

  it('is late by no clock that was set back', () => {
    lend(g, PLAIN, HOUSE, true);
    days(-400);
    expect(daysLeft(lentBooks(g.state)[0])).toBe(LENT_DAYS);
  });
});

it('a book that left the game is asked for by nobody, and what stayed is not touched', () => {
  lend(g, PLAIN, HOUSE, true); expect(lend(g, TIDES, HOUSE, true)).toBeNull();
  study(g, TIDES);
  openAt(g, TIDES.id, 2, 5);
  forgetGone(g, (id) => id !== TIDES.id);
  expect(lentBooks(g.state).map((x) => x.book)).toEqual([PLAIN.id]);
  expect(onDesk(g.state)).toBe('');
  expect(markOf(g.state, TIDES.id)).toBe(2);
});

it('a next life keeps marks, copies, mendings and what was studied; borrowed books and the open one belonged to the old', () => {
  Object.assign(g.state.bank, { talisman_paper: 20, spirit_ink: 9 });
  openAt(g, PLAIN.id, 2, 5); copy(g, PLAIN); mend(g, TORN);
  study(g, TIDES); hours(4); understand(g, TIDES);
  lend(g, book('other'), HOUSE, true);
  study(g, TORN);
  const next = worldAfterRebirth(repairWorld(JSON.parse(JSON.stringify(g.state.kept.world)), g.state.time.worldSec)).shelf;
  expect(next).toEqual({ marks: { [PLAIN.id]: 2 }, studied: [TIDES.id], copied: [PLAIN.id], mended: [TORN.id], lent: [], at: null });
});

it('a ranked season keeps none of it and takes nothing', () => {
  Object.assign(g.state.bank, { talisman_paper: 20, spirit_ink: 9 });
  lend(g, book('other'), HOUSE, true); study(g, TIDES); hours(4);
  const before = JSON.stringify([shelf(), g.state.bank, g.state.known.read]);
  g.state.legacy.seasonal = { season: 1 } as never;
  expect(openAt(g, PLAIN.id, 4, 5)).toBe(4);
  for (const why of [study(g, TORN), copy(g, PLAIN), mend(g, TORN), lend(g, PLAIN, HOUSE, true), bringBack(g, 'redDust:inventedYard.other', HOUSE)]) expect(why).toContain('Ranked');
  expect(understand(g, TIDES)).toBeNull();
  forgetGone(g, () => false);
  expect(JSON.stringify([shelf(), g.state.bank, g.state.known.read])).toBe(before);
});
