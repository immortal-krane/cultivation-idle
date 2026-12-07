import { marginIngredient } from './systems/imprintCraft';
import { describe, expect, it } from 'vitest';
import { DISCIPLE_TIER_SEC, KINDNESS_AGAIN_SEC, KINDNESS_ID, VERSE_CAP, VERSE_SHARE } from '../data/carry';
import { habitOf, SHELL_EVERY_SEC } from '../data/bossHabits';
import { MONSTERS, REGIONS } from '../data/combat';
import { PERK_BY_ID } from '../data/legacy';
import { ALL_DAO_ORDER, daoOpen } from '../data/daos';
import { LOST_RECIPES } from '../data/roads';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { commandBlocker } from './rankedAscent';
import { serialize, upgradeRaw } from './save';
import { playerStats } from './stats';
import type { PersonalDiscipleState } from './state';
import { almanacOptions, carryChoose, incenseOptions, nextCarry, nextLifeLine } from './systems/carry';
import { ITEMS } from '../data/items';
import { addItem, itemCount } from './systems/inventory';
import { runTribulation, TALISMAN_ID } from './systems/tribulation';
import { REALMS, stageRequirement } from '../data/realms';
import { DAY_REAL_SEC } from '../data/time';
import { mirrorAnswerable, runTrial, startMirrorHour, trialResolve } from './systems/heartDemon';
import { takeWound } from './systems/aroundFights';
import { secondPathChoices } from './systems/secondPath';
import { xpForLevel } from './xp';
import { heldBreath, holdBlocker, inSeclusion, seclusionProgress } from './systems/seclusion';
import { incenseAnswers, discipleBlocker, letterBlocker, visitDisciple } from './systems/carryVisits';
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
import { OPPORTUNITIES } from '../data/opportunities';
import { CROPS } from '../data/farming';
import { SECT_RANKS, SECTS } from '../data/sects';
import { joinRequirements } from './systems/sect';
import { leadCandidates } from './systems/treasureLeads';
import { awakenDaos } from './systems/memory';
import { judgeDaoTrial, truthBlocker } from './systems/daoTrials';
import { plantEmpty, plotCount, tickFarming } from './systems/farming';
import { almanacGather } from './systems/carryRecords';
import { retargetBlocker } from './systems/carryVisits';
import { completeAction } from './systems/skills';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { ALMANAC_KINDS, HUNT_DRY, MOUNTAIN_SEC } from '../data/carry';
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

describe('a familiar opponent', () => {
  it('undoes the first showing of the habit and no more, and a fight left early spends nothing', () => {
    const g = newSimGame(4);
    engrave(g, 'familiarOpponent');
    const lord = Object.values(MONSTERS).find((m) => habitOf(m) === 'stoneShell' && REGIONS.some((r) => r.monsters.includes(m.id)))!;
    const region = REGIONS.find((r) => r.monsters.includes(lord.id))!.id;
    killExperience(g, lord);
    turn(g);
    const fight = () => {
      const s = g.state;
      realm(g, lord.realm);
      s.map.regionId = region;
      s.buffs = [{ id: 't', name: 't', kind: 'pill', remainingSec: 1e9, modifiers: [{ key: 'maxHpMorePct', value: 1e6 }, { key: 'attackMorePct', value: -99.9 }] }];
      g.invalidate();
      s.player.hp = playerStats(s, g.mods()).maxHp;
      s.player.loadout = [null, null, null, null];
      g.startCombat(region, lord.id);
      expect(g.state.combat?.monsterId).toBe(lord.id);
    };
    fight();
    g.simulate(2, 0.25);
    g.state.action = { type: 'meditate' };
    g.state.combat = null;
    expect(g.state.legacy.carry!.active.familiar!.used).toBeFalsy();
    fight();
    g.simulate(SHELL_EVERY_SEC + 1, 0.25);
    expect(g.state.legacy.carry!.active.familiar!.used).toBe(true);
    expect(g.state.combat!.effects.shellSec ?? 0).toBe(0);
    g.simulate(SHELL_EVERY_SEC, 0.25);
    expect(g.state.combat!.effects.shellSec).toBeGreaterThan(0);
  });
});

describe('the master’s margin', () => {
  it('gives back the dearest ingredient of the first three batches of the noted recipe in the next life', () => {
    const recipe = LOST_RECIPES.find((r) => r.skill === 'cuisine' && marginIngredient(r))!;
    const back = marginIngredient(recipe)!;
    const g = newSimGame(4);
    engrave(g, 'mastersMargin');
    // One batch, and how much of the dearest ingredient it cost in the end.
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
    expect(g.state.legacy.carry!.life.recipes).toEqual([recipe.id]);
    turn(g);
    expect(g.state.roads.recipes).toContain(recipe.id);
    const firsts = [cook(), cook(), cook()];
    expect(g.state.legacy.carry!.life.imp?.margin).toBe(3);
    expect(g.state.legacy.carry!.active.margin!.used).toBe(true);
    for (const spent of firsts) expect(spent).toBe(plain - back.qty);
    expect(cook()).toBe(plain);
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

  it('tends a garden through death by old age and a reload, and gives it up once, to a free field', () => {
    const g = given('garden');
    const s = turn(g, 'oldAge');
    expect(s.legacy.carry!.active.disciple!.who).toMatchObject({ name: 'Lin Shu', task: 'garden', origin: 'abode' });
    s.time.worldSec += DISCIPLE_TIER_SEC[1];
    const plots = s.farming.plots.map((p) => ({ ...p }));
    s.farming.plots = s.farming.plots.map(() => ({ crop: 'spiritRice', growthSec: 0, fertilized: false }));
    expect(discipleBlocker(s)).toMatch(/empty/);
    expect(visitDisciple(g)).toBeNull();
    expect(s.legacy.carry!.active.disciple!.used).toBeFalsy();
    s.farming.plots = plots;
    expect(visitDisciple(g)).toMatch(/Lin Shu kept your beds/);
    expect(s.farming.plots.filter((p) => p.crop)).toHaveLength(1);
    expect(visitDisciple(g)).toBeNull();
    g.state = upgradeRaw(JSON.parse(serialize(g.state)));
    expect(visitDisciple(g)).toBeNull();
  });

  it('keeps a teaching, more of it the longer they had', () => {
    const g = given('teaching');
    const s = turn(g);
    const who = s.legacy.carry!.active.disciple!.who;
    const dao = who.dao!;
    // A Dao this realm cannot take up yet: nothing is spent while the teaching waits.
    const closed = ALL_DAO_ORDER.find((id) => !daoOpen(s.player.realm, id))!;
    who.dao = closed;
    expect(discipleBlocker(s)).toMatch(/your realm/);
    expect(visitDisciple(g)).toBeNull();
    who.dao = dao;
    realm(g, 4);
    const before = s.daos[dao].percent;
    expect(visitDisciple(g)).toMatch(/\+5 comprehension/);
    expect(s.daos[dao].percent - before).toBeCloseTo(5, 6);
  });

  it('finishes a letter about the work you left', () => {
    const g = given('letter');
    const s = turn(g);
    s.time.worldSec += DISCIPLE_TIER_SEC[0];
    expect(visitDisciple(g)).toMatch(/A letter from Lin Shu.*into its level when you left.*where to take it up/);
  });

  it('carries nobody who was no longer yours at the wheel', () => {
    const g = given('garden');
    g.state.lineage.disciples = [];
    expect(turn(g).legacy.carry!.active.disciple).toBeUndefined();
  });

describe('the carry nodes on the Imprint Tree', () => {
  it('stand one on each branch, and the route planner reaches each through the node it grows from', () => {
    const carry = TREE.filter((n) => PERK_BY_ID[n.perk].kind === 'carry');
    expect(new Set(carry.map((n) => n.branch)).size).toBe(6);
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
  it('gives back one ward a failed storm burned, once a realm', () => {
    const g = atStorm();
    engrave(g, 'ashesOfStorm');
    const first = runTribulation(g, 3);
    expect(first.survivedLightning).toBe(false);
    const burned = first.bolts.filter((b) => b.talisman).length;
    expect(burned).toBeGreaterThan(0);
    expect(itemCount(g.state, TALISMAN_ID)).toBe(5 - burned + 1);
    // The second failure at the same realm gives nothing back.
    g.state.player.hp = 1;
    const before = itemCount(g.state, TALISMAN_ID);
    const second = runTribulation(g, 3);
    expect(itemCount(g.state, TALISMAN_ID)).toBe(before - second.bolts.filter((b) => b.talisman).length);
    // A new life has it again.
    turn(g);
    expect(nextLifeLine(g.state, 'ashesOfStorm').ready).toBe(true);
    expect(g.state.legacy.carry?.active.spent ?? []).not.toContain('ashesOfStorm');
  });

  it('gives nothing without the perk, or when no ward was spent', () => {
    const g = atStorm();
    const r = runTribulation(g, 3);
    expect(itemCount(g.state, TALISMAN_ID)).toBe(5 - r.bolts.filter((b) => b.talisman).length);
    const h = atStorm();
    engrave(h, 'ashesOfStorm');
    h.state.bank = {};
    runTribulation(h, 3);
    expect(itemCount(h.state, TALISMAN_ID)).toBe(0);
    expect(h.state.legacy.carry?.active.spent ?? []).not.toContain('ashesOfStorm');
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
  it('halves a wound once healed by time, every time and in every life after, and never cracked meridians', () => {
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
    expect(left('crackedMeridians')).toBe(1000);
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
    expect(nextLifeLine(g.state, 'offHand').ready).toBe(true);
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

describe('The Road Not Taken', () => {
  it('brings an ordinary encounter let pass back once in the next life', () => {
    const g = newSimGame(28);
    realm(g, 3);
    engrave(g, 'roadNotTaken');
    const def = OPPORTUNITIES.find((o) => !o.followUpOnly && !o.rival && !o.companion && !o.echo && !o.path && o.minRealm <= 1)!;
    g.state.opportunities.inbox.push({ uid: 999, id: def.id, foundAt: Date.now(), realm: 3, rivalId: null, companionId: null });
    dismissOpportunity(g, 999);
    expect(nextLifeLine(g.state, 'roadNotTaken').ready).toBe(true);
    turn(g);
    realm(g, 3);
    g.state.opportunities.inbox = [];
    tickOpportunities(g, 0);
    expect(g.state.opportunities.inbox.map((o) => o.id)).toContain(def.id);
    g.state.opportunities.inbox = [];
    tickOpportunities(g, 0);
    expect(g.state.opportunities.inbox.map((o) => o.id)).not.toContain(def.id);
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

describe('Name on the Gate', () => {
  it('opens the gate of a sect a life before died an Elder of, once, whatever the karma, with no rank', () => {
    const g = newSimGame(30);
    const sect = SECTS.find((x) => x.karmaMin !== undefined && !x.realmReq)!;
    realm(g, 3);
    g.state.player.karma = 100;
    g.joinSect(sect.id);
    expect(g.state.sect.id).toBe(sect.id);
    g.state.sect.rank = SECT_RANKS.findIndex((r) => r.name === 'Elder');
    engrave(g, 'nameOnGate');
    expect(nextLifeLine(g.state, 'nameOnGate').ready).toBe(true);
    turn(g);
    expect(g.state.legacy.carry?.active.gate).toEqual({ sectId: sect.id });
    realm(g, 3);
    g.state.player.karma = -100;
    expect(joinRequirements(g.state, sect).every((r) => r.met)).toBe(true);
    g.joinSect(sect.id);
    expect(g.state.sect.id).toBe(sect.id);
    expect(g.state.sect.rank).toBeLessThan(SECT_RANKS.findIndex((r) => r.name === 'Elder'));
    expect(g.state.sect.contribution).toBe(0);
    expect(g.state.legacy.carry?.active.gate?.used).toBe(true);
  });
});

describe('The Empty Chair', () => {
  it('leaves a letter about a lead, and reading it next life takes the trail up again, once', () => {
    const g = newSimGame(31);
    realm(g, 4);
    engrave(g, 'emptyChair');
    const defId = leadCandidates(g.state)[0];
    g.state.treasures.leads.push({ defId, regionId: REGIONS[0].id, progress: 3, need: 10 });
    expect(nextLifeLine(g.state, 'emptyChair').ready).toBe(true);
    turn(g);
    g.state.treasures.leads = [];
    realm(g, 0);
    expect(letterBlocker(g.state)).toMatch(/waits/);
    realm(g, 4);
    expect(g.readLetter()).toMatch(/never found/);
    expect(g.state.treasures.leads.map((l) => l.defId)).toContain(defId);
    expect(g.readLetter()).toBeNull();
    expect(commandBlocker({ op: 'readLetter', args: [], at: 0 })).toMatch(/not allowed/);
  });
});

describe('Twin Reflections', () => {
  it('carries two mastered Daos, and the first to wake brings the other up beside it, once', () => {
    const g = newSimGame(32);
    engrave(g, 'twinReflections');
    const r = 3;
    const a = ALL_DAO_ORDER.find((id) => daoOpen(r, id))!;
    const b = ALL_DAO_ORDER.find((id) => !daoOpen(r, id) && g.state.daos[id])!;
    for (const id of [a, b]) g.state.daos[id].level = 9;
    g.invalidate();
    expect(nextLifeLine(g.state, 'twinReflections').ready).toBe(true);
    g.carryChoose({ perk: 'twinReflections', value: [a, b] });
    turn(g);
    expect(g.state.legacy.carry?.active.twins?.daos).toEqual([a, b]);
    g.state.legacy.remembered = { ...(g.state.legacy.remembered ?? { daos: {} }), daos: { ...(g.state.legacy.remembered?.daos ?? {}), [a]: 9, [b]: 9 } } as typeof g.state.legacy.remembered;
    g.state.daos[a].level = 0;
    g.state.daos[b].level = 0;
    g.state.player.realm = r;
    awakenDaos(g.state);
    expect(g.state.daos[a].level).toBeGreaterThan(0);
    expect(g.state.daos[b].level).toBe(g.state.daos[a].level);
    expect(g.state.legacy.carry?.active.twins?.used).toBe(true);
  });
});

describe('One Breath, Two Truths', () => {
  it('needs both parents, fights a trial at a realm gate for a Dao, once a gate', () => {
    const g = newSimGame(33);
    g.state.legacy.imprints = 1000;
    engrave(g, 'unshakenBase');
    expect(perkBuyCheck(g.state, 'oneBreathTwoTruths').ok).toBe(false);
    engrave(g, 'tribulationMemory');
    expect(perkBuyCheck(g.state, 'oneBreathTwoTruths').ok).toBe(true);
    engrave(g, 'oneBreathTwoTruths');
    realm(g, 3);
    const dao = ALL_DAO_ORDER.find((id) => daoOpen(3, id) && g.state.daos[id] && g.state.daos[id].level < 9)!;
    expect(truthBlocker(g, 'unbroken', dao)).toMatch(/last stage/);
    g.state.player.stage = REALMS[3].stageNames.length - 1;
    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    expect(truthBlocker(g, 'unbroken', dao)).toBeNull();
    g.startTruthTrial('unbroken', dao);
    expect(g.state.combat?.trial?.dao).toBe(dao);
    const before = g.state.daos[dao].percent + (g.state.daos[dao].banked ?? 0);
    judgeDaoTrial(g, MONSTERS[g.state.combat!.monsterId]);
    expect(g.state.daos[dao].percent + (g.state.daos[dao].banked ?? 0)).toBeGreaterThan(before);
    expect(g.state.legacy.daoTrials).not.toContain('unbroken');
    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    expect(truthBlocker(g, 'unbroken', dao)).toMatch(/once at this gate/);
  });
});

describe('Traveling Almanac', () => {
  it('writes down a material found, and every third gathering of it in the next life gives it twice', () => {
    const g = newSimGame(34);
    engrave(g, 'travelingAlmanac');
    const def = Object.values(SKILL_ACTIONS).find((a) => SKILLS[a.skill].kind === 'gathering' && a.level === 1 && !a.realmReq && !a.inputs.length && a.outputs.some((o) => o.chance === undefined && ALMANAC_KINDS.includes(ITEMS[o.itemId].category as never) && !ITEMS[o.itemId].baseId))!;
    const out = def.outputs.find((o) => o.chance === undefined)!;
    g.state.codex.items = { [out.itemId]: 1 };
    expect(almanacOptions(g.state)).toEqual([out.itemId]);
    turn(g);
    g.state.bank = {};
    expect(g.state.legacy.carry!.active.almanac).toEqual({ itemId: out.itemId });
    // Two gatherings count; the third gives its output once more.
    almanacGather(g, def);
    almanacGather(g, def);
    expect(itemCount(g.state, out.itemId)).toBe(0);
    almanacGather(g, def);
    expect(itemCount(g.state, out.itemId)).toBe(out.qty);
    // A gathering that is not of it does not count.
    const other = Object.values(SKILL_ACTIONS).find((a) => SKILLS[a.skill].kind === 'gathering' && !a.outputs.some((o) => o.itemId === out.itemId))!;
    almanacGather(g, other);
    expect(g.state.legacy.carry!.active.almanac!.count).toBe(3);
    // The real gathering counts it too.
    completeAction(g, def);
    expect(g.state.legacy.carry!.active.almanac!.count).toBe(4);
  });

  it('can be written over once in each realm, and starts its count again', () => {
    const g = newSimGame(35);
    engrave(g, 'travelingAlmanac');
    const herbs = Object.values(ITEMS).filter((i) => i.category === 'herb' && !i.baseId).slice(0, 3).map((i) => i.id);
    g.state.codex.items = Object.fromEntries(herbs.map((id) => [id, 1]));
    carryChoose(g, { perk: 'travelingAlmanac', value: herbs[0] });
    turn(g);
    g.state.codex.items = Object.fromEntries(herbs.map((id) => [id, 1]));
    g.state.legacy.carry!.active.almanac!.count = 2;
    expect(retargetBlocker(g.state, herbs[0])).toMatch(/already/);
    expect(g.retargetAlmanac(herbs[1])).toBe(true);
    expect(g.state.legacy.carry!.active.almanac).toMatchObject({ itemId: herbs[1], count: 0, retargeted: 0 });
    expect(g.retargetAlmanac(herbs[2])).toBe(false);
    realm(g, 1);
    expect(g.retargetAlmanac(herbs[2])).toBe(true);
    expect(commandBlocker({ op: 'retargetAlmanac', args: [], at: 0 })).toMatch(/not allowed/);
  });
});

describe('Incense Across Lifetimes', () => {
  it('remembers a village turned away, and next life going back once offers amends or leaving', () => {
    const g = newSimGame(35);
    engrave(g, 'incenseAcrossLifetimes');
    realm(g, 1);
    g.state.opportunities.inbox.push({ uid: 77, id: 'villagePlague', foundAt: Date.now(), realm: 1, rivalId: null, companionId: null });
    dismissOpportunity(g, 77);
    expect(incenseOptions(g.state)[0]).toMatchObject({ id: 'villagePlague', helped: false });
    turn(g);
    expect(incenseAnswers(g.state)).toEqual(['amends', 'leave']);
    expect(g.answerIncense('hospitality')).toBe(false);
    g.state.spiritStones = 1e9;
    const karma = g.state.player.karma;
    expect(g.answerIncense('amends')).toBe(true);
    expect(g.state.player.karma).toBeGreaterThan(karma);
    expect(incenseAnswers(g.state)).toEqual([]);
  });
});

// ── The Imprint rework of 2026-12-06 ─────────────────────────────────────────────────────────────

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
