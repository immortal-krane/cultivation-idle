import { marginIngredient } from './systems/imprintCraft';
import { describe, expect, it } from 'vitest';
import { KINDNESS_AGAIN_SEC, KINDNESS_ID, VERSE_CAP, VERSE_SHARE } from '../data/carry';
import { MONSTERS } from '../data/combat';
import { PERK_BY_ID } from '../data/legacy';
import { ALL_DAO_ORDER } from '../data/daos';
import { LOST_RECIPES } from '../data/roads';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { commandBlocker } from './rankedAscent';
import { serialize, upgradeRaw } from './save';
import type { PersonalDiscipleState } from './state';
import { carryChoose, nextCarry } from './systems/carry';
import { addItem, itemCount } from './systems/inventory';
import { runTribulation, stormSetup, TALISMAN_ID } from './systems/tribulation';
import { ASHES_MULT } from '../data/imprints';
import { impOf } from './systems/imprints';
import { REALMS, stageRequirement } from '../data/realms';
import { DAY_REAL_SEC } from '../data/time';
import { mirrorAnswerable, runTrial, startMirrorHour, trialResolve } from './systems/heartDemon';
import { takeWound } from './systems/aroundFights';
import { secondPathChoices } from './systems/secondPath';
import { xpForLevel } from './xp';
import { heldBreath, holdBlocker, inSeclusion, seclusionProgress } from './systems/seclusion';
import { visitDisciple } from './systems/carryVisits';
import { killExperience } from './systems/combat';
import { failBreakthrough } from './systems/cultivation';
import { gainInsight, highestOpenDaoPick } from './systems/dao';
import { daoInsightBar } from '../data/daos';
import { endLife, perkBuyCheck, rebirthState } from './systems/legacy';
import { imprintRoute } from './systems/legacyPlan';
import { TREE } from '../data/legacy';
import { merchantStock } from './systems/merchants';
import { dismissOpportunity, expireOpportunities, resolveOpportunity, tickOpportunities } from './systems/opportunities';
import { MERCHANTS } from '../data/merchants';
import { CROPS } from '../data/farming';
import { plantEmpty, plotCount, tickFarming } from './systems/farming';
import { HUNT_DRY, MOUNTAIN_SEC } from '../data/carry';
import { climbImprints } from './systems/legacy';
import { firstMountainMult, tickCultivation, cultivationRate } from './systems/cultivation';
import { callFavourEncounter, favourEncounters, favourReady, huntLeft, markable } from './systems/fortuneMarks';
import { killSpoils } from './systems/combat';

// What a life carries forward (data/carry.ts).

function engrave(g: Game, ...perks: string[]) {
  for (const id of perks) g.state.legacy.perks[id] = 1;
  g.invalidate();
}

/** Through the wheel, and the save written and read back, as a closed and reopened game would. */
function turn(g: Game, cause: 'voluntary' | 'oldAge' = 'voluntary') {
  endLife(g, cause);
  const next = rebirthState(g.state)!;
  next.created = true;
  g.state = upgradeRaw(JSON.parse(serialize(next)));
  g.invalidate();
  return g.state;
}

function realm(g: Game, r: number) {
  g.state.player.realm = r;
  g.invalidate();
}

describe('engraving the carried perks', () => {
  it('asks the exact price and the node it grows from', () => {
    const g = newSimGame(4);
    g.state.legacy.imprints = 1000;
    expect(perkBuyCheck(g.state, 'discipleRemembers').reason).toMatch(/Soul-Bound Abode/);
    engrave(g, 'steadyBase');
    g.state.legacy.imprints = PERK_BY_ID.wallRemembers.baseCost - 1;
    expect(perkBuyCheck(g.state, 'wallRemembers').ok).toBe(false);
    g.state.legacy.imprints += 1;
    g.buyPerk('wallRemembers');
    expect(g.state.legacy.perks.wallRemembers).toBe(1);
    expect(g.state.legacy.imprints).toBe(0);
  });

  it('carries nothing without the perk, and none of its choices are ranked commands', () => {
    const g = newSimGame(4);
    killExperience(g, Object.values(MONSTERS).find((m) => m.boss)!);
    expect(carryChoose(g, { perk: 'familiarOpponent', value: g.state.legacy.carry!.life.bosses![0] })).toBe(false);
    expect(nextCarry(g.state)?.active).toEqual({});
    for (const op of ['carryChoose', 'visitDisciple']) expect(commandBlocker({ at: 0, op, args: [] })).toMatch(/not allowed/);
  });

  it('loads an older save with nothing carried, and drops what it cannot read', () => {
    const g = newSimGame(4);
    const raw = JSON.parse(serialize(g.state));
    delete raw.sum;
    raw.version = 161;
    expect(upgradeRaw(raw).legacy.carry).toBeUndefined();
    raw.legacy.carry = { life: { bosses: ['nobody'] }, picks: 5, active: { familiar: { monsterId: 'nobody' } } };
    expect(upgradeRaw(raw).legacy.carry).toMatchObject({ life: { bosses: [] }, picks: {}, active: {} });
  });
});

describe('the wall remembers', () => {
  it('gives back all a failure took, the first at each realm, and nothing for a free failure', () => {
    const g = newSimGame(4);
    const s = g.state;
    engrave(g, 'wallRemembers');
    s.legacy.highestRealm = 2;
    realm(g, 1);
    s.player.cultivation = 0;
    expect(failBreakthrough(g)).toBe(0);
    s.player.cultivation = 100;
    const back = failBreakthrough(g);
    expect(back).toBeGreaterThan(0);
    // All of the loss (the rework of 2026-12-06): nothing held is lost.
    expect(s.player.cultivation).toBeCloseTo(100, 6);
    s.player.cultivation = 100;
    expect(failBreakthrough(g)).toBe(0);
    // A realm no earlier life broke into gives nothing.
    realm(g, 2);
    s.player.cultivation = 100;
    expect(failBreakthrough(g)).toBe(0);
  });
});

describe('the unfinished verse', () => {
  it('banks half of what was earned, up to a level, and gives it back over three genuine insights', () => {
    const g = newSimGame(4);
    realm(g, 3);
    engrave(g, 'unfinishedVerse');
    const id = highestOpenDaoPick(g.state);
    gainInsight(g, id, 30);
    const earned = g.state.legacy.carry!.life.daoEarned![id]!;
    expect(earned).toBeGreaterThan(0);
    const s = turn(g, 'oldAge');
    const points = s.legacy.carry!.active.verse!.points;
    expect(points).toBeCloseTo(Math.min(VERSE_CAP, earned * VERSE_SHARE), 1);
    realm(g, 3);
    // The trickle of contemplation is no insight: it releases nothing.
    let before = s.daos[id].percent;
    gainInsight(g, id, 1e-6);
    expect(s.legacy.carry!.active.verse!.left).toBeUndefined();
    const genuineGain = daoInsightBar(id, s.daos[id].level) * 0.02;
    for (let i = 0; i < 3; i++) {
      before = s.daos[id].percent;
      const had = s.legacy.carry!.life.daoEarned![id] ?? 0;
      gainInsight(g, id, genuineGain);
      const own = s.legacy.carry!.life.daoEarned![id]! - had;
      expect(s.daos[id].percent).toBeCloseTo(before + own + points / 3, 6);
    }
    expect(s.legacy.carry!.active.verse!.used).toBe(true);
    const had = s.legacy.carry!.life.daoEarned![id]!;
    before = s.daos[id].percent;
    gainInsight(g, id, genuineGain);
    expect(s.daos[id].percent - before).toBeCloseTo(s.legacy.carry!.life.daoEarned![id]! - had, 6);
  });
});

describe('the master’s margin', () => {
  it('a lost recipe costs one less of its dearest ingredient, every batch', () => {
    const recipe = LOST_RECIPES.find((r) => r.skill === 'cuisine' && marginIngredient(r) && marginIngredient(r)!.qty > 1)!;
    const back = marginIngredient(recipe)!;
    const g = newSimGame(4);
    const cook = () => {
      const s = g.state;
      realm(g, 3);
      s.skills[recipe.skill].xp = 1e7;
      for (const i of recipe.inputs) s.bank[i.itemId] = 1000;
      s.crafting.fireMode = 'gentle';
      g.startSkill(recipe.id);
      g.simulate(recipe.intervalSec * 1.5, 0.5);
      s.action = { type: 'meditate' };
      return 1000 - (s.bank[back.itemId] ?? 0);
    };
    g.state.roads.recipes.push(recipe.id);
    const plain = cook();
    engrave(g, 'mastersMargin');
    expect(plain).toBe(back.qty);
    expect([cook(), cook(), cook(), cook()]).toEqual([1, 2, 3, 4].map(() => back.qty - 1));
  });
});

describe('an unpaid kindness', () => {
  it('finds you in the next life, waits when let pass, and is repaid once', () => {
    const g = newSimGame(4);
    engrave(g, 'unpaidKindness');
    realm(g, 1);
    g.state.bank.minor_healing_pill = 10;
    g.state.opportunities.inbox = [{ uid: 900, id: 'villagePlague', foundAt: 0, realm: 1, rivalId: null, companionId: null }];
    resolveOpportunity(g, 900, 'give');
    expect(g.state.legacy.carry!.life.deeds).toHaveLength(1);
    turn(g);
    const here = () => g.state.opportunities.inbox.find((o) => o.id === KINDNESS_ID);
    g.state.opportunities.inbox = [];
    tickOpportunities(g, 0);
    expect(here(), 'not before the realm the deed asked').toBeUndefined();
    realm(g, 1);
    tickOpportunities(g, 0);
    expect(here()!.fill!.deed).toMatch(/healing pills/);
    expireOpportunities(g, Number.MAX_SAFE_INTEGER);
    expect(here()).toBeDefined();
    dismissOpportunity(g, here()!.uid);
    tickOpportunities(g, 0);
    expect(here()).toBeUndefined();
    g.state.time.worldSec += KINDNESS_AGAIN_SEC;
    tickOpportunities(g, 0);
    const merchant = MERCHANTS[0];
    const full = merchantStock(g.state, merchant, 1).map((o) => o.price);
    resolveOpportunity(g, here()!.uid, 'merchant');
    const cut = merchantStock(g.state, merchant, 1).map((o) => o.price);
    expect(cut.reduce((a, b) => a + b, 0)).toBeLessThan(full.reduce((a, b) => a + b, 0) || Infinity);
    tickOpportunities(g, 0);
    expect(here()).toBeUndefined();
    expect(g.state.legacy.carry!.active.kindness!.status).toBe('used');
  });
});

describe('a disciple remembers', () => {
  const disciple: PersonalDiscipleState = { uid: 7, name: 'Lin Shu', gender: 'female', grade: 'earth', realm: 1, progress: 0, taughtCount: 0, takenAt: 0, background: 'ashVillage', closeness: 70, read: 0, choice: null, timeDate: null };

  function given(task: 'garden' | 'teaching' | 'letter') {
    const g = newSimGame(4);
    engrave(g, 'soulBoundAbode', 'discipleRemembers');
    realm(g, 4);
    g.state.lineage.disciples = [{ ...disciple }];
    gainInsight(g, highestOpenDaoPick(g.state), 20);
    expect(carryChoose(g, { perk: 'discipleRemembers', value: { uid: 7, origin: 'abode', task } })).toBe(true);
    return g;
  }

  it('carries nobody who was no longer yours at the wheel', () => {
    const g = given('garden');
    g.state.lineage.disciples = [];
    expect(turn(g).legacy.carry!.active.disciple).toBeUndefined();
  });

describe('the carry nodes on the Imprint Tree', () => {
  it('stand one on each branch, and the route planner reaches each through the node it grows from', () => {
    const carry = TREE.filter((n) => PERK_BY_ID[n.perk].kind === 'carry');
    const s = newSimGame(1).state;
    for (const n of carry) {
      const route = imprintRoute(s, n.perk)!;
      expect(route.steps.at(-1)!.perk).toBe(n.perk);
      // A node that wants every parent reaches each; one that opens from either side, one of them.
      const reached = n.from.filter((from) => route.steps.some((x) => x.perk === from));
      expect(reached.length).toBe(n.needs === 'all' ? n.from.length : Math.min(1, n.from.length));
    }
  });
});
});

// The perks made passive in the Legacy rework (familiar opponents, disciples, roads, the sect, the
// chair, twins, One Breath, the almanac, incense) are tested in legacyPassive.test.ts.

// ── The sixteen nodes of stage 69 ───────────────────────────────────────────────────────────────

function atStorm(seed = 21): Game {
  const g = newSimGame(seed);
  const s = g.state;
  s.player.realm = 2;
  s.player.stage = REALMS[2].stageNames.length - 1;
  s.player.cultivation = stageRequirement(2, s.player.stage);
  g.invalidate();
  s.player.hp = 1;
  s.bank = {};
  addItem(s, TALISMAN_ID, 5);
  return g;
}

describe('Ashes of the Storm', () => {
  it('a storm lost to the lightning makes the next storm into that realm strike at three quarters', () => {
    const g = atStorm();
    engrave(g, 'ashesOfStorm');
    const first = runTribulation(g, 3);
    expect(first.survivedLightning).toBe(false);
    expect(g.state.legacy.carry?.life.imp?.ashesFor).toBe(3);
    expect(stormSetup(g, 3).ashes).toBe(true);
    // The same storm with and without the ashes: every bolt lands at ASHES_MULT.
    const soft = atStorm(33);
    engrave(soft, 'ashesOfStorm');
    impOf(soft.state).ashesFor = 3;
    const hard = atStorm(33);
    engrave(hard, 'ashesOfStorm');
    const a = runTribulation(soft, 3).bolts[0].damage;
    const b = runTribulation(hard, 3).bolts[0].damage;
    expect(a / b).toBeCloseTo(ASHES_MULT, 1);
    // The retry spends it, and losing again leaves new ashes (never stacked).
    expect(soft.state.legacy.carry?.life.imp?.ashesFor).toBe(3);
    // A storm toward another realm leaves it waiting.
    expect(stormSetup(g, 4).ashes).toBe(false);
  });

  it('does nothing without the perk', () => {
    const g = atStorm();
    runTribulation(g, 3);
    expect(g.state.legacy.carry?.life.imp?.ashesFor).toBeUndefined();
    expect(stormSetup(g, 3).ashes).toBe(false);
  });
});

describe('Sealed Breath', () => {
  it('holds a term where it stopped, one at a time and as often as you like, and takes it up at the same day', () => {
    const g = newSimGame(22);
    realm(g, 2);
    engrave(g, 'sealedBreath');
    expect(g.beginSeclusion('season')).toBe(true);
    g.state.time.worldSec += DAY_REAL_SEC * 10;
    expect(g.holdBreath()).toBe(true);
    expect(inSeclusion(g.state)).toBe(false);
    expect(heldBreath(g.state)!.servedDays).toBeCloseTo(10, 5);
    // The days the door stood open are not counted.
    g.state.time.worldSec += DAY_REAL_SEC * 25;
    expect(g.resumeBreath()).toBe(true);
    expect(seclusionProgress(g.state).served).toBe(10);
    expect(heldBreath(g.state)).toBeNull();
    // No longer once a life: held again after it was taken up.
    expect(holdBlocker(g.state)).toBeNull();
    g.state.time.worldSec += DAY_REAL_SEC * 5;
    expect(g.holdBreath()).toBe(true);
    expect(heldBreath(g.state)!.servedDays).toBeCloseTo(15, 5);
    // One at a time: a second term begun while one is held cannot be held too.
    expect(g.beginSeclusion('season')).toBe(true);
    expect(holdBlocker(g.state)).toMatch(/already held/);
    expect(g.holdBreath()).toBe(false);
    g.breakSeclusion();
    turn(g);
    expect(holdBlocker(g.state)).toBe('You are not sealed in.');
    expect(commandBlocker({ op: 'holdBreath', args: [], at: 0 })).toMatch(/not allowed/);
  });

  it('is not offered without the perk', () => {
    const g = newSimGame(23);
    realm(g, 2);
    g.beginSeclusion('season');
    expect(g.holdBreath()).toBe(false);
    expect(inSeclusion(g.state)).toBe(true);
  });
});

describe('Mirror Answers', () => {
  it('answers each demon of the last trial once: owned adds resolve at its next trial, changed doubles an hour if passed', () => {
    const g = newSimGame(24);
    realm(g, 2);
    runTrial(g, 3);
    expect(mirrorAnswerable(g.state)).toEqual([]);
    engrave(g, 'mirrorAnswers');
    const demon = mirrorAnswerable(g.state)[0];
    expect(demon).toBeTruthy();
    const plain = trialResolve(g.state, g.mods().heartDemonResist);
    expect(g.answerDemon(demon.id, 'own')).toBe(true);
    expect(g.answerDemon(demon.id, 'deny')).toBe(false);
    expect(trialResolve(g.state, g.mods().heartDemonResist)).toBeCloseTo(plain * 1.08, 6);
    runTrial(g, 3);
    // Read once: the trial after it is ordinary.
    expect(g.state.legacy.carry!.life.mirror![demon.id].used).toBe(true);
    const after = trialResolve(g.state, g.mods().heartDemonResist);
    delete g.state.legacy.perks.mirrorAnswers;
    expect(trialResolve(g.state, g.mods().heartDemonResist)).toBeCloseTo(after, 6);
    expect(commandBlocker({ op: 'answerDemon', args: [demon.id, 'own'], at: 0 })).toMatch(/not allowed/);
  });

  it('a changed answer that holds doubles cultivation for an hour, from the next meditation', () => {
    const g = newSimGame(25);
    realm(g, 2);
    engrave(g, 'mirrorAnswers');
    runTrial(g, 3);
    const demon = mirrorAnswerable(g.state)[0];
    g.answerDemon(demon.id, 'deny');
    g.state.player.daoHeart = 100;
    for (const d of ALL_DAO_ORDER) if (g.state.daos[d]) g.state.daos[d].level = 9;
    g.invalidate();
    g.state.action = { type: 'combat', regionId: 'x' } as never;
    const report = runTrial(g, 3);
    expect(report.passed).toBe(true);
    // Kept while you are away from the cushion, begun when you sit.
    startMirrorHour(g);
    expect(g.state.buffs.find((b) => b.id === 'mirrorAnswered')).toBeUndefined();
    g.state.action = { type: 'meditate' };
    startMirrorHour(g);
    expect(g.state.buffs.find((b) => b.id === 'mirrorAnswered')?.remainingSec).toBe(3600);
  });
});

describe('Scars into Scripture', () => {
  it('halves a wound once healed by time, every time and in every life after, cracked meridians too', () => {
    const g = newSimGame(26);
    engrave(g, 'scarsIntoScripture');
    const left = (id: string) => g.state.buffs.find((b) => b.id === id)?.remainingSec;
    const cure = (id: string) => (g.state.buffs = g.state.buffs.filter((b) => b.id !== id));
    // Let it run out on its own: only time teaches the body.
    const healByTime = (id: string) => {
      g.state.action = { type: 'meditate' };
      for (let i = 0; i < 40 && left(id) !== undefined; i++) g.step(10);
    };
    takeWound(g, 'crackedMeridians', 100, 'test');
    healByTime('crackedMeridians');
    takeWound(g, 'crackedMeridians', 1000, 'test');
    expect(left('crackedMeridians')).toBe(500);
    takeWound(g, 'coldQi', 1000, 'test');
    expect(left('coldQi')).toBe(1000);
    // Cured by a pill, it taught nothing.
    cure('coldQi');
    takeWound(g, 'coldQi', 100, 'test');
    expect(left('coldQi')).toBe(100);
    healByTime('coldQi');
    expect(g.state.legacy.marks?.healed).toContain('coldQi');
    takeWound(g, 'coldQi', 1000, 'test');
    expect(left('coldQi')).toBe(500);
    cure('coldQi');
    takeWound(g, 'coldQi', 1000, 'test');
    expect(left('coldQi')).toBe(500);
    turn(g);
    takeWound(g, 'coldQi', 1000, 'test');
    expect(left('coldQi')).toBe(500);
  });
});

describe('Off Hand', () => {
  it('remembers a second path, and it learns three times as fast to half its old level', () => {
    const g = newSimGame(27);
    realm(g, 4);
    const path = secondPathChoices(g.state)[0];
    g.setSecondPath(path);
    g.state.paths[path].xp = xpForLevel(12);
    engrave(g, 'offHand');
    turn(g);
    expect(g.state.legacy.carry?.active.offHand).toEqual({ path, level: 12 });
    realm(g, 4);
    g.setSecondPath(path);
    const monster = Object.values(MONSTERS).find((m) => !m.boss && m.pathXp > 0)!;
    const gained = () => {
      const before = g.state.paths[path].xp;
      killExperience(g, monster);
      return g.state.paths[path].xp - before;
    };
    const fast = gained();
    g.state.paths[path].xp = xpForLevel(6);
    const plain = gained();
    expect(fast).toBeCloseTo(plain * 3, 6);
    expect(commandBlocker({ op: 'carryChoose', args: [{ perk: 'offHand', value: path }], at: 0 })).toMatch(/not allowed/);
  });
});

describe('The Seed Vault', () => {
  it('registers a harvested crop without taking a seed, and fills every field once it can be grown', () => {
    const g = newSimGame(29);
    engrave(g, 'lastGoodSeed');
    const crop = CROPS.find((c) => c.level > 1 && c.realmReq === undefined)!;
    g.state.legacy.carry = { life: { harvested: [crop.id] }, picks: {}, active: {} };
    g.state.bank = {};
    expect(g.setAsideSeed(crop.seed)).toBe(true);
    expect(itemCount(g.state, crop.seed)).toBe(0);
    expect(g.setAsideSeed(null)).toBe(true);
    expect(g.state.legacy.carry!.picks.seed).toBeUndefined();
    // Only a crop harvested this life can be registered.
    expect(g.setAsideSeed(CROPS.find((c) => c.id !== crop.id)!.seed)).toBe(false);
    g.setAsideSeed(crop.seed);
    turn(g);
    g.state.bank = {};
    // Fields, but not yet the farming to grow it: it waits.
    g.state.skills.farming.xp = xpForLevel(1);
    tickFarming(g, 1);
    expect(plotCount(g.state)).toBeGreaterThan(0);
    expect(itemCount(g.state, crop.seed)).toBe(0);
    expect(g.state.legacy.carry?.active.seed?.given).toBeFalsy();
    g.state.skills.farming.xp = xpForLevel(crop.level);
    tickFarming(g, 1);
    const fields = plotCount(g.state);
    expect(itemCount(g.state, crop.seed)).toBe(fields);
    expect(g.state.legacy.carry?.active.seed?.given).toBe(true);
    // Once.
    tickFarming(g, 1);
    expect(itemCount(g.state, crop.seed)).toBe(fields);
    expect(plantEmpty(g, crop.id)).toBe(fields);
  });
});

describe('First Mountain', () => {
  it('doubles meditation below the furthest stage a life before reached, for half an hour of it a life', () => {
    const g = newSimGame(40);
    const s = g.state;
    s.action = { type: 'meditate' };
    s.legacy.lifetime.bestClimb = climbImprints(2, 0);
    expect(firstMountainMult(s)).toBe(1);
    engrave(g, 'firstMountain');
    expect(firstMountainMult(s)).toBe(2);
    const doubled = cultivationRate(s, g.mods()).total;
    // Not while doing anything else, and its clock does not run then.
    s.action = null;
    expect(firstMountainMult(s)).toBe(1);
    expect(cultivationRate(s, g.mods()).total).toBeCloseTo(doubled / 2, 6);
    tickCultivation(g, 600);
    expect(s.legacy.carry?.life.mountainSec ?? 0).toBe(0);
    s.action = { type: 'meditate' };
    tickCultivation(g, 600);
    expect(s.legacy.carry!.life.mountainSec).toBe(600);
    // At the old frontier it stops.
    s.player.realm = 2;
    s.player.stage = 0;
    expect(firstMountainMult(s)).toBe(1);
    s.player.realm = 0;
    // Spent after the half hour.
    tickCultivation(g, MOUNTAIN_SEC);
    expect(s.legacy.carry!.life.mountainSec).toBe(MOUNTAIN_SEC);
    expect(firstMountainMult(s)).toBe(1);
    // A new life has it again.
    turn(g);
    g.state.action = { type: 'meditate' };
    expect(firstMountainMult(g.state)).toBe(2);
  });

  it('does nothing in a first life, with no frontier behind it', () => {
    const g = newSimGame(41);
    engrave(g, 'firstMountain');
    g.state.action = { type: 'meditate' };
    expect(g.state.legacy.lifetime.bestClimb).toBe(0);
    expect(firstMountainMult(g.state)).toBe(1);
  });
});

const markedBeast = () => Object.values(MONSTERS).find((m) => !m.boss && m.loot.some((l) => markable(m, l) && l.chance <= 0.2))!;

describe('The Hunter’s List', () => {
  it('makes a marked drop sure after five dry kills, and starts again when it falls', () => {
    const g = newSimGame(42);
    const s = g.state;
    const m = markedBeast();
    const entry = m.loot.find((l) => markable(m, l) && l.chance <= 0.2)!;
    expect(g.setHunt({ monsterId: m.id, itemId: entry.itemId })).toBe(false);
    engrave(g, 'huntersList');
    // Only a beast that has fallen to you.
    expect(g.setHunt({ monsterId: m.id, itemId: entry.itemId })).toBe(false);
    s.stats[`kill_${m.id}`] = 1;
    expect(g.setHunt({ monsterId: m.id, itemId: entry.itemId })).toBe(true);
    expect(huntLeft(s)).toBe(HUNT_DRY);
    // Never more than six kills between drops.
    let sinceDrop = 0;
    for (let i = 0; i < 40; i++) {
      const before = itemCount(s, entry.itemId);
      killSpoils(g, m);
      sinceDrop = itemCount(s, entry.itemId) > before ? 0 : sinceDrop + 1;
      expect(sinceDrop).toBeLessThanOrEqual(HUNT_DRY);
    }
    // A drop that always falls cannot be marked, and the mark can be cleared.
    const always = Object.values(MONSTERS).flatMap((b) => b.loot.filter((l) => l.chance >= 1).map((l) => ({ b, l })))[0];
    if (always) {
      s.stats[`kill_${always.b.id}`] = 1;
      expect(g.setHunt({ monsterId: always.b.id, itemId: always.l.itemId })).toBe(false);
    }
    expect(g.setHunt(null)).toBe(true);
    expect(huntLeft(s)).toBeNull();
    expect(commandBlocker({ op: 'setHunt', args: [], at: 0 })).toMatch(/not allowed/);
  });
});

describe('Heaven’s Favour (Child of Heaven)', () => {
  it('once a realm: a boss drop rolled a second time on its next fall, or an encounter of three', () => {
    const g = newSimGame(43);
    const s = g.state;
    const boss = Object.values(MONSTERS).find((m) => m.boss && m.loot.some((l) => markable(m, l)))!;
    const entry = boss.loot.find((l) => markable(boss, l))!;
    s.stats[`kill_${boss.id}`] = 1;
    expect(favourReady(s)).toBe(false);
    engrave(g, 'childOfHeaven');
    expect(favourReady(s)).toBe(true);
    // Only a boss.
    const plain = markedBeast();
    s.stats[`kill_${plain.id}`] = 1;
    expect(g.setFavourBoss(plain.id, plain.loot.find((l) => markable(plain, l))!.itemId)).toBe(false);
    expect(g.setFavourBoss(boss.id, entry.itemId)).toBe(true);
    expect(favourReady(s)).toBe(false);
    expect(s.legacy.carry!.life.heaven!.mark).toMatchObject({ monsterId: boss.id, itemId: entry.itemId });
    // Spent in this realm: no encounter either.
    expect(callFavourEncounter(g, favourEncounters(s)[0]?.id ?? 'none')).toBe(false);
    // The boss falls: the mark is used, whatever heaven gave.
    killSpoils(g, boss);
    expect(s.legacy.carry!.life.heaven!.mark).toBeUndefined();
    // The next realm brings it back; the three are the same however often they are looked at.
    s.player.realm = 1;
    g.invalidate();
    expect(favourReady(s)).toBe(true);
    const three = favourEncounters(s);
    expect(three.length).toBeGreaterThan(0);
    expect(three.length).toBeLessThanOrEqual(3);
    expect(favourEncounters(s).map((o) => o.id)).toEqual(three.map((o) => o.id));
    for (const o of three) expect(o.minRealm).toBeLessThanOrEqual(1);
    s.opportunities.inbox = [];
    expect(g.callFavourEncounter(three[0].id)).toBe(true);
    expect(s.opportunities.inbox.map((o) => o.id)).toEqual([three[0].id]);
    expect(favourReady(s)).toBe(false);
    for (const op of ['setFavourBoss', 'callFavourEncounter']) expect(commandBlocker({ op, args: [], at: 0 })).toMatch(/not allowed/);
  });
});
