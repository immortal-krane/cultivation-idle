import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { WATERS } from '../data/fishing';
import type { GameState } from '../engine/state';
import { xpForLevel } from '../engine/xp';

// The fishing page is headed with the bank one stands at (Cultivation.cs, Heading). The engine only knows the kind of
// water, so the client puts the bank's own name in its place: every bank needs one, and the engine's heading has to be
// the water, alone or with the bait after a colon, and nothing else.

const PLANS = 'unity/AscendantDaoSteam/Assets/World/Regions/';
const plans = readdirSync(PLANS)
  // The Foothills' plan is foothills.json; azureFoothills.json beside it holds no banks.
  .filter((f) => f.endsWith('.json') && f !== 'azureFoothills.json')
  .map((f) => ({ land: f === 'foothills.json' ? 'azureFoothills' : f.slice(0, -5), banks: (JSON.parse(readFileSync(PLANS + f, 'utf8')) as { banks?: { name: string }[] }).banks ?? [] }));
const kept = JSON.parse(readFileSync('shared/world/kept-today.json', 'utf8')) as Record<string, Record<string, unknown>>;
const stand = Object.values(kept).flatMap((sites) => Object.keys(sites).filter((id) => id.startsWith('fish_')));

describe('the banks of the sixteen lands', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse('2026-12-15T10:00:00Z'));
  });

  afterEach(() => void vi.useRealTimers());

  it('every bank that stands has a name of its own, and its page is headed with the water it replaces', () => {
    expect(Object.keys(kept)).toHaveLength(16);
    for (const land of Object.keys(kept)) expect(plans.map((p) => p.land), land).toContain(land);
    expect(stand.length).toBeGreaterThan(40);
    steam.beginBirth('');
    const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
    steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
    const s = JSON.parse(steam.stateJson()) as GameState;
    s.player.realm = 6;
    s.tutorial.announced = [...new Set([...s.tutorial.announced, 'skill:fishing'])];
    s.skills.fishing.xp = xpForLevel(99);
    steam.open(JSON.stringify(s));
    while (steam.catchUp(1000) < 1);
    const waters = WATERS.map((w) => w.name);
    for (const id of stand) {
      const [, land, i] = id.split('_');
      const name = plans.find((p) => p.land === land)?.banks[Number(i)]?.name ?? '';
      expect(name, id).toMatch(/^[a-z][^:|]+$/);
      const list = JSON.parse(steam.panel(`craft|${id}|fish|stream|list|0|0`)) as { title: string; recipes: { to: string }[] };
      expect(waters, id).toContain(list.title);
      expect(list.recipes.length, id).toBeGreaterThan(0);
      const one = JSON.parse(steam.panel(list.recipes[0].to)) as { title: string };
      expect(one.title.split(': '), id).toHaveLength(2);
      expect(one.title.startsWith(`${list.title}: `), id).toBe(true);
    }
  });
});
