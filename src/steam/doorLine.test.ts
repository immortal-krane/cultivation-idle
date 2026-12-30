import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { DISCIPLE_BACKGROUND_BY_ID, DISCIPLE_BACKGROUNDS } from '../data/discipleStories';
import { ITEM_LIST } from '../data/items';
import { ABANDON_MASTER_DAO_HEART, ABANDON_MASTER_KARMA, MASTER_ACK_FOR_TRIAL, MASTER_BY_ID, MASTER_FAVOUR_FOR_TRIAL, MASTERS, MAX_DISCIPLES } from '../data/lineage';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { upgradeRaw } from '../engine/save';
import type { GameState, PersonalDiscipleState } from '../engine/state';
import { prepareCost } from '../engine/systems/breakthroughCircle';
import { isNurturing } from '../engine/systems/nurture';

// Their master and their disciples, pressed as the client presses them.

const home = () => (JSON.parse(steam.speak('self', 'line')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'line', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
/** What a press may move, to show that one that is not allowed moved nothing. */
const held = () => {
  const s = state();
  return JSON.stringify([s.lineage, s.bank, s.spiritStones, s.player.daoHeart, s.player.karma, s.player.duty, s.daos, s.natures.held, s.ownSect.disciples]);
};
const day = (s: GameState) => Math.floor(s.time.worldSec / DAY_REAL_SEC);

const HERMIT = 'swordHermit';
const WIDOW = 'ashGateWidow';
const SCROLL = ITEM_LIST.find((x) => !x.baseId && x.teaches?.kind === 'technique')!.id;
const pupil = (uid: number, more: Partial<PersonalDiscipleState> = {}): PersonalDiscipleState => ({
  uid, name: `Ren ${['Bo', 'Mei', 'Shu', 'Lan', 'Tao', 'Yi'][uid % 6]}`, gender: uid % 2 ? 'male' : 'female', grade: 'human', realm: 0, progress: 0, taughtCount: 0, takenAt: 0,
  background: DISCIPLE_BACKGROUNDS[uid % DISCIPLE_BACKGROUNDS.length].id, closeness: 0, read: 0, choice: null, timeDate: null, ...more,
});

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 4;
  s.player.stage = 4;
  s.player.daoHeart = 60;
  s.stats.cycles = 3;
  s.bank = {};
  s.daos.sword = { ...s.daos.sword, level: 2, percent: 80 };
  s.lineage.candidateDay = day(s);
  s.lineage.taskDay = day(s);
  change(s);
  reopen(s);
}
function reopen(s: GameState) {
  s.lastUpdate = Date.now();
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** The same cultivator with something changed, no time gone by. */
const also = (change: (s: GameState) => void) => {
  const s = state();
  change(s);
  reopen(s);
};
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const offers = (page: Page | null, start: string) => page!.buttons.some((b) => b.id.startsWith(start));

const ACTS = /^(kneel|guidance|spar|report|callIn|face|goodbye|take|send|teach|time|prepare|side|hand|duty|heard|choose|hold|join|dismiss)(:|$)/;
/** Every page that can be shown without doing anything, walked to the end. */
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
    expect(words(p)).not.toMatch(/undefined|NaN|Infinity|\[object|—|\{|\p{Extended_Pictographic}/u);
  }
};

describe('masters and disciples in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('opens with the website’s own page, and does nothing before it', () => {
    open((s) => {
      s.player.realm = 1;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'lineage');
    });
    expect(home().buttons).toEqual([]);
    expect(home().notes).toEqual([`${UNLOCK_BY_KEY.lineage.requirement} before you look for a master.`]);
    const before = held();
    expect(answer(`kneel:${HERMIT}`).page!.buttons).toEqual([]);
    expect(held()).toBe(before);
  });

  it('bows to one master, only after asking, and takes their first gift once', () => {
    open((s) => (s.player.realm = 2));
    const page = home();
    expect(page.text.join(' ')).toContain('to take you in');
    expect(offers(page, 'door')).toBe(false);
    const list = answer(press(page, 'masters').id).page!;
    // Those who would, the next one up the road, and no other.
    expect(ids(list).filter((id) => id.startsWith('who:'))).toEqual([...MASTERS.filter((m) => m.minRealm <= 2 && m.maxRealm >= 2), MASTERS.filter((m) => m.minRealm > 2).sort((a, b) => a.minRealm - b.minRealm)[0]].map((m) => `who:${m.id}`));
    const far = answer(ids(list).filter((id) => id.startsWith('who:')).at(-1)!).page!;
    expect(offers(far, 'bow:')).toBe(false);
    answer(`kneel:${MASTERS.at(-1)!.id}`);
    expect(state().lineage.masterId).toBeNull();
    const ask = answer(press(answer(`who:${HERMIT}`).page, 'bow:').id).page!;
    expect(ask.text.join(' ')).toContain(`${-ABANDON_MASTER_KARMA} karma and ${-ABANDON_MASTER_DAO_HEART} Dao Heart`);
    expect(state().lineage.masterId).toBeNull();
    const bow = press(ask, 'kneel:').id;
    expect(answer(bow).toast).toContain('You have a master');
    answer(bow);
    answer(`kneel:${WIDOW}`);
    expect(state().lineage.masterId).toBe(HERMIT);
    expect(state().bank).toEqual({ [MASTER_BY_ID[HERMIT].gift!]: 1 });
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').lineage.masterId).toBe(HERMIT);
  });

  it('asks for guidance and spars once, then waits the website’s days', () => {
    open((s) => {
      s.lineage.masterId = WIDOW;
      s.lineage.lastGuidanceDay = day(s) - 14;
    });
    const page = answer(press(home(), 'master').id).page!;
    const said = answer(press(page, 'guidance').id);
    expect(said.toast).toContain(MASTER_BY_ID[WIDOW].guidance);
    expect(press(said.page, 'guidance').can).toBe(false);
    expect(press(said.page, 'guidance').under).toContain('14 days');
    const spar = answer(press(said.page, 'spar').id);
    expect(spar.toast).toContain('The Widow of the Ash Gate');
    expect(press(spar.page, 'spar').can).toBe(false);
    const before = held();
    expect(answer('guidance').toast).toBe('');
    expect(answer('spar').toast).toBe('');
    expect(held()).toBe(before);
    expect(state().lineage.guidanceCount).toBe(1);
    expect(state().stats.masterSpars).toBe(1);
  });

  it('reports a task once it is done, and calls in the one favour after showing it', () => {
    open((s) => {
      s.lineage.masterId = WIDOW;
      s.lineage.lastGuidanceDay = day(s);
      s.lineage.task = { kind: 'fetch', itemId: 'spirit_grass', qty: 10, monsterId: null, since: 0, regionId: null, untilDay: day(s) + 6, text: 'Bring ten Spirit Grass.' };
    });
    const task = answer('task').page!;
    expect(task.notes.join(' ')).toContain('You need 10 Spirit Grass');
    const report = press(task, 'report:');
    expect(report.can).toBe(false);
    const before = held();
    answer(report.id);
    answer('report:1');
    expect(held()).toBe(before);
    also((s) => (s.bank.spirit_grass = 25));
    expect(answer(report.id).toast).toContain('Favour 1 of 3');
    answer(report.id);
    expect(state().bank.spirit_grass).toBe(15);
    expect(state().lineage.favourPts).toBe(1);
    // Guidance is ready again at once.
    expect(press(answer('master').page, 'guidance').can).toBe(true);

    const favour = answer(press(answer('master').page, 'favour').id).page!;
    expect(favour.text.join(' ')).toContain(MASTER_BY_ID[WIDOW].favour.effect);
    answer(`callIn:${HERMIT}`);
    expect(state().lineage.favourUsed).toBe(false);
    answer(press(favour, 'callIn:').id);
    expect(state().lineage).toMatchObject({ favourUsed: true, favourArmed: true });
    expect(offers(answer('favour').page, 'callIn:')).toBe(false);
    also((s) => (s.lineage.favourArmed = false));
    expect(answer(`callIn:${WIDOW}`).toast).toBe('');
    expect(state().lineage.favourArmed).toBe(false);
  });

  it('faces the trial only when it is earned, and a win leaves half of the teaching', () => {
    open((s) => {
      s.lineage.masterId = HERMIT;
      s.lineage.ack = MASTER_ACK_FOR_TRIAL - 1;
      s.lineage.favourPts = MASTER_FAVOUR_FOR_TRIAL;
    });
    const early = press(answer('trial').page, 'face:');
    expect(early.can).toBe(false);
    answer(early.id);
    expect(state().lineage.masterId).toBe(HERMIT);
    also((s) => {
      s.player.realm = 12;
      s.lineage.ack = MASTER_ACK_FOR_TRIAL;
    });
    const won = answer(press(answer('trial').page, 'face:').id);
    expect(won.toast).toContain('their blessing');
    expect(state().lineage).toMatchObject({ masterId: null, lessons: [HERMIT], formerMasters: [HERMIT] });
    expect(answer(press(won.page, 'lessons').id).page!.notes.join(' ')).toContain('parting lesson');
    answer(early.id);
    expect(state().stats.masterTrialsPassed).toBe(1);
  });

  it('leaves a master only after asking, for the website’s price, once', () => {
    open((s) => (s.lineage.masterId = WIDOW));
    const was = state().player;
    const page = answer(press(answer('master').page, 'leave').id).page!;
    expect(page.text.join(' ')).toContain('They will not take you back');
    answer(`goodbye:${HERMIT}`);
    expect(state().lineage.masterId).toBe(WIDOW);
    const leave = press(page, 'goodbye:').id;
    answer(leave);
    answer(leave);
    expect(state().lineage).toMatchObject({ masterId: null, formerMasters: [WIDOW] });
    expect(state().player.karma).toBe(was.karma + ABANDON_MASTER_KARMA);
    expect(state().player.daoHeart).toBe(was.daoHeart + ABANDON_MASTER_DAO_HEART);
    expect(answer(`who:${WIDOW}`).page!.notes.join(' ')).toContain('They will not have you back');
  });

  it('takes up to three from the door, and nobody before their realm', () => {
    const wait = (s: GameState) => {
      s.lineage.candidates = [pupil(1), pupil(2), pupil(3), pupil(4)];
      s.lineage.nextUid = 9;
    };
    open((s) => {
      wait(s);
      s.player.realm = 3;
    });
    answer('take:1');
    expect(state().lineage.disciples).toEqual([]);
    open(wait);
    const door = answer(press(home(), 'door').id).page!;
    expect(answer(press(door, 'take:1').id).toast).toContain('kneels');
    for (const id of ['take:1', 'take:2', 'take:99', 'take:NaN', 'take:3']) answer(id);
    expect(press(answer('door').page, 'take:4').can).toBe(false);
    answer('take:4');
    expect(state().lineage.disciples.map((d) => d.uid)).toEqual([1, 2, 3]);
    expect(state().lineage.disciples).toHaveLength(MAX_DISCIPLES);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').lineage.disciples).toHaveLength(MAX_DISCIPLES);
  });

  it('teaches for the website’s cost, and spends one afternoon and one gift a day', () => {
    open((s) => {
      s.lineage.disciples = [pupil(1)];
      s.bank = { [SCROLL]: 3, spirit_grass: 5 };
    });
    const page = answer(press(home(), 'pupil:1').id).page!;
    expect(page.notes.join(' ')).toContain('Each lesson spends');
    const before = state().daos.sword.percent;
    expect(answer(press(page, 'teach:').id).toast).toContain('works through it');
    const taught = state();
    expect(taught.daos.sword.percent).toBeLessThan(before);
    expect(taught.lineage.disciples[0].taughtCount).toBe(1);

    const time = press(page, 'time:').id;
    expect(answer(time).toast).toContain('closeness');
    const closer = state().lineage.disciples[0].closeness;
    expect(answer(time).toast).toBe('');
    expect(state().lineage.disciples[0].closeness).toBe(closer);

    const gifts = answer(press(page, 'gifts:').id).page!;
    expect(gifts.buttons.filter((b) => b.id.startsWith('offer:'))).toHaveLength(1);
    const offer = answer(press(gifts, 'offer:').id).page!;
    expect(state().bank[SCROLL]).toBe(3);
    const hand = press(offer, 'hand:').id;
    answer(hand);
    answer(hand);
    expect(state().bank[SCROLL]).toBe(2);
    answer('hand:1:spirit_grass');
    expect(state().bank.spirit_grass).toBe(5);

    // Nothing to give away: the reason, and no lesson.
    also((s) => (s.daos.sword.percent = 0));
    const poor = answer('pupil:1').page!;
    expect(press(poor, 'teach:').can).toBe(false);
    expect(poor.notes.join(' ')).toContain('comprehension');
    answer('teach:1');
    expect(state().lineage.disciples[0].taughtCount).toBe(1);
  });

  it('does not give what they locked in their ring, as the website’s list does not', () => {
    open((s) => {
      s.lineage.disciples = [pupil(1)];
      s.bank = { [SCROLL]: 1 };
      s.locked = [SCROLL];
    });
    expect(offers(answer('pupil:1').page, 'gifts:')).toBe(false);
    answer(`hand:1:${SCROLL}`);
    expect(state().bank[SCROLL]).toBe(1);
  });

  it('prepares a breakthrough, takes one to their side and gives one duty', () => {
    open((s) => {
      s.player.realm = 6;
      s.spiritStones = 1e9;
      s.lineage.disciples = [pupil(1, { progress: 0.6, closeness: 50, read: 2 }), pupil(2)];
    });
    const cost = prepareCost(state().lineage.disciples[0]);
    const page = answer('pupil:1').page!;
    const prepare = press(page, 'prepare:').id;
    answer(prepare);
    answer(prepare);
    expect(state().spiritStones).toBe(1e9 - cost);
    expect(state().lineage.disciples[0].prepared).toBe(true);
    // The other is not near enough, nor close enough to fight beside anybody.
    expect(press(answer('pupil:2').page, 'prepare:').can).toBe(false);
    answer('prepare:2');
    answer('side:2:on');
    expect(state().spiritStones).toBe(1e9 - cost);
    expect(state().lineage.atSide).toBeNull();

    const side = press(page, 'side:').id;
    answer(side);
    expect(answer(side).toast).toBe('');
    expect(state().lineage.atSide).toBe(1);
    answer('side:2:off');
    expect(state().lineage.atSide).toBe(1);
    answer(press(answer('pupil:1').page, 'side:').id);
    expect(state().lineage.atSide).toBeNull();

    const duties = answer(press(page, 'duties:').id).page!;
    expect(press(duties, 'duty:1:ward').can).toBe(false);
    answer('duty:1:ward:on');
    expect(state().player.duty).toBeNull();
    const gather = press(duties, 'duty:1:gather').id;
    answer(gather);
    expect(state().player.duty).toMatchObject({ uid: 1, kind: 'gather' });
    expect(answer('duties:2').page!.notes.join(' ')).toContain('Ren Mei has one now');
    answer('duty:2:gather:off');
    expect(state().player.duty?.uid).toBe(1);
    answer(press(answer('duties:1').page, 'duty:1:gather').id);
    expect(state().player.duty).toBeNull();
  });

  it('hears a disciple’s story a chapter at a time, and the last asks for a choice that is kept', () => {
    open((s) => (s.lineage.disciples = [pupil(1, { closeness: 100 })]));
    const bg = DISCIPLE_BACKGROUND_BY_ID[state().lineage.disciples[0].background];
    const first = answer(press(answer('pupil:1').page, 'tell:').id).page!;
    expect(first.sub).toBe('Chapter 1 of 4');
    const go = press(first, 'heard:').id;
    answer(go);
    answer(go);
    answer('heard:1:2');
    expect(state().lineage.disciples[0].read).toBe(1);
    answer(press(answer('tell:1').page, 'heard:').id);
    answer(press(answer('tell:1').page, 'heard:').id);
    const last = answer('tell:1').page!;
    expect(last.sub).toBe('Chapter 4 of 4');
    answer('heard:1:3');
    answer('choose:1:toString');
    expect(state().lineage.disciples[0]).toMatchObject({ read: 3, choice: null });
    const choice = press(last, `choose:1:${bg.choices[1].id}`).id;
    const told = answer(choice);
    expect(told.page!.text[0].length).toBeGreaterThan(20);
    const after = held();
    answer(choice);
    answer(`choose:1:${bg.choices[0].id}`);
    expect(held()).toBe(after);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').lineage.disciples[0]).toMatchObject({ read: 4, choice: bg.choices[1].id });
    const story = walk(answer(press(answer('more:1').page, 'story:').id).page!);
    expect(story.filter((p) => p.title === bg.title).map((p) => p.sub)).toEqual(expect.arrayContaining([1, 2, 3, 4].map((n) => `Ren Mei, chapter ${n} of 4`)));
    check(story);
  });

  it('sends them to the Gathering once a month, but not the one held back', () => {
    open((s) => (s.lineage.disciples = [pupil(1), pupil(2)]));
    const hold = press(answer('more:2').page, 'hold:').id;
    answer(hold);
    answer(hold);
    expect(state().natures.held).toEqual(['p:2']);
    const page = answer(press(home(), 'gathering').id).page!;
    expect(page.notes.join(' ')).toContain('held back, stays home');
    const back = answer(press(page, 'send').id).page!;
    expect(back.text).toHaveLength(1);
    expect(back.text[0]).toContain('a disciple of the');
    const after = held();
    answer('send');
    expect(held()).toBe(after);
    expect(press(answer('gathering').page, 'send').can).toBe(false);
  });

  it('sends one to their sect or away only after asking, and only once', () => {
    open((s) => {
      s.lineage.disciples = [pupil(1), pupil(2, { realm: 1 }), pupil(3, { realm: 1 })];
      s.lineage.atSide = 3;
    });
    expect(offers(answer('more:1').page, 'graduate:')).toBe(false);
    expect(press(answer('more:2').page, 'graduate:').can).toBe(false);
    answer('join:2');
    expect(state().lineage.disciples).toHaveLength(3);
    also((s) => {
      s.ownSect.founded = true;
      s.ownSect.name = 'Quiet Peak';
    });
    expect(press(answer('more:1').page, 'graduate:').can).toBe(false);
    expect(press(answer('more:2').page, 'graduate:').under).toContain('no room');
    answer('join:2');
    expect(state().lineage.disciples).toHaveLength(3);
    also((s) => (s.ownSect.halls.discipleHall = 1));
    const ask = answer(press(answer('more:2').page, 'graduate:').id).page!;
    expect(ask.title).toContain('Quiet Peak');
    const join = press(ask, 'join:').id;
    answer(join);
    answer(join);
    expect(state().lineage.disciples.map((d) => d.uid)).toEqual([1, 3]);
    expect(state().ownSect.disciples.map((d) => d.name)).toEqual(['Ren Shu']);

    const karma = state().player.karma;
    const away = answer(press(answer('more:3').page, 'away:').id).page!;
    expect(state().lineage.disciples).toHaveLength(2);
    const dismiss = press(away, 'dismiss:').id;
    answer(dismiss);
    const once = state().player.karma;
    expect(once).toBeLessThan(karma);
    answer(dismiss);
    expect(state().player.karma).toBe(once);
    expect(state().lineage).toMatchObject({ atSide: null });
    expect(state().lineage.disciples.map((d) => d.uid)).toEqual([1]);
  });

  it('takes no made-up press', () => {
    open((s) => (s.lineage.disciples = [pupil(1)]));
    const before = held();
    for (const id of ['', 'nonsense', 'who:toString', 'who:', 'bow:constructor', 'kneel:__proto__', 'guidance', 'spar', 'report:', 'callIn:', 'face:', 'goodbye:', 'pupil:NaN', 'teach:-1', 'teach:1.5', 'time:', 'side:1:on', 'duty:1:gather:on', 'duty:1:toString:on', 'heard:1:0', 'choose:1:end', 'story:1:99', 'offer:1:0:toString', 'hand:1:', 'hold:1:off', 'join:1', 'dismiss:7', 'past:NaN', 'lessons']) {
      expect(answer(id).page, id).not.toBeNull();
    }
    expect(held()).toBe(before);
  });

  it('has pages that fit the screen and say everything in letters, at every part of the road', () => {
    open((s) => (s.player.realm = 2));
    const young = walk(home());
    check(young);
    expect(young.length).toBeGreaterThan(10);
    open((s) => {
      s.player.realm = 13;
      s.lineage.masterId = 'cloudCraneSovereign';
      s.lineage.ack = 5;
      s.lineage.favourPts = 3;
      s.lineage.formerMasters = [HERMIT];
      s.lineage.lessons = [HERMIT];
      s.spiritStones = 1e15;
      s.ownSect.founded = true;
      s.ownSect.name = 'Quiet Peak';
      s.bank = Object.fromEntries(ITEM_LIST.filter((x) => !x.baseId && isNurturing(x.id)).slice(0, 40).map((x) => [x.id, 2]));
      s.lineage.disciples = [pupil(1, { realm: 3, progress: 0.99999, closeness: 100, read: 4, choice: DISCIPLE_BACKGROUNDS[1].choices[0].id, fine: 2 }), pupil(2, { closeness: 71.5, read: 1, progress: 0.7 }), pupil(3)];
      s.lineage.candidates = [pupil(4), pupil(5), pupil(6)];
      s.lineage.atSide = 1;
    });
    const busy = walk(home());
    check(busy);
    expect(busy.length).toBeGreaterThan(60);
    // Past every master.
    open((s) => (s.lineage.formerMasters = MASTERS.map((m) => m.id)));
    expect(ids(home()).at(-1)).toBe('masters');
    const late = walk(home());
    check(late);
    expect(late.length).toBeGreaterThan(MASTERS.length);
  }, 300_000);
});
