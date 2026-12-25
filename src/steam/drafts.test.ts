// The drafts of what is done at the new places (tasks/drafts.ts): every one can be begun, spoilt, chosen every way and finished
// through the engine's real way in; and none of it is in the game before the owner has read it and said yes.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ITEMS } from '../data/items';
import { Game } from '../engine/game';
import { fairPay, payWords, type WorkPay } from '../engine/systems/knownGive';
import { endLife, rebirthState } from '../engine/systems/legacy';
import { landKillWorth } from '../engine/systems/wilds';
import * as steam from './engine';
import type { Came } from './page';
import { LIVING } from './living/list';
import { APPROVED, loadMore } from './spots/list';
import { DRAFTS } from './tasks/drafts';
import { TASK_BY_ID, TASKS } from './tasks/list';
import { answer, at, before, later, nextDay, open, play, playEveryWay, reopen, setClock, state, under } from './tasks/playing';
import { faults, keepOf } from './tasks/run';
import type { Task } from './tasks/types';

const LATER = new Set([...(await loadMore()).flatMap((f) => f.more.flatMap((m) => m.tasks ?? [])), ...LIVING.events.flatMap((e) => e.tasks ?? [])].map((t) => t.id));
interface Place { id: string; land: string; realm: number; do: { service: string; kind?: string }[] }
const PLACES = (JSON.parse(readFileSync('shared/world/places.json', 'utf8')) as { places: Place[] }).places.filter((p) => ['azureFoothills', 'willowmere'].includes(p.land));
/** Its words: "Qi Refining; Body Tempering if done quietly". What is written for it is the quiet way. */
const QUIETLY = 'willowmere:thornappleHideout';
const placeOf = (t: Task) => PLACES.find((p) => p.id === t.id.slice(0, t.id.lastIndexOf('.')));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of DRAFTS) TASK_BY_ID.set(t.id, t);
});
afterEach(() => { for (const t of DRAFTS) TASK_BY_ID.delete(t.id); vi.useRealTimers(); });

describe('the drafts for two lands', () => {
  it.each(DRAFTS.map((t) => [t.id, t] as const))('%s can be done from start to end, every way', (_, t) => playEveryWay(t));

  it('pay once a day at most, whatever is pressed, and never twice for what is done once', () => {
    for (const t of DRAFTS.filter((x) => x.pay)) {
      open(t.land, before(t));
      const holds = () => { const s = state(); return JSON.stringify([s.spiritStones, s.bank]); };
      play(t, 0, { pages: [], words: [] });
      const paid = holds();
      for (let h = 0; h < 24; h++) for (const b of ['begin', ...t.parts.flatMap((p) => (p.is === 'marks' ? p.marks.map((m) => `did:${m.id}`) : p.is === 'choose' ? p.options.map((o) => `choose:${o.id}`) : []))]) answer(`${t.id}@${h}`, b);
      expect(holds(), t.id).toBe(paid);
      // Saved and opened again on the same day, and somebody who takes it up by hand in the save.
      const s = state(); s.known.doing = { id: t.id, part: t.parts.length - 1, marks: [], since: 0 }; reopen(s);
      const p = t.parts.at(-1)!;
      later(3600);
      if (p.is === 'marks') p.marks.forEach((m) => answer(at(t, m, `${t.id}@12`), `did:${m.id}`));
      if (p.is === 'choose') answer(t.id, `choose:${p.options[0].id}`);
      expect(holds(), t.id).toBe(paid);
      if (!t.again) continue;
      answer(t.id, 'down');
      nextDay();
      play(t, 0, { pages: [], words: [] });
      expect(holds(), t.id).not.toBe(paid);
      expect(state().known.steps[t.id]).toBe(t.parts.length);
    }
  });

  it('a whole day of all the work in a land is worth less than a dozen kills there', () => {
    const worth = (t: Task) => (t.pay ? ('stones' in t.pay ? t.pay.stones : ITEMS[t.pay.itemId].sellPrice) : 0);
    for (const land of ['azureFoothills', 'willowmere']) {
      // Once each, for a draft with a yes is among TASKS as well. The second layer and the days are weighed with everything else in checks/economy.test.ts.
      const work = [...new Map([...TASKS, ...DRAFTS].map((t) => [t.id, t])).values()].filter((t) => t.land === land && t.again && !LATER.has(t.id));
      expect(work.reduce((n, t) => n + worth(t), 0), land).toBeLessThan(12 * landKillWorth(land) + 1);
      for (const t of work) expect(worth(t), t.id).toBeLessThanOrEqual(3 * landKillWorth(land));
    }
    for (const bad of [{ stones: 0 }, { stones: 21 }, { stones: 1.5 }, { stones: NaN }, { stones: -5 }, { itemId: 'sunfire_honey' }, { itemId: 'constructor' }, { itemId: 'nothing' }, { stones: 5, itemId: 'spirit_grass' }]) expect(fairPay(bad as WorkPay), JSON.stringify(bad)).toBe(false);
  });

  it('what was kept is on their own page, a page at a time, and goes with them into the next life', () => {
    open('willowmere');
    const kept = DRAFTS.filter((t) => t.keep);
    const s = state();
    s.tutorial.announced = [...s.tutorial.announced, 'overview'];
    for (const t of kept) { s.known.steps[t.id] = t.parts.length; if (typeof t.keep === 'object') s.known.chose[`${t.id}.${t.parts.length - 1}`] = Object.keys(t.keep)[1]; }
    reopen(s);
    const deeds = (b: string) => (JSON.parse(steam.answer('self', 'deeds', b)) as Came).page!;
    const row = deeds('home').buttons.find((b) => b.id === 'kept:0')!;
    expect(row.label).toBe(`What you have kept (${kept.length})`);
    // Each of them has a page of its own, with what it came from.
    const pages = [0, 1, 2, 3].map((n) => deeds(`kept:${n}`)).slice(0, Math.ceil(kept.length / 5));
    const rows = pages.flatMap((p) => p.buttons.filter((b) => b.id.startsWith('keep:')));
    expect(rows.map((b) => b.id.slice('keep:'.length)).sort()).toEqual(kept.map((t) => t.id).sort());
    expect(rows.map((b) => b.label)).toContain('A blue bowl with somebody’s thumbprint');
    for (const b of rows) expect(deeds(b.id).text[0]).toContain(kept.find((t) => b.id.endsWith(t.id))!.title);
    for (const b of ['kept:-1', 'kept:x', 'kept']) expect(deeds(b).buttons.some((x) => x.id.startsWith('keep:')) || b === 'kept').toBe(true);
    const g = new Game(state(), 'drafts-test');
    endLife(g, 'oldAge');
    const next = rebirthState(g.state)!;
    g.dispose();
    for (const t of kept) expect(keepOf(next, t), t.id).toBe(keepOf(state(), t));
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
    expect(wants.filter((id) => ![...DRAFTS, ...TASKS].some((t) => placeOf(t)?.id === id))).toEqual([]);
    expect(new Set(DRAFTS.map((t) => t.title)).size).toBe(DRAFTS.length);
  });

  it('stand in the page the owner reads, word for word', () => {
    const page = readFileSync('docs/world-plan/TWO-LANDS-TO-READ.md', 'utf8');
    const words = (x: unknown): string[] => (Array.isArray(x) ? x.flatMap(words) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => (typeof v === 'string' ? (['title', 'says', 'end', 'tell', 'wrong'].includes(k) ? [v] : []) : k === 'spoilt' ? Object.values(v as object) : words(v))) : typeof x === 'string' && x.includes(' ') ? [x] : []);
    const all = DRAFTS.flatMap(words);
    expect(all.length).toBeGreaterThan(250);
    for (const x of all) expect(page, x).toContain(x);
    for (const t of DRAFTS) {
      if (t.pay) expect(page, t.id).toContain(`*Gives:* ${payWords(t.pay)}`);
      for (const k of typeof t.keep === 'object' ? Object.values(t.keep) : [t.keep ?? '']) expect(page, t.id).toContain(k);
    }
  });

  it('are in the game only at a place the owner has said yes to (spots/gate.test.ts holds the whole engine to that)', () => {
    const inGame = TASKS.filter((t) => DRAFTS.some((d) => d.id === t.id)).map((t) => t.id);
    expect(inGame.sort()).toEqual(DRAFTS.filter((d) => APPROVED.includes(placeOf(d)?.id ?? '')).map((d) => d.id).sort());
  });
});
