import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { HAND_TIDE_DRAIN_PCT, handHabitLine } from './terror';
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
    // The same dice every run: the birth is rolled, and so is whether an art lands.
    let n = 1;
    vi.spyOn(Math, 'random').mockImplementation(() => {
      n = (n * 48271) % 2147483647;
      return n / 2147483647;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('stands in its lair only once the lair is found, and says how many kills are wanted until then', () => {
    open(tracked(10));
    const g = ground(LAIR);
    expect(g.animals).toEqual([]);
    expect(g.refused).toBe(`Its lair is not found yet: ${TERROR_LAIR - 10} more kills here.`);
    expect(strike('1', LAIR).refused).toBe(g.refused);
    expect(struck('1', LAIR)).toBeNull();
  });

  it('once found it is its land\'s king alone, with the website\'s name and rank, and comes back never', () => {
    whole(tracked(TERROR_LAIR));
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
    whole(tracked(TERROR_LAIR));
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

  // ---- What its page says it does (data/bossHabits.ts), it does in the fight by hand.

  const SHELL = 'terror_redDust';
  const SOUL = 'terror_mirageSands';
  const LAST = 'terror_emberWastes';
  const habit = (id: string, sec: number) => JSON.parse(steam.habit('1', id, sec) || 'null') as { on: boolean; word: string; quick: number; said: string[] } | null;
  /** That many seconds of the fight, half a second at a time as the client tells them. */
  function goOn(id: string, sec: number) {
    let r = habit(id, 0);
    for (let i = 0; i < sec * 2; i++) {
      wait(500);
      r = habit(id, 0.5);
    }
    return r!;
  }
  /** At the lair of another land, strong and whole. */
  function at(id: string, more: (s: GameState) => void = () => {}) {
    const land = id.slice('terror_'.length);
    const change = (s: GameState) => {
      mighty(0)(s);
      s.wilds.terrors[land] = { tracks: TERROR_LAIR };
      s.map.regionId = land;
      more(s);
    };
    open(change);
    ground(id);
    const most = Number((JSON.parse(steam.view()) as { hunt: { hp: { text: string } } }).hunt.hp.text.split(' / ')[1].replace(/[^0-9.]/g, ''));
    open((s) => {
      change(s);
      s.player.hp = most;
    });
    expect(ground(id).refused).toBe('');
  }

  it('venom tide: it rises every 8 s, drains, never kills alone, stands still under a page, and healing washes it out', () => {
    whole((s) => {
      mighty(TERROR_LAIR)(s);
      s.bank.steamed_spirit_rice = 1;
    });
    ground(LAIR);
    expect(goOn(LAIR, 7).on).toBe(false);
    const before = state().player.hp;
    expect(goOn(LAIR, 5)).toMatchObject({ on: true, word: expect.stringContaining('1 of 5') as string });
    expect(state().player.hp).toBeLessThan(before);
    // A page open for a minute: the client tells no seconds, and nothing is taken.
    const kept = state().player.hp;
    wait(60_000);
    habit(LAIR, 0);
    expect(state().player.hp).toBe(kept);
    // Any healing swallowed washes it out: a dish here.
    steam.use('steamed_spirit_rice');
    expect(habit(LAIR, 0)!.on).toBe(false);
    goOn(LAIR, 600);
    expect(state().player.hp).toBeGreaterThanOrEqual(1);
  });

  it('venom before the first blow is a fight begun: under half their vitality they are not turned away', () => {
    whole(mighty(TERROR_LAIR));
    ground(LAIR);
    goOn(LAIR, 60);
    const hp = (JSON.parse(steam.view()) as { hunt: { hp: { part: number } } }).hunt.hp;
    expect(hp.part).toBeLessThan(0.5);
    expect(ground(LAIR).refused).toBe('');
    expect(hunt()!.refused).toBe('');
  });

  it('venom by hand: at its worst it takes a little more than they mend, and its page says the same number', () => {
    whole(mighty(TERROR_LAIR));
    ground(LAIR);
    const part = () => (JSON.parse(steam.view()) as { hunt: { hp: { part: number } } }).hunt.hp.part;
    for (let i = 0; i < 80; i++) {
      steam.tick();
      goOn(LAIR, 0.5);
    }
    const from = part();
    for (let i = 0; i < 120; i++) {
      steam.tick();
      goOn(LAIR, 0.5);
    }
    expect(part()).toBeLessThan(from);
    expect(part()).toBeGreaterThan(from - 0.12);
    expect(handHabitLine(state(), 'azureFoothills')).toContain(`draining ${HAND_TIDE_DRAIN_PCT}% of your vitality`);
  });

  it('stone shell: every 12 s for 4 s a blow does less', () => {
    at(SHELL);
    const hits = (n: number) => {
      let sum = 0;
      let landed = 0;
      for (let i = 0; i < n; i++) {
        wait(600);
        const r = strike('1', SHELL);
        if (r.hit) landed++;
        sum += r.hit ? Number(r.amount.replace(/[^0-9.]/g, '')) : 0;
      }
      return sum / Math.max(1, landed);
    };
    expect(habit(SHELL, 0)!.on).toBe(false);
    const soft = hits(12);
    calmAll();
    ground(SHELL);
    expect(goOn(SHELL, 12.5)).toMatchObject({ on: true });
    const hard = hits(12);
    expect(hard).toBeLessThan(soft * 0.6);
    expect(goOn(SHELL, 5).on).toBe(false);
  });

  it('last stand: under three tenths of its life it strikes half as fast again', () => {
    at(LAST);
    let r: Told | null = null;
    expect(habit(LAST, 0.5)).toMatchObject({ on: false, quick: 1 });
    for (let i = 0; i < 20000 && (!r || r.part >= 0.3); i++) {
      wait(600);
      r = strike('1', LAST);
    }
    expect(r!.fell).toBe(false);
    expect(habit(LAST, 0.5)).toMatchObject({ on: true, quick: 1.5 });
  });

  it('soul backlash: a second art too soon strikes back, and one after a pause does not', () => {
    at(SOUL);
    const slots = (JSON.parse(steam.view()) as { hunt: { arts: { slot: number }[] } }).hunt.arts.map((a) => a.slot);
    const cast = (slot: number) => JSON.parse(steam.cast(slot, '1', SOUL)) as Told;
    goOn(SOUL, 1);
    expect(cast(slots[0]).lines.join(' ')).not.toMatch(/strikes back/);
    goOn(SOUL, 1);
    // The same art again, its wait over but the fight's own clock only a second on.
    wait(120_000);
    const hp = state().player.hp;
    const r = cast(slots[0]);
    expect(r.refused).toBe('');
    expect(r.lines.join(' ')).toMatch(/strikes back at you/);
    expect(state().player.hp).toBeLessThan(hp);
    goOn(SOUL, 4);
    wait(120_000);
    expect(cast(slots[0]).lines.join(' ')).not.toMatch(/strikes back/);
  });

  const calmAll = () => steam.calm('');
});
