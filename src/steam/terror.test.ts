import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { MONSTERS } from '../data/combat';
import { TERROR_LAIR, TERROR_STUDIED, TERROR_STUDIED_HP } from '../data/terrors';
import type { GameState } from '../engine/state';

// A land's terror fought by hand in its lair (terror.ts), as the client asks for it: text in, text out.

const START = Date.parse('2026-12-18T10:00:00Z');
const LAIR = 'terror_azureFoothills';
interface Told { refused: string; lines: string[]; hit: boolean; amount: string; part: number; fell: boolean; got: string; stun: number }
const ground = (id: string) => JSON.parse(steam.ground(id)) as { name: string; refused: string; kingIn: number; kingBack: number; herd: number; animals: { id: string; name: string; king: boolean; rank: string; strength: string }[] };
const strike = (uid: string, monster: string, burst = false) => JSON.parse(steam.strike(uid, monster, burst)) as Told;
const struck = (uid: string, monster: string) => JSON.parse(steam.struck(uid, monster) || 'null') as { hit: boolean; fell: boolean; line: string; part: number } | null;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const hunt = () => (JSON.parse(steam.view()) as { hunt: { ground: string; refused: string } | null }).hunt;
const wait = (ms: number) => vi.setSystemTime(Date.now() + ms);

/** As open, with their vitality whole at the realm the change gives them (a realm set by hand does not fill it). */
function whole(change: (s: GameState) => void) {
  open(change);
  ground(LAIR);
  const most = Number((JSON.parse(steam.view()) as { hunt: { hp: { text: string } } }).hunt.hp.text.split(' / ')[1].replace(/[^0-9.]/g, ''));
  open((s) => {
    change(s);
    s.player.hp = most;
  });
}
function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const tracked = (n: number) => (s: GameState) => {
  s.wilds.terrors.azureFoothills = { tracks: n };
};
const mighty = (n: number) => (s: GameState) => {
  tracked(n)(s);
  s.player.realm = 4;
  s.player.stage = 9;
};

describe('a terror fought by hand in its lair', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
  });
  afterEach(() => vi.useRealTimers());

  it('stands in its lair only once the lair is found, and says how many kills are wanted until then', () => {
    open(tracked(10));
    const g = ground(LAIR);
    expect(g.animals).toEqual([]);
    expect(g.refused).toBe(`Its lair is not found yet: ${TERROR_LAIR - 10} more kills here.`);
    expect(strike('1', LAIR).refused).toBe(g.refused);
    expect(struck('1', LAIR)).toBeNull();
  });

  it('once found it is its land\'s king alone, with the website\'s name and rank, and comes back never', () => {
    open(tracked(TERROR_LAIR));
    const g = ground(LAIR);
    expect(g.refused).toBe('');
    expect(g.name).toBe('a den behind the spray of Twin Falls');
    expect(g.herd).toBe(0);
    expect(g.kingIn).toBe(0);
    expect(g.kingBack).toBeGreaterThan(1e6);
    expect(g.animals).toHaveLength(1);
    expect(g.animals[0]).toMatchObject({ id: LAIR, name: 'Greymane, the Wolf Who Waits', king: true });
    expect(hunt()).toMatchObject({ ground: LAIR, refused: '' });
  });

  it('asks for half their vitality to go in, but not in the middle of the fight', () => {
    open((s) => {
      tracked(TERROR_LAIR)(s);
      s.player.hp = 1;
    });
    expect(ground(LAIR).refused).toBe('Recover at least half your vitality before you go into its lair.');
    expect(strike('1', LAIR).refused).toMatch(/^Recover at least half/);
    // Whole enough to go in, then struck down below half: the fight goes on.
    // Strong enough that no one blow takes them from over half to nothing.
    whole((s) => {
      tracked(TERROR_LAIR)(s);
      s.player.realm = 2;
      s.player.stage = 5;
    });
    ground(LAIR);
    let r = struck('1', LAIR);
    for (let i = 0; i < 50000 && r!.part >= 0.5 && !r!.fell; i++) r = struck('1', LAIR);
    expect(r!.fell).toBe(false);
    expect(r!.part).toBeLessThan(0.5);
    wait(600);
    expect(strike('1', LAIR).refused).toBe('');
    expect(hunt()!.refused).toBe('');
  });

  it('meets them with a fifth less vitality once studied', () => {
    whole(mighty(TERROR_STUDIED));
    ground(LAIR);
    wait(600);
    const r = strike('1', LAIR);
    expect(r.refused).toBe('');
    const m = MONSTERS[LAIR];
    expect(r.part).toBeLessThanOrEqual(Math.round(m.hp * TERROR_STUDIED_HP) / m.hp + 1e-9);
  });

  it('falls only when its own life is gone, pays the kill and the bounty, is dead for the life, and their idle work goes on', () => {
    whole((s) => {
      mighty(TERROR_LAIR)(s);
      s.action = { type: 'combat', regionId: 'azureFoothills', monsterId: 'greyWolf' };
    });
    ground(LAIR);
    const before = state();
    let r: Told | null = null;
    for (let i = 0; i < 20000; i++) {
      wait(600);
      r = strike('1', LAIR);
      expect(r.refused).toBe('');
      if (r.fell) break;
    }
    expect(r!.fell).toBe(true);
    expect(r!.got).toMatch(/spirit stones/);
    expect(r!.lines[0]).toBe('The roads into Azure Cloud Foothills are quieter for the rest of this life.');
    const after = state();
    expect(after.wilds.terrors.azureFoothills.slain).toBe(true);
    expect(after.stats.terrorsSlain).toBe(1);
    expect(after.spiritStones).toBeGreaterThan(before.spiritStones);
    expect(after.action).toEqual(before.action);
    const g = ground(LAIR);
    expect(g.animals).toEqual([]);
    expect(g.refused).toBe('It is dead.');
    wait(600);
    expect(strike('2', LAIR).refused).toBe('It is dead.');
  });

  it('driven out of its lair at no vitality: one point left, and the fight forgotten', () => {
    open(tracked(TERROR_LAIR));
    ground(LAIR);
    let r = struck('1', LAIR);
    for (let i = 0; i < 2000 && !r!.fell; i++) r = struck('1', LAIR);
    expect(r).toMatchObject({ fell: true, line: 'Greymane, the Wolf Who Waits drives you out of its lair. You come to where you arrived.' });
    expect(state().player.hp).toBe(1);
    expect(state().wilds.terrors.azureFoothills.slain).toBeFalsy();
    // Back with too little vitality, the door is shut again.
    expect(ground(LAIR).refused).toMatch(/^Recover at least half/);
  });

  it('an art from the belt lands on it, and the lair shows the belt as a ground does', () => {
    whole(mighty(TERROR_LAIR));
    ground(LAIR);
    const arts = (JSON.parse(steam.view()) as { hunt: { arts: { slot: number; name: string }[] } }).hunt.arts;
    expect(arts.length).toBeGreaterThan(0);
    const r = JSON.parse(steam.cast(arts[0].slot, '1', LAIR)) as Told;
    expect(r.refused).toBe('');
    expect(r.lines[0]).toContain(arts[0].name);
    expect(r.part).toBeLessThan(1);
  });

  it('a lair in a land not reached says so as a hunting ground does', () => {
    open((s) => {
      s.wilds.terrors.willowmere = { tracks: TERROR_LAIR };
    });
    expect(ground('terror_willowmere').refused).toMatch(/^You have not made the journey to Willowmere Plains\. .*go into its lair\.$/);
  });
});
