// For the tests only (drafts.test.ts, spots/lands.test.ts): a cultivator who takes up a task and does all of it through the
// engine's real way in, as the Steam client would: spoilt once, wrong once, too slow once, and then to its end.
import { expect, vi } from 'vitest';
import { BEAST_BY_ID } from '../../data/beasts';
import { ITEMS } from '../../data/items';
import { REGION_MAP_BY_ID } from '../../data/map';
import { WALK_DAY_SEC } from '../../data/time';
import { SECTS } from '../../data/sects';
import { PIECES, PIECES_A_RANK } from '../../data/steamCrafts';
import type { GameState } from '../../engine/state';
import { orderPay } from '../../engine/systems/orders';
import { calendar } from '../../engine/systems/time';
import { LAND } from '../../world3d/regions';
import { weatherAt } from '../../world3d/sky';
import * as steam from '../engine';
import type { Came, Near, Page } from '../page';
import { TASK_BY_ID } from './list';
import { daysToSeason, endOf, gainOf, inHours, isDone, keepOf, orderOf, rightToday, type Hand } from './run';
import type { Mark, Part, Task } from './types';

export interface Seen { pages: Page[]; words: string[] }
export const state = () => JSON.parse(steam.stateJson()) as GameState;
export const answer = (id: string, b: string) => JSON.parse(steam.answer('task', id, b)) as Came;
export const speak = (id: string) => (JSON.parse(steam.speak('task', id)) as Came).page!;
export const under = (id: string) => (JSON.parse(steam.beside('task', id)) as Near).under;
export const hand = () => (steam.inHand() ? (JSON.parse(steam.inHand()) as Hand) : null);

let now = 0;
/** A quiet day, with no festival near it. Call it before each test, with only Date made false. */
export function setClock(): void {
  now = Date.UTC(2026, 9, 6, 12);
  vi.setSystemTime(now);
}
export const later = (sec: number) => { now += sec * 1000; vi.setSystemTime(now); };
export function reopen(s: GameState) {
  s.lastUpdate = now;
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
let born = '';
/** Somebody in this land who has done these before, and is strong enough for it. */
export function open(land: string, done: string[] = [], realm = 0, change?: (s: GameState) => void) {
  if (!born) {
    steam.beginBirth('');
    const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
    steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
    born = steam.stateJson();
  }
  const s = JSON.parse(born) as GameState;
  s.map.regionId = land;
  s.player.realm = Math.max(2, REGION_MAP_BY_ID[land].realmReq ?? 0, realm);
  for (const id of done) s.known.steps[id] = TASK_BY_ID.get(id)?.parts.length ?? 1;
  change?.(s);
  reopen(s);
}
export function nextDay(days = 1) { const s = state(); s.time.worldSec += WALK_DAY_SEC * days; reopen(s); }

/** Go on to its season, and to a day on which the sky is right for it at some hour, if it asks for them. */
function findSky(t: Task): void {
  const wait = t.when?.season ? daysToSeason(state(), t.when.season) : 0;
  if (wait) nextDay(wait);
  const { sky, hours } = t.when ?? {};
  if (!sky) return;
  const s = state();
  const from = Math.floor(s.time.worldSec / WALK_DAY_SEC);
  for (let d = 0; d < 1500; d++) {
    const there = { ...s, time: { ...s.time, worldSec: s.time.worldSec + d * WALK_DAY_SEC } };
    const right = Array.from({ length: 24 }, (_, h) => h).some((h) => (!hours || inHours(h, hours)) && sky.includes(weatherAt(t.land, from + d, h, calendar(there).season, LAND[t.land]?.seed ?? 1).kind));
    if (right) { if (d) nextDay(d); return; }
  }
}
/** The id with an hour at which it can be begun, now or on the next day that has one. */
export function ready(t: Task): string {
  for (let d = 0; d < 40; d++) {
    findSky(t);
    for (let h = 0; h < 24; h++) if (!under(`${t.id}@${h}`)) return `${t.id}@${h}`;
    nextDay();
  }
  throw new Error(`${t.id} never opens: ${under(`${t.id}@12`)}`);
}
export const at = (t: Task, m: Mark, id: string) => (m.hours ? `${t.id}@${m.hours[0]}` : id);
/** Everybody before it, so that what waits for something can be reached. */
export const before = (t: Task): string[] => (t.when?.done ?? []).flatMap((id) => [...(TASK_BY_ID.has(id) ? before(TASK_BY_ID.get(id)!) : []), id]);
export const waysOf = (t: Task): number => Math.max(1, ...t.parts.map((p) => (p.is === 'choose' ? p.options.length : p.is === 'give' ? p.gives.length : 1)));

/** Everything seen while playing a part of it, through to its end by the option asked for. */
export function play(t: Task, option: number, seen: Seen): void {
  const had = state().known.steps[t.id] ?? 0; // done before: the record stays at its last step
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
      const whole = p.need ?? p.marks.length;
      for (const [word, told] of Object.entries(p.spoilt ?? {})) {
        run(whole - 1);
        expect(answer(id, `did:${word}`).toast, t.id).toBe(told);
        expect(hand(), t.id).toMatchObject({ did: 0 });
      }
      if (p.within && p.marks.length > 1) { run(1); later(p.within + 1); expect(answer(id, `did:${p.marks[1].id}`).toast).toContain('Too slow'); }
      run(whole);
      for (const m of p.marks.slice(0, whole)) if (m.says) expect(seen.words.some((w) => w.includes(m.says!)), `${t.id} ${m.id}`).toBe(true);
    } else if (p.is === 'solve') {
      say(answer(id, `turn:${p.turns.find((x) => x.id !== p.right[0])!.id}`));
      p.right.forEach((r) => say(answer(id, `turn:${r}`)));
    } else if (p.is === 'guess') {
      const right = rightToday(state(), t, p);
      const tell = p.among.find((x) => x.id === right)!.tell;
      if (tell) expect(speak(id).text).toContain(tell);
      // With one try a day the wrong answer ends the day, so it is left out here.
      if (p.tries > 1) say(answer(id, `guess:${p.among.find((x) => x.id !== right)!.id}`));
      say(answer(id, `guess:${right}`));
    } else if (p.is === 'choose') {
      const o = p.options[option % p.options.length];
      const c = say(answer(id, `choose:${o.id}`));
      if (o.says) expect([c.toast, ...(c.page?.text ?? [])].join('\n'), t.id).toContain(o.says);
    } else {
      const c = say(answer(id, `give:${i + 1}:${option % p.gives.length}`));
      expect(state().known.steps[t.id], `${t.id} takes what it asks for: ${c.toast}`).toBeGreaterThanOrEqual(i + 1);
    }
    expect(state().known.steps[t.id], `${t.id} part ${i + 1}`).toBe(Math.max(had, i + 1));
    if (t.parts[i + 1]?.nextDay) nextDay();
  }
  expect(isDone(state(), t), t.id).toBe(true);
  expect(hand(), t.id).toBeNull();
  const end = endOf(state(), t, had < t.parts.length);
  if (end) expect(JSON.stringify([seen.words, seen.pages]), t.id).toContain(JSON.stringify(end).slice(1, -1));
}

/** What it asks to be given, going this way. */
const gifts = (t: Task, way: number): { itemId: string; qty: number }[] => t.parts.flatMap((p) => (p.is === 'give' ? p.gives[way % p.gives.length] : []));

/** What fits: on a page, on a button, on the button of a gift, and across the screen in one go. */
const PAGE = 699, LABEL = 42, GIFT = 90, TOLD = 329;
function fits(text: string, most: number, what: string): void {
  if (text.length > most) expect.fail(`${what} is ${text.length} letters long, and ${most} fit: ${text}`);
}

/** Of the sect it is for, and good enough at the craft. */
function qualify(s: GameState, t: Task): void {
  const { sect, sectRank, craft, mount } = t.when ?? {};
  if (mount) s.beasts.owned.push({ uid: s.beasts.nextUid++, species: Object.values(BEAST_BY_ID).find((b) => b.mount)!.id, xp: 0, bound: 0 });
  if (sect || sectRank) { s.sect.id = (sect ?? SECTS[0].id) as typeof s.sect.id; s.sect.rank = sectRank ?? 0; }
  if (!craft) return;
  s.known.steps[`craft.${craft.is}`] = 1;
  for (const p of PIECES.filter((x) => x.craft === craft.is).slice(0, (craft.rank - 1) * PIECES_A_RANK)) s.known.steps[`made.${p.id}`] = 1;
}

/** Every way through a task, from somebody who may begin it to its end: what it gives is what it says, and every page fits. */
export function playEveryWay(t: Task): void {
  for (let w = 0; w < waysOf(t); w++) {
    const given = gifts(t, w);
    open(t.land, before(t), t.when?.realm, (s) => { qualify(s, t); for (const x of [...given, ...(t.order?.wants ?? [])]) s.bank[x.itemId] = (s.bank[x.itemId] ?? 0) + x.qty; });
    const was = state();
    const seen: Seen = { pages: [], words: [] };
    play(t, w, seen);
    const is = state();
    const gain = gainOf(is, t);
    // What it pays and gives and nothing else, and what is kept is told.
    const { stones = 0, itemId = '' } = { ...t.pay } as { stones?: number; itemId?: string };
    const bank = { ...was.bank };
    for (const x of given) { bank[x.itemId] -= x.qty; if (!bank[x.itemId]) delete bank[x.itemId]; }
    for (const got of [itemId, gain?.item ?? '']) if (got) bank[got] = (bank[got] ?? 0) + 1;
    for (const x of t.order?.wants ?? []) { bank[x.itemId] -= x.qty; if (!bank[x.itemId]) delete bank[x.itemId]; }
    const carried = t.order ? orderPay(orderOf(t)) : 0;
    expect([is.spiritStones, is.bank], t.id).toEqual([was.spiritStones + stones + carried, bank]);
    if (t.owns) expect(t.owns === 'house' ? is.kept.house : is.kept.boat.own, `${t.id} makes it theirs`).toBe(true);
    // Karma moves only for what says that it does, and that way; nobody gets a realm or a stage of it.
    expect(Math.sign(is.player.karma - was.player.karma), `${t.id}: karma`).toBe(Math.sign(gain?.karma ?? 0));
    expect([is.player.realm, is.player.stage]).toEqual([was.player.realm, was.player.stage]);
    if (gain?.art) expect(is.player.learnedTechniques, `${t.id} teaches it`).toContain(gain.art);
    if (gain?.item) expect(JSON.stringify(seen), t.id).toContain(ITEMS[gain.item].name);
    const last = t.parts.findLast((p) => p.is === 'choose');
    const keep = typeof t.keep === 'object' && last?.is === 'choose' ? t.keep[last.options[w % last.options.length].id] : ((t.keep as string | undefined) ?? '');
    expect(keepOf(is, t)).toBe(keep);
    if (keep) expect(JSON.stringify([seen.words, seen.pages])).toContain(JSON.stringify(`You keep it: ${keep}.`).slice(1, -1));
    if (t.again) { nextDay(); expect(ready(t)).toBeTruthy(); } else expect(under(`${t.id}@12`)).toBe('You have done this.');
    for (const p of seen.pages) {
      expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
      fits(p.text.join(''), PAGE, `${t.id}: a page of "${p.title}"`);
      // A give's button names all that is handed over, so it may be longer than a word or two.
      for (const b of p.buttons) fits(b.label, b.id.includes('give:') ? GIFT : LABEL, `${t.id}: a button`);
      expect(JSON.stringify(p)).not.toMatch(/undefined|NaN|—|\p{Extended_Pictographic}/u);
    }
    for (const x of seen.words) fits(x, TOLD, `${t.id}: what is told in one go, with what it gives`);
  }
}
