// Willow Staff Hall played through the engine's real way in (speak, answer), from a stranger at the gate to an Instructor with
// pupils of their own; and none of it in the game before the owner has read it.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TECHNIQUES } from '../data/combat';
import { DAY_REAL_SEC, DAYS_PER_YEAR, WALK_DAY_SEC } from '../data/time';
import { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { endLife, rebirthState } from '../engine/systems/legacy';
import * as steam from './engine';
import type { Came, Page } from './page';
import { SCHOOL_BY_ID, SCHOOLS } from './schools/list';
import { has, STANDING, wayOn, WAYS } from './schools/run';
import type { SchoolPerson, Want } from './schools/types';
import { HALL_TASKS, WILLOW_STAFF_HALL as H } from './schools/willowStaffHall';
import { DRAFTS } from './tasks/drafts';
import { TASK_BY_ID, TASKS } from './tasks/list';
import { faults, isDone, rightToday, type Hand } from './tasks/run';
import type { Task } from './tasks/types';

const OWN = [...HALL_TASKS, ...DRAFTS.filter((t) => t.id.startsWith('willowmere:willowStaffHall.'))];
const T = (x: string): Task => TASK_BY_ID.get(`willowmere:willowStaffHall.${x}`)!;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const seen: Page[] = [];
const words: string[] = [];
const note = (c: Came): Came => { if (c.page) seen.push(c.page); if (c.toast) words.push(c.toast); return c; };
const speak = (who: string, hour = 12): Page => note(JSON.parse(steam.speak('school', `willowStaffHall.${who}@${hour}`)) as Came).page!;
const press = (who: string, b: string, hour = 12): Came => note(JSON.parse(steam.answer('school', `willowStaffHall.${who}@${hour}`, b)) as Came);
const did = (t: Task, word: string, hour: number): Came => note(JSON.parse(steam.answer('task', `${t.id}@${hour}`, `did:${word}`)) as Came);
const hand = () => (steam.inHand() ? (JSON.parse(steam.inHand()) as Hand) : null);
const step = (x: string): number => state().known.steps[`willowStaffHall.${x}`] ?? 0;
const button = (p: Page, id: string) => p.buttons.find((b) => b.id === id);

let now = 0;
const later = (sec: number) => { now += sec * 1000; vi.setSystemTime(now); };
function reopen(s: GameState) { s.lastUpdate = now; steam.open(JSON.stringify(s)); while (steam.catchUp(1000) < 1); }
const change = (f: (s: GameState) => void) => { const s = state(); f(s); reopen(s); };
const nextDay = () => change((s) => { s.time.worldSec += WALK_DAY_SEC; });
const nextYear = () => change((s) => { s.time.worldSec += DAY_REAL_SEC * DAYS_PER_YEAR; });
let born = '';
function arrive(realm = 1) {
  if (!born) {
    steam.beginBirth('');
    const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
    steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
    born = steam.stateJson();
  }
  const s = JSON.parse(born) as GameState;
  s.map.regionId = 'willowmere';
  s.player.realm = realm;
  reopen(s);
}

/** Do a task as it is offered under somebody's page, over as many days as it asks. */
function perform(t: Task, who: string) {
  const under = (b: string) => `task:${t.id}>${b}`;
  const done = state().known.steps[t.id] ?? 0;
  for (let i = done >= t.parts.length ? 0 : done; i < t.parts.length; i++) {
    const p = t.parts[i];
    const hour = t.when?.hours?.[0] ?? 12;
    if (hand()?.id !== t.id) {
      for (let d = 0; d < 3 && hand()?.id !== t.id; d++) { if (d) nextDay(); press(who, under('begin'), hour); }
      expect(hand()?.id, `${t.id}: ${words.at(-1)}`).toBe(t.id);
    }
    if (p.is === 'marks') for (const m of p.marks) { if (m.after) later(m.after + 1); did(t, m.id, m.hours?.[0] ?? hour); }
    if (p.is === 'solve') { press(who, under(`turn:${p.turns.find((x) => x.id !== p.right[0])!.id}`)); for (const r of p.right) press(who, under(`turn:${r}`)); }
    if (p.is === 'guess') press(who, under(`guess:${rightToday(state(), t, p)}`));
    if (p.is === 'choose') press(who, under(`choose:${p.options[0].id}`));
  }
  expect(isDone(state(), t), t.id).toBe(true);
}
/** Stand against somebody, the right way or a wrong one, on as many days as it takes to have this outcome. */
function win(who: SchoolPerson, verb: 'fight' | 'examFight' | 'wholeFight', page: string, f = who.bout!, name = who.id): Page {
  const on = verb === 'fight' ? who.id : H.head;
  for (let d = 0; d < 40; d++) {
    const s = state();
    const way = f.open ?? wayOn(H, name, Math.floor(s.time.worldSec / WALK_DAY_SEC));
    if (button(press(on, page).page!, `${verb}:${way}`)) { const c = press(on, `${verb}:${way}`); if (c.page!.sub === 'You won') return c.page!; }
    nextDay();
  }
  throw new Error(`${who.name} is never beaten`);
}
const person = (id: string) => H.people.find((p) => p.id === id)!;

/** Everything one thing asks, done the way a player would. */
function satisfy(w: Want) {
  if (has(state(), H, w)) return;
  if ('met' in w) { for (let i = 0; i < 8 && !has(state(), H, w); i++) { speak(w.met); nextDay(); } }
  else if ('did' in w) {
    const t = TASK_BY_ID.get(w.did)!;
    for (const b of t.when?.done ?? []) if (TASK_BY_ID.get(b)) satisfy({ did: b });
    const who = H.posts.includes(t.id) ? 'posts' : (H.people.find((p) => p.offers?.includes(t.id))?.id ?? H.head);
    speak(who);
    perform(t, who);
  } else if ('read' in w) for (let i = 0; i < w.read; i++) press('shelf', `book:${i}`);
  else if ('faced' in w || 'beat' in w) win(person('faced' in w ? w.faced : w.beat), 'fight', 'bout');
  else if ('heard' in w) for (let i = 0; i < 6; i++) press(H.head, 'story');
  else if ('taught' in w) { nextDay(); press(w.taught, 'lesson:feet:0'); }
  else if ('stood' in w) stand();
  expect(has(state(), H, w), JSON.stringify(w)).toBe(true);
}
function stand() {
  for (let i = 0; i < H.day.others.length; i++) press(H.head, `dayFight:press:${i}`);
}
function climb(to: number) {
  satisfy({ did: H.join });
  while (step('rank') < to) {
    const n = step('rank');
    const r = H.ranks[n];
    r.wants.forEach(satisfy);
    if ('task' in r.exam) { speak(H.head); perform(TASK_BY_ID.get(r.exam.task)!, H.head); } else win(person(r.exam.bout), 'examFight', 'exam', undefined, r.exam.bout);
    expect(button(press(H.head, 'rank').page!, 'up'), r.name).toBeTruthy();
    expect(press(H.head, 'up').page!.text).toEqual([r.passed]);
    expect(step('rank')).toBe(n + 1);
  }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  now = Date.UTC(2026, 9, 6, 12);
  vi.setSystemTime(now);
  seen.length = 0; words.length = 0;
  for (const t of [...DRAFTS, ...HALL_TASKS]) TASK_BY_ID.set(t.id, t);
  SCHOOL_BY_ID.set(H.id, H);
});
afterEach(() => { for (const t of [...DRAFTS, ...HALL_TASKS]) TASK_BY_ID.delete(t.id); SCHOOL_BY_ID.delete(H.id); vi.useRealTimers(); });

/** What a page may not be. */
function fair(pages: Page[]) {
  for (const p of pages) {
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect([...p.text, ...p.notes].join('').length, `${p.title}: ${p.text.join(' ')}`).toBeLessThan(900);
    for (const b of p.buttons) expect(b.label.length, b.label).toBeLessThanOrEqual(42);
    expect(JSON.stringify(p), p.title).not.toMatch(/undefined|NaN|—|\p{Extended_Pictographic}/u);
    for (const t of [...p.text, p.title]) expect(t.trim(), p.title).not.toBe('');
  }
}

describe('Willow Staff Hall', () => {
  it('can be walked from a stranger to an Instructor, and gives the staff, the two arts and nothing else that can be sold', () => {
    arrive(1);
    const was = state();
    expect(speak('qiu').title).toBe('A stranger');
    expect(speak('posts').buttons).toEqual([]);
    climb(6);
    const s = state();
    expect(s.player.learnedTechniques).toEqual(expect.arrayContaining(H.arts.map((a) => a.art)));
    expect(s.bank.willow_staff).toBe(1);
    // The drill's rice is the only pay, once for the once it was done.
    expect(Object.keys(s.bank).filter((k) => (s.bank[k] ?? 0) !== (was.bank[k] ?? 0)).sort()).toEqual(['spirit_rice', 'willow_staff']);
    expect([s.spiritStones, s.player.karma, s.player.realm]).toEqual([was.spiritStones, was.player.karma, was.player.realm]);
    expect(s.daos.staff.level * 1000 + s.daos.staff.percent).toBeGreaterThan(was.daos.staff.level * 1000 + was.daos.staff.percent);
    const board = speak('board');
    expect(board.text[0]).toBe('Instructor: Master Qiu, Wei Lan.');
    expect(press(H.head, 'rank').page!.title).toBe('The board of names');
    fair(seen);
    for (const w of words) expect(w.length, w).toBeLessThan(420);
  });

  it('asks a rank in its own words, and gives it only when everything is done', () => {
    arrive(1);
    satisfy({ did: H.join });
    const p = press(H.head, 'rank').page!;
    expect(p.notes.every((n) => n.startsWith('Still to do: '))).toBe(true);
    expect(button(p, 'up')).toBeUndefined();
    for (const b of ['up', 'exam', 'examFight:wait', 'whole', 'wholeFight:wait', 'day', 'dayFight:wait:0', 'turned:sweep', 'bring:niu', `task:${T('patience').id}>begin`, `task:${T('lesson').id}>begin`]) press(H.head, b, 6);
    expect([step('rank'), hand(), step('turned')]).toEqual([0, null, 0]);
    press('niu', 'lesson:feet:0');
    expect(step('lessons.niu')).toBe(0);
    // No two ranks ask for the same thing.
    const asked = H.ranks.flatMap((r) => r.wants.map((w) => JSON.stringify(w)));
    expect(new Set(asked).size).toBe(asked.length);
    expect(new Set(H.ranks.map((r) => JSON.stringify(r.exam))).size).toBe(6);
  });

  it('gives one body lesson on a real day, by whichever post pattern or bath, and none for a bout', () => {
    arrive(1);
    satisfy({ did: H.join });
    const road = () => { const r = state().bodyRoad; return [r.realm, r.stage, r.progress]; };
    const was = road();
    speak('posts');
    perform(T('posts1'), 'posts');
    const then = road();
    expect(then).not.toEqual(was);
    nextDay(); perform(T('posts1'), 'posts');
    nextDay(); perform(T('bath'), 'sang');
    press('niu', 'fight:circle');
    expect(road()).toEqual(then);
    expect(speak('posts').notes.join()).toContain('had its lesson');
    later(86_400);
    expect(speak('posts').notes.join()).toContain('the day’s body lesson');
  });

  it('knows people one by one, by different things done, and a next life is a stranger with their name on the board', () => {
    arrive(1);
    climb(6);
    for (const p of H.people) {
      p.standing.forEach((wants) => { wants.forEach(satisfy); });
      const page = speak(p.id);
      expect(page.sub, p.id).toContain(STANDING[4]);
      expect(page.text).toEqual([`“${p.lines[4]}”`]);
      const all = p.standing.flat().map((w) => JSON.stringify(w));
      expect(new Set(all).size, p.id).toBe(all.length);
    }
    fair(seen);
    const g = new Game(state(), 'school-test');
    endLife(g, 'oldAge');
    const next = rebirthState(g.state)!;
    g.dispose();
    next.map.regionId = 'willowmere';
    next.created = true;
    next.player = { ...state().player, learnedTechniques: [] };
    reopen(next);
    expect(speak('niu').title).toBe('A stranger');
    expect(speak('board').text[0]).toContain('Wei Lan');
    // The arts can be shown to them again, and one more staff cut.
    const again = speak(H.head);
    for (const a of H.arts) { expect(button(again, `again:${a.art}`)?.label).toContain(TECHNIQUES[a.art].name); press(H.head, `again:${a.art}`); }
    expect(state().player.learnedTechniques).toEqual(expect.arrayContaining(H.arts.map((a) => a.art)));
    expect(state().bank.willow_staff ?? 0).toBe(0);
    press('rack', 'take'); press('rack', 'take');
    expect(state().bank.willow_staff).toBe(1);
    change((s) => { s.bank.willow_staff = 0; });
    press('rack', 'take');
    expect(state().bank.willow_staff).toBe(0);
  });

  it('a bout is once a day with each, hurts nobody, and says what went wrong', () => {
    arrive(1);
    satisfy({ did: H.join });
    for (const p of H.people) {
      const way = p.bout!.open;
      if (!way) continue;
      const tell = press(p.id, 'bout').page!.text[0];
      expect(tell).toBe(p.bout!.tell);
      let lost = false;
      for (let d = 0; d < 25 && !lost; d++) {
        const c = press(p.id, `fight:${WAYS.find((w) => w !== way)!}`).page!;
        lost = c.sub === 'You lost';
        if (lost) expect(c.text).toEqual([p.bout!.wrong, expect.stringMatching(/^You landed \d+ of \d+, and took \d+\. \S/)]);
        expect(press(p.id, `fight:${way}`).page!.buttons.map((b) => b.id)).toEqual(['home']);
        nextDay();
      }
      expect(lost, p.name).toBe(true);
    }
    const s = state();
    expect([s.stats.duelsWon ?? 0, s.stats.duelsLost ?? 0]).toEqual([0, 0]);
  });

  it('the day of the villages is once a year, can be left in the middle, and is remembered', () => {
    arrive(1);
    climb(2);
    press(H.head, 'dayFight:wait:0'); press(H.head, 'dayFight:wait:0');
    expect(press(H.head, 'day').page!.notes.join()).toContain('1 of 5');
    nextDay();
    for (let i = 1; i < 5; i++) press(H.head, `dayFight:press:${i}`);
    const end = press(H.head, 'day').page!;
    expect(end.notes.join()).toMatch(/You won \d of 5 this year/);
    expect(end.buttons.map((b) => b.id)).toEqual(['home']);
    expect(step('stood')).toBe(1);
    nextYear();
    expect(press(H.head, 'day').page!.notes.join()).toContain('0 of 5');
    fair(seen);
  });

  it('pupils grow by what they were made to practise: three years of it done right, and none of it done wrong', () => {
    arrive(1);
    climb(6);
    for (const [k, p] of H.pupils.entries()) {
      const wrongFirst = k === 0;
      if (wrongFirst) {
        const bad = H.practices.find((x) => x.id !== p.grows[0].needs)!.id;
        for (let i = 0; i < 4; i++) { nextDay(); press(p.id, `lesson:${bad}:${i}`); }
        expect(press(H.head, `bring:${p.id}`).page!.text[0]).toBe(p.grows[0].lost);
        expect(step(`grown.${p.id}`)).toBe(0);
        nextYear();
      }
      for (const [i, year] of p.grows.entries()) {
        const practice = H.practices.find((x) => x.id === year.needs)!;
        expect(press(p.id, 'teach').page!.text).toEqual([year.sign]);
        press(H.head, `bring:${p.id}`);
        expect(step(`grown.${p.id}`), 'not before they were taught').toBe(i);
        for (let l = 0; l < 4; l++) {
          expect(press(p.id, `lesson:${practice.id}:${l}`).page!.text).toEqual([practice.does[p.id]]);
          press(p.id, `lesson:${practice.id}:${l}`); // twice in a day
          nextDay();
        }
        press(p.id, `lesson:${practice.id}:4`);
        expect(press(H.head, `bring:${p.id}`).page!.text[0]).toBe(year.won);
        press(H.head, `bring:${p.id}`);
        expect(step(`grown.${p.id}`)).toBe(i + 1);
        nextYear();
      }
      expect(speak(p.id).notes).toContain(p.grown);
      expect(speak('board').text.find((x) => x.startsWith('Second Hand'))).toContain(person(p.id).name);
    }
    fair(seen);
  });

  it('at a higher realm the master holds nothing back, and then asks to be taught', () => {
    arrive(1);
    climb(6);
    expect(button(speak(H.head), 'whole')).toBeUndefined();
    change((s) => { s.player.realm = 4; });
    expect(button(speak(H.head), 'turned')).toBeUndefined();
    expect(win(person(H.head), 'wholeFight', 'whole', H.whole, 'whole').text[0]).toBe(H.whole.won);
    press(H.head, 'turned');
    expect(press(H.head, 'turned:hill').page!.text).toEqual([H.turned.options[2].says]);
    press(H.head, 'turned:sweep');
    expect(speak('board').notes).toContain(H.turned.board);
    for (let i = 0; i < 6; i++) press(H.head, 'story');
    expect(step('story')).toBe(4);
    fair(seen);
  });

  it('the master with nothing held back is a mountain first, then a contest, and at last somebody they have passed', () => {
    arrive(1);
    climb(6);
    const odds = (realm: number, stage: number, right: boolean): number => {
      change((s) => { Object.assign(s.player, { realm, stage, cultivation: 0 }); });
      let won = 0;
      for (let i = 0; i < 40; i++) {
        nextDay();
        const s = state();
        const open = wayOn(H, 'whole', Math.floor(s.time.worldSec / WALK_DAY_SEC));
        if (press(H.head, `wholeFight:${right ? open : WAYS.find((w) => w !== open)!}`).page!.sub === 'You won') won++;
      }
      return won / 40;
    };
    const first = odds(2, 0, true), last = odds(2, 8, true), core = odds(3, 0, true);
    expect(first).toBeLessThan(0.4);
    expect(last).toBeGreaterThan(first + 0.2);
    expect(core).toBeGreaterThan(0.6);
    expect(odds(3, 0, false), 'how he is met still matters').toBeLessThan(core - 0.3);
  });

  it('a medicinal bath can be taken with whoever keeps the bath house, by the game’s own rule', () => {
    arrive(2);
    expect(button(speak('sang'), 'soak')).toBeUndefined();
    change((s) => { Object.assign(s.bodyRoad, { realm: 1, stage: 0, progress: 0, bath: false }); });
    expect(button(speak('sang'), 'soak')).toMatchObject({ can: false });
    change((s) => { s.bank.flesh_tempering_bath = 1; });
    press('sang', 'soak');
    expect([state().bodyRoad.bath, state().bank.flesh_tempering_bath ?? 0]).toEqual([true, 0]);
  });

  it('does nothing for somebody who has not made the journey, or for a name it does not know', () => {
    arrive(1);
    change((s) => { s.map.regionId = 'azureFoothills'; });
    expect((JSON.parse(steam.speak('school', 'willowStaffHall.qiu@12')) as Came).says).toContain('The gate is open');
    expect(press('qiu', `task:${H.join}>begin`).toast).toContain('journey');
    expect(state().known.people).toEqual({});
    for (const bad of ['willowStaffHall.nobody', 'nowhere.qiu', '', 'willowStaffHall', 'constructor.qiu']) expect(JSON.parse(steam.speak('school', bad)) as Came).toEqual({ toast: '', says: '', page: null });
  });

  it('is written without a fault, and every word somebody says is asked for by something', () => {
    for (const t of OWN) expect(faults(t, OWN), t.id).toEqual([]);
    const ids = new Set(H.people.map((p) => p.id));
    const wants: Want[] = [...H.ranks.flatMap((r) => r.wants), ...H.people.flatMap((p) => p.standing.flat()), ...H.story.parts.flatMap((p) => p.wants)];
    for (const w of wants) { const who = 'met' in w ? w.met : 'faced' in w ? w.faced : 'beat' in w ? w.beat : 'taught' in w ? w.taught : H.head; expect(ids.has(who), JSON.stringify(w)).toBe(true); if ('did' in w) expect(OWN.some((t) => t.id === w.did), w.did).toBe(true); }
    for (const p of H.pupils) for (const y of p.grows) expect(H.practices.find((x) => x.id === y.needs)?.does[p.id]).toBeTruthy();
    expect([H.shelf.length, H.day.won.length, H.board.length, H.pupils.length, H.posts.length]).toEqual([12, H.day.others.length + 1, H.ranks.length, 3, 5]);
  });

  it('stands in the page the owner reads, word for word', () => {
    const page = readFileSync('docs/world-plan/WILLOW-STAFF-HALL-TO-READ.md', 'utf8').toLowerCase();
    const said = (x: unknown): string[] => (typeof x === 'string' ? (x.includes(' ') ? [x] : []) : x && typeof x === 'object' ? Object.values(x).flatMap(said) : []);
    // Who sees to what on a task is in its heading only in the game; everything else is there to read.
    const { board, ...rest } = H;
    expect(board).toHaveLength(6);
    const all = said([rest, OWN.map(({ sub: _sub, keep: _keep, ...t }) => t)]);
    expect(all.length).toBeGreaterThan(300);
    expect(all.filter((x) => !page.includes(x.toLowerCase()))).toEqual([]);
  });

  it('is not in the game: nothing but this test and the page to read knows of it', () => {
    expect(SCHOOLS).toEqual([]);
    expect(TASKS.filter((t) => HALL_TASKS.some((d) => d.id === t.id))).toEqual([]);
    const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f)).map((f) => join('src', f));
    expect(files.filter((f) => /from '[^']*\/willowStaffHall'/.test(readFileSync(f, 'utf8'))).map((f) => f.replace(/\\/g, '/'))).toEqual(['src/steam/doorSchool.test.ts']);
  });
});
