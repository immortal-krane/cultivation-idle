import { describe, expect, it } from 'vitest';
import { BLOODLINE_BY_ID, BLOODLINE_NUMBERS, BLOODLINES } from '../data/bodyRoad';
import { newSimGame } from './balance/sim';
import { bloodlineChoices, bloodlineFound, bodyRoadModifierSources, findProgress } from './systems/bodyRoad';
import { failBreakthrough } from './systems/cultivation';
import { disfavourSteps } from './systems/disfavour';

// The eighteen bloodlines found in the world (the owner's list, docs/BODY-ROAD-PLAN.md): each is
// hidden until something that outlives a life shows it, then chosen like the first six.

function atBloodRefining() {
  const g = newSimGame(1);
  g.state.bodyRoad.realm = 5;
  return g;
}

describe('bloodlines found in the world', () => {
  it('are twenty-four in all: six known from the start, eighteen with a way to find them', () => {
    expect(BLOODLINES).toHaveLength(24);
    expect(BLOODLINES.filter((b) => b.find)).toHaveLength(18);
    expect(new Set(BLOODLINES.map((b) => b.id)).size).toBe(24);
  });

  it('stay hidden and cannot be chosen until found, then can', () => {
    const g = atBloodRefining();
    const s = g.state;
    const dragon = BLOODLINE_BY_ID.azureDragon;
    expect(bloodlineFound(s, dragon)).toBe(false);
    expect(bloodlineChoices(s).some((b) => b.id === 'azureDragon')).toBe(false);
    expect(g.chooseBloodline('azureDragon')).toBe(false);
    s.codex.beasts.azureDragon = 1;
    expect(bloodlineChoices(s).some((b) => b.id === 'azureDragon')).toBe(true);
    expect(g.chooseBloodline('azureDragon')).toBe(true);
  });

  it('count their progress: ten hatched for the Beastcaller', () => {
    const s = atBloodRefining().state;
    const caller = BLOODLINE_BY_ID.southernBeastcaller;
    s.stats.beastsHatched = 7;
    expect(findProgress(s, caller.find!)).toBe(7);
    expect(bloodlineFound(s, caller)).toBe(false);
    s.stats.beastsHatched = 10;
    expect(bloodlineFound(s, caller)).toBe(true);
  });

  it('the Ancestral Soul Bell, awakened, gives cultivation for every life lived, to a ceiling', () => {
    const g = atBloodRefining();
    const s = g.state;
    s.legacy.lives = 3;
    expect(g.chooseBloodline('ancestralSoulBell')).toBe(true);
    s.bodyRoad.awakened = true;
    const bell = () => bodyRoadModifierSources(s).flatMap((x) => x.modifiers).filter((m) => m.key === 'cultivationPct').reduce((n, m) => n + m.value, 0);
    const three = bell();
    s.legacy.lives = 99;
    expect(bell() - three).toBe(BLOODLINE_NUMBERS.bellMaxPct - 3 * BLOODLINE_NUMBERS.bellPerLifePct);
  });

  it('the Dream Butterfly keeps part of what a failed breakthrough takes', () => {
    const lostWith = (blood: string | null, awake: boolean) => {
      const g = newSimGame(1);
      g.state.player.cultivation = 1_000_000;
      g.state.bodyRoad.bloodline = blood;
      g.state.bodyRoad.awakened = awake;
      failBreakthrough(g);
      return 1_000_000 - g.state.player.cultivation;
    };
    const plain = lostWith(null, false);
    expect(plain).toBeGreaterThan(0);
    expect(lostWith('dreamButterfly', false)).toBeCloseTo(plain * (1 - BLOODLINE_NUMBERS.dreamKeep), 3);
    expect(lostWith('dreamButterfly', true)).toBeCloseTo(plain * (1 - BLOODLINE_NUMBERS.dreamKeep - BLOODLINE_NUMBERS.dreamKeepAwake), 3);
  });

  it('each of the eighteen, awakened, fights a hunt through without breaking it', () => {
    for (const b of BLOODLINES.filter((x) => x.find)) {
      const g = newSimGame(1);
      g.state.bodyRoad.bloodline = b.id;
      g.state.bodyRoad.awakened = true;
      g.startCombat('azureFoothills', 'spiritRabbit');
      g.catchUp(g.state.lastUpdate + 3 * 60 * 1000);
      expect(g.state.stats.kill_spiritRabbit ?? 0, b.id).toBeGreaterThan(0);
      expect(Number.isFinite(g.state.player.hp), b.id).toBe(true);
    }
  }, 60_000);

  it('the Unwritten Ancestor, awakened, takes one step off the heavens’ disfavour', () => {
    const s = newSimGame(1).state;
    s.player.karma = -95;
    const before = disfavourSteps(s).length;
    expect(before).toBeGreaterThan(0);
    s.bodyRoad.bloodline = 'unwrittenAncestor';
    expect(disfavourSteps(s)).toHaveLength(before);
    s.bodyRoad.awakened = true;
    expect(disfavourSteps(s)).toHaveLength(before - 1);
  });
});
