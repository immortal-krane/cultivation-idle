import { describe, expect, it } from 'vitest';
import { SECRET_REALMS, TRAP_ODDS_MAX, TRAP_ODDS_MIN } from '../data/secretRealms';
import { VIOLENT_EFFECTS } from '../data/weather';
import { DAY_REAL_SEC } from '../data/time';
import { LAND } from '../world3d/regions';
import { VIOLENT_CHANCE, weatherAt } from '../world3d/sky';
import { Game } from './game';
import { createInitialState } from './state';
import type { TrapKind } from '../data/secretRealms';
import { chooseFloor, floorChoices, trapOdds } from './systems/secretRealm';
import { spiritualSense } from './systems/sense';
import { weatherModifierSource, weatherNow } from './systems/weather';

// Secret realm traps and violent weather (docs/TRAPS-AND-WEATHER-PLAN.md; Adorian).

const NOW = Date.UTC(2026, 11, 4, 12);
const def = SECRET_REALMS.find((d) => d.floors >= 6)!;

function inside(trap: TrapKind, hp = 1e12): Game {
  const g = new Game(createInitialState(47, 0), 'test');
  g.createCharacter({ name: 'Delver', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = def.minRealm;
  g.state.secretRealms.run = {
    realmId: def.id, openingId: 1, closesAt: NOW + 3_600_000, floor: 2, hp, supplies: 0,
    bag: {}, secured: {}, bagStones: 0, securedStones: 0, steleUsed: false,
    event: { type: 'trap', trap, resolved: false, result: null, success: null },
  };
  return g;
}

describe('traps in secret realms', () => {
  it('offer the stat that answers them, or forcing through, and nothing else gets past', () => {
    const g = inside('blades');
    expect(floorChoices(g).map((c) => c.id)).toEqual(['answer', 'force']);
    chooseFloor(g, 'skip', NOW);
    expect(g.state.secretRealms.run!.event.resolved).toBe(false);
  });

  it('blades are answered by evasion: more of it, better odds', () => {
    const g = inside('blades');
    const before = trapOdds(g, def, 2, 'blades');
    g.state.buffs.push({ id: 'test', name: 'Test', kind: 'state', modifiers: [{ key: 'evasionPct', value: 300 }], remainingSec: 0 });
    g.invalidate();
    expect(trapOdds(g, def, 2, 'blades')).toBeGreaterThan(before);
    expect(trapOdds(g, def, 2, 'blades')).toBeLessThanOrEqual(TRAP_ODDS_MAX);
  });

  it('an illusion is answered by sense, and grows harder deeper', () => {
    const g = inside('illusion');
    const shallow = trapOdds(g, def, 1, 'illusion');
    expect(trapOdds(g, def, 20, 'illusion')).toBeLessThanOrEqual(shallow);
    expect(shallow).toBeGreaterThanOrEqual(TRAP_ODDS_MIN);
    const sense = spiritualSense(g.state);
    g.state.soul.rank = 8;
    if (spiritualSense(g.state) > sense) expect(trapOdds(g, def, 1, 'illusion')).toBeGreaterThan(shallow);
  });

  it('forcing through costs a third of vitality and finds nothing', () => {
    const g = inside('illusion');
    const run = g.state.secretRealms.run!;
    const hp = run.hp;
    chooseFloor(g, 'force', NOW);
    expect(run.event.resolved).toBe(true);
    expect(run.hp).toBeLessThan(hp);
    expect(Object.keys(run.bag)).toEqual([]);
  });

  it('answered or sprung, the way on opens', () => {
    for (let i = 0; i < 10; i++) {
      const g = inside(i % 2 ? 'blades' : 'illusion');
      chooseFloor(g, 'answer', NOW);
      const ev = g.state.secretRealms.run!.event;
      expect(ev.resolved).toBe(true);
      if (ev.success) expect(Object.keys(g.state.secretRealms.run!.bag).length).toBeGreaterThan(0);
    }
  });
});

describe('violent weather', () => {
  it('turns about one day in six, at full strength, and never clear skies', () => {
    const seed = LAND.emberWastes.seed;
    let violent = 0;
    for (let day = 0; day < 600; day++) {
      const w = weatherAt('emberWastes', day, 12, 'summer', seed);
      if (w.violent) {
        violent++;
        expect(w.strength).toBe(1);
        expect(w.label).toBe('Ashfall');
      }
      expect(weatherAt('soulValley', day, 12, 'summer', LAND.soulValley.seed).violent).toBeFalsy();
    }
    expect(violent / 600).toBeGreaterThan(VIOLENT_CHANCE * 0.6);
    expect(violent / 600).toBeLessThan(VIOLENT_CHANCE * 1.4);
  });

  it('a violent day takes something, counted in your totals, and says so', () => {
    const g = new Game(createInitialState(53, 0), 'test');
    g.createCharacter({ name: 'Weather', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    g.state.map.regionId = 'emberWastes';
    const seed = LAND.emberWastes.seed;
    const violent = (d: number) => !!weatherAt('emberWastes', d, 12, 'summer', seed).violent;
    // A violent day after a calm one: the game walks over midnight into it.
    const day = Array.from({ length: 400 }, (_, d) => d + 1).find((d) => violent(d) && !violent(d - 1))!;
    g.state.time.worldSec = day * DAY_REAL_SEC - 0.5;
    g.invalidate();
    expect(weatherModifierSource(g.state)).toBeNull();
    const regen = g.mods().hpRegenPct;
    g.step(1);
    expect(weatherNow(g.state).violent).toBe(true);
    expect(g.mods().hpRegenPct).toBeCloseTo(regen + VIOLENT_EFFECTS.ash!.modifiers![0].value);
    expect(g.state.log.some((l) => l.text.includes('Ashfall'))).toBe(true);
  });
});
