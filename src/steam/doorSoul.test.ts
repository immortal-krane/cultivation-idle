import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { TECHNIQUE_LIST } from '../data/combat';
import { ALL_DAO_ORDER } from '../data/daos';
import { ITEMS } from '../data/items';
import { TYRANTS_FRAME_ID } from '../data/roots';
import { CLARITY_FOR_TRIAL, INCENSE_ID, PILL_CLARITY, remnantId, SOUL_MENDING, SOUL_METHODS, SOUL_PILL, SOUL_TRIAL_TO, stageForce } from '../data/soul';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { autoBuffOf, autoBuffWhen } from '../engine/systems/autoBuffs';
import { haveForCost } from '../engine/systems/inventory';

// Their soul, pressed as the client presses it.

const speak = () => (JSON.parse(steam.speak('self', 'soul')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'soul', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const SOUL_ARTS = TECHNIQUE_LIST.filter((t) => t.path === 'soul' && !t.innate).map((t) => t.id);
const HELP = Object.keys(ITEMS).find((id) => autoBuffOf(id) && autoBuffWhen(id) === 'nurtureSoul' && id !== INCENSE_ID)!;

const plenty = (s: GameState) => { for (const id of Object.keys(ITEMS)) s.bank[id] = 5000; };
function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 4;
  s.player.stage = 1;
  s.player.physique = null;
  s.stats.cycles = 3;
  change(s);
  reopen(s);
}
function reopen(s: GameState) {
  s.lastUpdate = Date.now();
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** Full at the peak of a realm, its trial ahead. */
const atPeakOf = (rank: number) => (s: GameState) => {
  s.player.realm = 16;
  s.player.soulStrength = 'divine';
  Object.assign(s.soul, { rank, stage: 3, force: stageForce(rank), clarity: 90, anchor: 'master' });
  plenty(s);
};
/** Far along: every door open. */
const far = (s: GameState) => {
  atPeakOf(14)(s);
  s.player.realm = 20;
  s.player.soulStrength = 'stable';
  s.player.learnedTechniques = [...new Set([...s.player.learnedTechniques, ...SOUL_ARTS])];
  s.daos.sword = { ...s.daos.sword, level: 3 };
  s.legacy.soulMemory = { earned: true, toRank: null, choice: null };
  s.map.visited = ['sword', ...s.map.visited];
};
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
/** A press that must change nothing at all. */
const nothing = (id: string) => {
  const was = steam.stateJson();
  const got = answer(id);
  expect(steam.stateJson(), id).toBe(was);
  expect(got.toast, id).toBe('');
  return got.page!;
};
const ACTS = /^(nurture|stop|deep|still|incense|steady|keep|up|down|place|answer|hold|scout|reach|centre|mark|carry|remember|mended)(:|$)/;
/** Every page that can be shown without changing anything, walked to the end. */
function walk(): Page[] {
  const first = speak();
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || ACTS.test(b.id)) continue;
    seen.add(b.id);
    const page = nothing(b.id);
    pages.push(page);
    queue.push(...page.buttons);
  }
  for (const p of pages) {
    expect(p.title).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(p.notes.length, p.title).toBeLessThanOrEqual(8);
    expect(new Set(ids(p)).size, `${p.title}: ${ids(p).join(' ')}`).toBe(p.buttons.length);
    expect(words(p)).not.toMatch(/undefined|NaN|Infinity|\[object|—|\.\.|\p{Extended_Pictographic}/u);
  }
  return pages;
}
const saved = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');

describe('their soul in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('opens with the website’s own page, and stays shut to a body that seals it', () => {
    open((s) => {
      s.player.realm = 1;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'soul');
    });
    expect(speak().buttons).toEqual([]);
    expect(speak().notes).toEqual([`${UNLOCK_BY_KEY.soul.requirement} before the soul is yours to sit with.`]);
    nothing('nurture');
    open((s) => { s.player.physique = TYRANTS_FRAME_ID; });
    expect(speak().buttons).toEqual([]);
    expect(speak().notes.join(' ')).toContain('keeps the Soul Road shut');
    nothing('nurture');
    nothing('deep');
  });

  it('is calm at first: where they stand, one next step, and at most six doors', () => {
    for (const change of [() => {}, atPeakOf(4), far]) {
      open(change);
      const home = speak();
      expect(home.buttons.length).toBeLessThanOrEqual(7);
      expect(home.notes.length).toBeLessThanOrEqual(2);
      expect(home.notes[0]).not.toBe('');
    }
  });

  it('sits with the soul and stops, and the soul grows between', () => {
    open();
    const id = press(speak(), 'nurture').id;
    answer(id);
    expect(state().action?.type).toBe('nurtureSoul');
    nothing(id);
    const s = state();
    s.lastUpdate = Date.now() - 600_000;
    steam.open(JSON.stringify(s));
    while (steam.catchUp(1000) < 1);
    expect(state().soul.force + state().soul.stage + state().soul.rank).toBeGreaterThan(0);
    answer(press(speak(), 'stop').id);
    expect(state().action?.type).toBe('meditate');
    nothing('stop');
  });

  it('sits Deep or Still, lights one stick a stage, and steadies one pill a press', () => {
    open((s) => { Object.assign(s.soul, { rank: 2, stage: 1, clarity: 30 }); plenty(s); });
    const page = answer(press(speak(), 'sit').id).page!;
    answer(press(page, 'deep').id);
    expect(state().soul.deep).toBe(true);
    nothing('deep');
    const steady = press(answer('sit').page, 'steady:').id;
    const pills = haveForCost(state(), SOUL_PILL);
    answer(steady);
    expect(state().soul.clarity).toBe(30 + PILL_CLARITY);
    expect(haveForCost(state(), SOUL_PILL)).toBe(pills - 1);
    nothing(steady);
    const incense = press(answer('sit').page, 'incense:').id;
    expect(incense).toBe('incense:2:1');
    answer(incense);
    expect(state().soul.incense).toBe(true);
    expect(state().bank[INCENSE_ID]).toBe(4999);
    nothing(incense);
    answer('still');
    expect(state().soul.deep).toBe(false);
    nothing('still');
    answer(press(answer('reserve').page, 'keep:2500').id);
    expect(state().soul.reserve).toBe(2500);
    nothing('keep:-1');
    nothing('keep:NaN');
    answer(`up:${HELP}`);
    expect(state().autoBuffs).toContain(HELP);
    nothing(`up:${HELP}`);
    answer(`down:${HELP}`);
    expect(state().autoBuffs).not.toContain(HELP);
    nothing(`down:${HELP}`);
    nothing('up:iron_ore');
    // A clear sea is offered no pill, as on the website.
    const s = state();
    s.soul.clarity = 80;
    reopen(s);
    expect(ids(answer('sit').page!).some((x) => x.startsWith('steady'))).toBe(false);
    nothing(`steady:${haveForCost(s, SOUL_PILL)}`);
    // And no Deep sitting with none left.
    s.soul.clarity = 0;
    reopen(s);
    expect(press(answer('sit').page, 'deep').can).toBe(false);
    nothing('deep');
  });

  it('places one memory, after asking, for good', () => {
    open((s) => { Object.assign(s.soul, { rank: 3, stage: 0 }); });
    const ask = answer(press(answer(press(speak(), 'anchor').id).page, 'memory:protected').id).page!;
    expect(ask.notes.join(' ')).toContain('cannot be changed');
    expect(state().soul.anchor).toBeNull();
    nothing('place:nobody');
    answer(press(ask, 'place:').id);
    expect(state().soul.anchor).toBe('protected');
    nothing('place:name');
  });

  it('answers a trial once, and spends the remnant and the Clarity the website does', () => {
    open((s) => { atPeakOf(4)(s); s.player.daoHeart = 90; });
    const page = answer(press(speak(), 'trial').id).page!;
    expect(page.title).toBe(SOUL_TRIAL_TO[5].title);
    expect(page.notes.join(' ')).toContain('Clarity falls from 90 to 0');
    const id = 'answer:5:0';
    expect(press(page, id).under).toContain(', met');
    const won = answer(id);
    expect(won.page!.sub).toBe('You passed');
    expect(won.toast).not.toBe('');
    expect(state().soul.rank).toBe(5);
    expect(state().soul.answers[5]).toBe(0);
    expect(state().bank[remnantId(5)]).toBe(4999);
    nothing(id);
    // Luck can fail: press until it does, and Clarity is what it takes.
    let lost = false;
    for (let i = 0; i < 12 && !lost; i++) {
      vi.setSystemTime(Date.now() + 60_000);
      open((s) => { atPeakOf(4)(s); s.rng = { ...s.rng, ...Object.fromEntries(Object.entries(s.rng).map(([k, v]) => [k, typeof v === 'number' ? v + i * 7919 : v])) }; });
      lost = answer('answer:5:2').page!.sub === 'You did not pass';
    }
    expect(lost).toBe(true);
    expect(state().soul).toMatchObject({ rank: 4, stage: 3, clarity: 0, remnant: true });
    const again = nothing('answer:5:2');
    expect(again.notes[0]).toContain(`of ${CLARITY_FOR_TRIAL}`);
    expect(press(again, 'nurture').can).toBe(true);
    nothing('answer:5:0');
    // An answer they do not meet is not one they can give.
    open((s) => { atPeakOf(4)(s); s.player.daoHeart = 1; });
    expect(press(answer('trial').page, 'answer:5:0').can).toBe(false);
    nothing('answer:5:0');
  });

  it('holds a manual they have learned, and says where the others are', () => {
    open((s) => { s.soul.rank = 2; s.player.learnedTechniques = [...s.player.learnedTechniques, SOUL_METHODS[1].techniqueId]; });
    const id = SOUL_METHODS[1].techniqueId;
    answer(press(answer(press(answer('methods:0').page, `method:${id}`).id).page, 'hold:').id);
    expect(state().soul.method).toBe(id);
    nothing(`hold:${id}`);
    nothing(`hold:${SOUL_METHODS[8].techniqueId}`);
    const own = SOUL_METHODS.find((m) => m.own)!;
    const page = nothing(`method:${own.techniqueId}`);
    expect(page.sub).toBe('Not found yet');
    expect(ids(page)).toEqual(['methods:0']);
    answer('hold:none');
    expect(state().soul.method).toBeNull();
  });

  it('uses what the later realms give, the daily ones once a day', () => {
    open(far);
    const page = answer(press(speak(), 'powers').id).page!;
    const scouted = answer(press(page, 'scout').id);
    expect(scouted.toast).toContain('walks out of the body');
    nothing('scout');
    answer(press(page, 'reach').id);
    const day = state().soul.worldDay;
    if (day) nothing('reach');
    const art = SOUL_ARTS[0];
    answer(`centre:${art}`);
    answer(press(answer('marks:0').page, 'mark:sword').id);
    answer(`carry:${art}`);
    expect(state().soul.palaceArt).toBe(art);
    expect(state().soul.imprint).toBe('sword');
    expect(state().legacy.soulKept).toBe(art);
    nothing(`centre:${art}`);
    nothing(`centre:${TECHNIQUE_LIST.find((t) => t.path === 'jian')!.id}`);
    // A Dao they have not begun is not on the website's list, though the engine would take it.
    nothing(`mark:${ALL_DAO_ORDER.find((id) => !state().daos[id]?.level && !state().daos[id]?.percent)}`);
    nothing('carry:toString');
    answer('centre:none');
    expect(state().soul.palaceArt).toBeNull();
    answer(press(answer(press(answer('eternal:0').page, 'answers:5').id).page, 'remember:5:1').id);
    expect(state().legacy.soulMemory).toEqual({ earned: true, toRank: 5, choice: 1 });
    nothing('remember:5:1');
    nothing('remember:5:9');
    expect(saved().legacy.soulKept).toBe(art);
    expect(saved().soul.imprint).toBe('sword');
  });

  it('mends the soul a step at a time', () => {
    open((s) => { atPeakOf(5)(s); s.player.soulStrength = 'frail'; });
    const cost = SOUL_MENDING.frail;
    const id = press(answer('mend').page, 'mended:').id;
    const had = state();
    answer(id);
    expect(state().player.soulStrength).toBe(cost.to);
    for (const i of cost.items) expect(haveForCost(state(), i.itemId)).toBe(haveForCost(had, i.itemId) - i.qty);
    nothing(id);
    expect(saved().player.soulStrength).toBe(cost.to);
  });

  it('fits every page, early and late, and a walk through them changes nothing', () => {
    open();
    expect(walk().length).toBeGreaterThan(12);
    open((s) => { atPeakOf(5)(s); s.soul.clarity = 20; s.soul.shaken = 'Luck turned away: it was a 40% chance.'; s.player.soulStrength = 'cracked'; });
    expect(walk().length).toBeGreaterThan(15);
    open(far);
    const pages = walk();
    expect(pages.length).toBeGreaterThan(45);
    expect(new Set(pages.map((p) => p.title)).size).toBeGreaterThan(30);
  });

  it('answers a stale or made-up press with a page, and changes nothing', () => {
    open(far);
    for (const id of ['', ':', 'home', 'incense', 'incense:1:0', 'steady', 'steady:NaN', 'keep', 'keep:1e9', 'place:master', 'memory:toString', 'answer', 'answer:15', 'answer:15:9', 'answer:NaN:0', 'answer:5:0', 'hold:constructor', 'method:__proto__', 'centre', 'mark:toString', 'carry:', 'remember', 'remember:constructor:0', 'answers:999', 'mended:divine', 'mended:', 'realms:9999', 'up:', 'down:x', 'nonsense']) {
      expect(nothing(id).title, id).not.toBe('');
    }
  });
});
