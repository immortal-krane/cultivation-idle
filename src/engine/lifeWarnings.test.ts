import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { UNLOCKS } from '../data/unlocks';
import { Game } from './game';
import { createInitialState } from './state';
import { breakthroughChance, isAtBottleneck } from './systems/cultivation';
import { lifespanNotice, LIFESPAN_WARN_YEARS, nextGoal } from './systems/goals';
import { deathAge, effectiveLifespan } from './systems/legacy';

function made(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

const setAge = (g: Game, years: number) => {
  g.state.player.bornWorldSec = g.state.time.worldSec - (years - 16) * 86400;
  g.state.player.ageYears = years;
};

describe('a life running out says so', () => {
  it('is quiet until the last fortnight of a lifespan', () => {
    const g = made();
    const span = effectiveLifespan(g.state, g.mods());
    setAge(g, span - LIFESPAN_WARN_YEARS - 2);
    expect(lifespanNotice(g)).toBeNull();
    setAge(g, span - 5);
    expect(nextGoal(g).kind).toBe('lifespan');
    expect(nextGoal(g).text).toMatch(/ends in 5 years/);
  });

  it('says cultivation is halved, and how long is left, past the lifespan', () => {
    const g = made();
    const span = effectiveLifespan(g.state, g.mods());
    const death = deathAge(g.state, g.mods());
    setAge(g, span + 1);
    expect(lifespanNotice(g)).toContain(`this life ends in ${Math.ceil(death - span - 1)} year`);
  });

  it('is in the report on coming back', () => {
    const g = made();
    setAge(g, effectiveLifespan(g.state, g.mods()) - 5);
    g.meditate();
    g.update(g.state.lastUpdate + 3600_000);
    expect(g.offlineSummary?.story[0]).toMatch(/lifespan ends/);
  });
});

it('a breakthrough that cannot be tried says what is missing', () => {
  const g = made();
  for (let realm = 0; realm < REALMS.length - 1; realm++) {
    const p = g.state.player;
    p.realm = realm;
    p.stage = REALMS[realm].stageNames.length - 1;
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    g.invalidate();
    if (!isAtBottleneck(g.state)) continue;
    const missing = breakthroughChance(g, []).requirements.find((r) => !r.met);
    if (!missing) continue;
    // Far from the end of a lifespan, so the goal is the breakthrough.
    expect(nextGoal(g).text).toBe(`To break through: ${missing.label}`);
    return;
  }
  throw new Error('no realm had an unmet requirement, so this proved nothing');
});

it('the first pages open one at a time, in the order the table lists them', () => {
  const asked = ['techniques', 'skill:mining', 'meridians'].map((k) => UNLOCKS.findIndex((u) => u.key === k));
  expect(asked.every((i) => i >= 0)).toBe(true);
  expect(asked).toEqual([...asked].sort((a, b) => a - b));
  expect(new Set(['techniques', 'skill:mining', 'meridians'].map((k) => UNLOCKS.find((u) => u.key === k)!.requirement)).size).toBe(3);
});
