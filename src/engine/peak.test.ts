import { describe, expect, it } from 'vitest';
import { ALL_MAP_REGIONS } from '../data/map';
import { REALMS } from '../data/realms';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { playerStats, statSteps } from './stats';
import { beforeBreakthrough, beforeSeclusion } from './systems/beforeYouGo';
import { roadsBetween } from './systems/map';
import { attemptBreakthrough, breakthroughChance, coreScore, foundationGradeFor } from './systems/cultivation';
import { CORE_STEADY_CHOICES, coreSteadyNow, DUTY_REALM, dutyBlocker, PROJECTION_REALM, setAside, setCoreSteady, setLineageDuty, setProjection, tickCoreSteady, tickProjection, WARD_SHARE, wardMult } from './systems/quietRealms';
import { GUARD_DAYS, acceptGuard, askMasterToPrepare, discipleBreaksThrough, fineGrowth, GUARD_SEC, MASTER_PREPARE_CHANCE, prepareDisciple, tickGuard } from './systems/breakthroughCircle';
import { SKILL_ACTIONS } from '../data/skills';
import { MASTERS } from '../data/lineage';
import { addCultivatedQi, addStability } from './systems/circulation';
import { canPerform, skillCap } from './systems/skills';
import { daosToEnlighten, ENLIGHTEN_CAP_MAX, ENLIGHTEN_EVERY_SEC, ENLIGHTEN_HOLD_MS, grantInsight, heldInsight, spendOnCraft, spendOnDao, spendOnQi, tickEnlightenment } from './systems/enlightenment';
import { sceneTheme } from '../data/breakthroughScenes';
import { currentDeed, deedFor, deedsFor, FAR_LAND_ROADS, farLandRoads, gradeChecks, gradeFromChecks, gradeNow, notePeakArrival, PERFECTION_RATE, perfectionFound, perfectionKind, perfectionNeed, perfectionQi, perfectionReached, PEAK_DEED_CHANCE, playScene, PUSH_STEPS, pushLevel, pushNow, SCENE_CHANCE, sceneBlocker, sceneScore, tickPeak } from './systems/peak';

// Roadmap stage 59, Release 1: a deed at every realm's peak, a grade for every later breakthrough,
// and a list before a step you cannot take back.

function game(realm = 1): Game {
  const g = new Game(createInitialState(59, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  return g;
}

/** Stand at the peak of the realm you are in. */
function toPeak(g: Game): void {
  g.state.player.stage = REALMS[g.state.player.realm].stageNames.length - 1;
}

describe('the deed at the peak', () => {
  it('is asked only at the peak, from Qi Refining on', () => {
    const g = game(1);
    tickPeak(g);
    expect(currentDeed(g.state)).toBeNull();
    toPeak(g);
    tickPeak(g);
    expect(currentDeed(g.state)?.done).toBe(false);
    const mortal = game(0);
    toPeak(mortal);
    tickPeak(mortal);
    expect(currentDeed(mortal.state)).toBeNull();
  });

  it('is fixed by the realm and the life, and drawn from what the realm can ask', () => {
    for (let realm = 1; realm < 17; realm++) {
      expect(deedFor(realm, 3)).toBe(deedFor(realm, 3));
      expect(deedsFor(realm)).toContain(deedFor(realm, 3));
    }
    // A brewed pill is asked only where the breakthrough has a pill of its own.
    expect(deedsFor(1)).toContain('ownPill');
    expect(deedsFor(10)).not.toContain('ownPill');
  });

  it("is done when its counter moves after it was asked, and adds to the chance", () => {
    const g = game(3);
    toPeak(g);
    g.state.player.peakDeed = { realm: 3, id: 'deathsDoor', base: g.state.stats.deathsDoorWins ?? 0, done: false };
    const before = breakthroughChance(g, []).raw;
    tickPeak(g);
    expect(currentDeed(g.state)?.done).toBe(false);
    g.state.stats.deathsDoorWins = (g.state.stats.deathsDoorWins ?? 0) + 1;
    tickPeak(g);
    expect(currentDeed(g.state)?.done).toBe(true);
    expect(breakthroughChance(g, []).raw).toBeCloseTo(before + PEAK_DEED_CHANCE, 5);
  });

  it('a far land is far from where you stood when it was asked', () => {
    const g = game(2);
    toPeak(g);
    g.state.player.peakDeed = { realm: 2, id: 'farLand', base: 0, from: 'azureFoothills', done: false };
    notePeakArrival(g, 'willowmere');
    expect(roadsBetween('azureFoothills', 'willowmere')).toBeLessThan(FAR_LAND_ROADS);
    expect(currentDeed(g.state)?.done).toBe(false);
    notePeakArrival(g, 'mirageSands');
    expect(roadsBetween('azureFoothills', 'mirageSands')).toBeGreaterThanOrEqual(FAR_LAND_ROADS);
    expect(currentDeed(g.state)?.done).toBe(true);
  });

  it('a far land never asks more roads than the map open to your realm holds', () => {
    const g = game(2);
    toPeak(g);
    const from = 'redDust';
    const asked = farLandRoads(2, from);
    expect(asked).toBeGreaterThanOrEqual(1);
    expect(asked).toBeLessThanOrEqual(FAR_LAND_ROADS);
    g.state.player.peakDeed = { realm: 2, id: 'farLand', base: 0, from, done: false };
    expect(currentDeed(g.state)?.ask).toContain(asked === 1 ? 'one road' : `${asked} roads`);
    // Every open place is at most `asked` roads off, so the farthest one finishes the deed.
    const open = ALL_MAP_REGIONS.filter((r) => r.realmReq <= 2 && Number.isFinite(roadsBetween(from, r.id)));
    const farthest = open.reduce((a, r) => (roadsBetween(from, r.id) > roadsBetween(from, a.id) ? r : a));
    expect(roadsBetween(from, farthest.id)).toBeGreaterThanOrEqual(asked);
    notePeakArrival(g, farthest.id);
    expect(currentDeed(g.state)?.done).toBe(true);
  });

  it('makes the Foundation finer', () => {
    const plain = foundationGradeFor(0.5, 0.5, 70, 0);
    const withDeed = foundationGradeFor(0.5, 0.5, 70, 0, 1);
    const order = ['cracked', 'flawed', 'standard', 'perfect', 'heavenly'];
    expect(order.indexOf(withDeed)).toBeGreaterThan(order.indexOf(plain));
  });
});

describe('the grade of a breakthrough', () => {
  it('reads one step for each of four checks, with no luck in it', () => {
    expect(gradeFromChecks([{ met: true }, { met: true }, { met: true }, { met: true }])).toBe('heavenly');
    expect(gradeFromChecks([{ met: true }, { met: false }, { met: true }, { met: true }])).toBe('perfect');
    expect(gradeFromChecks([{ met: true }, { met: false }, { met: true }, { met: false }])).toBe('fine');
    expect(gradeFromChecks([{ met: false }, { met: false }, { met: true }, { met: false }])).toBe('ordinary');
  });

  it('checks the deed, flaws, purity and Dao Heart', () => {
    const g = game(6);
    toPeak(g);
    g.state.player.peakDeed = { realm: 6, id: 'deathsDoor', base: 0, done: true };
    g.state.circulation.flaws = 0;
    g.state.circulation.purity = 85;
    g.state.player.daoHeart = 75;
    expect(gradeFromChecks(gradeChecks(g.state))).toBe('heavenly');
    g.state.circulation.purity = 60;
    expect(gradeFromChecks(gradeChecks(g.state))).toBe('perfect');
  });

  it("raises the realm's base stats, and the breakdown says so", () => {
    const g = game(6);
    const plain = playerStats(g.state, g.mods()).attack;
    g.state.player.realmGrade = 'heavenly';
    g.invalidate();
    const raised = playerStats(g.state, g.mods()).attack;
    expect(raised).toBeGreaterThan(plain);
    const steps = statSteps(g.state, g.mods(), 'attack');
    expect(steps.some((s) => s.label === 'Heavenly breakthrough')).toBe(true);
    expect(steps[steps.length - 1].after).toBeCloseTo(raised, 3);
  });
});

describe('before a step you cannot take back', () => {
  it('lists a deed not done and an injury, and nothing when all is ready', () => {
    // Toward Foundation, whose chance stands well clear of the 1% floor, so an injury really costs.
    const g = game(1);
    toPeak(g);
    g.state.player.peakDeed = { realm: 1, id: 'equal', base: 0, done: true };
    g.state.circulation.flaws = 0;
    g.state.circulation.purity = 90;
    g.state.player.daoHeart = 90;
    g.state.player.toxicity = 0;
    expect(beforeBreakthrough(g, [])).toEqual([]);
    g.state.player.peakDeed.done = false;
    g.state.buffs.push({ id: 'meridianInjury', name: 'Meridian Injury', kind: 'injury', modifiers: [], remainingSec: 120 });
    const lines = beforeBreakthrough(g, []).map((x) => x.text);
    expect(lines.some((t) => t.startsWith('The deed at the peak is not done'))).toBe(true);
    expect(lines.some((t) => t.startsWith('Meridian Injury heals in'))).toBe(true);
  });

  it('says nothing of a part that cannot move a chance held at the floor', () => {
    const g = game(6);
    toPeak(g);
    g.state.player.peakDeed = { realm: 6, id: 'equal', base: 0, done: true };
    g.state.circulation.flaws = 30; // far below the floor, with or without the injury
    g.state.buffs.push({ id: 'meridianInjury', name: 'Meridian Injury', kind: 'injury', modifiers: [], remainingSec: 120 });
    expect(breakthroughChance(g, []).raw).toBeLessThan(-0.5);
    expect(beforeBreakthrough(g, []).some((l) => l.text.startsWith('Meridian Injury'))).toBe(false);
  });

  it('a seclusion names the jobs it holds up', () => {
    const g = game(2);
    g.state.activityQueue = [{ kind: 'activity', activity: 'meditate', sec: 60, done: 0 } as never];
    const lines = beforeSeclusion(g, 'short', 0).map((x) => x.text);
    expect(lines.some((t) => t.includes('in your queue'))).toBe(true);
  });
});

describe('the save', () => {
  it('a save from before the stage has no deed and no grade', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown> & { player: Record<string, unknown> };
    raw.version = 148;
    delete raw.player.peakDeed;
    delete raw.player.realmGrade;
    const state = upgradeRaw(raw);
    expect(state.player.peakDeed).toBeNull();
    expect(state.player.realmGrade).toBeNull();
  });
});

describe('the breakthrough scene (release 2)', () => {
  /** At the peak with a full base: where the scene opens. */
  function atBottleneck(realm: number): Game {
    const g = game(realm);
    toPeak(g);
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    return g;
  }

  it('opens only at a full base, is played once a try, and adds its share to the chance', () => {
    const early = game(3);
    expect(sceneBlocker(early.state)).not.toBeNull();
    const g = atBottleneck(3);
    const before = breakthroughChance(g, []).raw;
    expect(playScene(g, 4)).toBe(true);
    expect(sceneScore(g.state)).toBeCloseTo(0.8, 5);
    expect(breakthroughChance(g, []).raw).toBeCloseTo(before + 0.8 * SCENE_CHANCE, 5);
    expect(playScene(g, 5)).toBe(false);
    expect(sceneScore(g.state)).toBeCloseTo(0.8, 5);
  });

  it('is spent by the attempt, whatever comes of it', () => {
    // Toward Foundation, which asks nothing but a full base, so the attempt is made.
    const g = atBottleneck(1);
    playScene(g, 5);
    expect(attemptBreakthrough(g, [])).not.toBeNull();
    expect(g.state.player.scene).toBeNull();
  });

  it('a clean scene makes up for one missed check of the grade, never past Heavenly', () => {
    const g = atBottleneck(6);
    g.state.player.peakDeed = { realm: 6, id: 'deathsDoor', base: 0, done: true };
    g.state.circulation.flaws = 0;
    g.state.circulation.purity = 60;
    g.state.player.daoHeart = 75;
    expect(gradeNow(g.state)).toBe('perfect');
    playScene(g, 4);
    expect(gradeNow(g.state)).toBe('heavenly');
  });

  it('has a theme for every realm that can be broken into', () => {
    for (let t = 1; t < REALMS.length; t++) expect(sceneTheme(t).beats).toHaveLength(5);
  });
});

describe('pushing past the goal (release 2)', () => {
  it('fills in steps that each take longer, to three', () => {
    expect(pushLevel(299)).toBe(0);
    expect(pushLevel(300)).toBe(1);
    expect(pushLevel(899)).toBe(1);
    expect(pushLevel(900)).toBe(2);
    expect(pushLevel(1800)).toBe(3);
    expect(pushLevel(10_000)).toBe(3);
  });

  it('stability past a full peak goes into the push, and the new realm keeps it', () => {
    const g = game(6);
    toPeak(g);
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    addStability(g, 350);
    expect(pushNow(g.state).level).toBe(1);
    expect(g.state.circulation.stability).toBe(100);
    addStability(g, 10_000);
    expect(pushNow(g.state).level).toBe(PUSH_STEPS.length);
    // Below the peak, stability is the base's own.
    const low = game(6);
    low.state.circulation.phase = 'stabilize';
    low.state.circulation.stability = 50;
    addStability(low, 20);
    expect(low.state.player.push).toBeNull();
  });

  it('leaves the first realm as calm as it was: no push and no tenth level at Body Tempering', () => {
    const g = game(0);
    toPeak(g);
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    addStability(g, 10_000);
    addCultivatedQi(g, 1e9);
    expect(g.state.player.push).toBeNull();
    expect(g.state.player.perfection).toBeNull();
  });

  it("raises the realm's base stats once you stand in it", () => {
    const g = game(6);
    const plain = playerStats(g.state, g.mods()).maxHp;
    g.state.player.realmPush = 3;
    g.invalidate();
    expect(playerStats(g.state, g.mods()).maxHp).toBeGreaterThan(plain);
    expect(statSteps(g.state, g.mods(), 'attack').some((s) => s.label === 'Pressed past the goal')).toBe(true);
  });
});

describe('past the peak (release 3)', () => {
  function fullPeak(realm: number): Game {
    const g = game(realm);
    toPeak(g);
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    return g;
  }

  it('a four-stage realm presses on toward Great Perfection at half pace', () => {
    const g = fullPeak(5);
    expect(perfectionKind(5)).toBe('great');
    expect(perfectionFound(g.state)).toBe(true);
    const need = perfectionNeed(g.state);
    addCultivatedQi(g, need);
    expect(perfectionQi(g.state)).toBeCloseTo(need * PERFECTION_RATE, 3);
    expect(perfectionReached(g.state)).toBe(false);
    addCultivatedQi(g, need);
    expect(perfectionReached(g.state)).toBe(true);
  });

  it('a nine-level realm hides its tenth until you have pressed past the goal', () => {
    const g = fullPeak(1);
    expect(perfectionKind(1)).toBe('tenth');
    expect(perfectionFound(g.state)).toBe(false);
    addCultivatedQi(g, perfectionNeed(g.state));
    expect(perfectionQi(g.state)).toBe(0);
    g.state.player.push = { realm: 1, stability: PUSH_STEPS[0] };
    expect(perfectionFound(g.state)).toBe(true);
  });

  it('is carried into the next realm, raising its base stats and stepping up the grade', () => {
    const g = fullPeak(6);
    g.state.player.peakDeed = { realm: 6, id: 'deathsDoor', base: 0, done: true };
    g.state.circulation.flaws = 0;
    g.state.circulation.purity = 60;
    g.state.player.daoHeart = 75;
    expect(gradeNow(g.state)).toBe('perfect');
    g.state.player.perfection = { realm: 6, qi: perfectionNeed(g.state) };
    expect(gradeNow(g.state)).toBe('heavenly');
    const plain = game(6);
    const before = playerStats(plain.state, plain.mods()).attack;
    plain.state.player.realmPerfect = 'great';
    plain.invalidate();
    expect(playerStats(plain.state, plain.mods()).attack).toBeGreaterThan(before);
  });
});

describe('enlightenment (release 3)', () => {
  it('comes now and then while you are busy, never while the game catches up, one at a time', () => {
    const g = game(2);
    g.state.action = { type: 'meditate' };
    tickEnlightenment(g, 20 * 3600, true, 0);
    expect(heldInsight(g.state, 0)).toBeNull();
    tickEnlightenment(g, ENLIGHTEN_EVERY_SEC * 1.6, false, 0);
    expect(heldInsight(g.state, 0)).not.toBeNull();
    const clock = g.state.player.enlightenment.clock;
    tickEnlightenment(g, ENLIGHTEN_EVERY_SEC * 2, false, 0);
    expect(g.state.player.enlightenment.clock).toBe(clock);
  });

  it('fades unspent after an hour of real time', () => {
    const g = game(2);
    grantInsight(g, 1000);
    expect(heldInsight(g.state, 1000 + ENLIGHTEN_HOLD_MS - 1)).not.toBeNull();
    tickEnlightenment(g, 1, false, 1000 + ENLIGHTEN_HOLD_MS);
    expect(g.state.player.enlightenment.held).toBeNull();
  });

  it('spent on qi fills a quarter of the stage', () => {
    const g = game(2);
    g.state.circulation.phase = 'accumulate';
    g.state.player.cultivation = 0;
    grantInsight(g, 0);
    expect(spendOnQi(g, 0)).toBe(true);
    expect(g.state.player.cultivation).toBeGreaterThan(0);
    expect(spendOnQi(g, 0)).toBe(false);
  });

  it("spent on a craft raises that craft's ceiling for this life, to a limit", () => {
    const g = game(2);
    const base = skillCap(g.state, 'alchemy');
    for (let i = 0; i < 5; i++) {
      grantInsight(g, 0);
      spendOnCraft(g, 'alchemy', 0);
    }
    expect(skillCap(g.state, 'alchemy')).toBe(base + ENLIGHTEN_CAP_MAX);
    expect(skillCap(g.state, 'mining')).toBe(base);
  });

  it('spent on a Dao adds to its insight', () => {
    const g = game(3);
    const id = daosToEnlighten(g.state)[0];
    const before = g.state.daos[id].percent;
    grantInsight(g, 0);
    expect(spendOnDao(g, id, 0)).toBe(true);
    expect(g.state.daos[id].percent).toBeGreaterThan(before);
  });
});

describe('the quiet realms (release 4)', () => {
  function fullPeak(realm: number): Game {
    const g = game(realm);
    toPeak(g);
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    return g;
  }

  it('a core steadied before forming holds the try until done, then makes the core finer', () => {
    const g = fullPeak(2);
    const before = coreScore(g.state, 0.3, 0.5);
    expect(setCoreSteady(g, 1)).toBe(true);
    expect(breakthroughChance(g, []).requirements.some((r) => r.label.startsWith('Core steadied') && !r.met)).toBe(true);
    g.state.action = { type: 'meditate' };
    tickCoreSteady(g, 3600);
    expect(coreSteadyNow(g.state)?.done).toBe(true);
    expect(coreScore(g.state, 0.3, 0.5)).toBeCloseTo(before + CORE_STEADY_CHOICES[0].score, 5);
  });

  it('changing your mind keeps what you have sat of the steadying', () => {
    const g = fullPeak(2);
    setCoreSteady(g, 4);
    g.state.action = { type: 'meditate' };
    tickCoreSteady(g, 1800);
    expect(setCoreSteady(g, 0)).toBe(true);
    expect(coreSteadyNow(g.state)).toBeNull();
    tickCoreSteady(g, 1800);
    expect(setCoreSteady(g, 4)).toBe(true);
    expect(coreSteadyNow(g.state)?.sec).toBe(1800);
  });

  it('a soul projection tends its job only while you fight, never with what the queue set aside', () => {
    const g = game(PROJECTION_REALM);
    const herb = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.inputs.length === 0 && canPerform(g.state, a).ok)!;
    expect(setProjection(g, herb.id)).toBe(true);
    const out = herb.outputs.find((o) => o.chance === undefined)!.itemId;
    const had = g.state.bank[out] ?? 0;
    g.state.action = { type: 'meditate' };
    tickProjection(g, 3600);
    expect(g.state.bank[out] ?? 0).toBe(had);
    g.state.action = { type: 'combat', regionId: 'azureFoothills', monsterId: 'spiritRabbit' };
    tickProjection(g, 3600);
    expect(g.state.bank[out] ?? 0).toBeGreaterThan(had);
  });

  it('what the queue needs is set aside', () => {
    const g = game(PROJECTION_REALM);
    const brew = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.inputs.length > 0)!;
    g.state.activityQueue = [{ kind: 'craft', actionId: brew.id, qty: 3, made: 1 }];
    const aside = setAside(g.state);
    for (const i of brew.inputs) expect(aside[i.itemId]).toBe(i.qty * 2);
  });

  it('a disciple guarding the ward makes the gate hold harder, and only with a sect', () => {
    const g = game(DUTY_REALM);
    g.state.lineage.disciples = [{ uid: 1, name: 'Wen', gender: 'female', grade: 'human', realm: 3, progress: 0, taughtCount: 0, takenAt: 0, background: '', closeness: 0, read: 0, choice: null, timeDate: null }];
    expect(dutyBlocker(g.state, 1, 'ward')).not.toBeNull();
    g.state.ownSect.founded = true;
    expect(setLineageDuty(g, 1, 'ward')).toBe(true);
    expect(wardMult(g.state)).toBeCloseTo(1 + WARD_SHARE, 5);
  });
});

describe('others at a breakthrough (release 4)', () => {
  it('your master prepares one breakthrough a life', () => {
    const g = game(3);
    toPeak(g);
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    g.state.lineage.masterId = MASTERS[0].id;
    const before = breakthroughChance(g, []).raw;
    expect(askMasterToPrepare(g)).toBe(true);
    expect(breakthroughChance(g, []).raw).toBeCloseTo(before + MASTER_PREPARE_CHANCE, 5);
    expect(askMasterToPrepare(g)).toBe(false);
  });

  it('a prepared disciple lands finer and grows faster after', () => {
    const g = game(4);
    g.state.spiritStones = 1e12;
    const d = { uid: 2, name: 'Lu', gender: 'male' as const, grade: 'human' as const, realm: 1, progress: 0.6, taughtCount: 0, takenAt: 0, background: '', closeness: 0, read: 0, choice: null, timeDate: null };
    g.state.lineage.disciples = [d];
    expect(prepareDisciple(g, 2)).toBe(true);
    discipleBreaksThrough(g, g.state.lineage.disciples[0]);
    const after = g.state.lineage.disciples[0];
    expect(after.realm).toBe(2);
    expect(after.prepared).toBe(false);
    expect(fineGrowth(after)).toBeGreaterThan(1);
  });

  it('standing guard for a friend: they return it at your next try', () => {
    const g = game(3);
    g.state.player.guard = { id: Object.keys(g.state.companions.affinity)[0] ?? 'lingXue', untilDay: 999, needSec: GUARD_SEC, sec: 0, accepted: false };
    expect(acceptGuard(g)).toBe(true);
    g.state.action = { type: 'meditate' };
    tickGuard(g, GUARD_SEC);
    expect(g.state.player.guard).toBeNull();
    expect(g.state.player.guardOwed).not.toBeNull();
  });

  it('a watch can be kept within its window, and is refused behind a sealed door', () => {
    const g = game(3);
    const today = Math.floor(g.state.time.worldSec / 240);
    g.state.player.guard = { id: 'lingXue', untilDay: today + GUARD_DAYS, needSec: GUARD_SEC, sec: 0, accepted: false };
    expect(GUARD_DAYS * 240).toBeGreaterThan(GUARD_SEC);
    g.state.seclusion.termId = 'anyTerm';
    expect(acceptGuard(g)).toBe(false);
    expect(g.state.player.guard?.accepted).toBe(false);
    g.state.seclusion.termId = null;
    expect(acceptGuard(g)).toBe(true);
    g.state.action = { type: 'meditate' };
    g.state.seclusion.termId = 'anyTerm';
    tickGuard(g, 600);
    expect(g.state.player.guard?.sec).toBe(0);
    g.state.seclusion.termId = null;
    tickGuard(g, GUARD_SEC);
    expect(g.state.player.guardOwed).not.toBeNull();
  });

  it('a friend’s ask waits while you are sealed in, with its days kept', () => {
    const g = game(4);
    const today = Math.floor(g.state.time.worldSec / 240);
    g.state.player.guardDay = today;
    g.state.player.guard = { id: 'lingXue', untilDay: today + 2, needSec: GUARD_SEC, sec: 0, accepted: false };
    g.state.seclusion.termId = 'anyTerm';
    g.state.time.worldSec += 240 * 5;
    tickGuard(g, 1);
    expect(g.state.player.guard?.untilDay).toBe(today + 7);
    g.state.seclusion.termId = null;
    tickGuard(g, 1);
    expect(g.state.player.guard).not.toBeNull();
  });
});
