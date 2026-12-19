import { describe, expect, it } from 'vitest';
import { SECLUSION_BY_ID, type SeclusionFocus } from '../data/seclusion';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { inSeclusion, seclusionBlocker, seclusionOutlook, tickSeclusion, termMultiplier, termRealSeconds } from './systems/seclusion';
import { lapSeconds, qiPerLap } from './systems/circulation';
import { deathAge } from './systems/legacy';
import { forecastForce } from './systems/soul';
import { ABILITY_LEVEL } from '../data/daoAbilities';

// Every seclusion focus must do what its page promises, one day at a time and over a whole term.

function game(): Game {
  const g = new Game(createInitialState(51, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 5;
  g.state.player.ageYears = 20;
  g.state.player.daoHeart = 50;
  return g;
}

const soulTotal = (g: Game) => g.state.soul.rank * 1e9 + g.state.soul.stage * 1e6 + g.state.soul.force;

describe('every seclusion focus does its work', () => {
  it('soul: force gathers behind the door, even for a soul not yet woken', () => {
    const g = game();
    expect(g.state.soul.rank).toBe(0);
    expect(g.beginSeclusion('short', 'soul')).toBe(true);
    const before = soulTotal(g);
    g.state.time.worldSec += DAY_REAL_SEC * 8;
    tickSeclusion(g);
    expect(g.state.soul.rank).toBeGreaterThan(0);
    expect(soulTotal(g)).toBeGreaterThan(before);
  });

  it('soul: an awakened soul gathers force each day', () => {
    const g = game();
    g.state.soul.rank = 1;
    g.state.soul.stage = 0;
    expect(g.beginSeclusion('season', 'soul')).toBe(true);
    g.state.time.worldSec += DAY_REAL_SEC * 3;
    tickSeclusion(g);
    expect(inSeclusion(g.state)).toBe(true);
    expect(soulTotal(g)).toBeGreaterThan(1e9);
  });

  it('soul: a front soul filling its peak behind the door goes on to the next realm and keeps gathering', () => {
    const g = game();
    g.state.player.realm = 8;
    g.state.soul.rank = 1;
    g.state.soul.stage = 0;
    expect(g.beginSeclusion('season', 'soul')).toBe(true);
    g.state.soul.stage = 3;
    g.state.soul.force = 1e12;
    g.state.time.worldSec += DAY_REAL_SEC * 3;
    tickSeclusion(g);
    expect(g.state.soul.rank).toBeGreaterThan(1);
  });

  it('heart: the Dao Heart settles', () => {
    const g = game();
    expect(g.beginSeclusion('short', 'heart')).toBe(true);
    g.state.time.worldSec += DAY_REAL_SEC * 3;
    tickSeclusion(g);
    expect(g.state.player.daoHeart).toBeGreaterThan(50);
  });

  it('insight and qi: promise the term\'s multiplier and the right insight', () => {
    const g = game();
    const term = SECLUSION_BY_ID.short;
    const foci: SeclusionFocus[] = ['insight', 'qi'];
    const out = foci.map((f) => seclusionOutlook(g, term, f));
    expect(out[0].insight).toBeGreaterThan(0);
    expect(out[1].insight).toBe(0);
    expect(out[1].qi).toBeGreaterThan(out[0].qi);
  });
});

describe('sealing for the soul', () => {
  it('is refused before Core Formation, and allowed from it', () => {
    const g = game();
    g.state.player.realm = 2;
    expect(g.beginSeclusion('short', 'soul')).toBe(false);
    g.state.player.realm = 5;
    expect(g.beginSeclusion('short', 'soul')).toBe(true);
  });
});

describe('a retreat the Time Dao quickens', () => {
  const quick = () => {
    const g = game();
    g.state.daos.time.level = ABILITY_LEVEL;
    g.state.legacy.daoBuild.utility = ['time'];
    g.invalidate();
    return g;
  };

  it('the term ends when the forecast says, and the Qi forecast is for that shorter time', () => {
    const fast = quick();
    const term = SECLUSION_BY_ID.short;
    const speed = 1.05;
    expect(termRealSeconds(fast.state, term)).toBeCloseTo((term.days * DAY_REAL_SEC) / speed);
    // The qi the engine earns is its rate over the real time the term takes, not over the full term.
    const perSec = qiPerLap(fast) / lapSeconds(fast.state);
    const sealed = termMultiplier(term, 'qi');
    expect(seclusionOutlook(fast, term, 'qi').qi).toBeCloseTo(perSec * sealed * termRealSeconds(fast.state, term), -1);
    expect(seclusionOutlook(fast, term, 'qi').qi).toBeLessThan(perSec * sealed * term.days * DAY_REAL_SEC);

    expect(fast.beginSeclusion('short', 'qi')).toBe(true);
    const start = fast.state.time.worldSec;
    fast.state.time.worldSec = start + termRealSeconds(fast.state, term) - 60;
    tickSeclusion(fast);
    expect(inSeclusion(fast.state)).toBe(true);
    fast.state.time.worldSec = start + termRealSeconds(fast.state, term) + 60;
    tickSeclusion(fast);
    expect(inSeclusion(fast.state)).toBe(false);
  });

  it('the lifespan gate counts the shorter time too', () => {
    const plain = game();
    const fast = quick();
    const term = SECLUSION_BY_ID.short;
    const years = term.days / 365;
    // Remaining life just under the "most of what you have left" line for a full-length term.
    const remaining = (years / 0.6) * 0.99;
    for (const g of [plain, fast]) g.state.player.ageYears = deathAge(g.state, g.mods()) - remaining;
    expect(seclusionBlocker(plain.state, plain, term.id, 'qi')).toContain('most of the life');
    expect(seclusionBlocker(fast.state, fast, term.id, 'qi')).toBeNull();
  });

  it('the soul-force forecast is for the shorter time', () => {
    const plain = game();
    const fast = quick();
    for (const g of [plain, fast]) g.state.soul.rank = 1;
    const term = SECLUSION_BY_ID.short;
    // Less time behind the door gathers less, never the same as the full-length term.
    expect(forecastForce(fast.state, termRealSeconds(fast.state, term))).toBeLessThan(forecastForce(plain.state, termRealSeconds(plain.state, term)));
  });
});
