import { describe, expect, it } from 'vitest';
import { BURN_FLOOR_YEARS, LIFE_BURN_BY_ID, LIFE_BURNS } from '../data/lifespan';
import { REALMS } from '../data/realms';
import { TITLES, titleTier, wornTitleId } from '../data/titles';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { burnBlocker, effectiveLifespan, yearsLeft } from './systems/legacy';

// The Character page pass: lifespans that matter all game, burning years for power, and titles in
// the colour of their rarity.

function game(realm = 3): Game {
  const g = new Game(createInitialState(61, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.ageYears = 20;
  return g;
}

describe('lifespans', () => {
  it('climb by about a hundred years a realm, not by millions', () => {
    expect(REALMS[0].lifespan).toBe(80);
    for (let i = 1; i < REALMS.length; i++) {
      const step = REALMS[i].lifespan - REALMS[i - 1].lifespan;
      expect(step).toBeGreaterThanOrEqual(80);
      expect(step).toBeLessThanOrEqual(120);
    }
    expect(REALMS[REALMS.length - 1].lifespan).toBeLessThan(2000);
  });
});

describe('burning lifespan', () => {
  it('spends the years for good and grants the burst', () => {
    const g = game();
    const before = yearsLeft(g.state, g.mods());
    const cult = g.mods().cultivationPct;
    expect(g.burnLife('burnQi')).toBe(true);
    expect(yearsLeft(g.state, g.mods())).toBeCloseTo(before - LIFE_BURN_BY_ID.burnQi.years);
    expect(g.mods().cultivationPct).toBe(cult + 100);
    expect(g.state.stats.yearsBurned).toBe(10);
  });

  it('refreshes rather than stacks', () => {
    const g = game();
    g.burnLife('burnStrength');
    const atk = g.mods().attackPct;
    g.burnLife('burnStrength');
    expect(g.mods().attackPct).toBe(atk);
    expect(g.state.buffs.filter((b) => b.id === 'lifeBurn_burnStrength')).toHaveLength(1);
    expect(g.state.stats.yearsBurned).toBe(20);
  });

  it('never burns you within ten years of the end', () => {
    const g = game();
    const lifespan = effectiveLifespan(g.state, g.mods());
    g.state.player.ageYears = lifespan - BURN_FLOOR_YEARS - 5;
    for (const b of LIFE_BURNS) expect(burnBlocker(g.state, g.mods(), b.id)).toMatch(/fewer than/);
    const bonus = g.state.player.lifespanBonus;
    expect(g.burnLife('burnQi')).toBe(false);
    expect(g.state.player.lifespanBonus).toBe(bonus);
  });
});

describe('a save from before', () => {
  it('is never left near the end by the new lifespans', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 45;
    raw.player.realm = 6;
    raw.player.ageYears = 900;
    raw.player.lifespanBonus = 0;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(REALMS[6].lifespan + up.player.lifespanBonus - up.player.ageYears).toBeGreaterThanOrEqual(30);
  });

  it('leaves a young life as it was', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 45;
    raw.player.realm = 2;
    raw.player.ageYears = 40;
    raw.player.lifespanBonus = 5;
    expect(upgradeRaw(raw).player.lifespanBonus).toBe(5);
  });
});

describe('title colours', () => {
  it('follow the reward of the deed, with gold for the hardest', () => {
    for (const t of TITLES) {
      const tier = titleTier(t.id);
      const i = t.achievement.imprints;
      expect(tier).toBe(i >= 15 ? 'gold' : i >= 10 ? 'violet' : i >= 6 ? 'jade' : 'plain');
    }
    expect(TITLES.some((t) => titleTier(t.id) === 'gold')).toBe(true);
    expect(TITLES.some((t) => titleTier(t.id) === 'plain')).toBe(true);
  });

  it('show only a title that is earned', () => {
    const g = game();
    const t = TITLES[0];
    g.state.player.title = t.id;
    expect(wornTitleId(g.state)).toBeNull();
    g.state.legacy.achievements[t.id] = 1;
    expect(wornTitleId(g.state)).toBe(t.id);
  });
});
