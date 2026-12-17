import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { DAY_REAL_SEC } from '../data/time';
import { teleportCost } from '../engine/systems/map';
import type { GameState } from '../engine/state';

// The Steam game's map: what it tells of a land, and the website's two ways of going there. Text in, text out.

const START = Date.parse('2026-12-16T10:00:00Z');
interface Page {
  id: string; here: boolean; seen: boolean; lock: string; name: string; danger: string; held: string;
  array: { can: boolean; why: string; cost: string; first: boolean };
  road: { straight: boolean; can: boolean; why: string; time: string; real: string; supplies: string; way: string };
}
const page = (id: string) => JSON.parse(steam.region(id)) as Page;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const map = () => (JSON.parse(steam.view()) as { map: { here: string; to: string; toName: string; left: string; part: number } }).map;
const pass = (sec: number) => {
  for (let i = 0; i < sec; i++) {
    vi.setSystemTime(Date.now() + 1000);
    steam.tick();
  }
};

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
  steam.takeWantsSave();
}
const rich = (s: GameState) => { s.spiritStones = 1_000_000; };

describe("the Steam game's map", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
  });
  afterEach(() => vi.useRealTimers());

  it('says where the save has them, and what a land is', () => {
    open();
    expect(map()).toEqual({ realm: 0, here: 'azureFoothills', to: '', toName: '', left: '', part: 0 });
    const p = page('willowmere');
    expect(p).toMatchObject({ id: 'willowmere', here: false, seen: false, lock: '' });
    expect(p.name.length * p.danger.length).toBeGreaterThan(0);
    expect(page('azureFoothills').here).toBe(true);
    expect(steam.region('nowhere')).toBe('');
  });

  it('a land past their realm says what opens it, and neither way goes there', () => {
    open(rich);
    const p = page('frostpeak');
    expect(p.lock).toBe('Opens at Foundation Establishment');
    expect(p.array).toMatchObject({ can: false, why: p.lock });
    expect(p.road).toMatchObject({ can: false, why: p.lock });
    expect(steam.array('frostpeak')).not.toBe('');
    expect(steam.road('frostpeak')).not.toBe('');
    expect(state().map).toMatchObject({ regionId: 'azureFoothills', travellingTo: null });
    expect(state().spiritStones).toBe(1_000_000);
  });

  it('the array takes its price and sets them down at once', () => {
    open(rich);
    const asked = teleportCost(state(), 'willowmere');
    expect(page('willowmere').array).toMatchObject({ can: true, why: '', first: true });
    expect(steam.array('willowmere')).toBe('');
    expect(steam.takeWantsSave()).toBe(true);
    expect(map().here).toBe('willowmere');
    expect(state().spiritStones).toBe(1_000_000 - asked);
    expect(page('azureFoothills').array.first).toBe(false);
  });

  it('an array they cannot pay for stays dark and says the price', () => {
    open((s) => { s.spiritStones = 10; });
    const p = page('willowmere');
    expect(p.array.can).toBe(false);
    expect(p.array.why).toContain(p.array.cost);
    expect(steam.array('willowmere')).toBe(p.array.why);
    expect(state()).toMatchObject({ spiritStones: 10 });
    expect(map().here).toBe('azureFoothills');
  });

  it('the road takes its days, tells how far it has come, and ends in the land', () => {
    open(rich);
    const p = page('willowmere');
    expect(p.road).toMatchObject({ straight: true, can: true, way: '' });
    expect(steam.road('willowmere')).toBe('');
    expect(map()).toMatchObject({ here: 'azureFoothills', to: 'willowmere', toName: p.name });
    expect(page('willowmere').array.can).toBe(false);
    pass(DAY_REAL_SEC);
    expect(map().part).toBeGreaterThan(0.2);
    expect(map().part).toBeLessThan(0.9);
    pass(DAY_REAL_SEC * 3);
    expect(map()).toMatchObject({ here: 'willowmere', to: '', left: '' });
  }, 60_000);

  it('a land with no road straight there tells the way round', () => {
    open((s) => { rich(s); s.player.realm = 4; });
    const p = page('mirageSands');
    expect(p.road).toMatchObject({ straight: false, can: false });
    expect(p.road.way).toMatch(/^By road it is .* by way of .*\.$/);
    expect(p.array.can).toBe(true);
  });

  it('nothing of this is kept in the save', () => {
    open(rich);
    const before = Object.keys(state()).sort();
    page('willowmere');
    steam.array('willowmere');
    expect(Object.keys(state()).sort()).toEqual(before);
  });
});
