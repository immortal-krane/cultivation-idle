// The drafts of what is done at the new places (tasks/drafts.ts): every one can be begun, spoilt, chosen every way and finished
// through the engine's real way in; and none of it is in the game before the owner has read it.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REGION_MAP_BY_ID } from '../data/map';
import { WALK_DAY_SEC } from '../data/time';
import type { GameState } from '../engine/state';
import * as steam from './engine';
import type { Came, Near, Page } from './page';
import { DRAFTS } from './tasks/drafts';
import { TASK_BY_ID, TASKS } from './tasks/list';
import { faults, isDone, rightToday, type Hand } from './tasks/run';
import type { Mark, Part, Task } from './tasks/types';

interface Place { id: string; land: string; realm: number; do: { service: string; kind?: string }[] }
const PLACES = (JSON.parse(readFileSync('shared/world/places.json', 'utf8')) as { places: Place[] }).places.filter((p) => ['azureFoothills', 'willowmere'].includes(p.land));
/** Its words: "Qi Refining; Body Tempering if done quietly". What is written for it is the quiet way. */
const QUIETLY = 'willowmere:thornappleHideout';
const placeOf = (t: Task) => PLACES.find((p) => p.id === t.id.slice(0, t.id.lastIndexOf('.')));

const state = () => JSON.parse(steam.stateJson()) as GameState;
const answer = (id: string, b: string) => JSON.parse(steam.answer('task', id, b)) as Came;
const speak = (id: string) => (JSON.parse(steam.speak('task', id)) as Came).page!;
const under = (id: string) => (JSON.parse(steam.beside('task', id)) as Near).under;
const hand = () => (steam.inHand() ? (JSON.parse(steam.inHand()) as Hand) : null);

let now = 0;
const later = (sec: number) => { now += sec * 1000; vi.setSystemTime(now); };
function reopen(s: GameState) {
  s.lastUpdate = now;
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
let born = '';
function open(land: string, done: string[] = []) {
  if (!born) {
    steam.beginBirth('');
    const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
    steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
    born = steam.stateJson();
  }
  const s = JSON.parse(born) as GameState;
  s.map.regionId = land;
  s.player.realm = Math.max(2, REGION_MAP_BY_ID[land].realmReq ?? 0);
  for (const id of done) s.known.steps[id] = TASK_BY_ID.get(id)!.parts.length;
  reopen(s);
}
function nextDay() { const s = state(); s.time.worldSec += WALK_DAY_SEC; reopen(s); }
/** The id with an hour at which it can be begun now or within two weeks. */
function ready(t: Task): string {
  for (let d = 0; d < 15; d++) {
    for (let h = 0; h < 24; h++) if (!under(`${t.id}@${h}`)) return `${t.id}@${h}`;
    nextDay();
  }
  throw new Error(`${t.id} never opens: ${under(t.id)}`);
}
const at = (t: Task, m: Mark, id: string) => (m.hours ? `${t.id}@${m.hours[0]}` : id);

/** Everything seen while playing a part of it, through to its end by the option asked for. */
function play(t: Task, option: number, seen: { pages: Page[]; words: string[] }): void {
  for (let i = 0; i < t.parts.length; i++) {
    const p: Part = t.parts[i];
    let id = `${t.id}@12`;
    if (hand()?.id !== t.id) {
      id = ready(t);
      seen.pages.push(speak(id));
      const c = answer(id, 'begin');
      expect(hand()?.id, `${t.id} is taken up: ${c.toast}`).toBe(t.id);
    }
    seen.pages.push(speak(id));
    const say = (c: Came) => { seen.words.push(c.toast); if (c.page) seen.pages.push(c.page); return c; };
    if (p.is === 'marks') {
      const run = (upTo: number) => p.marks.slice(0, upTo).forEach((m) => { if (m.after) later(m.after + 1); say(answer(at(t, m, id), `did:${m.id}`)); });
      for (const [word, told] of Object.entries(p.spoilt ?? {})) {
        run(p.marks.length - 1);
        expect(answer(id, `did:${word}`).toast, t.id).toBe(told);
        expect(hand(), t.id).toMatchObject({ did: 0 });
      }
      if (p.within) { run(1); later(p.within + 1); expect(answer(id, `did:${p.marks[1].id}`).toast).toContain('Too slow'); }
      run(p.marks.length);
      for (const m of p.marks) if (m.says) expect(seen.words.some((w) => w.includes(m.says!)), `${t.id} ${m.id}`).toBe(true);
    } else if (p.is === 'solve') {
      say(answer(id, `turn:${p.turns.find((x) => x.id !== p.right[0])!.id}`));
      p.right.forEach((r) => say(answer(id, `turn:${r}`)));
    } else if (p.is === 'guess') {
      const right = rightToday(state(), t, p);
      expect(speak(id).text).toContain(p.among.find((x) => x.id === right)!.tell);
      say(answer(id, `guess:${p.among.find((x) => x.id !== right)!.id}`));
      say(answer(id, `guess:${right}`));
    } else if (p.is === 'choose') {
      const o = p.options[option % p.options.length];
      const c = say(answer(id, `choose:${o.id}`));
      expect([c.toast, ...(c.page?.text ?? [])].join('\n'), t.id).toContain(o.says);
    } else throw new Error('a gift: the drafts have none');
    expect(state().known.steps[t.id], `${t.id} part ${i + 1}`).toBe(i + 1);
    if (t.parts[i + 1]?.nextDay) nextDay();
  }
  expect(isDone(state(), t), t.id).toBe(true);
  expect(hand(), t.id).toBeNull();
  if (t.end) expect(JSON.stringify([seen.words, seen.pages]), t.id).toContain(JSON.stringify(t.end).slice(1, -1));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  now = Date.UTC(2026, 9, 6, 12);
  vi.setSystemTime(now);
  for (const t of DRAFTS) TASK_BY_ID.set(t.id, t);
});
afterEach(() => { for (const t of DRAFTS) TASK_BY_ID.delete(t.id); vi.useRealTimers(); });

/** Everybody before it, so that what waits for something can be reached. */
const before = (t: Task): string[] => (t.when?.done ?? []).flatMap((id) => [...before(TASK_BY_ID.get(id)!), id]);

describe('the drafts for two lands', () => {
  it.each(DRAFTS.map((t) => [t.id, t] as const))('%s can be done from start to end, every way', (_, t) => {
    const ways = Math.max(1, ...t.parts.map((p) => (p.is === 'choose' ? p.options.length : 1)));
    for (let w = 0; w < ways; w++) {
      open(t.land, before(t));
      const was = state();
      const seen = { pages: [] as Page[], words: [] as string[] };
      play(t, w, seen);
      const is = state();
      expect([is.spiritStones, is.bank, is.karma, is.player.realm]).toEqual([was.spiritStones, was.bank, was.karma, was.player.realm]);
      if (t.again) { nextDay(); expect(ready(t)).toBeTruthy(); } else expect(under(`${t.id}@12`)).toBe('You have done this.');
      for (const p of seen.pages) {
        expect(p.buttons.length).toBeLessThanOrEqual(12);
        expect(p.text.join('').length, p.title).toBeLessThan(700);
        for (const b of p.buttons) expect(b.label.length, b.label).toBeLessThanOrEqual(42);
        expect(JSON.stringify(p)).not.toMatch(/undefined|NaN|—|\p{Extended_Pictographic}/u);
      }
      for (const x of seen.words) expect(x.length, x).toBeLessThan(330);
    }
  });

  it('what waits for something is shut until that is finished', () => {
    for (const t of DRAFTS.filter((x) => x.when?.done)) {
      open(t.land);
      expect(under(`${t.id}@12`), t.id).toMatch(/^First: /);
    }
  });

  it('are written without a fault, for places that are planned, and every such place that wants one has one', () => {
    for (const t of DRAFTS) {
      expect(faults(t, DRAFTS)).toEqual([]);
      const p = placeOf(t);
      expect(p?.land, t.id).toBe(t.land);
      expect(t.when?.realm ?? 0, t.id).toBeGreaterThanOrEqual(p!.id === QUIETLY ? 0 : p!.realm);
      for (const id of t.when?.done ?? []) expect(DRAFTS.some((x) => x.id === id), id).toBe(true);
    }
    const wants = PLACES.filter((p) => p.do.some((d) => d.service === 'new')).map((p) => p.id);
    expect(wants.filter((id) => !DRAFTS.some((t) => placeOf(t)?.id === id))).toEqual([]);
    expect(new Set(DRAFTS.map((t) => t.title)).size).toBe(DRAFTS.length);
  });

  it('stand in the page the owner reads, word for word', () => {
    const page = readFileSync('docs/world-plan/TWO-LANDS-TO-READ.md', 'utf8');
    const words = (x: unknown): string[] => (Array.isArray(x) ? x.flatMap(words) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => (typeof v === 'string' ? (['title', 'says', 'end', 'tell', 'wrong'].includes(k) ? [v] : []) : k === 'spoilt' ? Object.values(v as object) : words(v))) : typeof x === 'string' && x.includes(' ') ? [x] : []);
    const all = DRAFTS.flatMap(words);
    expect(all.length).toBeGreaterThan(250);
    for (const x of all) expect(page, x).toContain(x);
  });

  it('are not in the game: nothing but this test and the list to read knows of them', () => {
    expect(TASKS.filter((t) => DRAFTS.some((d) => d.id === t.id))).toEqual([]);
    const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f)).map((f) => join('src', f));
    const knows = files.filter((f) => /from '[^']*\/drafts'/.test(readFileSync(f, 'utf8')));
    expect(knows.map((f) => f.replace(/\\/g, '/'))).toEqual(['src/steam/drafts.test.ts']);
  });
});
