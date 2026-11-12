import { describe, expect, it } from 'vitest';
import { BODY_METHODS } from '../data/bodyMethods';
import { TECHNIQUES } from '../data/combat';
import { SOUL_METHODS, SOUL_RANKS, SOUL_STAGES, SOUL_TRIAL_TO, SOUL_TRIALS, stageForce } from '../data/soul';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { lifeImprintBreakdown } from './systems/legacy';
import { spiritualSense } from './systems/sense';
import { bodyMethodModifiers, nurtureBlocker, soulModifiers, soulTalent, soulTrialBlocker } from './systems/soul';

// Soul cultivation and the body method (data/soul.ts, data/bodyMethods.ts), as the owner approved:
// strength sets pace and ceiling, nurturing takes the action slot, ranks end in a played trial, sense
// comes from the soul, and the soul is carried into the next life.

function game(realm = 4, soulStrength: string | null = 'stable'): Game {
  const g = new Game(createInitialState(17, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.soulStrength = soulStrength;
  g.state.player.ageYears = 30;
  return g;
}

/** Fill the soul to the peak of its current rank. */
function toPeak(g: Game) {
  const s = g.state.soul;
  s.stage = SOUL_STAGES.length - 1;
  s.force = stageForce(s.rank);
}

describe('the methods', () => {
  it('are the owner’s Soul Arts and body refinement arts, learned from their scrolls', () => {
    for (const m of SOUL_METHODS) expect(TECHNIQUES[m.techniqueId]?.path, m.techniqueId).toBe('soul');
    for (const m of BODY_METHODS) expect(TECHNIQUES[m.techniqueId]?.path, m.techniqueId).toBe('quan');
    // Ten each, and eleven later chapters (release 5, 2026-11-12).
    expect(SOUL_METHODS).toHaveLength(21);
    expect(BODY_METHODS).toHaveLength(21);
  });
});

describe('nurturing the soul', () => {
  it('opens at Nascent Soul, wakes the soul, and fills its stages', () => {
    const early = game(3);
    expect(nurtureBlocker(early.state)).toMatch(/Nascent Soul/);
    const g = game(4);
    g.nurtureSoul();
    expect(g.state.action?.type).toBe('nurtureSoul');
    g.simulate(stageForce(1) * 1.5, 5);
    expect(g.state.soul.rank).toBe(1);
    expect(g.state.soul.stage).toBeGreaterThanOrEqual(1);
  });

  it('stops at the peak of a rank, and waits for the trial', () => {
    const g = game(4);
    g.nurtureSoul();
    g.simulate(stageForce(1) * 6, 10);
    expect(g.state.soul.stage).toBe(SOUL_STAGES.length - 1);
    expect(g.state.soul.force).toBe(stageForce(1));
    expect(g.state.action?.type).toBe('meditate');
  });

  it('is paced by the soul’s strength', () => {
    expect(soulTalent(game(4, 'divine').state).pace).toBeGreaterThan(soulTalent(game(4, 'frail').state).pace);
  });
});

describe('the trials', () => {
  it('one for every rank past the first, each with choices', () => {
    for (const r of SOUL_RANKS.slice(1)) expect(SOUL_TRIAL_TO[r.rank]?.choices.length, r.name).toBeGreaterThanOrEqual(3);
    expect(SOUL_TRIALS).toHaveLength(SOUL_RANKS.length - 1);
  });

  it('a heart strong enough passes, and the soul climbs a rank', () => {
    const g = game(5);
    g.state.soul.rank = 1;
    toPeak(g);
    g.state.player.daoHeart = 100;
    const heart = SOUL_TRIAL_TO[2].choices.findIndex((c) => c.check.kind === 'heart');
    expect(g.attemptSoulTrial(heart).ok).toBe(true);
    expect(g.state.soul).toMatchObject({ rank: 2, stage: 0, force: 0 });
  });

  it('a failed one shakes the soul for an hour and the trial waits', () => {
    const g = game(5);
    g.state.soul.rank = 1;
    toPeak(g);
    g.state.player.daoHeart = 0;
    const heart = SOUL_TRIAL_TO[2].choices.findIndex((c) => c.check.kind === 'heart');
    expect(g.attemptSoulTrial(heart).ok).toBe(false);
    expect(soulTrialBlocker(g.state)).toMatch(/shaken/);
    expect(g.state.soul.rank).toBe(1);
  });

  it('asks for the realm beside it, and a frail soul goes no higher than its ceiling until mended', () => {
    const g = game(4);
    g.state.soul.rank = 1;
    toPeak(g);
    expect(soulTrialBlocker(g.state)).toMatch(/asks for/);
    const frail = game(10, 'frail');
    frail.state.soul.rank = 4;
    toPeak(frail);
    expect(soulTrialBlocker(frail.state)).toMatch(/Mend it/);
    frail.state.spiritStones = 1e15;
    frail.state.bank.soul_essence = 500;
    frail.state.bank.spirit_shard = 50;
    expect(frail.mendSoul()).toBe(true);
    expect(frail.state.player.soulStrength).toBe('stable');
    expect(soulTrialBlocker(frail.state)).toBeNull();
  });
});

describe('what the soul gives', () => {
  it('a rank and its method’s focus, the method only once learned and held', () => {
    const g = game(6);
    g.state.soul.rank = 3;
    const base = soulModifiers(g.state).find((m) => m.key === 'insightPct');
    expect(base).toBeUndefined();
    g.setSoulMethod('cat_soul_stillPondMeditation');
    expect(g.state.soul.method).toBeNull();
    g.state.player.learnedTechniques.push('cat_soul_stillPondMeditation');
    g.setSoulMethod('cat_soul_stillPondMeditation');
    expect(soulModifiers(g.state).find((m) => m.key === 'insightPct')!.value).toBeGreaterThan(0);
    expect(g.mods().insightPct).toBeGreaterThan(0);
  });

  it('spiritual sense from the soul, and a Divine Nascent Soul gives more than a Frail one', () => {
    expect(spiritualSense(game(4, 'divine').state)).toBeGreaterThan(spiritualSense(game(4, 'frail').state));
    const g = game(8);
    const before = spiritualSense(g.state);
    g.state.soul.rank = 4;
    expect(spiritualSense(g.state)).toBeGreaterThan(before);
  });

  it('its rank carried into the next life as imprints', () => {
    const g = game(8);
    g.state.soul.rank = 5;
    expect(lifeImprintBreakdown(g.state).some((p) => p.label.startsWith('Soul cultivation'))).toBe(true);
  });

  it('a sealed door can nurture it', () => {
    const g = game(6);
    g.state.soul.rank = 2;
    expect(g.beginSeclusion('season', 'soul')).toBe(true);
    const before = g.state.soul.force + g.state.soul.stage * stageForce(2);
    g.simulate(DAY_REAL_SEC * 3, 5);
    expect(g.state.soul.force + g.state.soul.stage * stageForce(2)).toBeGreaterThan(before);
  });
});

describe('the body method', () => {
  it('grows with the body’s rank, held on any path', () => {
    const g = game(6);
    g.state.player.learnedTechniques.push('cat_quan_ironReedConditioning');
    g.setBodyMethod('cat_quan_ironReedConditioning');
    const hp = bodyMethodModifiers(g.state).find((m) => m.key === 'maxHpPct')!.value;
    expect(hp).toBeGreaterThan(0);
    expect(g.mods().maxHpPct).toBeGreaterThanOrEqual(hp);
  });
});

describe('a save from before', () => {
  it('has a soul not yet woken, and no body method', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 50;
    delete raw.soul;
    delete raw.bodyMethod;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.soul).toEqual({ rank: 0, stage: 0, force: 0, method: null, shakenUntil: 0 });
    expect(up.bodyMethod).toBeNull();
  });
});
