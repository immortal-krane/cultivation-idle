import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { WORLD_BOSS_ATTEMPTS_PER_DAY, WORLD_BOSS_BY_ID, WORLD_BOSS_RESPAWN_HOURS, WORLD_BOSS_TIERS, WORLD_BOSSES } from '../data/worldBosses';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { fmtInt } from '../ui/format';

// The world boss, opened from the menu and pressed as the client presses it.

const open = () => (JSON.parse(steam.speak('self', 'boss')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'boss', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const [first] = WORLD_BOSSES;

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** Someone the boss of their realm has come to, whole and with every assault of the day in hand. */
function be(change: (s: GameState) => void = () => {}, boss = first) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = Math.max(1, boss.realm);
  s.player.stage = 1;
  s.player.hp = 1e30;
  s.action = null;
  s.story.aside = true;
  s.spiritStones = 1000;
  s.tutorial.announced = [...new Set([...s.tutorial.announced, 'combat'])];
  Object.assign(s.worldBoss, { bossId: boss.id, hp: boss.hp, maxHp: boss.hp, spawnedAt: Date.now(), lastWorldTick: Date.now(), playerDamage: 0, attemptsDate: '', attempts: 0, slainAt: null, claimed: false, kills: 0 });
  change(s);
  reopen(s);
}
/** It has fallen just now, and this much of it was theirs. */
const fallen = (share: number) => (s: GameState) => void Object.assign(s.worldBoss, { hp: 0, slainAt: Date.now(), playerDamage: s.worldBoss.maxHp * share });
const touched = (s: GameState) => ({ boss: s.worldBoss, player: s.player, stones: s.spiritStones, bank: s.bank, stats: s.stats, daos: s.daos, rng: s.rng });
function website(act: (g: Game) => void) {
  const g = Game.fromState(state(), 'twin', Date.now());
  act(g);
  return touched(JSON.parse(JSON.stringify(g.state)) as GameState);
}
const nothing = (button: string) => {
  const before = touched(state());
  const told = answer(button);
  expect(touched(state()), button).toEqual(before);
  return told;
};
const find = (page: Page, id: string) => page.buttons.find((b) => b.id === id)!;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('what is open', () => {
  it('says what combat asks, and offers nothing before it', () => {
    be((s) => {
      s.tutorial.announced = [];
      Object.assign(s.player, { realm: 0, stage: 0 });
      s.stats = {};
    });
    expect(open().notes).toEqual([`${UNLOCK_BY_KEY.combat.requirement}.`]);
    expect(open().buttons).toEqual([]);
    for (const b of ['assault', 'claim', 'how', 'pays']) nothing(b);
  });

  it('shows none to a mortal, whatever boss an earlier life left standing', () => {
    for (const change of [(s: GameState) => void (s.player.realm = 0), (s: GameState) => { s.player.realm = 0; fallen(0.5)(s); }]) {
      be(change);
      expect(state().worldBoss.bossId).toBe(first.id);
      expect(open().notes).toEqual(['World bosses appear once you reach Qi Refining.']);
      expect(open().buttons).toEqual([]);
      for (const b of ['assault', 'claim']) nothing(b);
    }
  });
});

describe('an assault', () => {
  it('does what the website’s button does, three times a day and no more', () => {
    be();
    expect(open().title).toBe(first.name);
    for (let i = 1; i <= WORLD_BOSS_ATTEMPTS_PER_DAY; i++) {
      const s = state();
      s.player.hp = 1e30;
      reopen(s);
      expect(find(open(), 'assault').under).toBe(`${WORLD_BOSS_ATTEMPTS_PER_DAY - i + 1} of ${WORLD_BOSS_ATTEMPTS_PER_DAY} left today.`);
      const want = website((g) => void g.assaultWorldBoss());
      const told = answer('assault');
      expect(touched(state())).toEqual(want);
      expect(state().worldBoss.attempts).toBe(i);
      expect(told.toast).toContain(`You strike the ${first.name}`);
      expect(words(told.page!)).toContain('Your last assault:');
    }
    const s = state();
    s.player.hp = 1e30;
    reopen(s);
    expect(find(open(), 'assault').can).toBe(false);
    nothing('assault');
    // A new day gives three more.
    const next = state();
    vi.setSystemTime(Date.now() + 24 * 3_600_000);
    next.lastUpdate = Date.now();
    reopen(next);
    expect(find(open(), 'assault').can).toBe(true);
  });

  it('waits for half their vitality', () => {
    be((s) => void (s.player.hp = 1));
    expect(find(open(), 'assault')).toMatchObject({ can: false });
    expect(find(open(), 'assault').under).toContain('Recover to half vitality first.');
    nothing('assault');
  });

  it('keeps what the last one did after a refused press', () => {
    be((s) => void Object.assign(s.worldBoss, { attemptsDate: '2026-12-24', attempts: WORLD_BOSS_ATTEMPTS_PER_DAY - 1 }));
    const told = answer('assault').page!.notes.find((n) => n.startsWith('Your last assault:'));
    expect(told).toBeTruthy();
    expect(nothing('assault').page!.notes).toContain(told);
  });
});

describe('a share', () => {
  it.each(WORLD_BOSS_TIERS.map((t) => [t.id, t] as const))('is claimed once, as the website pays it: %s', (_id, tier) => {
    be(fallen(tier.share + 0.001));
    expect(ids(open())).not.toContain('assault');
    expect(find(open(), 'claim').under).toBe(tier.name);
    nothing('assault');
    const want = website((g) => g.claimWorldBoss());
    const before = state().spiritStones;
    const told = answer('claim');
    expect(touched(state())).toEqual(want);
    expect(state().spiritStones).toBe(before + first.stones * tier.stoneMult);
    expect(told.toast).toContain(`${tier.name} share`);
    expect(words(told.page!)).toContain(`A new world boss appears in ${WORLD_BOSS_RESPAWN_HOURS}h 0m`);
    expect(ids(told.page!)).not.toContain('claim');
    nothing('claim');
    reopen(upgradeRaw(JSON.parse(steam.row('')), 'cloud'));
    expect(state().worldBoss).toMatchObject({ claimed: true, kills: 1 });
    nothing('claim');
  });

  it('too small pays nothing', () => {
    be(fallen(0));
    expect(find(open(), 'claim').under).toBe('None');
    const before = state();
    expect(answer('claim').toast).toContain('too little');
    expect(state().spiritStones).toBe(before.spiritStones);
    expect(state().bank).toEqual(before.bank);
  });

  it('is not claimed while the boss stands, and says how far the next one is', () => {
    be((s) => void (s.worldBoss.playerDamage = s.worldBoss.maxHp * 0.02));
    expect(ids(open())).not.toContain('claim');
    nothing('claim');
    expect(words(open())).toContain('2.00% of its vitality: a Bronze share.');
    expect(words(open())).toContain('more damage for Silver.');
  });
});

it('every boss’s pages fit, and say what it does and pays', () => {
  let seen = 0;
  for (const boss of WORLD_BOSSES) {
    for (const change of [() => {}, fallen(0.2), (s: GameState) => { fallen(0.2)(s); s.worldBoss.claimed = true; }]) {
      be(change, boss);
      const before = touched(state());
      const pages = [open(), answer('how').page!, answer('pays').page!, answer('home').page!];
      expect(touched(state())).toEqual(before);
      for (const page of pages) {
        seen++;
        expect(page.title).not.toBe('');
        expect(page.buttons.length).toBeLessThanOrEqual(12);
        expect(ids(page).some((b) => b.startsWith('>'))).toBe(false);
        expect(words(page)).not.toMatch(/undefined|NaN|Infinity|\[object|—|\p{Extended_Pictographic}/u);
      }
      expect(pages[0].title).toBe(boss.name);
      expect(pages[1].notes.length > 0).toBe(!!WORLD_BOSS_BY_ID[boss.id].habit);
      for (const t of WORLD_BOSS_TIERS) expect(words(pages[2])).toContain(`${fmtInt(boss.stones * t.stoneMult)} spirit stones`);
    }
  }
  expect(seen).toBe(WORLD_BOSSES.length * 12);
});

it('made-up buttons change nothing', () => {
  be();
  for (const b of ['', ':', 'assault:', 'assault:1', 'toString', '__proto__', 'constructor', 'claim', 'claim:gold', 'NaN']) expect(nothing(b).page!.title).toBe(first.name);
});
