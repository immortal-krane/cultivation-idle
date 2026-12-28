// What the client is told to draw of the second layer, at an invented place, through the engine's own call.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CROPS } from '../data/farming';
import { MONSTERS } from '../data/combat';
import { BOND_AT, type BeastDef, type CourseHand, type InnDef, type MakerDef, type RoamDef } from '../data/steamWorks';
import { WALK_DAY_SEC } from '../data/time';
import type { GameState } from '../engine/state';
import { growsFor } from '../engine/systems/world/plot';
import { bodyOf, type HandMore, type LandMore } from './clientMore';
import * as steam from './engine';
import { YARD, YARD_ID } from './spots/invented';
import { SPOT_BY_ID } from './spots/run';
import type { Ask, Spot } from './spots/types';
import { TASK_BY_ID, TASKS as SHIPPED } from './tasks/list';
import { faults, HAND_LEAST } from './tasks/run';
import { later, nextDay, open, reopen, setClock, state } from './tasks/playing';
import type { Task } from './tasks/types';
import { addDefs } from './works/defs';

const now = (land = 'redDust') => JSON.parse(steam.changed(land, 12)) as LandMore & { places: { id: string }[] };
const here = () => now().more[YARD_ID];
const change = (f: (s: GameState) => void) => { const s = state(); f(s); reopen(s); };
const hand = () => JSON.parse(steam.inHand()) as HandMore;
const tell = (id: string, b: string) => JSON.parse(steam.answer('task', `${id}@12`, b)) as { toast: string };

const SMITH: MakerDef = { id: `${YARD_ID}.smith`, place: YARD_ID, name: 'The invented forge', says: 'Wood.', done: 'There.', makes: [{ what: 'iron_sword', n: 1, uses: [['spirit_wood', 3]], hours: 6 }] };
const GOAT: BeastDef = { id: `${YARD_ID}.goat`, place: YARD_ID, name: 'Second Uncle', kind: 'an old goat', eats: ['spirit_grass'], says: [{ of: 0, says: 'It chews.' }], does: { feed: 'It eats.' } };
const INN: InnDef<Ask> = { id: 'house', place: '', name: 'An inn', rooms: [{ id: 'low', name: 'Low', says: 'Low.', price: 1 }, { id: 'high', name: 'High', says: 'High.', price: 8 }], book: ['a', 'b', 'c'] };
const CAMP: RoamDef = { id: `${YARD_ID}.camp`, place: YARD_ID, name: 'The camp', days: 2, stops: [{ id: 'ford', near: 'the ford', says: 'At the ford.' }, { id: 'hill', near: 'the hill', says: 'On the hill.' }] };
const run = (word: string, by: 'time' | 'marks'): Task => ({
  id: `${YARD_ID}.${word}`, title: 'The posts', land: 'redDust', again: true, asks: ['Over all of them.'],
  course: by === 'time' ? { by, tiers: [{ name: 'A snail', within: 100 }, { name: 'A hare', within: 10 }] } : { by, tiers: [{ name: 'A snail', marks: 1 }, { name: 'A hare', marks: 3 }] },
  parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], spoilt: { fell: 'Down you come.' } }],
});
const TASKS = [run('dash', 'time'), run('posts', 'marks')];
/** The same by hand: its three marks are three rounds on one spot. */
const byHand = (hand: CourseHand): Task => { const t = run('posts', 'marks'); return { ...t, course: { ...t.course!, hand } }; };
let undo = () => {};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  undo = addDefs({ makers: [SMITH], beasts: [GOAT], inns: [INN], roams: [CAMP] });
  const x: Spot = structuredClone(YARD);
  x.people[0].works = [{ is: 'order', maker: SMITH.id }];
  x.people[0].offers = TASKS.map((t) => t.id);
  x.things[0].works = [{ is: 'grow', as: 'bed' }, { is: 'care', beast: GOAT.id }];
  SPOT_BY_ID.set(x.id, x);
  for (const t of TASKS) TASK_BY_ID.set(t.id, t);
  open('redDust');
});
afterEach(() => {
  undo();
  SPOT_BY_ID.delete(YARD_ID);
  for (const t of TASKS) TASK_BY_ID.delete(t.id);
  vi.useRealTimers();
});

describe('what is drawn of the second layer', () => {
  it('shows a bed of earth by what is sown in it and how far on that is', () => {
    expect(here().plots).toEqual([{ id: 'bed', by: 'stone', look: '', part: 0 }]);
    const crop = CROPS[0], long = growsFor(crop);
    change((s) => { s.time.worldSec += long; s.kept.world.plots.push({ at: `${YARD_ID}.bed`, crop: crop.id, since: s.time.worldSec - long / 2, cared: 0, day: 0 }); });
    const [half] = here().plots;
    expect(half.look).not.toBe('');
    expect(half.part).toBeCloseTo(0.5, 1);
    change((s) => { s.kept.world.plots[0].since = s.time.worldSec - long; });
    expect(here().plots[0].part).toBe(1);
  });

  it('shows a finished order at its maker, and nothing while it is being made', () => {
    change((s) => { s.kept.world.orders.push({ maker: SMITH.id, what: 'iron_sword', n: 1, since: s.time.worldSec, hours: 6, fine: false }); });
    expect(here().orders).toEqual([]);
    change((s) => { s.kept.world.orders[0].since = Math.max(0, s.time.worldSec - 7 * 3600); s.kept.world.orders[0].hours = 1; s.time.worldSec += 7 * 3600; });
    expect(here().orders).toEqual([{ id: 'smith', by: 'keeper', n: 1 }]);
  });

  it('shows only the bed and the bowl of an animal that has not let itself be seen yet', () => {
    const shy: BeastDef = { ...GOAT, id: `${YARD_ID}.shy`, name: 'Nobody', kind: 'a cat, if there were one', unseen: 1 };
    const back = addDefs({ beasts: [shy] });
    try {
      (SPOT_BY_ID.get(YARD_ID)!.things[0].works as unknown[]).push({ is: 'care', beast: shy.id });
      const seen = () => here().beasts.find((b) => b.id === 'shy');
      expect(seen()).toMatchObject({ body: '', stage: 0 });
      change((s) => { s.kept.world.bonds[shy.id] = { p: BOND_AT[0], day: 0, today: 0 }; });
      expect(seen()).toMatchObject({ body: 'snowLeopard', stage: 1 });
    } finally { back(); }
  });

  it('shows a kept animal with a body of the game’s own, or says that there is none', () => {
    expect(here().beasts).toEqual([{ id: 'goat', by: 'stone', name: 'Second Uncle', body: 'stonehornRam', tall: 0.85, stage: 0 }]);
    for (const kind of ['a cat', 'an old dog', 'a water buffalo', 'two geese and a goose', 'a tortoise', 'a white crane']) expect(MONSTERS, kind).toHaveProperty(bodyOf(kind).body);
    expect(bodyOf('a mule')).toEqual({ body: '', tall: 0 });
    expect(bodyOf('a catfish').body).toBe('');
    for (const [kind, body] of [['cliff ape', 'cliffApe'], ['yeti', 'yetiElder'], ['scorpion', 'emberScorpion'], ['a marsh crocodile, as long as your arm', 'blackwaterCrocKing'], ['goats', 'stonehornRam'], ['camel calf', ''], ['shellback', '']]) {
      expect(bodyOf(kind).body, kind).toBe(body);
      if (body) expect(MONSTERS).toHaveProperty(body);
    }
  });

  it('leaves out a place with nothing of it, and another land', () => {
    const x: Spot = structuredClone(YARD);
    SPOT_BY_ID.set(x.id, x);
    expect(now().places.some((p) => p.id === YARD_ID)).toBe(true);
    expect(now().more).not.toHaveProperty(YARD_ID);
    expect(now('willowmere').more).not.toHaveProperty(YARD_ID);
  });

  it('tells of no stop any more once a moving place has come to rest', () => {
    const t = SHIPPED[0], rests = { ...CAMP, id: `${YARD_ID}.hull`, rests: t.id };
    const back = addDefs({ roams: [rests] });
    try {
      expect(now().roams.map((r) => r.id)).toContain(rests.id);
      const s = state(); s.known.steps[t.id] = t.parts.length; reopen(s);
      expect(now().roams.map((r) => r.id)).not.toContain(rests.id);
      expect(now().roams.map((r) => r.id)).toContain(CAMP.id);
    } finally { back(); }
  });
  it('tells which stop a moving place stands at, and when it goes on', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 4; i++) { const r = now().roams.find((q) => q.id === CAMP.id)!; expect(r.place).toBe(YARD_ID); seen.add(r.stop); nextDay(); }
    expect([...seen].sort()).toEqual(['ford', 'hill']);
  });

  it('tells which room is theirs in the inn of a town, for a day and not longer', () => {
    expect(now().stay).toBeNull();
    change((s) => { s.kept.world.stay = { inn: 'redDust:room.redDust.inn.house', room: 'high', until: s.time.worldSec + WALK_DAY_SEC - 10 }; });
    expect(now().stay).toMatchObject({ place: 'redDust:room.redDust.inn', room: 1, of: 2 });
    expect(now('willowmere').stay).toBeNull();
    nextDay();
    expect(now().stay).toBeNull();
  });

  it('says of a course what it goes by, counts it from the first mark, and has their best the next time', () => {
    const [dash, posts] = TASKS;
    tell(dash.id, 'begin');
    expect(hand()).toMatchObject({ course: 'time', gone: -1, best: '' });
    tell(dash.id, 'did:a');
    later(3);
    expect(hand().gone).toBeCloseTo(3, 1);
    tell(dash.id, 'did:b');
    expect(tell(dash.id, 'did:c').toast).toContain('3.0 seconds');
    tell(dash.id, 'begin');
    expect(hand().best).toContain('3.0 seconds');
    tell(posts.id, 'begin');
    expect(hand().course).toBe('marks');
    expect(hand().gone).toBeUndefined();
    tell(posts.id, 'did:a');
    expect(tell(posts.id, 'did:fell').toast).toContain('1 of 3');
    expect(steam.inHand()).toBe('');
  });

  it('tells by which hand a course is done, and of any other that there is none', () => {
    TASK_BY_ID.set(TASKS[1].id, byHand('breath'));
    tell(TASKS[1].id, 'begin');
    expect(hand().hand).toBe('breath');
    tell(TASKS[0].id, 'begin');
    expect(hand().course).toBe('time');
    expect(hand().hand).toBeUndefined();
  });

  it.each(Object.entries(HAND_LEAST))('does not count a round of %s that is quicker than a hand, and takes it when it is not', (way, least) => {
    const t = byHand(way as CourseHand);
    TASK_BY_ID.set(t.id, t);
    tell(t.id, 'begin');
    // All at once, as a program would tell them: not one of them counts, nothing is lost by it, and the round is still open.
    for (const m of ['a', 'b', 'c']) expect(tell(t.id, `did:${m}`).toast).toBe('');
    expect(hand()).toMatchObject({ did: 0, left: ['a'] });
    later(least + 0.1);
    tell(t.id, 'did:a');
    expect(hand().did).toBe(1);
    // The time is counted from the last round, and not from the beginning.
    later(least - 0.2);
    tell(t.id, 'did:b');
    expect(hand().did).toBe(1);
    later(0.3);
    tell(t.id, 'did:b');
    expect(hand().did).toBe(2);
    // A miss is told at any time, and is a result.
    expect(tell(t.id, 'did:fell').toast).toContain('2 of 3');
    expect(steam.inHand()).toBe('');
  });

  it('has one clock for a round by hand: a wait written at a mark is for whoever stands there on foot', () => {
    const t = byHand('breath'), [p] = t.parts;
    if (p.is !== 'marks') throw new Error('it has marks');
    TASK_BY_ID.set(t.id, { ...t, parts: [{ ...p, marks: p.marks.map((m) => ({ ...m, after: 12 })) }] });
    tell(t.id, 'begin');
    later(HAND_LEAST.breath + 0.1);
    tell(t.id, 'did:a');
    expect(hand().did).toBe(1);
  });

  it('leaves a course that is run on foot as quick as they are', () => {
    tell(TASKS[1].id, 'begin');
    for (const m of ['a', 'b']) tell(TASKS[1].id, `did:${m}`);
    expect(hand().did).toBe(2);
  });

  it('finds fault with a hand on a course by time, and with a hand that is none', () => {
    const good = byHand('tap'), timed: Task = { ...TASKS[0], course: { ...TASKS[0].course!, hand: 'tap' } }, odd = byHand('toe' as CourseHand);
    const said = (t: Task) => faults(t, [t]).filter((x) => x.includes('hand'));
    expect(said(good)).toEqual([]);
    expect(said(timed)).toHaveLength(1);
    expect(said(odd)).toHaveLength(1);
  });
});
