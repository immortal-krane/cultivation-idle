import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { EXCHANGE_SHELF, TALLY } from '../data/caches';
import { itemName } from '../data/itemNames';
import { gradedItemId, ITEMS } from '../data/items';
import { YEAR_REAL_SEC } from '../data/time';
import type { SkillId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { exchangeOffer } from '../engine/systems/caches';
import { examAnswers, examBlocker, examFor, joinFee, UNION_SKILLS, unionMarket } from '../engine/systems/unions';
import { xpForLevel } from '../engine/xp';

// The craft unions and the Tally Exchange, asked of a scholar in the street and pressed as the client presses them.

const SCHOLAR = 'azureFoothills|scholar|5';
const home = () => (JSON.parse(steam.speak('towns', SCHOLAR)) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('towns', SCHOLAR, button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 4;
  s.player.stage = 1;
  s.stats.cycles = 3;
  s.spiritStones = 1e6;
  s.action = null;
  for (const k of UNION_SKILLS) s.skills[k].xp = xpForLevel(35);
  s.tutorial.announced = [...new Set([...s.tutorial.announced, ...UNION_SKILLS.map((k) => `skill:${k}`)])];
  change(s);
  reopen(s);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({ unions: s.unions, stones: s.spiritStones, bank: s.bank, stats: s.stats, exchange: s.exchange, skills: s.skills, equipment: s.equipment });
function website(act: (g: Game) => void) {
  const g = Game.fromState(state(), 'twin', Date.now());
  act(g);
  return touched(JSON.parse(JSON.stringify(g.state)) as GameState);
}
const member = (skill: SkillId, hallmark = false) => (s: GameState) => void (s.unions = { ...s.unions, [skill]: { joined: true, hallmark, passedYear: null } });
/** Give them exactly what this year's exam asks for, a finer one among them. */
function readyFor(skill: SkillId, change: (s: GameState, exam: NonNullable<ReturnType<typeof examFor>>) => void = () => {}) {
  const s = state();
  const exam = examFor(s, skill)!;
  for (const id of examAnswers(exam)) delete s.bank[id];
  s.bank[gradedItemId(exam.itemId, exam.tier)] = exam.qty - 1;
  s.bank[gradedItemId(exam.itemId, exam.tier + 1)] = 3;
  change(s, exam);
  reopen(s);
  return exam;
}
const ACTS = /^(join|sit|buy|swap)\b/;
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
    expect(new Set(ids(p)).size, p.title).toBe(p.buttons.length);
    expect(ids(p).some((id) => id.startsWith('>'))).toBe(false);
    expect(words(p)).not.toMatch(/undefined|NaN|\[object|—|\p{Extended_Pictographic}/u);
  }
};

describe('the craft unions in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('names the unions of the crafts they know, and only the next one besides', () => {
    open();
    expect(ids(home()).sort()).toEqual(UNION_SKILLS.map((k) => `union:${k}`).sort());
    expect(home().notes).toEqual([]);
    open((s) => {
      s.player.realm = 1;
      s.player.stage = 5;
      s.tutorial.announced = s.tutorial.announced.filter((k) => !k.startsWith('skill:') || k === 'skill:herbGathering' || k === 'skill:alchemy');
      delete s.bank[TALLY];
    });
    const page = home();
    expect(ids(page)).toEqual(['union:alchemy']);
    expect(page.notes).toHaveLength(1);
    const before = touched(state());
    const shut = UNION_SKILLS.filter((k) => k !== 'alchemy');
    expect(shut.some((k) => page.notes[0].endsWith(`${UNLOCK_BY_KEY[`skill:${k}`].requirement}.`))).toBe(true);
    // The engine would let them join: the page is what is shut.
    for (const k of shut) for (const verb of ['join', 'exam', 'sit', 'shelf', 'union']) expect(ids(answer(`${verb}:${k}`).page!)).toEqual(['union:alchemy']);
    expect(touched(state())).toEqual(before);
  });

  it('joins a union for the website’s fee, once', () => {
    open();
    const page = answer(press(home(), 'union:forging').id).page!;
    const fee = joinFee(state());
    expect(press(page, 'join:')).toMatchObject({ can: true, label: `Join for ${fee.toLocaleString()} spirit stones` });
    const theirs = website((g) => g.joinUnion('forging'));
    const done = answer('join:forging');
    expect(done.toast).toContain('the Thousand Hammers Union');
    expect(touched(state())).toEqual(theirs);
    expect(state().spiritStones).toBe(1e6 - fee);
    expect(steam.takeWantsSave()).toBe(true);
    expect(ids(done.page!).some((id) => id.startsWith('join'))).toBe(false);
    expect(answer('join:forging').toast).toBe('');
    expect(touched(state())).toEqual(theirs);
    expect(kept().unions?.forging).toEqual({ joined: true, hallmark: false, passedYear: null });
  });

  it('gives the reason when the fee cannot be paid, and takes nothing', () => {
    open((s) => (s.spiritStones = 10));
    const b = press(answer('union:alchemy').page, 'join:');
    expect(b.can).toBe(false);
    expect(b.under).toBe(`Joining costs ${joinFee(state()).toLocaleString()} spirit stones.`);
    const before = touched(state());
    for (const id of ['join:alchemy', 'join:mining', 'join:toString', 'join:', 'join', 'sit:alchemy', 'exam:alchemy', 'buy:alchemy:spirit_grass_extract', 'nonsense', 'constructor']) expect(answer(id).page, id).not.toBeNull();
    expect(touched(state())).toEqual(before);
  });

  it('hands in the exam only after naming what goes, and once a year', () => {
    open(member('alchemy'));
    const short = press(answer('union:alchemy').page, 'exam:');
    readyFor('alchemy', (s, exam) => void delete s.bank[gradedItemId(exam.itemId, exam.tier + 1)]);
    expect(press(answer('union:alchemy').page, 'exam:')).toMatchObject({ can: false, under: examBlocker(state(), 'alchemy') });
    expect(short.can).toBe(false);
    const before = touched(state());
    answer('exam:alchemy');
    answer('sit:alchemy');
    expect(touched(state())).toEqual(before);

    const exam = readyFor('alchemy');
    const low = gradedItemId(exam.itemId, exam.tier);
    const fine = gradedItemId(exam.itemId, exam.tier + 1);
    const ask = answer(press(answer('union:alchemy').page, 'exam:').id).page!;
    expect(ask.text[0]).toBe(`The union keeps what you hand in: ${exam.qty - 1} ${itemName(low)}, 1 ${itemName(fine)}.`);
    expect(ask.notes).toEqual([]);
    expect(state().bank[low]).toBe(exam.qty - 1);
    const theirs = website((g) => g.sitExam('alchemy'));
    const done = answer(press(ask, 'sit:').id);
    expect(done.toast).toContain('hallmark');
    expect(touched(state())).toEqual(theirs);
    // What the page named is what went.
    expect(state().bank[low]).toBeUndefined();
    expect(state().bank[fine]).toBe(2);
    expect(done.page!.sub).toContain('You carry its hallmark');

    // Enough for a second, in the same year: it is not taken.
    readyFor('alchemy');
    const again = touched(state());
    expect(press(answer('union:alchemy').page, 'exam:').can).toBe(false);
    expect(answer('sit:alchemy').toast).toBe('');
    expect(touched(state())).toEqual(again);
    expect(kept().unions?.alchemy).toMatchObject({ joined: true, hallmark: true });
    // The next year sets a new one.
    const s = state();
    s.time.worldSec += YEAR_REAL_SEC;
    reopen(s);
    readyFor('alchemy');
    expect(answer('sit:alchemy').toast).toContain('passes your work again');
  });

  it('warns before a locked thing, or the last of a bonded one, is handed in', () => {
    open(member('alchemy'));
    readyFor('alchemy', (s, exam) => void (s.locked = [exam.itemId]));
    expect(answer('exam:alchemy').page!.notes.join(' ')).toContain('You have locked ');
    open(member('forging'));
    const exam = readyFor('forging', (s, e) => {
      s.bank[gradedItemId(e.itemId, e.tier)] = e.qty;
      s.natal = { itemId: gradedItemId(e.itemId, e.tier), realm: 1 };
    });
    const bound = itemName(gradedItemId(exam.itemId, exam.tier));
    expect(answer('exam:forging').page!.notes).toContain(`${bound} is bonded to you, and your last one would go.`);
    const s = state();
    s.bank[gradedItemId(exam.itemId, exam.tier)] += 1;
    reopen(s);
    expect(answer('exam:forging').page!.notes).toEqual([]);
  });

  it('opens its shelf to the hallmark alone, and sells ten at the website’s price', () => {
    const good = unionMarket('alchemy')[0];
    open(member('alchemy'));
    expect(ids(answer('union:alchemy').page!)).not.toContain('shelf:alchemy');
    const before = touched(state());
    for (const id of ['shelf:alchemy', `good:alchemy:${good.itemId}`, `buy:alchemy:${good.itemId}`]) answer(id);
    expect(touched(state())).toEqual(before);

    open(member('alchemy', true));
    const shelf = answer(press(answer('union:alchemy').page, 'shelf:').id).page!;
    expect(ids(shelf).filter((id) => id.startsWith('good:'))).toEqual(unionMarket('alchemy').map((x) => `good:alchemy:${x.itemId}`));
    const page = answer(press(shelf, `good:alchemy:${good.itemId}`).id).page!;
    const had = state();
    const theirs = website((g) => g.buyFromUnion('alchemy', good.itemId, 10));
    const done = answer(press(page, 'buy:').id);
    expect(done.toast).toBe(`You buy 10 ${ITEMS[good.itemId].name}.`);
    expect(touched(state())).toEqual(theirs);
    expect(state().bank[good.itemId]).toBe((had.bank[good.itemId] ?? 0) + 10);
    expect(state().spiritStones).toBe(had.spiritStones - good.price * 10);
    expect(kept().bank[good.itemId]).toBe(state().bank[good.itemId]);
    // Another craft's goods, or none of anybody's, are not on it.
    const after = touched(state());
    for (const item of [unionMarket('forging')[0].itemId, 'no_such_thing', 'toString', '']) expect(answer(`buy:alchemy:${item}`).toast).toBe('');
    expect(touched(state())).toEqual(after);
    // One short of the price of ten.
    const s = state();
    s.spiritStones = good.price * 10 - 1;
    reopen(s);
    expect(press(answer(`good:alchemy:${good.itemId}`).page, 'buy:').can).toBe(false);
    expect(answer(`buy:alchemy:${good.itemId}`).toast).toBe('');
    expect(state().spiritStones).toBe(good.price * 10 - 1);
  });

  it('takes Jade Tallies at the Exchange, one of each a week', () => {
    open();
    expect(ids(home())).not.toContain('tallies');
    open((s) => (s.bank[TALLY] = 100));
    const page = answer(press(home(), 'tallies').id).page!;
    const e = exchangeOffer(state())[0];
    expect(ids(page).filter((id) => id.startsWith('tally:'))).toHaveLength(EXCHANGE_SHELF);
    const good = answer(press(page, `tally:${e.itemId}`).id).page!;
    const had = state().bank[e.itemId] ?? 0;
    const theirs = website((g) => g.buyFromExchange(e.itemId));
    const done = answer(press(good, 'swap:').id);
    expect(done.toast).toContain(`${e.price} Jade Tallies`);
    expect(touched(state())).toEqual(theirs);
    expect(state().bank[TALLY]).toBe(100 - e.price);
    expect(state().bank[e.itemId]).toBe(had + 1);
    expect(press(done.page, `tally:${e.itemId}`)).toMatchObject({ can: false, under: 'Already taken this week.' });
    for (const id of [`swap:${e.itemId}`, 'swap:no_such_thing', 'swap:', 'swap:toString', 'tally:toString']) expect(answer(id).toast).toBe('');
    expect(touched(state())).toEqual(theirs);
    expect(kept().exchange.bought).toEqual([e.itemId]);
    const s = state();
    s.bank[TALLY] = 1;
    reopen(s);
    const dear = exchangeOffer(state()).find((x) => !x.bought && x.price > 1)!;
    expect(press(answer(`tally:${dear.itemId}`).page, 'swap:')).toMatchObject({ can: false, under: `It takes ${dear.price} Jade Tallies.` });
  });

  it('has pages that fit the screen and say everything in letters', () => {
    open((s) => (s.bank[TALLY] = 3));
    const outside = walk(home());
    check(outside);
    expect(outside.length).toBeGreaterThan(UNION_SKILLS.length + EXCHANGE_SHELF);
    open((s) => {
      s.bank[TALLY] = 300;
      s.unions = Object.fromEntries(UNION_SKILLS.map((k) => [k, { joined: true, hallmark: true, passedYear: null }]));
    });
    let exams = 0;
    for (const k of UNION_SKILLS) if (examFor(state(), k)) exams += readyFor(k) ? 1 : 0;
    expect(exams).toBeGreaterThan(3);
    const pages = walk(home());
    check(pages);
    expect(pages.filter((p) => p.title === 'Hand in this year’s exam')).toHaveLength(exams);
    expect(pages.length).toBeGreaterThan(30);
  }, 120_000);
});
