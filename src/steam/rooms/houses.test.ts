// The ordinary houses as they are written (uses.ts, drafts/), and as the Steam client would press them: every definition is whole,
// every thing leads to something, every button opens in every land, and no two houses of one trade are the same page. The words are
// drafts and are put into the game here for the test only.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import PLACES from '../../../shared/world/places.json';
import { REGION_MAP_BY_ID } from '../../data/map';
import { SETTLEMENT_BY_REGION } from '../../data/settlements';
import { SKILL_ACTIONS } from '../../data/skills';
import { PIECES } from '../../data/steamCrafts';
import type { Gain } from '../../engine/systems/knownGain';
import { UNLOCKS } from '../../data/unlocks';
import type { RoomCame } from '../doorRoom';
import * as steam from '../engine';
import type { Page } from '../page';
import type { Spot } from '../spots/types';
import { open, setClock } from '../tasks/playing';
import { TASK_BY_ID } from '../tasks/list';
import { loadMore } from '../spots/list';
import { addDefs } from '../works/defs';
import { moreFaults, workFault, type With } from '../works/faults';
import { DEF_LISTS, type More, type MoreWork } from '../works/types';
import { TRADE_KINDS } from './drafts/tradeKinds';
import { DEFS as TRADES } from './drafts/trades';
import { ROOM_DEFS } from './more';
import { CALLED, isIn, kindOf, ROOM_BY_ID } from './run';
import type { Only, RoomAct, RoomThing } from './types';
import { ROOM_KINDS } from './uses';

/** The lands of the Steam world (shared/world/places.json). */
const LANDS = [...new Set(PLACES.places.map((p) => p.id.split(':')[0]))].filter((l) => Object.hasOwn(REGION_MAP_BY_ID, l));
/** The kinds this file's writer answers for: each thing of theirs does something, in every land and under every word. */
const MINE = ['herbs', 'shop', 'stall', 'smithy', 'inn', 'teahouse', 'auction', 'office', 'hall', ...TRADE_KINDS.map((k) => k.id)];
const wordsFor = (kind: string): string[] => [kind, ...CALLED[kind as keyof typeof CALLED]];
const acts = ROOM_KINDS.flatMap((k) => k.things.flatMap((x) => (x.does ?? []).map((act) => ({ k, x, act, at: `${k.id}.${x.id}` }))));
const works = acts.flatMap(({ act, at }) => (act.is === 'use' ? [{ at, work: act.work }] : []));
/** What a book of a house teaches may be a thing that a place teaches too. */
const KNOWN = { ...ROOM_DEFS, topics: [...ROOM_DEFS.topics, ...(await loadMore()).flatMap((f) => f.more.flatMap((m) => m.topics ?? []))] };
const SPOT = { id: '', people: [], things: [] } as unknown as Spot;
const PLACE = { id: '', ...ROOM_DEFS } as unknown as More;

function lookedOver(m: More): string[] {
  const all: string[] = [];
  const x: With = {
    bad: (at, why) => { all.push(`${at}: ${why}`); }, note: () => {},
    // A house belongs to no place, so it asks for nothing that only one place could answer.
    asks: (at, _, list) => { for (const a of list ?? []) for (const key of ['met', 'read', 'standing', 'bond', 'used', 'chose']) if (key in a) all.push(`${at}: a house cannot ask for "${key}"`); },
    task: (id) => TASK_BY_ID.get(id), places: new Set(), events: new Set(), defs: KNOWN,
  };
  moreFaults({ ...m, supplies: [] }, SPOT, x);
  // What is fetched for a house has its limit by the land, so those are looked at as if they stood in one.
  const land = 'azureFoothills:town';
  moreFaults({ id: land, supplies: m.supplies?.map((d) => ({ ...d, place: land })) } as More, SPOT, x);
  for (const d of m.supplies ?? []) if (d.place) all.push(`${d.id}: belongs to a place`);
  for (const { at, work } of works) { const why = workFault(work, SPOT, x); if (why) all.push(`${at}: ${why}`); }
  return all;
}
/** The definition a work leads to. */
const leadsTo = (w: MoreWork): string => ('ladder' in w ? w.ladder : 'maker' in w ? w.maker : 'library' in w ? w.library : 'beast' in w ? w.beast : 'ground' in w ? w.ground : 'eye' in w ? w.eye : 'lender' in w ? w.lender : 'contest' in w ? w.contest : 'line' in w ? w.line : 'inn' in w ? w.inn : 'pool' in w ? w.pool : 'house' in w ? w.house : '');

describe('the definitions of the ordinary houses', () => {
  it('are whole, belong to no one place, and every work of a house leads to one', () => {
    expect(works.length).toBeGreaterThan(60);
    expect(lookedOver(PLACE)).toEqual([]);
    expect(DEF_LISTS.flatMap((k) => (ROOM_DEFS[k] as { id: string }[]).map((d) => d.id)).filter((id, i, all) => all.indexOf(id) !== i)).toEqual([]);
    // The check itself sees what is wrong.
    expect(lookedOver({ ...PLACE, eyes: [{ ...ROOM_DEFS.eyes[0], place: 'x', lots: [] }] }).length).toBeGreaterThan(1);
  });
  it('are written as the rest is: curly marks, no long dashes, nothing left open', () => {
    const all = DEF_LISTS.flatMap((k) => ROOM_DEFS[k] as { id: string }[]).map((d) => [d.id, JSON.stringify(d)] as const);
    expect(all.filter(([, t]) => /—| – |undefined|TODO|\p{Extended_Pictographic}|[A-Za-z]'[A-Za-z]|\\"/u.test(t)).map(([id]) => id)).toEqual([]);
    expect(all.filter(([, t]) => (t.match(/“/g) ?? []).length !== (t.match(/”/g) ?? []).length).map(([id]) => id)).toEqual([]);
  });
  it('are each led to by some thing', () => {
    const used = new Set(works.map((w) => leadsTo(w.work)));
    const idle = (['ladders', 'makers', 'libraries', 'beasts', 'grounds', 'eyes', 'lenders', 'contests', 'inns', 'pools', 'supplies'] as const).flatMap((k) => (ROOM_DEFS[k] as { id: string }[]).map((d) => d.id)).filter((id) => !used.has(id));
    expect(idle).toEqual([]);
  });
  it('give nothing that a second town would give again: no more than a lesson in a profession', () => {
    const gives: [string, Gain | undefined][] = [...(TRADES.eyes ?? []).flatMap((d) => (d.gives ?? []).map((g): [string, Gain | undefined] => [d.id, g])), ...(TRADES.contests ?? []).map((d): [string, Gain | undefined] => [d.id, d.gives])];
    expect(gives.length).toBeGreaterThan(20);
    expect(gives.filter(([, g]) => Object.keys(g ?? {}).join() !== 'skill').map(([id]) => id)).toEqual([]);
  });
  it('make nothing for less than its own craft takes, and only what that craft has', () => {
    type Way = { to: string; n: number; uses: [string, number][] };
    const ways: Way[] = [
      ...Object.values(SKILL_ACTIONS).flatMap((a): Way[] => (a.outputs ?? []).map((o) => ({ to: o.itemId, n: o.qty ?? 1, uses: (a.inputs ?? []).map((i) => [i.itemId, i.qty]) }))),
      ...PIECES.flatMap((p): Way[] => (p.makes ? [{ to: p.makes[0], n: p.makes[1], uses: p.uses ?? [] }] : [])),
    ];
    // Flour is ground by a miller and by nobody's own hands, so no craft has it to measure by. What it costs: src/data/flour.test.ts.
    const cheap = (TRADES.makers ?? []).flatMap((d) => d.makes.filter((m) => m.what !== 'flour' && !ways.some((w) => w.to === m.what && w.uses.length === m.uses.length
      && w.uses.every(([u, qty]) => (m.uses.find(([id]) => id === u)?.[1] ?? 0) * w.n >= qty * m.n))).map((m) => `${d.id} ${m.what}`));
    expect(cheap).toEqual([]);
  });
});

describe('the kinds of house', () => {
  it('are each called by words of their own, and whatever is narrowed is narrowed to a word and a land that there is', () => {
    const all = Object.entries(CALLED).flatMap(([k, words]) => [k, ...words].map((w) => w.toLowerCase()));
    expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([]);
    expect(ROOM_KINDS.map((k) => k.id).sort()).toEqual(Object.keys(CALLED).sort());
    for (const k of ROOM_KINDS) {
      const narrowed: Only[] = k.things.flatMap((x) => [x, ...x.says, ...(x.does ?? [])]);
      for (const o of narrowed) {
        for (const w of o.uses ?? []) expect(kindOf(w), `${k.id}: ${w}`).toBe(k.id);
        for (const l of o.lands ?? []) expect(LANDS, k.id).toContain(l);
      }
    }
  });
  it('open no page of the town that takes money before it has been seen', () => {
    for (const { act, at } of acts) if ('opens' in act && act.opens) expect(act.opens, at).toMatch(/^(buy:[A-Z][a-z ]+:0|sell(:[A-Z][a-z ]+:0)?|ask(:of:\{land\}:(herb|ore|wood|fish|beast|other|place):0)?|listen|home|gone|name|give|tallies|watch>)$/);
  });
});

describe('every thing in every house', () => {
  let undo = () => {};
  const speak = (id: string) => JSON.parse(steam.speak('room', id)) as RoomCame;
  const answer = (id: string, b: string) => JSON.parse(steam.answer('room', id, b)) as RoomCame;
  const did = (c: RoomCame) => !!c.page || !!c.toast || !!c.bench || !!c.goes || !!c.sits || c.wakes !== undefined;
  const rich = (land: string) => open(land, [], 6, (s) => { s.spiritStones = 1e6; s.player.karma = -20; s.tutorial.announced = UNLOCKS.map((u) => u.key); });
  /** `own`: a page of the house's own. The town's pages and the books are longer, and have tests of their own. */
  function fits(p: Page | null, at: string, own = false): void {
    if (!p) return;
    expect(p.title, at).not.toBe('');
    expect(p.buttons.filter((b) => !b.label), at).toEqual([]);
    expect(JSON.stringify(p), at).not.toMatch(/undefined|NaN|Infinity/);
    if (!own) return;
    expect(p.buttons.length, at).toBeLessThanOrEqual(8);
    expect(p.text.length, at).toBeLessThanOrEqual(4);
    expect(p.buttons.filter((b) => b.label.length > 42).map((b) => b.label), at).toEqual([]);
    expect(new Set(p.buttons.map((b) => b.label)).size, `${at}: ${p.buttons.map((b) => b.label).join(' | ')}`).toBe(p.buttons.length);
  }
  beforeAll(() => { undo = addDefs(ROOM_DEFS); for (const k of ROOM_KINDS) ROOM_BY_ID.set(k.id, k); });
  afterAll(() => { undo(); for (const k of ROOM_KINDS) ROOM_BY_ID.delete(k.id); vi.useRealTimers(); });
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
  const there = (kind: string, land: string): { use: string; x: RoomThing }[] => wordsFor(kind).flatMap((use) => ROOM_BY_ID.get(kind)!.things.filter((x) => isIn({ land, use }, x)).map((x) => ({ use, x })));

  it.each(LANDS)('%s: opens, and every button of it leads to a page, a word or the client', (land) => {
    rich(land);
    const idle: string[] = [], seen = new Set<string>();
    let pressed = 0;
    for (const k of ROOM_KINDS) for (const { use, x } of there(k.id, land)) {
      const id = `${land}/town/${use}/${x.id}@12#3`, page = speak(id).page!;
      fits(page, id, true);
      const isUse = (b: string) => x.does?.[Number(b.split(':')[1])]?.is === 'use';
      if (!page.buttons.length && MINE.includes(k.id)) idle.push(id);
      for (const b of page.buttons) {
        // The same button of the same thing is pressed once, whatever the house is called.
        if (seen.has(`${k.id}.${x.id}.${b.id}`)) continue;
        seen.add(`${k.id}.${x.id}.${b.id}`);
        const c = answer(id, b.id);
        expect(did(c), `${id}: ${b.label}`).toBe(true);
        fits(c.page, `${id}: ${b.label}`, isUse(b.id));
        if (b.can) expect(JSON.stringify(c.page?.buttons) !== JSON.stringify(page.buttons) || !!c.toast || !!c.goes || !!c.sits || !!c.bench, `${id}: ${b.label} leads back to itself`).toBe(true);
        pressed++;
      }
    }
    expect(idle).toEqual([]);
    expect(pressed).toBeGreaterThan(100);
  }, 60_000);

  it('goes one page further without a throw, and always has a way back', () => {
    rich('azureFoothills');
    for (const k of ROOM_KINDS) for (const x of k.things.filter((y) => isIn({ land: 'azureFoothills', use: k.id }, y))) {
      const id = `azureFoothills/town/${k.id}/${x.id}@12#3`;
      for (const b of speak(id).page!.buttons.filter((y) => y.can)) {
        const page = answer(id, b.id).page;
        if (!page || page.title === x.name) continue;
        expect(page.buttons.at(-1), `${id}: ${b.label}`).toMatchObject({ id: 'home', label: 'Back' });
        for (const y of page.buttons) { const c = answer(id, y.id); expect(did(c), `${id}: ${b.label}, ${y.label}`).toBe(true); fits(c.page, `${id}: ${b.label}, ${y.label}`, x.does?.[Number(b.id.slice(3))]?.is === 'use'); }
      }
    }
  }, 120_000);

  it('has goods on every table it says it has, in every town', () => {
    const empty: string[] = [];
    let tables = 0;
    for (const land of LANDS.filter((l) => SETTLEMENT_BY_REGION[l]?.venues.includes('market'))) {
      rich(land);
      for (const k of ROOM_KINDS) for (const { use, x } of there(k.id, land)) (x.does ?? []).forEach((act: RoomAct, i) => {
        if (!('opens' in act) || !act.opens?.startsWith('buy:') || !isIn({ land, use }, act)) return;
        const page = answer(`${land}/town/${use}/${x.id}@12#3`, `do:${i}`).page!;
        tables++;
        if (!page.buttons.some((b) => /^do:\d+>\w+:.*[a-z]/.test(b.id) && !/>(buy|sell)(:[^>]*:\d+)?$/.test(b.id))) empty.push(`${land} ${k.id}.${x.id} ${act.opens}`);
      });
    }
    expect(tables).toBeGreaterThan(100);
    expect([...new Set(empty)]).toEqual([]);
  }, 120_000);

  it('is not the same in two houses of one trade', () => {
    rich('azureFoothills');
    const labels = (use: string, thing: string, land = 'azureFoothills') => speak(`${land}/town/${use}/${thing}@12#3`).page!.buttons.map((b) => b.label);
    for (const [a, b, thing] of [['cloth', 'pottery', 'counter'], ['cloth', 'mixed', 'shelf'], ['stallFish', 'stallTea', 'goods'], ['stallTalismans', 'stallWeapons', 'counter'], ['forge', 'dyer', 'counter'], ['pawnshop', 'antiqueShop', 'counter']]) expect(labels(a, thing), `${a} and ${b}`).not.toEqual(labels(b, thing));
    const rooms = (land: string) => { rich(land); const id = `${land}/town/inn/bed@12#3`; return answer(id, speak(id).page!.buttons.find((b) => b.label === 'Ask about a room')!.id).page!.title; };
    expect(['azureFoothills', 'frostpeak', 'thousandIsles', 'mirageSands'].map(rooms)).toEqual(['The rooms', 'The rooms round the stove', 'The rooms over the water', 'The rooms round the yard']);
  });
});
