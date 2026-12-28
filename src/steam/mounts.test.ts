// What is offered to riders, and what is said while a secret realm is open: the two conditions a place may ask that come and go.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BEAST_BY_ID } from '../data/beasts';
import { SECRET_REALMS } from '../data/secretRealms';
import { realmSchedule } from '../engine/systems/secretRealm';
import { hasMount } from './mounts';
import { YARD } from './spots/invented';
import { has } from './spots/run';
import { open, playEveryWay, setClock, state } from './tasks/playing';
import { TASK_BY_ID } from './tasks/list';
import { whyNot } from './tasks/run';
import type { Task } from './tasks/types';

const all = Object.values(BEAST_BY_ID), big = all.find((b) => b.mount)!, small = all.find((b) => !b.mount)!;
const own = (...species: string[]) => { open('redDust', [], 4, (s) => { s.beasts.owned = species.map((x, i) => ({ uid: i + 1, species: x, xp: 0, bound: 0 })); }); return state(); };
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
afterEach(() => { vi.useRealTimers(); });

describe('a beast that carries them', () => {
  it('is one of their own that is big enough', () => {
    expect([own(), own(small.id), own('gone'), own(small.id, big.id)].map((s) => [hasMount(s), has(s, YARD, { mount: true })])).toEqual([[false, false], [false, false], [false, false], [true, true]]);
  });
  it('opens a task to riders only, and says so to the others', () => {
    const night: Task = { id: 'trial.night', title: 'A night in the stable', land: 'redDust', when: { mount: true }, asks: ['Stay.'], parts: [{ is: 'marks', marks: [{ id: 'a' }] }] };
    TASK_BY_ID.set(night.id, night);
    expect(whyNot(own(small.id), night, 12, (id) => TASK_BY_ID.get(id))).toBe('This is for somebody with a beast that carries them.');
    expect(whyNot(own(big.id), night, 12, (id) => TASK_BY_ID.get(id))).toBe('');
    playEveryWay(night);
    TASK_BY_ID.delete(night.id);
  });
});
describe('a secret realm that lets people in', () => {
  it('is open exactly in its hours by the real clock', () => {
    const s = own(), def = SECRET_REALMS[0], { opensAt, closesAt } = realmSchedule(def, Date.now() + def.periodHours * 3_600_000);
    const at = (ms: number) => { vi.setSystemTime(ms); return has(s, YARD, { open: def.id }); };
    expect([at(opensAt - 1000), at(opensAt), at(closesAt - 1000), at(closesAt)]).toEqual([false, true, true, false]);
    expect(has(s, YARD, { open: 'nothing' })).toBe(false);
  });
});
