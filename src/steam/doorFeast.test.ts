import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { FESTIVAL_BY_ID, FESTIVAL_DATES, FESTIVALS, RACE_STROKES, RIDDLES, RIDDLES_PER_DAY, type FestivalId } from '../data/festivals';
import { EARLY_EXIT_DAO_HEART, WALL_TERM_ID, wallDays } from '../data/seclusion';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { festivalNow, upcomingFestivals } from '../engine/systems/festivals';

// The festivals and the wall, asked of a monk in the street and pressed as the client presses them, on the real days.

const MONK = 'azureFoothills|monk|5';
const speak = () => JSON.parse(steam.speak('towns', MONK)) as Came;
const home = () => speak().page!;
const answer = (button: string) => JSON.parse(steam.answer('towns', MONK, button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');

/** Noon on a date, by the local clock, as the festivals count their days. */
const noon = (y: number, m: number, d: number) => vi.setSystemTime(new Date(y, m - 1, d, 12));
const onDay = (id: FestivalId, year = 2027) => noon(year, ...FESTIVAL_DATES[year][id]);
const ORDINARY = () => noon(2027, 7, 1);

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 2;
  s.player.stage = 3;
  s.stats.cycles = 3;
  s.spiritStones = 5000;
  s.action = null;
  s.player.karma = 0;
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page?.buttons.map((x) => x.id).join(', ')}`);
  return b;
};
/** What a press may touch. */
const touched = (s: GameState) => ({ festivals: s.festivals, stones: s.spiritStones, player: s.player, buffs: s.buffs, stats: s.stats, bank: s.bank, rng: s.rng, seclusion: s.seclusion, companions: s.companions, action: s.action });
/** The same press on the website's own engine, from the same save. */
function website(from: GameState, act: (g: Game) => void) {
  const g = Game.fromState(structuredClone(from), 'twin', Date.now());
  act(g);
  return touched(JSON.parse(JSON.stringify(g.state)) as GameState);
}
/** The right answer's place on the lantern: known to the test alone. */
const rightOn = (page: Page) => {
  const r = RIDDLES.find((x) => page.text.includes(x.text))!;
  return { r, right: page.buttons.find((b) => b.label === r.answers[0])!.id, wrong: page.buttons.find((b) => b.label === r.answers[1])!.id };
};
const ACTS = /^(rite|guess|row|face|leave)\b/;
function walk(first: Page): Page[] {
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || ACTS.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  return pages;
}
const check = (pages: Page[]) => {
  for (const p of pages) {
    expect(p.title).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(new Set(p.buttons.map((b) => b.id)).size, p.title).toBe(p.buttons.length);
    expect(p.buttons.some((b) => b.id.startsWith('>'))).toBe(false);
    expect(words(p)).not.toMatch(/undefined|NaN|\[object|—|\p{Extended_Pictographic}/u);
  }
};

describe('the festivals in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    ORDINARY();
  });
  afterEach(() => vi.useRealTimers());

  it('says on an ordinary day which festival comes next and when, and keeps no rite', () => {
    open();
    expect(festivalNow(Date.now())).toBeNull();
    const page = home();
    const next = upcomingFestivals(Date.now())[0].def;
    expect(next.id).toBe('qixi');
    expect(page.notes).toEqual(['No festival is on today.', 'The next is Qixi, in 35 days: 5 to 11 August.']);
    expect(page.buttons.map((b) => b.id)).toEqual(['year:0']);
    const before = touched(state());
    for (const id of ['rite:qixi', 'rite:spring', 'rite:', 'lantern', 'guess:shadow:0', 'race', 'row', 'wall', 'seal', 'face', 'turn', 'leave', 'day:toString:NaN', 'day:nothing', 'year:-1', 'year:99', '', 'constructor']) {
      expect(answer(id).page, id).not.toBeNull();
    }
    expect(touched(state())).toEqual(before);
    // Across the turn of a month and of a year.
    const year = answer('year:0').page!;
    expect(year.buttons.filter((b) => b.id.startsWith('day:'))).toHaveLength(8);
    expect(year.buttons.find((b) => b.id === 'day:spring:0')!.under).toMatch(/^25 to 31 January, in \d+ days$/);
    expect(answer('day:ghost:0').page!.sub).toBe('13 to 19 August, in 43 days');
    noon(2028, 9, 7);
    open();
    expect(home().notes[1]).toContain('the Mid-Autumn Festival, in 23 days: 30 September to 6 October');
  });

  it('opens with the website’s own page, and offers nothing before it', () => {
    onDay('spring');
    open((s) => {
      s.stats.cycles = 0;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'combat');
    });
    const page = home();
    expect(page.buttons).toEqual([]);
    expect(page.notes).toEqual([`${UNLOCK_BY_KEY.combat.requirement} before you keep a festival.`]);
    const before = touched(state());
    expect(answer('rite:spring').page!.buttons).toEqual([]);
    expect(touched(state())).toEqual(before);
  });

  const oneRite = FESTIVALS.filter((f) => f.rite.kind !== 'riddles' && f.rite.kind !== 'race');
  it.each(oneRite.map((f) => [f.name, f.id] as const))('keeps the rite of %s once a day, as the website does', (_name, id) => {
    onDay(id);
    open((s) => (s.player.daoHeart = 50));
    const page = home();
    expect(page.title).toBe(FESTIVAL_BY_ID[id].name);
    expect(page.notes.join(' ')).toContain(FESTIVAL_BY_ID[id].food.name);
    const b = press(page, 'rite:');
    expect(b).toMatchObject({ id: `rite:${id}`, can: true });
    const before = state();
    const theirs = website(before, (g) => g.keepFestivalRite());
    // Another festival's rite is not this one's.
    answer(id === 'spring' ? 'rite:ghost' : 'rite:spring');
    expect(state().festivals.rite).toEqual({});
    const done = answer(b.id);
    expect(done.toast.length).toBeGreaterThan(20);
    expect(touched(state())).toEqual(theirs);
    expect(Object.keys(state().festivals.rite)).toEqual([id]);
    expect(steam.takeWantsSave()).toBe(true);
    // Kept today: the button is shut, and pressing it anyway gives nothing more.
    expect(press(done.page, 'rite:')).toMatchObject({ can: false, under: 'Kept today. Come back tomorrow.' });
    if (id !== 'qingming') expect(done.page!.notes[0]).toContain(' is with you: ');
    expect(answer(b.id).toast).toBe('');
    expect(touched(state())).toEqual(theirs);
    expect(kept().festivals.rite).toEqual(theirs.festivals.rite);
    check([page, done.page!]);
  });

  it('reads three riddles a day, pays a right guess once, and never tells the answer first', () => {
    onDay('lantern');
    open();
    let page = answer(press(home(), 'lantern').id).page!;
    const first = rightOn(page);
    // Three answers that look alike: nothing in the page or its ids marks the right one.
    const guesses = page.buttons.filter((b) => b.id.startsWith('guess:'));
    expect(guesses.map((b) => b.id)).toEqual([0, 1, 2].map((i) => `guess:${first.r.id}:${i}`));
    expect(guesses.map((b) => b.label).sort()).toEqual([...first.r.answers].sort());
    expect(guesses.every((b) => b.under === '' && b.can)).toBe(true);
    expect([page.title, page.sub, ...page.notes, words(home())].join(' ')).not.toContain(first.r.answers[0]);
    const untouched = touched(state());
    for (const id of [`guess:${first.r.id}:3`, `guess:${first.r.id}:NaN`, `guess:${first.r.id}:`, 'guess:no_such:0', `guess:${RIDDLES.find((x) => x.id !== first.r.id)!.id}:0`]) answer(id);
    expect(touched(state())).toEqual(untouched);

    const theirs = website(state(), (g) => g.guessRiddle(first.r.id, first.r.answers[0]));
    const right = answer(first.right);
    expect(right.toast).toContain('pays you');
    expect(touched(state())).toEqual(theirs);
    expect(state().spiritStones).toBeGreaterThan(5000);
    // The same lantern again: it is read, and pays no second time.
    expect(answer(first.right).toast).toBe('');
    expect(touched(state())).toEqual(theirs);

    page = right.page!;
    const second = rightOn(page);
    const purse = state().spiritStones;
    expect(answer(second.wrong).toast).toContain(`the answer was “${second.r.answers[0]}”`);
    expect(state().spiritStones).toBe(purse);
    page = answer('lantern').page!;
    const last = answer(rightOn(page).right);
    expect(state().festivals.riddles.done).toBe(RIDDLES_PER_DAY);
    expect(last.page!.text).toEqual(['You have read every lantern on the street today. More are hung tomorrow.']);
    expect(press(home(), 'lantern')).toMatchObject({ can: false });
    expect(kept().festivals.riddles).toEqual(state().festivals.riddles);
    check([home(), page, last.page!]);
  });

  it('rows steadily in the boat race, once a day, for the website’s own purse', () => {
    onDay('dragonBoat');
    open();
    const page = answer(press(home(), 'race').id).page!;
    expect(page.notes.join(' ')).toContain(`${RACE_STROKES / 2} of the ${RACE_STROKES} strokes`);
    const theirs = website(state(), (g) => g.rowBoatRace(RACE_STROKES / 2));
    const done = answer(press(page, 'row').id);
    expect(done.toast).toContain('The purse: ');
    expect(touched(state())).toEqual(theirs);
    expect(state().spiritStones).toBeGreaterThan(5000);
    expect(press(done.page, 'race')).toMatchObject({ can: false, under: 'Kept today. Come back tomorrow.' });
    expect(answer('row').toast).toBe('');
    expect(touched(state())).toEqual(theirs);
    check([page, done.page!]);
  });

  it('faces the wall only after asking, for the days the website asks, and clears the karma', () => {
    open((s) => (s.player.karma = -23));
    const wall = answer(press(home(), 'wall').id).page!;
    expect(wall.sub).toContain('Karma -23');
    expect(wall.notes[0]).toContain(`${wallDays(-23)} days of the world`);
    const ask = answer(press(wall, 'seal').id).page!;
    expect(ask.text.join(' ')).toContain('You cannot act until it opens');
    expect(ask.notes.join(' ')).toContain(`lose ${EARLY_EXIT_DAO_HEART} Dao Heart`);
    expect(state().seclusion.termId).toBeNull();
    const theirs = website(state(), (g) => g.faceWall());
    const sat = answer(press(ask, 'face').id);
    expect(sat.toast).toContain('sit down before a bare wall');
    expect(touched(state())).toEqual(theirs);
    expect(kept().seclusion).toMatchObject({ termId: WALL_TERM_ID, wall: { days: 5, karma: -23 } });
    // Pressed again it does not begin anew.
    answer('face');
    expect(touched(state())).toEqual(theirs);
    check([wall, ask, sat.page!, home()]);
    // Served to its end, with the clock and the save moved together.
    vi.setSystemTime(Date.now() + DAY_REAL_SEC * 6 * 1000);
    steam.open(steam.stateJson());
    while (steam.catchUp(1000) < 1);
    expect(state().seclusion.termId).toBeNull();
    expect(state().player.karma).toBe(0);
    expect(home().buttons.some((b) => b.id === 'wall')).toBe(false);
  });

  it('turns from the wall early only after saying what it costs, and breaks no other seclusion', () => {
    open((s) => {
      s.player.karma = 40;
      s.player.daoHeart = 60;
    });
    answer('face');
    const ask = answer(press(answer('wall').page, 'turn').id).page!;
    expect(ask.text[0]).toContain(`you lose ${EARLY_EXIT_DAO_HEART} Dao Heart`);
    expect(state().seclusion.termId).toBe(WALL_TERM_ID);
    const theirs = website(state(), (g) => g.breakSeclusion());
    const out = answer(press(ask, 'leave').id);
    expect(out.toast).toContain('You turn from the wall early');
    expect(touched(state())).toEqual(theirs);
    expect(state().player.daoHeart).toBe(60 - EARLY_EXIT_DAO_HEART);
    answer('leave');
    expect(touched(state())).toEqual(theirs);
    // An ordinary term is not the wall's to break or to begin over.
    const s = state();
    s.seclusion.termId = 'short';
    s.seclusion.startedDay = Math.floor(s.time.worldSec / DAY_REAL_SEC);
    s.seclusion.startedWorldSec = s.time.worldSec;
    s.seclusion.lastTickDay = s.seclusion.startedDay;
    const term = s.seclusion.termId;
    steam.open(JSON.stringify(s));
    while (steam.catchUp(1000) < 1);
    const heart = state().player.daoHeart;
    for (const id of ['turn', 'leave', 'seal', 'face']) answer(id);
    expect(state().seclusion.termId).toBe(term);
    expect(state().player.daoHeart).toBe(heart);
    expect(answer('wall').page!.notes).toContain('You are already sealed in.');
  });

  it('gives the website’s reasons for a wall that cannot be faced', () => {
    open((s) => (s.player.karma = 0.3));
    expect(home().buttons.some((b) => b.id === 'wall')).toBe(false);
    answer('face');
    expect(state().seclusion.termId).toBeNull();
    open((s) => {
      s.player.karma = 30;
      s.action = { type: 'skill', actionId: 'gather_spirit_grass', progressSec: 0 };
    });
    expect(press(answer('wall').page, 'seal').can).toBe(false);
    expect(answer('wall').page!.notes).toContain('Finish what you are doing first.');
    for (const id of ['seal', 'face']) expect(answer(id).page!.title).toBe('The festivals');
    expect(state().action?.type).toBe('skill');
    expect(state().seclusion.termId).toBeNull();
    // Before the pages that show it on the website.
    open((s) => {
      s.player.karma = 30;
      s.player.realm = 1;
      s.player.stage = 0;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'sect' && k !== 'seclusion');
    });
    expect(home().buttons.some((b) => b.id === 'wall')).toBe(false);
    answer('face');
    expect(state().seclusion.termId).toBeNull();
  });

  it('has pages that fit the screen and say everything in letters, on every festival and between them', () => {
    let seen = 0;
    const days: (() => void)[] = [ORDINARY, ...FESTIVALS.map((f) => () => onDay(f.id, 2028))];
    for (const day of days) {
      day();
      open((s) => {
        s.player.karma = -60;
        s.festivals.keepsakes = FESTIVALS.map((f) => f.id);
      });
      const pages = walk(home());
      check(pages);
      expect(pages.length).toBeGreaterThan(11);
      seen += pages.length;
    }
    expect(seen).toBeGreaterThan(120);
    // Past the end of the calendar's table there is nothing to foretell, and the page still opens.
    noon(2040, 5, 5);
    open();
    check(walk(home()));
    expect(home().buttons).toEqual([]);
  }, 120_000);
});
