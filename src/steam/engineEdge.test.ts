import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';

// What the client is told when a page or a press of its goes wrong. The client runs the cultivator and every call on one thread,
// and an error that gets out of a call ends that thread for the rest of the visit (EngineHost.cs, Run), so none may get out.

const broken = vi.hoisted(() => ({ on: false }));
/** The function as it is, until it is broken: then it spoils the state half way and throws. */
const breaks = vi.hoisted(() => <A extends [Game, ...unknown[]], R>(f: (...a: A) => R) => (...a: A): R => {
  if (!broken.on) return f(...a);
  const s = a[0].state;
  s.spiritStones -= 700;
  s.bank.spirit_grass = NaN;
  a[0].log('Half of it was done.');
  a[0].save();
  throw new Error('a page fell over');
});
const spoil = vi.hoisted(() => (m: Record<string, unknown>, names: string[]) => ({ ...m, ...Object.fromEntries(names.map((n) => [n, breaks(m[n] as never)])) }));
vi.mock('./folk', async (real) => spoil(await real(), ['folkIn', 'folkNear', 'folkReach', 'folkUse', 'folkPress']));
vi.mock('./mapWords', async (real) => spoil(await real(), ['mapWords']));
vi.mock('./travel', async (real) => spoil(await real(), ['byArray', 'byRoad', 'landPage', 'mapShort']));
vi.mock('./hunts', async (real) => spoil(await real(), ['castAt', 'foeStrikes', 'huntGround', 'strikeFoe']));
vi.mock('./places', async (real) => spoil(await real(), ['craftPage', 'heat', 'leavePlace', 'placeView', 'useMade', 'workAt']));
vi.mock('./breakthrough', async (real) => spoil(await real(), ['attempt', 'breakthroughPanel', 'pickPill']));
vi.mock('./dao', async (real) => spoil(await real(), ['attemptDao', 'contemplate', 'daoList', 'daoOne', 'pickCatalyst']));
vi.mock('./doorSpot', async (real) => spoil(await real(), ['spotsNow']));
vi.mock('./doorTask', async (real) => spoil(await real(), ['taskInHand']));

const KEEPER = 'azureFoothills|stallholder|3';
const state = () => JSON.parse(steam.stateJson()) as GameState;
const pass = (sec: number) => { for (let i = 0; i < sec * 10; i++) { vi.setSystemTime(Date.now() + 100); steam.tick(); } };
const cycles = () => state().stats.cycles;
let said: ReturnType<typeof vi.spyOn>;
const told = () => said.mock.calls.map((c: unknown[]) => c.map((x: unknown) => (x instanceof Error ? x.message : String(x))).join(' ')).join('\n');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  broken.on = false;
  said = vi.spyOn(console, 'error').mockImplementation(() => {});
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 1;
  s.player.stage = 7;
  s.spiritStones = 5000;
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
  steam.cultivate();
  pass(10);
  steam.takeWantsSave();
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('a page that throws', () => {
  it('answers with a plain page and a way out, says what went wrong, and leaves the cultivator as they were', () => {
    const page = (c: string) => (JSON.parse(c) as Came).page!;
    const before = state();
    const turned = cycles();
    broken.on = true;
    const opened = page(steam.speak('towns', KEEPER));
    const pressed = page(steam.answer('towns', KEEPER, 'take:1:All:0:spirit_grass'));
    for (const p of [opened, pressed] as Page[]) {
      expect(p.title).toBe('The thread is lost');
      expect(p.text.join(' ')).toContain('nothing of it was kept');
      expect(p.buttons.length).toBeGreaterThan(0);
    }
    expect(told()).toMatch(/speak failed.*a page fell over[^]*answer failed.*a page fell over/);
    expect(state()).toEqual(before);
    expect(steam.takeWantsSave(), 'nothing new to save').toBe(false);
    // The way out leads out while the page is still broken, and back in once it is not.
    const out = pressed.buttons.at(-1)!.id;
    expect(JSON.parse(steam.answer('towns', KEEPER, out))).toEqual({ toast: '', says: '', page: null });
    expect(JSON.parse(steam.answer('towns', KEEPER, opened.buttons.at(-1)!.id)).page).toBeNull();
    // The world goes on, and what is saved is whole.
    pass(30);
    expect(cycles()).toBeGreaterThan(turned);
    const kept = upgradeRaw(JSON.parse(steam.row('')), 'cloud');
    expect(kept.spiritStones).toBe(before.spiritStones);
    expect(kept.bank).toEqual(before.bank);
    broken.on = false;
    expect(page(steam.speak('towns', KEEPER)).title).toBe('The market');
    expect(page(steam.answer('towns', KEEPER, pressed.buttons[0].id)).title).toBe('The market');
  });

  it('is treated alike in every other call: an answer the client can read, nothing changed, the clock running', () => {
    const before = state();
    broken.on = true;
    const json = (t: string) => { expect(() => JSON.parse(t), t).not.toThrow(); return JSON.parse(t) as Record<string, unknown>; };
    // These the client reads as they come; an empty answer to one of them would stop it as surely as an error.
    expect(json(steam.mapWords()).marks).toBeUndefined();
    json(steam.place('b1', 'bench', 'alchemy'));
    // Where empty is "nothing".
    for (const [name, call] of Object.entries({
      region: () => steam.region('azureFoothills'), panel: () => steam.panel('breakthrough'), dao: () => steam.panel('dao'), craft: () => steam.panel('craft|x'), breakthroughView: () => steam.breakthroughView(),
      folk: () => steam.folk('azureFoothills'), beside: () => steam.beside('towns', KEEPER), reach: () => steam.reach('landmark', 'x'), inHand: () => steam.inHand(), changed: () => steam.changed('azureFoothills', 9),
      ground: () => steam.ground('x'), struck: () => steam.struck('1', 'x'), breakThrough: () => steam.breakThrough(), breakDao: () => steam.breakDao('sword'),
    })) expect(call(), name).toBe('');
    expect(json(steam.strike('1', 'x', false)).refused).toMatch(/went wrong/);
    expect(json(steam.cast(0, '1', 'x')).refused).toMatch(/went wrong/);
    for (const why of [steam.array('azureFoothills'), steam.road('azureFoothills'), steam.work('b1', 'bench', 'alchemy', ''), steam.leave()]) expect(why).toMatch(/went wrong/);
    for (const act of [() => steam.use('x'), () => steam.heat('gentle'), () => steam.contemplate('sword'), () => steam.pick('x'), () => steam.pickFor('sword', 'x')]) expect(act).not.toThrow();
    const after = state();
    expect({ ...after, log: [] }).toEqual({ ...before, log: [] });
    // A press that has no words of its own to answer with is told of in the Chronicle.
    expect(after.log.at(-1)!.text).toContain('went wrong');
    expect(steam.takeWantsSave()).toBe(false);
    for (const name of ['mapWords', 'place', 'region', 'panel', 'folk', 'beside', 'reach', 'inHand', 'changed', 'ground', 'struck', 'strike', 'cast', 'array', 'road', 'work', 'leave', 'use', 'heat', 'contemplate', 'breakThrough', 'breakDao']) expect(told(), name).toContain(`${name} failed`);
    const turned = cycles();
    pass(30);
    broken.on = false;
    expect(cycles()).toBeGreaterThan(turned);
  });

  it('keeps the last card and says it once while the card itself is what fails', () => {
    const card = JSON.parse(steam.view()) as { name: string };
    broken.on = true;
    for (let i = 0; i < 20; i++) expect((JSON.parse(steam.view()) as { name: string }).name).toBe(card.name);
    expect(told().match(/view failed/g)).toHaveLength(1);
  });

  it('goes on ticking after a tick that failed, and does not play the same moments twice', () => {
    const turned = cycles();
    const at = vi.spyOn(Game.prototype, 'update').mockImplementation(() => { throw new Error('a tick fell over'); });
    expect(() => pass(20)).not.toThrow();
    expect(told().match(/tick failed/g)).toHaveLength(1);
    at.mockRestore();
    expect(state().lastUpdate).toBe(Date.now());
    pass(1);
    expect(cycles() - turned).toBeLessThanOrEqual(1);
    pass(30);
    expect(cycles()).toBeGreaterThan(turned + 1);
  });

  it('never gives a broken row to save: the client is told no', () => {
    expect(() => steam.row('{not json')).toThrow();
    expect(state().spiritStones).toBe(5000);
  });
});
