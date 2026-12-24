import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WALK_DAY_SEC } from '../../data/time';
import { deserialize, serialize } from '../save';
import { createInitialState, SAVE_VERSION, type GameState } from '../state';
import { hasRead, KNOWN_MOST, noteMet, noteRead, PEOPLE_MOST, stepOf, takeStep, timesMet } from './known';
import { giveBlocker, type Given } from './knownGive';
import { endLife, rebirthState } from './legacy';
import { STARTER_MANUALS } from '../../data/manuals';
import { Game } from '../game';

const fresh = () => createInitialState(1, 0);
/** A save as it was before this store: the version before, and no trace of it. */
const before = (raw: Record<string, unknown>) => { const old = { ...raw, version: 170 } as Record<string, unknown>; delete old.known; delete old.sum; delete old.csum; return JSON.stringify(old); };

describe('what is remembered of the world', () => {
  it('counts a book once, and a person once a day of the calendar', () => {
    const s = fresh();
    expect([noteRead(s, 'herbsAzure'), noteRead(s, 'herbsAzure')]).toEqual([true, false]);
    expect(hasRead(s, 'herbsAzure')).toBe(true);
    expect([timesMet(s, 'cloudrest:herbs1'), noteMet(s, 'cloudrest:herbs1'), noteMet(s, 'cloudrest:herbs1')]).toEqual([0, true, false]);
    s.time.worldSec += WALK_DAY_SEC;
    expect(noteMet(s, 'cloudrest:herbs1')).toBe(true);
    expect(timesMet(s, 'cloudrest:herbs1')).toBe(2);
  });

  it('takes the steps of a place in order, each once', () => {
    const s = fresh();
    expect(takeStep(s, 'soulValley:drownedStair', 2)).toBe(false);
    expect(takeStep(s, 'soulValley:drownedStair', 1)).toBe(true);
    expect(takeStep(s, 'soulValley:drownedStair', 1)).toBe(false);
    expect(takeStep(s, 'soulValley:drownedStair', 2)).toBe(true);
    expect(stepOf(s, 'soulValley:drownedStair')).toBe(2);
    for (const bad of [Number.NaN, 0, -1, 3.5, Infinity]) expect(takeStep(s, 'soulValley:drownedStair', bad)).toBe(false);
  });

  it('fits in a save with every list full of long names, and lets go of what only said "today"', () => {
    const s = fresh();
    const id = (i: number) => `willowmere:laneOfTheGoosePotters.thing${i}`;
    s.known.read = Array.from({ length: KNOWN_MOST }, (_, i) => id(i));
    s.known.people = Object.fromEntries(Array.from({ length: PEOPLE_MOST }, (_, i) => [id(i), { met: 12, day: 4321 }]));
    s.known.steps = Object.fromEntries(s.known.read.map((x) => [x, 3]));
    s.known.chose = Object.fromEntries(s.known.read.map((x) => [x, 'hers']));
    expect(JSON.stringify(s.known).length).toBeLessThan(1_300_000);
    expect(Object.keys(deserialize(serialize(s)).known.people)).toHaveLength(PEOPLE_MOST);
    s.known.people = {};
    noteMet(s, 'heron.jars.paid'); noteMet(s, 'raw.blueClay'); noteMet(s, 'oldYu');
    expect(Object.keys(deserialize(serialize(s)).known.people)).toHaveLength(3);
    s.time.worldSec += WALK_DAY_SEC;
    expect(Object.keys(deserialize(serialize(s)).known.people)).toEqual(['oldYu']);
  });

  it('refuses names that are not ids, and never holds more than its most', () => {
    const s = fresh();
    for (const bad of ['', '__proto__', 'constructor', 'a b', '<b>', 'x'.repeat(61), '9lives']) {
      expect(noteRead(s, bad) || noteMet(s, bad) || takeStep(s, bad, 1), bad).toBe(false);
      expect([timesMet(s, bad), stepOf(s, bad)], bad).toEqual([0, 0]);
    }
    for (let i = 0; i < KNOWN_MOST + 5; i++) noteRead(s, `b${i}`);
    expect(s.known.read).toHaveLength(KNOWN_MOST);
  });

  it('is kept by the save and by the game’s own calls', () => {
    const g = new Game(fresh(), 'known-test');
    expect([g.rememberBook('herbsAzure'), g.rememberPerson('cloudrest:herbs1'), g.rememberStep('soulValley:drownedStair', 1)]).toEqual([true, true, true]);
    expect(g.rememberBook('herbsAzure')).toBe(false);
    expect(deserialize(serialize(g.state)).known).toEqual(g.state.known);
    g.dispose();
  });

  it('starts empty for a save from before it, and changes nothing else in that save', () => {
    const now = fresh();
    const { known, version, ...rest } = deserialize(before(JSON.parse(JSON.stringify(now)))) as GameState;
    expect([known, version]).toEqual([{ read: [], people: {}, steps: {}, chose: {}, doing: null }, SAVE_VERSION]);
    const { known: _k, version: _v, ...was } = deserialize(serialize(now));
    expect(rest).toEqual(was);
  });

  it.skipIf(!existsSync('e2e/.shot-save.json'))('a long-played save comes over whole', () => {
    const raw = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8')) as Record<string, unknown>;
    const s = deserialize(before(raw));
    expect(s.known).toEqual({ read: [], people: {}, steps: {}, chose: {}, doing: null });
    expect(s.player.name).toBe((raw.player as { name: string }).name);
    expect(s.bank).toEqual(raw.bank);
    expect(deserialize(serialize(s)).known).toEqual(s.known);
  });

  it('mends a store that came damaged from outside', () => {
    const raw = JSON.parse(serialize(fresh())) as Record<string, unknown>;
    delete raw.sum;
    raw.known = { read: ['good', 'good', 5, null, 'a b', '__proto__'], people: { ann: { met: 2.7, day: -4 }, bob: null, cy: { met: 'x', day: 1 }, 'a b': { met: 1, day: 1 } }, steps: { a: 2, b: 1e9, c: -1, d: null }, chose: { a: 'his', b: 3, 'a b': 'x', c: '<b>' }, doing: { id: 'load', part: 2.5, marks: ['gate', 4, 'a b'], since: 'x' } };
    expect(deserialize(JSON.stringify(raw)).known).toEqual({ read: ['good'], people: { ann: { met: 2, day: 0 } }, steps: { a: 2, b: 99 }, chose: { a: 'his' }, doing: { id: 'load', part: 2, marks: ['gate'], since: 0 } });
    for (const doing of ['x', 5, {}, { id: '__proto__', marks: [] }, { id: 'load' }]) {
      raw.known = { read: [], people: {}, steps: {}, chose: {}, doing };
      expect(deserialize(JSON.stringify(raw)).known.doing).toBeNull();
    }
    raw.known = { read: null, people: [], steps: 'x' };
    expect(deserialize(JSON.stringify(raw)).known).toEqual({ read: [], people: {}, steps: {}, chose: {}, doing: null });
  });

  it('a next life keeps books and places, and the people meet a stranger', () => {
    const g = new Game(fresh(), 'known-test');
    g.createCharacter({ name: 'Wei', gender: 'female', root: { grade: 'triple', elements: ['wood', 'fire', 'earth'] }, physique: 'mortal', luck: 50, manual: STARTER_MANUALS[0], path: 'jian', race: 'human' } as unknown as Parameters<Game['createCharacter']>[0]);
    noteRead(g.state, 'herbsAzure'); noteMet(g.state, 'cloudrest:herbs1'); takeStep(g.state, 'soulValley:drownedStair', 1);
    expect([g.rememberChoice('water', 'his'), g.rememberChoice('water', 'hers'), g.rememberChoice('a b', 'his')]).toEqual([true, false, false]);
    expect([g.setDoing({ id: 'load', part: 0, marks: ['gate'], since: 5 }), g.setDoing({ id: 'load', part: -1, marks: [], since: 5 }), g.setDoing({ id: 'load', part: 0, marks: ['a b'], since: 5 }), g.setDoing({ id: 'load', part: 0, marks: [], since: NaN })]).toEqual([true, false, false, false]);
    expect(deserialize(serialize(g.state)).known.doing).toEqual({ id: 'load', part: 0, marks: ['gate'], since: 5 });
    endLife(g, 'oldAge');
    const next = rebirthState(g.state)!;
    expect(next.known).toEqual({ read: ['herbsAzure'], people: {}, steps: { 'soulValley:drownedStair': 1 }, chose: { water: 'his' }, doing: null });
    next.known.read.push('other');
    expect(g.state.known.read).toEqual(['herbsAzure']);
    g.dispose();
  });
});

describe('what is given for a step at a place', () => {
  const PLACE = 'lamp.errand.wicks';
  const withBank = (bank: Record<string, number>) => {
    const g = new Game(fresh(), 'known-give-test');
    g.state.bank = { ...bank };
    return g;
  };
  /** Everything but the items, the step and the Chronicle: what a gift must never touch. */
  const rest = (s: GameState) => {
    const { bank: _b, known: _k, log: _l, ...other } = JSON.parse(serialize(s)) as Record<string, unknown>;
    for (const k of ['sum', 'csum', 'lastUpdate', 'savedAt', 'rev', 'nextLogId', 'logId']) delete other[k];
    return other;
  };

  it('takes all of it and the step in one go, once, and gives nothing for it', () => {
    const g = withBank({ spirit_thread: 9, purple_bamboo: 2 });
    const was = rest(g.state);
    const items: Given[] = [{ itemId: 'spirit_thread', qty: 4 }, { itemId: 'purple_bamboo', qty: 2 }];
    expect(g.giveForStep(PLACE, 1, items)).toBe(true);
    expect(g.state.bank).toEqual({ spirit_thread: 5 });
    expect(stepOf(g.state, PLACE)).toBe(1);
    expect(g.giveForStep(PLACE, 1, [{ itemId: 'spirit_thread', qty: 4 }])).toBe(false);
    expect(g.state.bank).toEqual({ spirit_thread: 5 });
    expect(rest(g.state)).toEqual(was);
    expect(deserialize(serialize(g.state)).known.steps).toEqual({ [PLACE]: 1 });
    g.dispose();
  });

  it('takes nothing when one thing is short, locked or no thing at all', () => {
    const g = withBank({ spirit_thread: 9, purple_bamboo: 1 });
    const no = (items: Given[], step = 1, place = PLACE) => {
      const bank = { ...g.state.bank };
      expect(g.giveForStep(place, step, items), JSON.stringify([place, step, items])).toBe(false);
      expect([g.state.bank, g.state.known.steps, g.state.known.people]).toEqual([bank, {}, {}]);
    };
    no([{ itemId: 'spirit_thread', qty: 4 }, { itemId: 'purple_bamboo', qty: 2 }]);
    expect(giveBlocker(g.state, PLACE, 1, [{ itemId: 'purple_bamboo', qty: 2 }])).toBe('You hold 1 of 2 Purple Bamboo.');
    for (const qty of [0, -3, 1.5, Number.NaN, Infinity]) no([{ itemId: 'spirit_thread', qty }]);
    for (const itemId of ['constructor', '__proto__', 'no_such_thing', '']) no([{ itemId, qty: 1 }]);
    no([]);
    // The same thing asked for twice over cannot be paid with one stack.
    no([{ itemId: 'spirit_thread', qty: 5 }, { itemId: 'spirit_thread', qty: 5 }]);
    for (const step of [0, 2, -1, Number.NaN]) no([{ itemId: 'spirit_thread', qty: 1 }], step);
    for (const place of ['', 'a b', '__proto__', 'constructor']) no([{ itemId: 'spirit_thread', qty: 1 }], 1, place);
    g.toggleLock('spirit_thread');
    expect(giveBlocker(g.state, PLACE, 1, [{ itemId: 'spirit_thread', qty: 1 }])).toContain('locked');
    no([{ itemId: 'spirit_thread', qty: 1 }]);
    g.dispose();
  });

  it('takes any grade, the plainest first, and never the copy a natal bond lives in', () => {
    const g = withBank({ minor_healing_pill_high: 2, minor_healing_pill_low: 1, iron_sword: 1 });
    expect(g.giveForStep(PLACE, 1, [{ itemId: 'minor_healing_pill', qty: 2 }])).toBe(true);
    expect(g.state.bank).toEqual({ minor_healing_pill_high: 1, iron_sword: 1 });
    g.state.natal = { ...g.state.natal, itemId: 'iron_sword' };
    expect(g.giveForStep(PLACE, 2, [{ itemId: 'iron_sword', qty: 1 }])).toBe(false);
    expect(g.state.bank.iron_sword).toBe(1);
    g.state.bank.iron_sword = 2;
    expect(g.giveForStep(PLACE, 2, [{ itemId: 'iron_sword', qty: 1 }])).toBe(true);
    expect(g.state.bank.iron_sword).toBe(1);
    g.dispose();
  });

  it('once a day, when asked for so, by the game’s own calendar', () => {
    const g = withBank({ lotus_root_congee: 5 });
    const bowl = (step: number) => g.giveForStep('lamp.errand.bowls', step, [{ itemId: 'lotus_root_congee', qty: 1 }], true);
    expect([bowl(1), bowl(2), bowl(2)]).toEqual([true, false, false]);
    expect(g.state.bank.lotus_root_congee).toBe(4);
    g.state.time.worldSec += WALK_DAY_SEC;
    expect([bowl(2), bowl(3)]).toEqual([true, false]);
    expect([g.state.bank.lotus_root_congee, stepOf(g.state, 'lamp.errand.bowls')]).toEqual([3, 2]);
    g.dispose();
  });
});
