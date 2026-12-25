import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { xpForLevel } from '../engine/xp';
import * as steam from './engine';

// The work the body does with its hands in the Steam world (HandWork.cs) goes by what the engine says of it here. The body
// never tells the engine anything, so by hand, left to work by itself and on the website it comes to the same.

const START = Date.parse('2026-12-15T10:00:00Z');
type Site = [string, string, string];
interface Hand { act: string; skill: string; sec: number; done: number; made: number; lost: number; shape: string; got: { id: string; n: number; name: string }[] }
const CRAFTS = ['herbGathering', 'mining', 'woodcutting', 'fishing', 'forging', 'alchemy'] as const;
const FIVE: { what: string; site: Site; recipe: string }[] = [
  // Not a herb native to the Foothills: the land now and then gives some of those on top (data/map.ts, natives), which is not of the batch.
  { what: 'herbs', site: ['spot_azureFoothills_3', 'herb', 'gather_bloodvine'], recipe: '' },
  { what: 'ore', site: ['spot_azureFoothills_1', 'ore', 'mine_copper'], recipe: '' },
  { what: 'wood', site: ['spot_azureFoothills_2', 'wood', 'cut_spirit_wood'], recipe: '' },
  { what: 'fish', site: ['fish_azureFoothills_3', 'fish', ''], recipe: 'fish_stream_bait_worms' },
  { what: 'forging', site: ['bench_forging', 'bench', 'forging'], recipe: 'forge_refining_stone' },
];

const saved = () => JSON.parse(steam.stateJson()) as GameState;
const hand = (site: Site) => (JSON.parse(steam.place(...site)) as { hand: Hand | null }).hand;
const pass = (sec: number, tick: () => void) => {
  for (let i = 0; i < sec * 4; i++) {
    vi.setSystemTime(Date.now() + 250);
    tick();
  }
};
const progress = (s: object) => {
  const { steam: _steam, csum: _csum, ...rest } = JSON.parse(JSON.stringify(s)) as Record<string, unknown>;
  return rest;
};

function start(): GameState {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = saved();
  s.rng = { seed: 7 };
  s.player.realm = 2;
  s.player.stage = 3;
  s.stats.cycles = 50;
  s.tutorial.announced = [...new Set([...s.tutorial.announced, ...CRAFTS.map((k) => `skill:${k}`)])];
  for (const k of CRAFTS) s.skills[k].xp = xpForLevel(20);
  s.bank = { ...s.bank, copper_ore: 400, bait_worms: 200, spirit_wood: 100, spirit_grass: 100 };
  steam.open(JSON.stringify(s));
  return saved();
}

describe('what the hands are told of the work', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
  });

  it.each(FIVE)('$what: the batches counted and what they gave are what the ring gained', ({ site, recipe }) => {
    const was = start();
    expect(hand(site), 'nobody is at work yet').toBeNull();
    expect(steam.work(...site, recipe)).toBe('');
    const h0 = hand(site)!;
    const def = SKILL_ACTIONS[h0.act];
    expect(h0.skill).toBe(def.skill);
    expect(h0.sec).toBeGreaterThan(0);
    let last = h0;
    for (let i = 0; i < 80; i++) {
      pass(1, steam.tick);
      const h = hand(site)!;
      expect(h.made, 'never counts back').toBeGreaterThanOrEqual(last.made);
      expect(h.done).toBeLessThan(h.sec);
      last = h;
    }
    const s = saved();
    expect(last.made).toBeGreaterThan(5);
    const insight = (x: GameState) => x.skills[def.skill].comprehension[def.id] ?? 0;
    expect(last.made).toBe(Math.round((insight(s) - insight(was)) / def.intervalSec));
    expect(last.lost).toBe((s.stats.ruinedBatches ?? 0) - (was.stats.ruinedBatches ?? 0));
    const own = new Set(def.inputs.map((i) => i.itemId));
    expect(last.got.length).toBeGreaterThan(0);
    for (const { id, n } of last.got) if (!own.has(id)) expect(n, id).toBe((s.bank[id] ?? 0) - (was.bank[id] ?? 0));
  });

  it('a batch half done is laid down and gone on with: nothing lost, nothing given twice', () => {
    start();
    const { site } = FIVE[1];
    expect(steam.work(...site, '')).toBe('');
    while (hand(site)!.done < hand(site)!.sec * 0.5) pass(0.25, steam.tick);
    const was = hand(site)!;
    steam.leave();
    expect(hand(site)).toBeNull();
    pass(60, steam.tick);
    expect(steam.work(...site, '')).toBe('');
    const now = hand(site)!;
    expect(now).toMatchObject({ made: was.made, got: was.got, done: was.done });
    pass(was.sec, steam.tick);
    expect(hand(site)!.made).toBe(was.made + 1);
  });

  it('by hand, by itself and on the website the same hours make the same save, and the website’s own hand bonus is never begun', () => {
    const first = start();
    const t = Date.now();
    // By hand the world asks after the place many times a second; by itself it need not ask at all.
    const run = (ask: boolean) => {
      vi.setSystemTime(t);
      steam.open(JSON.stringify(first));
      for (const { site, recipe } of FIVE) {
        expect(steam.work(...site, recipe)).toBe('');
        pass(70, () => {
          steam.tick();
          if (ask) expect(hand(site)).not.toBeNull();
        });
        steam.leave();
      }
      return saved();
    };
    const byHand = run(true);
    expect(progress(run(false))).toEqual(progress(byHand));
    expect(byHand.stats.byHand ?? 0).toBe(first.stats.byHand ?? 0);
    expect(byHand.crafting.hand ?? null).toEqual(first.crafting.hand ?? null);

    vi.setSystemTime(t);
    const g = Game.fromState(JSON.parse(JSON.stringify(first)) as GameState, 'web', t);
    for (const { site, recipe } of FIVE) {
      g.startSkill(recipe || site[2]);
      if (site[1] !== 'bench' && site[1] !== 'fish') g.gatherSpot('azureFoothills', Number(site[0].split('_')[2]));
      pass(70, () => g.update(Date.now()));
      g.stopAction();
    }
    expect(progress(byHand)).toEqual(progress(g.state));
  }, 30_000); // six runs of hours, seven seconds on a slow PC
});
