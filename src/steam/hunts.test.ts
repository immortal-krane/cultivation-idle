import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { HUNTING_GROUNDS, KING_RETURN_SEC } from '../data/hunt';
import type { GameState } from '../engine/state';

// Hunting by hand in the Steam world, as the client asks for it: text in, text out.

const START = Date.parse('2026-12-15T10:00:00Z');
interface Told { refused: string; lines: string[]; hit: boolean; amount: string; part: number; fell: boolean; got: string; stun: number }
interface Animal { id: string; name: string; king: boolean; shy: boolean; realm: number; every: number; rank: string; strength: string; danger: number; leaves: string }
const ground = (id: string) => JSON.parse(steam.ground(id)) as { name: string; refused: string; kingIn: number; animals: Animal[] };
const strike = (uid: string, monster: string, burst = false) => JSON.parse(steam.strike(uid, monster, burst)) as Told;
const cast = (slot: number, uid: string, monster: string) => JSON.parse(steam.cast(slot, uid, monster)) as Told;
const struck = (uid: string, monster: string) => JSON.parse(steam.struck(uid, monster) || 'null') as { hit: boolean; fell: boolean; line: string; part: number } | null;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const hunt = () => (JSON.parse(steam.view()) as { hunt: { ground: string; refused: string; hp: { part: number }; burst: { can: boolean; wait: number }; arts: { slot: number; name: string; wait: number }[] } | null }).hunt;
const wait = (ms: number) => vi.setSystemTime(Date.now() + ms);

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const strong = (s: GameState) => {
  s.player.realm = 2;
  s.player.stage = 3;
};
/** Cut at it until it falls, at the pace of a hand. */
function bring(uid: string, monster: string): Told {
  for (let i = 0; i < 4000; i++) {
    wait(600);
    const r = strike(uid, monster);
    expect(r.refused).toBe('');
    if (r.fell) return r;
  }
  throw new Error('it never fell');
}

describe('hunting by hand in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
  });
  afterEach(() => vi.useRealTimers());

  it('a ground tells what lives there, the king last, and how each measures against them', () => {
    open();
    const g = ground('moonshadowRidge');
    expect(g.name).toBe('Moonshadow Ridge');
    expect(g.refused).toBe('');
    expect(g.animals.map((a) => a.id)).toEqual(['ironbackBoar', 'rogueCultivator', 'moonshadowWolfKing']);
    expect(g.animals.at(-1)).toMatchObject({ king: true, danger: 2, strength: 'far stronger than you' });
    expect(g.animals[0].leaves).toMatch(/^Leaves /);
    expect(ground('lowerTerraces').animals[0]).toMatchObject({ id: 'spiritRabbit', shy: true });
  });

  it('every ground of the website is answered for', () => {
    open();
    for (const d of HUNTING_GROUNDS) expect(ground(d.id).animals).toHaveLength(d.monsters.length + (d.king ? 1 : 0));
  });

  it('a ground in a land they have not reached refuses, and a land too high says what it wants', () => {
    open();
    expect(ground('floodedPaddies').refused).toContain('You have not made the journey to Willowmere Plains');
    expect(strike('1', 'paddyCrab')).toMatchObject({ refused: expect.stringContaining('journey'), hit: false });
    expect(ground('cloudLedges').refused).toMatch(/^The road there would kill you\. It wants /);
    expect(struck('1', 'cloudCrane')).toBeNull();
  });

  it('an animal falls only when its own life is gone, and pays once, as the website pays', () => {
    open(strong);
    ground('lowerTerraces');
    const before = state();
    const r = bring('7', 'greyWolf');
    expect(r.part).toBe(0);
    const after = state();
    // What it left is what is told: stones where there were any, and each thing by its name.
    expect(r.got.includes('spirit stone')).toBe(after.spiritStones > before.spiritStones);
    const gained = Object.keys(after.bank).filter((i) => (after.bank[i] ?? 0) > (before.bank[i] ?? 0));
    expect(r.got.split(', ').filter((x) => x && !x.includes('spirit stone'))).toHaveLength(gained.length);
    expect(after.stats.kill_greyWolf).toBe(1);
    expect(after.stats.huntKills).toBe(1);
    expect(after.paths.jian.xp).toBeGreaterThan(before.paths.jian.xp);
  });

  it('blows faster than the hand are refused, and an animal that went home is whole again', () => {
    open();
    ground('moonshadowRidge');
    wait(600);
    let r = strike('3', 'ironbackBoar');
    expect(strike('3', 'ironbackBoar').refused).toBe('Not yet.');
    while (r.part > 0.4) {
      wait(600);
      r = strike('3', 'ironbackBoar');
    }
    steam.calm('3');
    wait(600);
    expect(strike('3', 'ironbackBoar').part).toBeGreaterThan(0.6);
  });

  it('a burst takes qi and waits five seconds; without qi it says what it needs', () => {
    open((s) => {
      strong(s);
      s.player.qi = 60;
    });
    ground('moonshadowRidge');
    const qi = state().player.qi;
    expect(strike('1', 'moonshadowWolfKing', true).refused).toBe('');
    expect(state().player.qi).toBeLessThan(qi);
    expect(hunt()!.burst.wait).toBe(5);
    wait(1000);
    expect(strike('1', 'moonshadowWolfKing', true).refused).toBe('Not yet.');
    open((s) => {
      strong(s);
      s.player.qi = 0;
    });
    ground('moonshadowRidge');
    expect(strike('1', 'ironbackBoar', true).refused).toMatch(/^A burst needs .* qi\.$/);
  });

  it('a king stays away five minutes once it has fallen', () => {
    open((s) => {
      s.player.realm = 4;
    });
    ground('moonshadowRidge');
    bring('1', 'moonshadowWolfKing');
    expect(ground('moonshadowRidge').kingIn).toBeCloseTo(KING_RETURN_SEC, 0);
    wait(1000);
    expect(strike('2', 'moonshadowWolfKing').refused).toBe('There is nothing there.');
    wait(KING_RETURN_SEC * 1000);
    expect(ground('moonshadowRidge').kingIn).toBe(0);
    expect(strike('2', 'moonshadowWolfKing').refused).toBe('');
  });

  it('driven off at no vitality: one point left, the website\'s own words, and their work goes on', () => {
    open();
    steam.cultivate();
    ground('moonshadowRidge');
    let r = struck('1', 'moonshadowWolfKing');
    for (let i = 0; i < 500 && !r!.fell; i++) r = struck('1', 'moonshadowWolfKing');
    expect(r).toMatchObject({ fell: true, line: 'Moonshadow Wolf King drives you off. You come to where you arrived.' });
    expect(state().player.hp).toBe(1);
    expect(state().stats.huntDefeats).toBe(1);
    expect(state().action?.type).toBe('meditate');
  });

  it('an art from the belt is paid for, lands, and waits its own time; with nothing in reach it says so', () => {
    open(strong);
    ground('moonshadowRidge');
    const arts = hunt()!.arts;
    expect(arts.length).toBeGreaterThan(0);
    const { slot, name } = arts[0];
    expect(cast(slot, '', '').refused).toBe(`${name}: nothing in reach.`);
    const r = cast(slot, '1', 'moonshadowWolfKing');
    expect(r.refused).toBe('');
    expect(r.lines[0]).toContain(name);
    expect(cast(slot, '1', 'moonshadowWolfKing').refused).toMatch(/is ready again in \d+ s\./);
    expect(cast(3, '1', 'moonshadowWolfKing').refused).toBeTruthy();
  });

  it('nothing is told away from a ground, and the save gains no field', () => {
    open(strong);
    const keys = Object.keys(state()).sort();
    expect(hunt()).toBeNull();
    ground('lowerTerraces');
    expect(hunt()!.ground).toBe('lowerTerraces');
    bring('1', 'spiritRabbit');
    steam.ungrounded();
    expect(hunt()).toBeNull();
    expect(strike('1', 'spiritRabbit').refused).toBe('There is nothing there.');
    expect(Object.keys(state()).sort()).toEqual(keys);
  });
});
