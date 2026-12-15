import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { Game } from '../engine/game';
import { cloudSum, upgradeRaw } from '../engine/save';

// The Steam client's way into the engine, played as the client plays it: text in, text out.
// Run in the packed script with no page around it by unity/tools/engine-check.mjs, and in the packaged
// game by unity/tools/save-check.py.

const START = Date.parse('2026-12-15T10:00:00Z');
interface View {
  created: boolean;
  doing: string;
  cultivating: boolean;
  gathering: boolean;
  cycles: number;
  herbs: { open: boolean; needs: string; level: number };
  ring: { name: string; have: number }[];
  away: { time: string; counted: string } | null;
}
const view = () => JSON.parse(steam.view()) as View;
const pass = (sec: number) => {
  for (let i = 0; i < sec; i++) {
    vi.setSystemTime(Date.now() + 1000);
    steam.tick();
  }
};
const settle = () => {
  while (steam.catchUp(1000) < 1);
};

function newCultivator() {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  return steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
}

describe('the Steam client and the engine', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
  });
  afterEach(() => vi.useRealTimers());

  it('a new cultivator turns three cycles, then herbs open, and gathering fills the ring', () => {
    expect(newCultivator()).toBe('');
    steam.gather();
    expect(view().gathering, 'not before it opens').toBe(false);
    steam.cultivate();
    expect(view()).toMatchObject({ cultivating: true, herbs: { open: false } });
    pass(20);
    expect(view().cycles).toBeGreaterThanOrEqual(3);
    expect(view().herbs.open).toBe(true);
    steam.gather();
    pass(30);
    expect(view()).toMatchObject({ gathering: true, cultivating: false });
    expect(view().ring[0]).toMatchObject({ name: 'Spirit Grass' });
    expect(view().ring[0].have).toBeGreaterThan(5);
  });

  it('closing and coming back goes on with the same work, at most a day of it', () => {
    newCultivator();
    steam.cultivate();
    pass(20);
    steam.gather();
    pass(5);
    const row = steam.row(JSON.stringify({ place: { spot: 'teahouse' } }));
    const before = view().ring[0].have;
    vi.setSystemTime(Date.now() + 60 * 3_600_000);
    expect(steam.open(row)).toBe(86_400);
    settle();
    expect(view()).toMatchObject({ gathering: true, away: { time: '2 days 12 h', counted: '24 h' } });
    expect(view().ring[0].have).toBeGreaterThan(before + 20_000);
    steam.dismissAway();
    expect(view().away).toBeNull();
  }, 60_000); // a whole day is really played through: about six seconds here

  it('what it saves is a save the website opens, unedited, with the place kept', () => {
    newCultivator();
    steam.row(JSON.stringify({ place: { spot: 'teahouse' }, found: ['a'] }));
    const data = JSON.parse(steam.row('')) as Record<string, unknown>;
    const { csum, ...rest } = data;
    expect(csum).toBe(cloudSum(rest));
    expect(data.steam).toEqual({ place: { spot: 'teahouse' }, found: ['a'] });
    const state = upgradeRaw(JSON.parse(JSON.stringify(data)), 'cloud');
    expect(state.edited).toBeUndefined();
    expect(Game.fromState(state, 'web', Date.now()).state.player.name).toBe('Wei Lan');
  });

  it('the tests of the root run out, and closing the game does not give them back', () => {
    steam.beginBirth('');
    for (let i = 0; i < 9; i++) steam.testAgain();
    const kept = steam.birthKept();
    const shown = steam.birthView();
    expect(JSON.parse(shown)).toMatchObject({ tests: 0 });
    steam.beginBirth(kept);
    expect(steam.birthView()).toBe(shown);
    expect(steam.createCultivator(JSON.stringify({ name: ' ' }))).toBe('a name, who you are, a manual and a martial path');
    expect(view().created).toBe(false);
  });

  it('an older save goes through the website\'s own migrations', () => {
    const { data } = JSON.parse(readFileSync(join('shared', 'fixtures', 'older-save-158.json'), 'utf8')) as { data: Record<string, unknown> };
    expect(data.version).toBe(158);
    steam.open(JSON.stringify(data));
    settle();
    expect((JSON.parse(steam.row('')) as { version: number }).version).toBe(steam.saveVersion());
  });

  it('answers the shared engine vectors', () => {
    const told = steam.selfCheck(readFileSync(join('shared', 'vectors', 'engine.json'), 'utf8')).split('\n');
    expect(told.filter((l) => !l.startsWith('ok '))).toEqual([]);
    expect(told.length).toBeGreaterThanOrEqual(4);
  });
});
