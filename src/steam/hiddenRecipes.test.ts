import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HIDDEN_RECIPES } from '../data/hiddenRecipes';
import type { GameState } from '../engine/state';
import { xpForLevel } from '../engine/xp';
import * as steam from './engine';

// A recipe no master teaches (data/hiddenRecipes.ts), at the furnaces and stoves of the Steam world: never named before it is
// found, and offered at every bench of its craft once it is, as the website's page does.

const state = () => JSON.parse(steam.stateJson()) as GameState;
const BENCH = { alchemy: 'craft|bench_alchemy|bench|alchemy', cuisine: 'craft|bench_cuisine|bench|cuisine' } as Record<string, string>;

/** Every page of every group of a bench, as text. */
function offered(craft: string): string {
  let said = '';
  for (let group = 0; group < 12; group++)
    for (let page = 0; page < 12; page++) {
      const p = steam.panel(`${BENCH[craft]}|list|${group}|${page}`);
      if (p) said += p;
    }
  return said;
}

function open(found: string[]) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 2;
  s.player.stage = 3;
  s.stats.cycles = 50;
  s.tutorial.announced = [...new Set([...s.tutorial.announced, 'skill:alchemy', 'skill:cuisine'])];
  s.skills.alchemy.xp = s.skills.cuisine.xp = xpForLevel(47);
  s.legacy.hiddenFound = found;
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}

describe('hidden recipes at the benches', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse('2026-12-15T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('are not named before they are found', () => {
    open([]);
    for (const craft of ['alchemy', 'cuisine']) {
      const said = offered(craft);
      expect(said.length).toBeGreaterThan(200);
      for (const h of HIDDEN_RECIPES) expect(said).not.toContain(h.action.name);
    }
  });

  it('are offered at their craft’s bench once found', () => {
    open(HIDDEN_RECIPES.map((h) => h.action.id));
    for (const h of HIDDEN_RECIPES) expect(offered(h.action.skill)).toContain(h.action.name);
  });

  it('are found at the bench by trying one of what is held, which is spent', () => {
    const h = HIDDEN_RECIPES.find((x) => x.action.skill === 'alchemy' && x.action.level <= 47 && (x.action.realmReq ?? 0) <= 2)!;
    open([]);
    const s = state();
    s.bank[h.key] = 2;
    steam.open(JSON.stringify(s));
    while (steam.catchUp(1000) < 1);
    const kinds = (JSON.parse(steam.panel(`${BENCH.alchemy}|list|0|0`)) as { kinds: { id: string; name: string }[] }).kinds;
    expect(steam.panel(kinds.find((k) => k.name === 'Experiment')!.id)).toContain(`try:alchemy:${h.key}`);
    const page = () => steam.panel(`${BENCH.alchemy}|one|try:alchemy:${h.key}`);
    expect(page()).toContain('is spent, whatever comes of it');
    steam.use(`try:alchemy:${h.key}`);
    expect(state().bank[h.key]).toBe(1);
    expect(state().legacy.hiddenFound).toContain(h.action.id);
    expect(page()).toContain(h.action.name);
  });
});
