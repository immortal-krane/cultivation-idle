import { describe, expect, it } from 'vitest';
import { ITEM_LIST } from '../data/items';
import { REALMS } from '../data/realms';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { stageRequirement } from '../data/realms';
import { routeDef, timeToNext } from './systems/circulation';
import { attemptBreakthrough, BREAKTHROUGH_LOG_KEEP } from './systems/cultivation';
import { toxicityThreshold } from './stats';

// The Cultivation page's pass (Roadmap stage 4): the time to the next level, taking pills five at a
// time, and the record of breakthroughs.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return g;
}

describe('the time to the next level', () => {
  it('counts the qi still to gather and the base still to stabilise, and less is left as it fills', () => {
    const g = game();
    const s = g.state;
    s.circulation.phase = 'accumulate';
    // Every acupoint on the route open, so nothing blocks it.
    s.circulation.opened = [...new Set([...s.circulation.opened, ...routeDef(s.circulation.route).points])];
    const empty = timeToNext(g)!;
    expect(empty.what).toBe('level');
    expect(empty.sec).toBeGreaterThan(0);
    s.player.cultivation = stageRequirement(s.player.realm, s.player.stage) * 0.9;
    const nearly = timeToNext(g)!;
    expect(nearly.sec).toBeLessThan(empty.sec);
    s.circulation.phase = 'stabilize';
    s.circulation.stability = 50;
    expect(timeToNext(g)!.sec).toBeLessThan(nearly.sec);
  });

  it('on the last level, it is the breakthrough that comes next', () => {
    const g = game();
    const s = g.state;
    s.player.stage = REALMS[0].stageNames.length - 1;
    s.circulation.opened = [...new Set([...s.circulation.opened, ...routeDef(s.circulation.route).points])];
    s.circulation.phase = 'stabilize';
    s.circulation.stability = 10;
    expect(timeToNext(g)!.what).toBe('breakthrough');
  });
});

describe('taking pills five at a time', () => {
  it('stops before toxicity would go over the limit', () => {
    const g = game();
    const pill = ITEM_LIST.find((i) => i.pill?.cultivation && (i.pill.toxicity ?? 0) > 0 && !i.pill.breakthroughBonus)!;
    g.state.bank[pill.id] = 10;
    const limit = toxicityThreshold(g.mods());
    g.state.player.toxicity = limit - pill.pill!.toxicity * 2.5;
    const used = g.usePills(pill.id, 5);
    expect(used).toBe(2);
    expect(g.state.player.toxicity).toBeLessThanOrEqual(limit);
    expect(g.state.bank[pill.id]).toBe(8);
  });
});

describe('the record of breakthroughs', () => {
  it('keeps each attempt, with its chance and how it went', () => {
    const g = game();
    const s = g.state;
    s.player.stage = REALMS[0].stageNames.length - 1;
    s.circulation.phase = 'stabilize';
    s.circulation.stability = 100;
    const out = attemptBreakthrough(g, []);
    expect(out).not.toBeNull();
    const last = s.player.breakthroughLog.at(-1)!;
    expect(last.realm).toBe(1);
    expect(last.outcome).toBe(out!.success ? 'success' : 'failed');
    expect(last.chance).toBeCloseTo(out!.chance, 5);
  });

  it('keeps only the latest few', () => {
    const g = game();
    g.state.player.breakthroughLog = Array.from({ length: BREAKTHROUGH_LOG_KEEP }, () => ({ realm: 1, chance: 0.5, outcome: 'failed' as const, age: 16 }));
    g.state.player.stage = REALMS[0].stageNames.length - 1;
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    attemptBreakthrough(g, []);
    expect(g.state.player.breakthroughLog).toHaveLength(BREAKTHROUGH_LOG_KEEP);
  });

  it('a save from before the record loads with an empty one', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 36;
    delete raw.player.breakthroughLog;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.player.breakthroughLog).toEqual([]);
  });
});

describe('cultivating behind a sealed door', () => {
  it('meditates while sealed in: qi gathers, faster than outside, and a full level steadies (a player could not)', () => {
    const outside = game();
    const sealed = game();
    for (const g of [outside, sealed]) {
      g.state.player.realm = 1;
      g.state.action = null;
      g.state.circulation.opened = [...new Set([...g.state.circulation.opened, ...routeDef(g.state.circulation.route).points])];
      g.state.circulation.phase = 'accumulate';
    }
    outside.meditate();
    expect(sealed.beginSeclusion('season', 'qi')).toBe(true);
    expect(sealed.state.action).toEqual({ type: 'meditate' });
    outside.simulate(5, 1);
    sealed.simulate(5, 1);
    expect(sealed.state.player.cultivation).toBeGreaterThan(outside.state.player.cultivation);
    // A level already full steadies behind the door, as it does meditating.
    sealed.state.circulation.phase = 'stabilize';
    sealed.state.circulation.stability = 0;
    sealed.state.player.cultivation = stageRequirement(sealed.state.player.realm, sealed.state.player.stage);
    sealed.simulate(600, 1);
    expect(sealed.state.circulation.stability > 0 || sealed.state.player.stage > 0).toBe(true);
  });

  it('a save sealed in idle goes back to meditating', () => {
    const g = game();
    g.state.player.realm = 1;
    g.state.action = null;
    expect(g.beginSeclusion('season', 'qi')).toBe(true);
    g.state.action = null;
    g.simulate(1, 1);
    expect(g.state.action).toEqual({ type: 'meditate' });
  });
});

