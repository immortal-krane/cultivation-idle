import { describe, expect, it } from 'vitest';
import { BODY_METHODS } from '../data/bodyMethods';
import { TECHNIQUES } from '../data/combat';
import { PATH_SCROLL_BY_ID } from '../data/pathManuals';
import {
  AWAKENED_RANK,
  essencePerStage,
  ETERNAL_RANK,
  GATHERING_ESSENCE,
  GATHERING_MANUAL,
  SOUL_ESSENCE,
  SOUL_METHODS,
  SOUL_PILL,
  SOUL_RANKS,
  SOUL_STAGES,
  SOUL_TRIAL_TO,
  SOUL_TRIALS,
  soulDepth,
  soulImprints,
  soulSense,
  stageForce,
  STILL_PACE,
} from '../data/soul';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, newSoulState, SAVE_VERSION } from './state';
import { effectiveLuck, luckyRoll } from './systems/luck';
import { lifeImprintBreakdown } from './systems/legacy';
import { spiritualSense } from './systems/sense';
import { bodyMethodModifiers, deepBlocker, luckChance, nurtureBlocker, sittingDeep, soulModifiers, soulRankName, soulTalent, soulTrialBlocker, trialChance } from './systems/soul';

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
  // The next realm's remnant, bound (release 3), so these tests are about the trial alone.
  s.remnant = true;
}

describe('the methods', () => {
  it('are the owner’s Soul Arts and body refinement arts, learned from their scrolls', () => {
    // Methods of their own (roadmap stage 64) are learned from their own scrolls instead.
    const fromArts = <T extends { own?: unknown }>(list: T[]) => list.filter((m) => !m.own);
    for (const m of fromArts(SOUL_METHODS)) expect(TECHNIQUES[m.techniqueId]?.path, m.techniqueId).toBe('soul');
    for (const m of fromArts(BODY_METHODS)) expect(TECHNIQUES[m.techniqueId]?.path, m.techniqueId).toBe('quan');
    for (const m of [...SOUL_METHODS, ...BODY_METHODS].filter((x) => x.own)) expect(PATH_SCROLL_BY_ID[m.techniqueId], m.techniqueId).toBeDefined();
    // Ten each, and eleven later chapters (release 5, 2026-11-12).
    expect(fromArts(SOUL_METHODS)).toHaveLength(21);
    expect(fromArts(BODY_METHODS)).toHaveLength(21);
    // Stage 64: six soul methods (the middle and late tiers) and a body method for each of the fourteen paths.
    expect(SOUL_METHODS.filter((m) => m.own)).toHaveLength(6);
    expect(BODY_METHODS.filter((m) => m.own)).toHaveLength(14);
  });
});

describe('nurturing the soul', () => {
  it('opens at Core Formation, senses the soul, and fills its stages', () => {
    const early = game(2);
    expect(nurtureBlocker(early.state)).toMatch(/Core Formation/);
    const g = game(3);
    g.nurtureSoul();
    expect(g.state.action?.type).toBe('nurtureSoul');
    g.simulate((stageForce(1) / STILL_PACE) * 1.5, 5);
    expect(g.state.soul.rank).toBe(1);
    expect(g.state.soul.stage).toBeGreaterThanOrEqual(1);
  });

  it('the front realms go on by themselves as Core Formation’s stages allow, and Awakened Soul waits for the Nascent Soul', () => {
    const g = game(3);
    g.state.player.stage = 3;
    g.state.soul.rank = 1;
    toPeak(g);
    g.nurtureSoul();
    g.simulate(30, 5);
    // Spirit Gathering: Still Pond Meditation for everyone, held at once, and Essence for a first deep sitting.
    expect(g.state.soul.rank).toBe(2);
    expect(g.state.soul.method).toBe(GATHERING_MANUAL);
    expect(g.state.bank[SOUL_ESSENCE]).toBe(GATHERING_ESSENCE);
    g.state.soul.rank = 3;
    toPeak(g);
    expect(nurtureBlocker(g.state)).toMatch(/memory/);
    expect(g.chooseSoulAnchor('master')).toBe(true);
    expect(nurtureBlocker(g.state)).toMatch(/Awakened Soul asks for/);
    g.state.player.realm = 4;
    g.state.player.stage = 0;
    g.nurtureSoul();
    g.simulate(10, 5);
    expect(g.state.soul.rank).toBe(AWAKENED_RANK);
  });

  it('stops at the peak of a rank from Awakened Soul, and waits for the trial', () => {
    const g = game(4);
    g.state.soul.rank = AWAKENED_RANK;
    g.state.soul.anchor = 'name';
    g.nurtureSoul();
    g.simulate((stageForce(AWAKENED_RANK) / STILL_PACE) * 6, 10);
    expect(g.state.soul.stage).toBe(SOUL_STAGES.length - 1);
    expect(g.state.soul.force).toBe(stageForce(AWAKENED_RANK));
    expect(g.state.action?.type).toBe('meditate');
  });

  it('at the peak with Clarity low, Still Contemplation keeps restoring Clarity and force stays capped', () => {
    const g = game(4);
    g.state.soul.rank = AWAKENED_RANK;
    g.state.soul.anchor = 'name';
    toPeak(g);
    g.state.soul.clarity = 20;
    g.state.soul.deep = true;
    g.nurtureSoul();
    expect(g.state.action?.type).toBe('nurtureSoul');
    g.simulate(600, 5);
    expect(g.state.soul.clarity).toBeGreaterThan(20);
    expect(g.state.soul.force).toBe(stageForce(AWAKENED_RANK));
    expect(g.state.soul.stage).toBe(SOUL_STAGES.length - 1);
    g.simulate(3600 * 4, 10);
    expect(g.state.soul.clarity).toBe(100);
    expect(g.state.action?.type).toBe('meditate');
  });

  it('a full soul that cannot go on, or has no further to go, can still sit for Clarity', () => {
    // The last realm, and a front realm held by the qi realm: both refused the sitting.
    for (const [realm, rank] of [[17, SOUL_RANKS.length], [3, AWAKENED_RANK - 1]]) {
      const g = game(realm, 'divine');
      g.state.player.stage = 2;
      g.state.soul.rank = rank;
      g.state.soul.anchor = 'name';
      toPeak(g);
      g.state.soul.clarity = 0;
      // A sealed door would gain a full soul nothing, so it is still refused.
      expect(g.beginSeclusion('season', 'soul')).toBe(false);
      g.nurtureSoul();
      expect(g.state.action?.type, `rank ${rank}`).toBe('nurtureSoul');
      g.simulate(600, 5);
      expect(g.state.soul.clarity, `rank ${rank}`).toBeCloseTo(20, 0);
      expect(g.state.soul.rank).toBe(rank);
      expect(g.state.soul.force).toBe(stageForce(rank));
      g.simulate(3600, 10);
      expect(g.state.soul.clarity).toBe(100);
      expect(g.state.action?.type).toBe('meditate');
      expect(nurtureBlocker(g.state)).toBeTruthy();
    }
  });

  it('is paced by the soul’s strength', () => {
    expect(soulTalent(game(4, 'divine').state).pace).toBeGreaterThan(soulTalent(game(4, 'frail').state).pace);
  });
});

describe('Still and Deep Contemplation', () => {
  it('Still is free and slower and restores Clarity; Deep is the full pace, spends Essence and clouds it', () => {
    const still = game(4);
    still.state.soul.rank = AWAKENED_RANK;
    still.state.soul.clarity = 50;
    still.nurtureSoul();
    still.simulate(600, 5);
    expect(still.state.soul.clarity).toBeCloseTo(70, 0);
    const deep = game(4);
    deep.state.soul.rank = AWAKENED_RANK;
    deep.state.soul.deep = true;
    deep.state.bank[SOUL_ESSENCE] = 100;
    deep.nurtureSoul();
    deep.simulate(600, 5);
    expect(deep.state.soul.clarity).toBeCloseTo(90, 0);
    expect(deep.state.bank[SOUL_ESSENCE]).toBeLessThan(100);
    const force = (x: Game) => x.state.soul.force + x.state.soul.stage * stageForce(AWAKENED_RANK);
    expect(force(deep) / force(still)).toBeCloseTo(1 / STILL_PACE, 1);
  });

  it('never spends below the reserve, by hand or behind a door; without Essence above it, it sits Still', () => {
    const g = game(4);
    g.state.soul.rank = AWAKENED_RANK;
    g.state.soul.deep = true;
    g.state.bank[SOUL_ESSENCE] = 10;
    g.setSoulReserve(8);
    g.nurtureSoul();
    g.simulate(3600 * 4, 5);
    expect(g.state.bank[SOUL_ESSENCE]).toBe(8);
    expect(sittingDeep(g.state)).toBe(false);
    expect(g.state.soul.force + g.state.soul.stage * stageForce(AWAKENED_RANK)).toBeGreaterThan(0);
    const door = game(6);
    door.state.soul.rank = 5;
    door.state.soul.deep = true;
    door.state.bank[SOUL_ESSENCE] = 5;
    door.setSoulReserve(5);
    expect(door.beginSeclusion('season', 'soul')).toBe(true);
    door.simulate(DAY_REAL_SEC * 3, 5);
    expect(door.state.bank[SOUL_ESSENCE]).toBe(5);
  });

  it('a Deep stage costs what the table says', () => {
    expect(essencePerStage(AWAKENED_RANK)).toBe(41);
    expect(essencePerStage(1)).toBe(2);
    expect(essencePerStage(ETERNAL_RANK)).toBeGreaterThanOrEqual(essencePerStage(ETERNAL_RANK - 1));
  });
});

describe('the trials', () => {
  it('one for every rank from Condensed Soul, each with choices; the front realms have none', () => {
    for (const r of SOUL_RANKS.filter((x) => x.rank > AWAKENED_RANK)) expect(SOUL_TRIAL_TO[r.rank]?.choices.length, r.name).toBeGreaterThanOrEqual(3);
    for (let r = 1; r <= AWAKENED_RANK; r++) expect(SOUL_TRIAL_TO[r]).toBeUndefined();
    expect(SOUL_TRIALS).toHaveLength(SOUL_RANKS.length - AWAKENED_RANK);
  });

  it('stage costs follow the table, not a doubling from the front, and Divine reaches the end', () => {
    expect([1, 2, 3].map(stageForce)).toEqual([300, 450, 600]);
    expect(stageForce(AWAKENED_RANK)).toBe(4100);
    expect(stageForce(ETERNAL_RANK)).toBe(196_900);
    for (let r = 2; r <= 18; r++) expect(stageForce(r), `rank ${r}`).toBeGreaterThan(stageForce(r - 1));
    expect(soulTalent(game(4, 'divine').state).ceiling).toBeGreaterThanOrEqual(ETERNAL_RANK);
  });

  it('a heart strong enough passes, and the soul climbs a rank', () => {
    const g = game(5);
    g.state.soul.rank = AWAKENED_RANK;
    toPeak(g);
    g.state.player.daoHeart = 100;
    const heart = SOUL_TRIAL_TO[5].choices.findIndex((c) => c.check.kind === 'heart');
    expect(g.attemptSoulTrial(heart).ok).toBe(true);
    expect(g.state.soul).toMatchObject({ rank: 5, stage: 0, force: 0 });
    expect(g.state.soul.answers[5]).toBe(heart);
  });

  it('an answer that cannot pass is refused, and costs nothing', () => {
    const g = game(5);
    g.state.soul.rank = AWAKENED_RANK;
    toPeak(g);
    g.state.player.daoHeart = 0;
    const heart = SOUL_TRIAL_TO[5].choices.findIndex((c) => c.check.kind === 'heart');
    expect(trialChance(g, 5, heart)).toBe(0);
    expect(g.attemptSoulTrial(heart).ok).toBe(false);
    expect(g.state.soul.clarity).toBe(100);
    expect(g.state.soul.rank).toBe(AWAKENED_RANK);
  });

  it('a failed chance keeps every stage, empties Clarity, says why, and waits for Clarity; a pill steadies it', () => {
    const g = game(5);
    g.state.player.luck = 0;
    g.state.soul.rank = AWAKENED_RANK;
    toPeak(g);
    const luck = SOUL_TRIAL_TO[5].choices.findIndex((c) => c.check.kind === 'luck');
    let failed = false;
    for (let i = 0; i < 40 && !failed; i++) {
      g.state.soul.clarity = 100;
      failed = !g.attemptSoulTrial(luck).ok && g.state.soul.rank === AWAKENED_RANK;
    }
    expect(failed).toBe(true);
    expect(g.state.soul.stage).toBe(SOUL_STAGES.length - 1);
    expect(g.state.soul.clarity).toBe(0);
    expect(g.state.soul.shaken).toMatch(/% chance/);
    expect(soulTrialBlocker(g.state)).toMatch(/Clarity 0 of 50/);
    g.state.bank[SOUL_PILL] = 2;
    expect(g.steadySoul()).toBe(true);
    expect(g.steadySoul()).toBe(true);
    expect(soulTrialBlocker(g.state)).toBeNull();
  });

  it('the Luck chance shown is the chance rolled', () => {
    for (const luck of [25, 50, 75, 100]) {
      const g = game(5);
      g.state.player.luck = luck;
      const eff = effectiveLuck(g.state, g.mods());
      const rolls = 4000;
      let hit = 0;
      for (let i = 0; i < rolls; i++) if (luckyRoll(g.state.rng, eff) >= 0.45) hit++;
      expect(Math.abs(luckChance(eff, 0.45) - hit / rolls), `luck ${luck}`).toBeLessThan(0.03);
    }
  });

  it('asks for the realm beside it, and a frail soul goes no higher than its ceiling until mended, with no stones', () => {
    const g = game(4);
    g.state.soul.rank = AWAKENED_RANK;
    toPeak(g);
    expect(soulTrialBlocker(g.state)).toMatch(/asks for/);
    const frail = game(10, 'frail');
    frail.state.soul.rank = 7;
    toPeak(frail);
    expect(soulTrialBlocker(frail.state)).toMatch(/Mend it/);
    frail.state.spiritStones = 0;
    frail.state.bank.soul_essence = 500;
    frail.state.bank.spirit_shard = 50;
    frail.state.bank[SOUL_PILL] = 5;
    expect(frail.mendSoul()).toBe(true);
    expect(frail.state.player.soulStrength).toBe('stable');
    expect(soulTrialBlocker(frail.state)).toBeNull();
  });
});

describe('Eternal Memory', () => {
  it('is earned by filling the Eternal Soul, and carries one answer that passes in a later life', () => {
    const g = game(17);
    g.state.soul.rank = ETERNAL_RANK;
    g.state.soul.stage = SOUL_STAGES.length - 1;
    g.state.soul.force = stageForce(ETERNAL_RANK) - 1;
    g.nurtureSoul();
    g.simulate(60, 5);
    expect(g.state.legacy.soulMemory?.earned).toBe(true);
    const heart = SOUL_TRIAL_TO[5].choices.findIndex((c) => c.check.kind === 'heart');
    expect(g.chooseSoulMemory(5, heart)).toBe(true);
    // A later life with no Dao Heart to speak of: the remembered answer passes all the same.
    g.state.soul = { ...g.state.soul, rank: AWAKENED_RANK, stage: SOUL_STAGES.length - 1, force: stageForce(AWAKENED_RANK), clarity: 100, remnant: true };
    g.state.player.realm = 5;
    g.state.player.daoHeart = 0;
    expect(trialChance(g, 5, heart)).toBe(1);
    expect(g.attemptSoulTrial(heart).ok).toBe(true);
  });
});

describe('what the soul gives', () => {
  it('a rank and its method’s focus, the method only once learned and held', () => {
    const g = game(6);
    g.state.soul.rank = 6;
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
    g.state.soul.rank = 7;
    expect(spiritualSense(g.state)).toBeGreaterThan(before);
    // The front realms grow it too, and Sea Opening's Peak meets Awakened Soul's Early: nothing falls.
    expect(soulSense(1, 0)).toBeGreaterThan(0);
    expect(soulSense(3, 3)).toBeLessThanOrEqual(soulSense(AWAKENED_RANK, 0));
  });

  it('its rank carried into the next life as imprints', () => {
    const g = game(8);
    g.state.soul.rank = 8;
    expect(lifeImprintBreakdown(g.state).some((p) => p.label.startsWith('Soul cultivation'))).toBe(true);
  });

  it('a sealed door can nurture it', () => {
    const g = game(6);
    g.state.soul.rank = 5;
    expect(g.beginSeclusion('season', 'soul')).toBe(true);
    const before = g.state.soul.force + g.state.soul.stage * stageForce(5);
    g.simulate(DAY_REAL_SEC * 3, 5);
    expect(g.state.soul.force + g.state.soul.stage * stageForce(5)).toBeGreaterThan(before);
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
    expect(up.soul).toEqual(newSoulState());
    expect(up.bodyMethod).toBeNull();
  });

  it('from before the Soul Road keeps every soul at its realm by name, with the same bonuses, Sense and Imprints', () => {
    const old: Record<number, string> = { 1: 'Awakened Soul', 3: 'Soul Lamp', 9: 'Eternal Soul' };
    for (const [rank, name] of Object.entries(old)) {
      const raw = JSON.parse(serialize(game(17).state));
      raw.version = 124;
      raw.soul = { rank: Number(rank), stage: 2, force: 100, method: 'cat_soul_soulNeedleScripture', shakenUntil: Date.now() + 1000 };
      raw.sense = { tempered: 24, temperCount: 8 };
      const up = upgradeRaw(raw);
      expect(soulRankName(up.soul.rank)).toBe(name);
      expect(up.soul).toMatchObject({ stage: 2, force: 100, method: 'cat_soul_soulNeedleScripture', clarity: 100, anchor: null });
      expect(up.player.learnedTechniques).toContain(GATHERING_MANUAL);
      // Sense bought with stones is kept as trained Sense, and still widens the Gu aperture.
      expect(up.sense.tempered).toBe(24);
      // Counted by name: the old rank's depth, Sense and Imprints, unchanged.
      const r = Number(rank);
      expect(soulDepth(up.soul.rank, 2)).toBe(r + 0.5);
      expect(soulSense(up.soul.rank, 2)).toBe(r * 30 + 12);
      expect(soulImprints(up.soul.rank)).toBe(r * 4);
    }
  });

  it('gives Eternal Memory to a full Eternal Peak', () => {
    const raw = JSON.parse(serialize(game(17).state));
    raw.version = 124;
    raw.soul = { rank: 9, stage: 3, force: 153_600, method: null, shakenUntil: 0 };
    expect(upgradeRaw(raw).legacy.soulMemory).toEqual({ earned: true, toRank: null, choice: null });
  });
});

describe('nothing spends spirit stones on the soul road', () => {
  it('sitting, trials and mending leave the purse alone', () => {
    const g = game(10, 'frail');
    g.state.spiritStones = 1000;
    g.state.soul.rank = 7;
    g.state.soul.deep = true;
    g.state.bank[SOUL_ESSENCE] = 50;
    g.nurtureSoul();
    g.simulate(3600, 5);
    g.state.bank.spirit_shard = 50;
    g.state.bank[SOUL_ESSENCE] = 500;
    g.state.bank[SOUL_PILL] = 5;
    g.mendSoul();
    expect(g.state.spiritStones).toBe(1000);
  });
});

describe('Deep Contemplation needs Clarity', () => {
  it('is refused at 0 Clarity, and falls back to Still when Clarity runs out', () => {
    const none = game(4);
    none.state.soul.rank = AWAKENED_RANK;
    none.state.soul.clarity = 0;
    none.setSoulDeep(true);
    expect(none.state.soul.deep).toBe(false);
    expect(deepBlocker(none.state)).toMatch(/Clarity is 0/);
    const g = game(4);
    g.state.soul.rank = AWAKENED_RANK;
    g.state.soul.deep = true;
    g.state.soul.clarity = 5;
    g.state.bank[SOUL_ESSENCE] = 1000;
    g.nurtureSoul();
    g.simulate(3600, 5);
    expect(g.state.soul.deep).toBe(false);
    expect(g.state.soul.clarity).toBeGreaterThan(0);
  });
});
