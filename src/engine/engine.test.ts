import { ESSENCE_ITEM } from '../data/lifespan';
import { STORM_BARK } from '../data/namedRoots';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '../data/cycles';
import { REALMS, stageRequirement } from '../data/realms';
import { DAY_REAL_SEC, YEAR_REAL_SEC } from '../data/time';
import { Game } from './game';
import { ELDER_BY_ID } from '../data/sectElders';
import { exportString, importString, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { playerStats } from './stats';
import { rollSpiritRoot } from './systems/character';
import { gradedItemId, ITEMS } from '../data/items';
import { MONSTERS, TECHNIQUE_LIST } from '../data/combat';
import { DUNGEONS } from '../data/dungeons';
import { MANUALS } from '../data/manuals';
import { SECRET_REALM_BY_ID, SECRET_REALMS } from '../data/secretRealms';
import { weekIndex } from '../data/sectWar';
import { WORLD_BOSSES } from '../data/worldBosses';
import { checkRealmClosing, chooseFloor, enterSecretRealm, entryRequirements, floorChoices, realmSchedule } from './systems/secretRealm';
import { enemySect, fightWarBattle, tickSectWar } from './systems/sectWar';
import { assaultWorldBoss, claimWorldBoss, tickWorldBoss } from './systems/worldBoss';
import { OPPORTUNITY_BY_ID } from '../data/opportunities';
import { RIVAL_BY_ID, rivalLag, RIVALS } from '../data/rivals';
import { alignmentOf, MISSION_REPOST_MS, MISSION_REROLL_COST, MISSION_SLOTS, SECT_BY_ID, SECTS } from '../data/sects';
import { DAYS_PER_MONTH } from '../data/time';
import { addKarma } from './systems/karma';
import { disfavourSteps } from './systems/disfavour';
import { duelOdds, eligibleRivals, playerProgress, rivalProgress } from './systems/rivals';
import { missionProgress, stipendAmount, tickSect, tournamentBlocker } from './systems/sect';
import type { PathId } from '../data/types';
import { isPathAwakened, masteryTier } from './systems/combat';
import { CROPS } from '../data/farming';
import { OPPORTUNITIES } from '../data/opportunities';
import { ACQUIRED_PHYSIQUES } from '../data/physiques';
import { actionsForSkill, SKILL_ACTIONS, SKILL_ORDER, SKILLS } from '../data/skills';
import { acupointCost, canForceAdvance, firstBlockedIndex, guideQi } from './systems/circulation';
import { daoBreakthroughPreview, daoRealmBlocker, gainInsight } from './systems/dao';
import { BREACH_MAX_CHANCE } from '../data/cycles';
import { assaultSwitchLoss, attemptBreach, BREACH_PER_TRY, BREACH_TRY_CAP, breachChance, breachReady, cancelAssault, gateCost, gateDef, startAssault } from './systems/gates';
import { noteBreachFailed } from './systems/imprintDao';
import { attention } from '../ui/attention';
import { checkDifficulty, discoverOpportunity, luckCheckOdds } from './systems/opportunities';
import { breakthroughChance, cultivationRate, foundationGradeFor, isAtBottleneck } from './systems/cultivation';
import { damageReduction, elementMultiplier, hitChance, realmSuppression } from './systems/combat';
import { luckyRoll } from './systems/luck';
import { skillLevel } from './systems/skills';
import { calendarAt, checkDailyReset, dailyTaskProgress } from './systems/time';
import { estimateTribulation } from './systems/tribulation';
import { levelFromXp, xpForLevel } from './xp';
import { BEAST_BY_ID, BEAST_SPECIES } from '../data/beasts';
import { PUPPETS, puppetItemId, WORKER_ROOM } from '../data/puppets';
import { relocate, roomUpgradeCheck, upgradeRoom } from './systems/abode';
import { beastLevel, eggCheck, feedBeast, placeEgg } from './systems/beasts';
import { attuneCheck, attuneMansion, rerollFortune } from './systems/divination';
import { formationSlotCount } from './systems/formations';
import { installWorker, setCombatPuppet, setWorkerAction } from './systems/puppets';
import { ACHIEVEMENT_BY_ID, ACHIEVEMENTS } from '../data/achievements';
import { checkAchievements } from './systems/achievements';
import { codexCompletion } from './systems/codex';
import { addItem } from './systems/inventory';
import { deathAge, effectiveLifespan, lifeImprints } from './systems/legacy';
import { COMPANION_BY_ID, COMPANIONS } from '../data/companions';
import {
  affinity,
  bondForLevel,
  bondLevel,
  companionCultivation,
  courtCheck,
  elementHarmony,
  eligibleCompanions,
  giftPoints,
  giftTaste,
  giveGift,
  IN_PERSON_AFFINITY,
  meetCompanion,
  tribulationAbsorb,
  vowRequirements,
  dualCultivationPct,
} from './systems/companions';
import { fillText } from './systems/opportunities';
import { fillPronouns } from '../data/pronouns';

function newGame(seed = 42): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }, { element: 'earth', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian' as const,
  });
  return game;
}

/** Put the player at the fully stabilized peak of a realm with every acupoint opened. */
function atPeak(game: Game, realm: number): void {
  const s = game.state;
  s.player.realm = realm;
  s.player.stage = REALMS[realm].stageNames.length - 1;
  s.player.cultivation = stageRequirement(realm, s.player.stage);
  s.circulation.phase = 'stabilize';
  s.circulation.stability = 100;
  s.circulation.opened = [...new Set(ROUTES.flatMap((r) => r.points))];
  s.buffs = [];
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
}

describe('xp curve', () => {
  it('matches the Melvor/RuneScape table', () => {
    expect(xpForLevel(2)).toBe(83);
    expect(xpForLevel(99)).toBe(13034431);
  });
  it('respects the realm cap', () => {
    expect(levelFromXp(xpForLevel(50), 20)).toBe(20);
  });
});

describe('spirit roots & luck', () => {
  it('rolls valid, distinct elements', () => {
    const rng = { seed: 7 };
    for (let i = 0; i < 500; i++) {
      const els = rollSpiritRoot(rng).elements.map((e) => e.element);
      expect(new Set(els).size).toBe(els.length);
    }
  });
  it('lucky rolls are biased by luck', () => {
    const avg = (luck: number) => {
      const rng = { seed: 11 };
      let sum = 0;
      for (let i = 0; i < 4000; i++) sum += luckyRoll(rng, luck);
      return sum / 4000;
    };
    expect(avg(50)).toBeCloseTo(0.5, 1);
    expect(avg(100)).toBeGreaterThan(0.7);
    expect(avg(0)).toBeLessThan(0.3);
  });
});

describe('time', () => {
  it('maps world seconds onto the calendar', () => {
    expect(calendarAt(0)).toMatchObject({ year: 1, month: 1, day: 1, hour: 0, season: 'spring', isDay: false });
    expect(calendarAt(DAY_REAL_SEC * 0.5)).toMatchObject({ hour: 12, isDay: true });
    expect(calendarAt(DAY_REAL_SEC * 30 * 3)).toMatchObject({ month: 4, season: 'summer' });
    expect(calendarAt(YEAR_REAL_SEC).year).toBe(2);
  });
  it('ages the cultivator with the calendar', () => {
    const game = newGame();
    game.simulate(YEAR_REAL_SEC / 12, 5);
    expect(game.state.player.ageYears).toBeCloseTo(16 + 1 / 12, 2);
  });
  it('daily reset rolls fortune and three tasks that track progress', () => {
    const game = newGame();
    game.state.daily.date = '';
    expect(checkDailyReset(game, new Date(2026, 8, 15, 9).getTime())).toBe(true);
    expect(game.state.daily.tasks).toHaveLength(3);
    expect(Math.abs(game.state.daily.fortune)).toBeLessThanOrEqual(15);
    expect(checkDailyReset(game, new Date(2026, 8, 15, 23).getTime())).toBe(false);
    expect(dailyTaskProgress(game.state, 0).value).toBe(0);
  });
});

describe('qi circulation', () => {
  it('opens blocked acupoints before full laps flow', () => {
    const game = newGame();
    expect(firstBlockedIndex(game.state)).toBe(1);
    game.meditate();
    game.simulate(1800, 0.25);
    expect(firstBlockedIndex(game.state)).toBe(-1);
    expect(game.state.stats.acupointsOpened).toBe(7);
  });

  it('a full stage must be stabilized before advancing', () => {
    const game = newGame();
    game.state.circulation.opened = [...ROUTES[0].points];
    game.meditate();
    const s = game.state;
    let sawStabilize = false;
    for (let t = 0; t < 900 && s.player.stage === 0; t++) {
      game.simulate(1, 0.25);
      if (s.circulation.phase === 'stabilize') {
        sawStabilize = true;
        expect(s.player.cultivation).toBe(stageRequirement(0, 0));
      }
    }
    expect(sawStabilize).toBe(true);
    expect(s.player.stage).toBe(1);
    expect(s.circulation.phase).toBe('accumulate');
  });

  it('forcing an advance leaves a flaw', () => {
    const game = newGame();
    const c = game.state.circulation;
    game.state.player.cultivation = stageRequirement(0, 0);
    c.phase = 'stabilize';
    c.stability = 60;
    expect(canForceAdvance(game.state)).toBe(true);
    game.forceAdvance();
    expect(c.flaws).toBe(1);
    expect(game.state.player.stage).toBe(1);
  });

  it('forceful pacing courts qi deviation; gentle pacing does not', () => {
    const forceful = newGame();
    forceful.state.circulation.opened = [...ROUTES[0].points];
    forceful.setPace('forceful');
    forceful.meditate();
    forceful.simulate(900, 0.25);
    expect(forceful.state.stats.deviations ?? 0).toBeGreaterThan(0);

    const gentle = newGame();
    gentle.state.circulation.opened = [...ROUTES[0].points];
    gentle.setPace('gentle');
    gentle.meditate();
    gentle.simulate(900, 0.25);
    expect(gentle.state.stats.deviations ?? 0).toBe(0);
  });

  it('guiding on an acupoint resonates; guiding between points misfires', () => {
    const game = newGame();
    const c = game.state.circulation;
    c.opened = [...ROUTES[0].points];
    game.meditate();
    c.lapProgress = 2 / 8;
    expect(guideQi(game).result).toBe('resonance');
    expect(c.resonance).toBeGreaterThan(0);
    c.lapProgress = 3.5 / 8;
    expect(guideQi(game).result).toBe('miss');
    expect(c.turbulence).toBeGreaterThan(0);
  });

  it('reaches the Body Tempering bottleneck step by step, then breaks through and must settle', () => {
    const game = newGame();
    game.meditate();
    for (let i = 0; i < 12 && !isAtBottleneck(game.state); i++) game.simulate(600, 0.25);
    expect(isAtBottleneck(game.state)).toBe(true);

    for (let i = 0; i < 20 && game.state.player.realm === 0; i++) {
      game.attemptBreakthrough([]);
      if (game.state.player.realm === 0) atPeak(game, 0);
    }
    expect(game.state.player.realm).toBe(1);
    expect(game.state.circulation.phase).toBe('settle');
    expect(game.state.buffs.some((b) => b.id === 'unsettledRealm')).toBe(true);

    game.meditate();
    game.simulate(1800, 0.25);
    expect(game.state.circulation.phase).not.toBe('settle');
    expect(game.state.buffs.some((b) => b.id === 'unsettledRealm')).toBe(false);
  });
});

describe('breakthroughs', () => {
  it('matching manual element gives the affinity bonus', () => {
    const game = newGame();
    expect(cultivationRate(game.state, game.mods()).parts.some((x) => x.label === 'Matches your spirit root')).toBe(true);
  });

  it('realm pills only apply to their own realm', () => {
    const game = newGame();
    atPeak(game, 1);
    game.state.bank.foundation_establishment_pill = 1;
    game.state.bank.core_condensing_pill = 1;
    const base = breakthroughChance(game, []).chance;
    expect(breakthroughChance(game, ['foundation_establishment_pill']).chance - base).toBeCloseTo(0.3);
    expect(breakthroughChance(game, ['core_condensing_pill']).chance).toBeCloseTo(base);
  });

  it('flaws and luck move the chance', () => {
    const game = newGame();
    atPeak(game, 1);
    const base = breakthroughChance(game, []).chance;
    game.state.circulation.flaws = 2;
    expect(breakthroughChance(game, []).chance).toBeCloseTo(base - 0.08);
    game.state.player.luck = 100;
    expect(breakthroughChance(game, []).chance).toBeCloseTo(base - 0.08 + 0.05);
  });

  it('Core Formation requires Dao comprehension', () => {
    const game = newGame();
    atPeak(game, 2);
    const preview = breakthroughChance(game, []);
    expect(preview.requirements.some((r) => !r.met)).toBe(true);
    expect(game.attemptBreakthrough([])).toBeNull();
    game.state.daos.sword.level = 1;
    expect(breakthroughChance(game, []).requirements.every((r) => r.met)).toBe(true);
  });

  it('foundation quality rewards preparation, purity and patience', () => {
    expect(foundationGradeFor(0.35, 0, 30, 2)).toBe('cracked');
    expect(foundationGradeFor(0.95, 1, 100, 0)).toBe('heavenly');
    expect(foundationGradeFor(0.65, 0.5, 60, 0)).toBe('standard');
  });

  it('preparation raises tribulation survival odds', () => {
    const game = newGame();
    atPeak(game, 2);
    game.state.autoHeal = { itemId: null, thresholdPct: 50, heldDay: -1 };
    const bare = estimateTribulation(game, 3).lightning;

    game.state.bank.greater_vitality_pill = 20;
    game.state.bank.lightning_warding_talisman = 5;
    game.state.autoHeal = { itemId: 'greater_vitality_pill', thresholdPct: 60, heldDay: -1 };
    game.state.buffs.push({ id: 'thunderWarding', name: 'Thunder Warding', kind: 'pill', remainingSec: 1800, modifiers: [{ key: 'tribulationResistPct', value: 25 }] });
    game.invalidate();
    const prepared = estimateTribulation(game, 3).lightning;
    expect(bare).toBeLessThan(0.5);
    expect(prepared).toBeGreaterThan(bare + 0.3);
  });
});

describe('pills', () => {
  it('consolidation pills only work on a base that is stabilizing', () => {
    const game = newGame();
    game.state.bank.base_consolidation_pill = 2;
    game.usePill('base_consolidation_pill');
    expect(game.state.bank.base_consolidation_pill).toBe(2);
    game.state.circulation.phase = 'stabilize';
    game.usePill('base_consolidation_pill');
    expect(game.state.circulation.stability).toBeGreaterThan(15);
  });

  it('every pill carries impurities', () => {
    const game = newGame();
    const before = game.state.circulation.purity;
    game.usePill('qi_gathering_pill');
    expect(game.state.circulation.purity).toBeLessThan(before);
    game.state.bank.purity_refining_pill = 1;
    game.usePill('purity_refining_pill');
    expect(game.state.circulation.purity).toBeGreaterThan(before);
  });
});

describe('combat & professions', () => {
  it('combat formulas', () => {
    expect(hitChance(100, 100)).toBeCloseTo(0.5);
    expect(elementMultiplier('water', 'fire')).toBe(1.3);
    expect(realmSuppression(3, 1)).toBeCloseTo(1.5625);
    expect(damageReduction(1e9, 0)).toBe(0.75);
  });

  it('gathering levels the skill and yields insight', () => {
    const game = newGame();
    game.startSkill('gather_spirit_grass');
    game.simulate(600, 0.05);
    expect(game.state.bank.spirit_grass).toBeGreaterThan(150);
    expect(skillLevel(game.state, 'herbGathering')).toBeGreaterThanOrEqual(9);
    expect(game.state.daos.wood.percent).toBeGreaterThan(0);
  });

  it('idle farming of a trivial enemy is sustainable without pills', () => {
    const game = newGame();
    game.state.bank = {};
    game.state.autoHeal.itemId = null;
    game.startCombat('azureFoothills', 'spiritRabbit');
    game.simulate(4 * 3600, 0.25);
    expect(game.state.stats.defeats ?? 0).toBe(0);
    expect(game.state.daos.sword.percent).toBeGreaterThan(0);
  // Four hours of fighting: about 2 s alone, and past 5 s when the whole suite runs at once.
  }, 20_000);

  it('a mortal is crushed by a Foundation boss and falls back to meditation', () => {
    const game = newGame();
    game.state.autoHeal.itemId = null;
    game.startCombat('blackwindMarsh', 'blackwaterCrocKing');
    game.simulate(120, 0.05);
    expect(game.state.stats.defeats).toBe(1);
    expect(game.state.action?.type).toBe('meditate');
  });
});

describe('meridians, gates, dao bottlenecks, opportunities & physiques', () => {
  it('minor acupoints grow costlier and grant permanent benefits', () => {
    const game = newGame();
    const first = acupointCost(game.state, 'huiyin');
    game.state.circulation.opened.push('mingmen', 'jiaji');
    game.invalidate();
    expect(acupointCost(game.state, 'huiyin')).toBeGreaterThan(first);
    expect(game.mods().stabilityPct).toBeGreaterThanOrEqual(4);
  });

  it('a Heavenly Gate requires its minor acupoints and full pressure, then opens for good', () => {
    const game = newGame();
    expect(startAssault(game, 'weilu')).toBe(false);
    atPeak(game, 1);
    expect(startAssault(game, 'weilu')).toBe(true);
    expect(attemptBreach(game, [])).toBeNull();
    const cost = gateCost(gateDef('weilu')!);
    for (let i = 0; i < 400 && !game.state.gates.opened.includes('weilu'); i++) {
      game.state.gates.assault = { target: 'weilu', pressure: cost };
      game.state.buffs = [];
      game.state.circulation.turbulence = 0;
      attemptBreach(game, []);
    }
    expect(game.state.gates.opened).toContain('weilu');
    expect(game.mods().stabilityPct).toBeGreaterThanOrEqual(15);
  });

  it('marks Meridians once a Gate is ready to be breached, and never tries it for you', () => {
    const game = newGame();
    atPeak(game, 1);
    startAssault(game, 'weilu');
    const cost = gateCost(gateDef('weilu')!);
    game.state.gates.assault!.pressure = cost - 1;
    expect(attention(game, 0).wants.meridians).toBe(false);
    game.state.gates.assault!.pressure = cost;
    expect(attention(game, 0).wants.meridians).toBe(true);
    game.simulate(60, 1);
    expect(game.state.gates.assault).toEqual({ target: 'weilu', pressure: cost });
    cancelAssault(game);
    expect(attention(game, 0).wants.meridians).toBe(false);
  });

  it('opens the breach to a try that asks no pressure (A Gate Worn Thin)', () => {
    const game = newGame();
    atPeak(game, 1);
    startAssault(game, 'weilu');
    expect(breachReady(game.state)).toBe(false);
    game.state.legacy.perks.acupointEcho = 1;
    noteBreachFailed(game.state, 'weilu', false);
    noteBreachFailed(game.state, 'weilu', false);
    expect(breachReady(game.state)).toBe(true);
    expect(attemptBreach(game, [])).not.toBeNull();
    expect(breachReady(game.state)).toBe(false);
  });

  it('each failed breach steadies the next, to a ceiling, until the gate opens (hentaiko)', () => {
    const game = newGame();
    atPeak(game, 1);
    startAssault(game, 'weilu');
    const def = gateDef('weilu')!;
    const base = breachChance(game, def, []).raw;
    game.state.gates.failed = { weilu: 2 };
    expect(breachChance(game, def, []).raw).toBeCloseTo(base + 2 * BREACH_PER_TRY, 5);
    game.state.gates.failed = { weilu: 40 };
    expect(breachChance(game, def, []).raw).toBeCloseTo(base + BREACH_TRY_CAP, 5);
    expect(breachChance(game, def, []).chance).toBeLessThanOrEqual(BREACH_MAX_CHANCE);
    // A failure counts; opening clears the count.
    game.state.gates.failed = {};
    const cost = gateCost(def);
    let fails = 0;
    for (let i = 0; i < 400 && !game.state.gates.opened.includes('weilu'); i++) {
      game.state.gates.assault = { target: 'weilu', pressure: cost };
      game.state.buffs = [];
      game.state.circulation.turbulence = 0;
      const r = attemptBreach(game, []);
      if (r && !r.success) {
        fails++;
        expect(game.state.gates.failed.weilu).toBe(fails);
      }
    }
    expect(game.state.gates.opened).toContain('weilu');
    expect(game.state.gates.failed.weilu).toBeUndefined();
  });

 it('switching gates reports the pressure it would lose, and nothing when there is none', () => { const game = newGame(); atPeak(game, 1); startAssault(game, 'weilu'); expect(assaultSwitchLoss(game.state, 'shenque')).toBeNull(); game.state.gates.assault!.pressure = 25.7; expect(assaultSwitchLoss(game.state, 'weilu')).toBeNull(); expect(assaultSwitchLoss(game.state, 'shenque')).toEqual({ gate: gateDef('weilu')!.name, pressure: 25 }); }); 
  it('qi is diverted into gate pressure while meditating', () => {
    const game = newGame();
    atPeak(game, 1);
    game.state.circulation.phase = 'accumulate';
    game.state.player.cultivation = 0;
    startAssault(game, 'shenque');
    game.meditate();
    game.simulate(120, 0.25);
    expect(game.state.gates.assault!.pressure).toBeGreaterThan(0);
  });

  it('talent decides breach odds: geniuses open gates, most do not', () => {
    const genius = newGame();
    atPeak(genius, 1);
    genius.state.player.root = { grade: 'heavenly', elements: [{ element: 'wood', purity: 100 }] };
    genius.state.circulation.purity = 100;
    const common = newGame();
    atPeak(common, 1);
    common.state.player.root = { grade: 'pseudo', elements: [{ element: 'wood', purity: 40 }, { element: 'fire', purity: 40 }, { element: 'earth', purity: 40 }, { element: 'metal', purity: 40 }, { element: 'water', purity: 40 }] };
    genius.state.daily.fortune = 0;
    common.state.daily.fortune = 0;
    const def = gateDef('weilu')!;
    expect(breachChance(genius, def, []).chance).toBeGreaterThan(0.3);
    expect(breachChance(common, def, []).chance).toBeLessThan(0.05);
    expect(breachChance(common, def, []).chance).toBeLessThan(breachChance(genius, def, []).chance / 5);
  });

  it('a gate pill past the cap is kept, and the odds say they are capped (Max4)', () => {
    const genius = newGame();
    atPeak(genius, 1);
    genius.state.player.root = { grade: 'heavenly', elements: [{ element: 'wood', purity: 100 }] };
    genius.state.circulation.purity = 100;
    genius.state.daily.fortune = 0;
    genius.invalidate();
    const def = gateDef('weilu')!;
    // A genius at full purity, with a gate breaching bonus on top, is past the cap before any pill.
    genius.state.buffs.push({ id: 'gateInsight', name: 'Gate Insight', kind: 'pill', modifiers: [{ key: 'acupointChancePct', value: 60 }], remainingSec: 600 });
    genius.invalidate();
    const odds = breachChance(genius, def, []);
    expect(odds.capped).toBe(true);
    expect(odds.raw).toBeGreaterThan(odds.chance);
    genius.state.bank.gate_sundering_pill = 1;
    startAssault(genius, 'weilu');
    genius.state.gates.assault = { target: 'weilu', pressure: gateCost(def) };
    attemptBreach(genius, ['gate_sundering_pill']);
    expect(genius.state.bank.gate_sundering_pill).toBe(1);
  });

  it('comprehension stops at 100% and barrier levels demand a catalyst', () => {
    const game = newGame();
    const sword = game.state.daos.sword;
    sword.level = 2;
    // Level 3 needs Qi Refining; without it the realm gate, not the barrier, is what stops you.
    game.state.player.realm = 1;
    gainInsight(game, 'sword', 1e9);
    expect(sword.percent).toBe(100);
    expect(daoBreakthroughPreview(game, 'sword', []).reason).toMatch(/Barrier/);
    game.state.bank.stele_rubbing = 1;
    expect(daoBreakthroughPreview(game, 'sword', ['stele_rubbing']).ready).toBe(true);
    sword.epiphany = true;
    expect(game.attemptDaoBreakthrough('sword', ['stele_rubbing'])).toBe(true);
    expect(sword.level).toBe(3);
    expect(game.state.bank.stele_rubbing ?? 0).toBe(0);
  });

  it('a failed Dao breakthrough costs comprehension and brings confusion', () => {
    const game = newGame();
    const fire = game.state.daos.fire;
    fire.level = 7;
    game.state.player.realm = 5; // level 8 needs Nascent Soul; give it room to actually attempt
    game.state.player.luck = 1;
    game.state.player.daoHeart = 0;
    let failed = false;
    for (let i = 0; i < 50 && !failed; i++) {
      fire.percent = 100;
      fire.confusionSec = 0;
      failed = game.attemptDaoBreakthrough('fire', []) === false;
    }
    expect(failed).toBe(true);
    expect(fire.confusionSec).toBeGreaterThan(0);
    expect(fire.percent).toBeLessThan(100);
    expect(daoBreakthroughPreview(game, 'fire', []).ready).toBe(false);
  });

  it('a Dao level will not open before its realm, however complete the comprehension', () => {
    const game = newGame();
    const sword = game.state.daos.sword;
    sword.level = 5;
    sword.percent = 100;
    game.state.player.realm = 2; // Foundation: level 6 wants Core Formation

    expect(daoRealmBlocker(game.state, 'sword')).toMatch(/Core Formation/);
    expect(daoBreakthroughPreview(game, 'sword', []).ready).toBe(false);
    expect(game.attemptDaoBreakthrough('sword', [])).toBeNull();
    expect(sword.level).toBe(5);

    // Reach the realm and the same attempt becomes possible.
    game.state.player.realm = 3;
    game.invalidate();
    expect(daoRealmBlocker(game.state, 'sword')).toBeNull();
  });

  it('every tenth comprehended pays a tenth of a level straight away', () => {
    const game = newGame();
    const sword = game.state.daos.sword;
    sword.level = 1;
    sword.percent = 0;
    game.invalidate();
    const atZero = game.mods().attackPct;

    sword.percent = 50;
    game.invalidate();
    const atHalf = game.mods().attackPct;
    expect(atHalf).toBeGreaterThan(atZero);

    // And a fraction of a tenth pays nothing extra, so the steps are visible.
    sword.percent = 59;
    game.invalidate();
    expect(game.mods().attackPct).toBe(atHalf);
  });

  it('opportunities are found while acting, capped, paid for and resolved', () => {
    const game = newGame();
    for (let i = 0; i < 20; i++) discoverOpportunity(game, 'explore');
    expect(game.state.opportunities.inbox.length).toBe(5);

    game.state.opportunities.inbox = [{ uid: 99, id: 'wanderingAlchemist', foundAt: Date.now(), realm: 0 }];
    game.state.spiritStones = 300;
    expect(game.resolveOpportunity(99, 'tea')).toBeNull();
    game.state.spiritStones = 400;
    const result = game.resolveOpportunity(99, 'tea');
    expect(result?.success).toBe(true);
    expect(game.state.spiritStones).toBe(80);
    expect(game.state.bank.dao_enlightenment_tea).toBe(2);
    expect(game.state.opportunities.inbox).toHaveLength(0);
  });

  it('luck checks can always fail, and grow harder as the cultivator climbs', () => {
    const odds = (base: number, realm: number, luck: number) => luckCheckOdds(luck, checkDifficulty(base, realm, luck));
    // The most luck there is never makes a check certain.
    for (const luck of [50, 75, 100, 125, 150]) expect(odds(0.35, 0, luck)).toBeLessThanOrEqual(0.95 + 1e-9);
    // The same check is a real gamble late on, even with every lucky charm.
    expect(odds(0.5, 17, 150)).toBeLessThan(0.65);
    expect(odds(0.5, 17, 150)).toBeGreaterThan(0.4);
    // Early on it is what it always was.
    expect(odds(0.5, 0, 50)).toBeCloseTo(0.5);
    // And over many tries, failures do happen.
    const game = newGame();
    game.state.player.realm = 12;
    game.state.player.luck = 100;
    let failed = 0;
    for (let i = 0; i < 200; i++) {
      game.state.opportunities.inbox = [{ uid: i, id: 'rivalAmbush', foundAt: Date.now(), realm: 12, rivalId: 'guYan' }];
      if (game.resolveOpportunity(i, 'flee')?.success === false) failed++;
    }
    expect(failed).toBeGreaterThan(20);
  });

  it('acquired physiques are forged stage by stage through trials', () => {
    const game = newGame();
    game.state.player.realm = 1;
    game.state.bank = { forging_iron_bone: 1, boar_tusk: 500, iron_ore: 999, body_tempering_pill: 500 };
    const basePhysique = game.mods().physiqueFlat;
    game.readManual('forging_iron_bone');
    expect(game.state.physique.learned).toContain('ironBone');
    game.beginForging('ironBone');
    const body = () => game.state.physique.bodies.find((b) => b.id === 'ironBone')!;
    for (let i = 0; i < 20 && body().stage === 0; i++) {
      game.temper();
      game.simulate(1800, 0.5);
      game.state.buffs = [];
      game.invalidate();
      game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
      if (body().progress >= 30) game.attemptTrial();
    }
    expect(body().stage).toBe(1);
    expect(game.mods().physiqueFlat - basePhysique).toBeCloseTo(40 * 0.3);
  });

  it('migrates v2 cumulative Dao insight into levels', () => {
    const v2 = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    v2.version = 2;
    v2.daos = { sword: 500, strength: 0, metal: 0, wood: 130, water: 0, fire: 0, earth: 0, lightning: 0 };
    delete v2.gates;
    delete v2.physique;
    delete v2.opportunities;
    const s = upgradeRaw(v2);
    // v2 stored cumulative insight; it becomes a level plus a percentage of the next bar.
    expect(s.daos.sword.level).toBe(2);
    expect(s.daos.wood.level).toBe(1);
    expect(s.daos.sword.percent).toBeGreaterThanOrEqual(0);
    expect(s.daos.sword.percent).toBeLessThanOrEqual(100);
    expect(s.gates.opened).toEqual([]);
    expect(s.physique.bodies).toEqual([]);
  });
});

describe('content integrity', () => {
  /** Every item that can enter the world without already owning it. */
  function obtainableItems(): Set<string> {
    const found = new Set<string>();
    for (const a of Object.values(SKILL_ACTIONS)) for (const o of a.outputs) found.add(o.itemId);
    for (const m of Object.values(MONSTERS)) for (const l of m.loot) found.add(l.itemId);
    for (const o of OPPORTUNITIES) {
      for (const c of o.choices) {
        for (const out of [c.success, c.failure]) {
          out?.items?.forEach((i) => found.add(i.itemId));
          out?.lootTable?.forEach((i) => found.add(i.itemId));
        }
      }
    }
    // Life Essence is drawn from your own years (Character page, systems/legacy.ts drawEssence).
    found.add(ESSENCE_ITEM);
    // Storm-Touched Bark comes from a field a Thunderwood Root charged in a storm (systems/namedRoots.ts).
    found.add(STORM_BARK);
    return found;
  }

  it('every recipe skill can be started at level 1', () => {
    for (const skill of SKILL_ORDER) {
      if (SKILLS[skill].kind === 'passive') continue;
      expect(actionsForSkill(skill).some((a) => a.level === 1), `${skill} has no level-1 action`).toBe(true);
    }
  });

  it('every ingredient, seed and physique material has a source', () => {
    const sources = obtainableItems();
    const needed = new Map<string, string>();
    for (const a of Object.values(SKILL_ACTIONS)) for (const i of a.inputs) needed.set(i.itemId, `recipe ${a.id}`);
    for (const c of CROPS) needed.set(c.seed, `crop ${c.id}`);
    for (const p of ACQUIRED_PHYSIQUES) for (const m of p.materials) needed.set(m.itemId, `physique ${p.id}`);
    for (const [itemId, where] of needed) {
      expect(ITEMS[itemId], `${where} uses unknown item ${itemId}`).toBeDefined();
      expect(sources.has(itemId), `${itemId} (${where}) has no source`).toBe(true);
    }
  });

  it('every referenced item exists', () => {
    for (const a of Object.values(SKILL_ACTIONS)) for (const o of a.outputs) expect(ITEMS[o.itemId], a.id).toBeDefined();
    for (const m of Object.values(MONSTERS)) for (const l of m.loot) expect(ITEMS[l.itemId], `${m.id} drops ${l.itemId}`).toBeDefined();
    for (const o of OPPORTUNITIES) {
      for (const c of o.choices) {
        for (const out of [c.success, c.failure]) {
          [...(out?.items ?? []), ...(out?.lootTable ?? [])].forEach((i) => expect(ITEMS[i.itemId], `${o.id} gives ${i.itemId}`).toBeDefined());
        }
      }
    }
  });
});

describe('combat expansion', () => {
  function fighter(path: PathId, techniques: string[], realm = 2, level = 40): Game {
    const game = newGame();
    atPeak(game, realm);
    game.state.player.learnedTechniques.push(...techniques);
    game.state.paths[path].xp = xpForLevel(level);
    game.setActivePath(path);
    techniques.forEach((t, i) => game.setLoadoutSlot(i, t));
    // Food heals without toxicity, so long fights stay about damage rather than survival.
    game.state.bank.dragon_blood_feast = 9999;
    game.state.autoHeal = { itemId: 'dragon_blood_feast', thresholdPct: 50, heldDay: -1 };
    return game;
  }

  it('new paths awaken only when one of their techniques is learned', () => {
    const game = newGame();
    expect(isPathAwakened(game.state, 'jian')).toBe(true);
    expect(isPathAwakened(game.state, 'soul')).toBe(false);
    game.setActivePath('soul');
    expect(game.state.player.activePath).toBe('jian');
    game.state.bank.tech_soul_needle = 1;
    game.readManual('tech_soul_needle');
    expect(isPathAwakened(game.state, 'soul')).toBe(true);
    game.setActivePath('soul');
    expect(game.state.player.activePath).toBe('soul');
  });

  it('spells cast in generating order build an element chain', () => {
    const game = fighter('spell', ['fireBolt', 'earthSpike', 'metalBlades', 'tidalWave']);
    game.state.player.qi = 10_000;
    game.startCombat('blackwindMarsh', 'blackwindPython');
    let maxChain = 0;
    for (let i = 0; i < 600; i++) {
      game.simulate(0.1, 0.05);
      game.state.player.qi = 10_000;
      maxChain = Math.max(maxChain, game.state.combat?.chain ?? 0);
    }
    expect(maxChain).toBeGreaterThanOrEqual(3);
  });

  it('poison stacks venom that deals damage over time', () => {
    const game = fighter('poison', ['venomPalm']);
    game.startCombat('blackwindMarsh', 'blackwaterCrocKing');
    game.simulate(8, 0.05);
    expect(game.state.combat?.effects.venom ?? 0).toBeGreaterThan(3);
    const hp = game.state.combat!.enemyHp;
    game.state.player.loadout = [null, null, null, null];
    game.state.combat!.playerAttackTimer = 1e9;
    game.simulate(2, 0.05);
    expect(game.state.combat!.enemyHp).toBeLessThan(hp);
  });

  it('soul damage slips past heavy armour', () => {
    const sword = fighter('jian', [], 2, 1);
    const soul = fighter('jian', [], 2, 1);
    // Awaken the Soul path without slotting the technique, so only basic-attack damage type differs.
    soul.state.player.learnedTechniques.push('soulNeedle');
    soul.setActivePath('soul');
    expect(soul.state.player.activePath).toBe('soul');
    for (const g of [sword, soul]) {
      g.startCombat('soulValley', 'hollowArmor');
      // The belt has to be held empty for the whole run, not just cleared once. Paths level up
      // during a five-minute fight and now teach two techniques a rank, and a newly learned one
      // takes an empty slot — which would put techniques back on a belt this test needs bare in
      // order to compare basic attacks and nothing else.
      //
      // One minute, not five: in five both kill the armour about three times over, and damage dealt
      // is then capped by its vitality and the wait for the next, which hides the difference.
      for (let i = 0; i < 6; i++) {
        g.state.player.loadout = [null, null, null, null];
        g.simulate(10, 0.1);
      }
    }
    expect(soul.state.stats.damageDealt).toBeGreaterThan(sword.state.stats.damageDealt * 1.1);
  });

  it('formation combat ambushes every foe and spends array flags', () => {
    const game = fighter('formation', ['trappingArray'], 1);
    game.state.bank.array_flag = 10;
    game.startCombat('azureFoothills', 'ironbackBoar');
    game.simulate(8, 0.05);
    expect(game.state.combat?.ambushed).toBe(true);
    expect(game.state.stats.damageDealt ?? 0).toBeGreaterThan(0);
    game.simulate(112, 0.05);
    expect(game.state.bank.array_flag ?? 0).toBeLessThan(10);
    expect(game.state.stats.cast_trappingArray ?? 0).toBeGreaterThan(0);
    expect(game.state.stats.kills ?? 0).toBeGreaterThan(0);
  });

  it('mastery tiers grow with use', () => {
    const game = newGame();
    expect(masteryTier(game.state, 'fireBolt')).toBe(0);
    game.state.techniqueMastery.fireBolt = 40;
    expect(masteryTier(game.state, 'fireBolt')).toBe(1);
    game.state.techniqueMastery.fireBolt = 1500;
    expect(masteryTier(game.state, 'fireBolt')).toBe(4);
  });

  it('dungeons run in sequence, pay out a chest and first-clear reward, then loop', () => {
    const game = fighter('jian', [], 2);
    game.state.player.hp = 1e9;
    game.state.spiritStones = 40;
    game.startDungeon('wolfDen');
    expect(game.state.action).toBeNull();
    game.state.spiritStones = 1000;
    game.startDungeon('wolfDen');
    expect(game.state.action?.type).toBe('dungeon');
    game.simulate(900, 0.1);
    const rec = game.state.dungeonRecords.wolfDen;
    expect(rec?.clears ?? 0).toBeGreaterThanOrEqual(2);
    expect(rec?.firstClearClaimed).toBe(true);
    expect(game.state.bank.koi_scale_amulet ?? 0).toBe(1);
  });

  it('a dungeon entered for a set number of runs stops after them, and pays no more entries (roadmap stage 40)', () => {
    const game = fighter('jian', [], 2);
    game.state.player.hp = 1e9;
    game.state.spiritStones = 100_000;
    game.startDungeon('wolfDen', 2);
    game.simulate(1800, 0.1);
    expect(game.state.dungeonRecords.wolfDen?.clears).toBe(2);
    expect(game.state.stats.dungeonRuns).toBe(2);
    expect(game.state.action?.type).toBe('meditate');
  });

  it('Stop after this run finishes the run under way and enters no more', () => {
    const game = fighter('jian', [], 2);
    game.state.player.hp = 1e9;
    game.state.spiritStones = 100_000;
    game.startDungeon('wolfDen');
    game.stopAfterThisRun();
    game.simulate(1800, 0.1);
    expect(game.state.dungeonRecords.wolfDen?.clears).toBe(1);
    expect(game.state.stats.dungeonRuns).toBe(1);
  });

  it('leaving a run keeps the floor and the vitality, and going back costs no entry', () => {
    const game = fighter('jian', [], 2);
    game.state.spiritStones = 100_000;
    game.startDungeon('wolfDen');
    if (game.state.action?.type === 'dungeon') game.state.action.index = 2;
    game.state.player.hp = 123;
    game.meditate();
    const kept = game.state.dungeonRecords.wolfDen?.paused;
    expect(kept).toMatchObject({ index: 2, hp: 123 });
    // Rested while away: the run takes you back with no more than you left with.
    game.state.player.hp = 1e9;
    const stones = game.state.spiritStones;
    game.resumeDungeon('wolfDen');
    expect(game.state.spiritStones).toBe(stones);
    expect(game.state.player.hp).toBe(123);
    expect(game.state.action).toMatchObject({ type: 'dungeon', dungeonId: 'wolfDen', index: 2, runs: 0 });
    expect(game.state.dungeonRecords.wolfDen?.paused).toBeNull();
  });

  it('dungeon defeat ends the run', () => {
    const game = newGame();
    game.state.autoHeal.itemId = null;
    game.state.spiritStones = 500;
    game.startDungeon('bloodMoonOutpost');
    game.simulate(300, 0.1);
    expect(game.state.stats.dungeonFailures).toBe(1);
    expect(game.state.action?.type).toBe('meditate');
  });

  it('every non-starter technique can be learned from an obtainable scroll', () => {
    const scrolls = Object.values(ITEMS).filter((i) => i.teaches?.kind === 'technique');
    const sources = new Set<string>();
    for (const a of Object.values(SKILL_ACTIONS)) for (const o of a.outputs) sources.add(o.itemId);
    for (const m of Object.values(MONSTERS)) for (const l of m.loot) sources.add(l.itemId);
    for (const d of DUNGEONS) d.chest.loot.forEach((l) => sources.add(l.itemId));
    for (const t of TECHNIQUE_LIST) {
      if (['cloudPiercingThrust', 'ironFist'].includes(t.id)) continue;
      // Innate arts come from the path itself, not from a scroll.
      if (t.innate) continue;
      // A Six Paths art comes from the Dao of Samsara or an encounter's sutra (engine/sixPaths.test.ts).
      if (t.sixPath) continue;
      const scroll = scrolls.find((i) => i.teaches!.id === t.id);
      expect(scroll, `${t.id} has no scroll`).toBeDefined();
      expect(sources.has(scroll!.id), `${scroll!.id} cannot be obtained`).toBe(true);
    }
    for (const d of DUNGEONS) {
      for (const id of d.monsters) expect(MONSTERS[id], `${d.id} uses ${id}`).toBeDefined();
      for (const it of [...d.firstClear, ...d.chest.loot]) expect(ITEMS[it.itemId], `${d.id} gives ${it.itemId}`).toBeDefined();
    }
  });

  it('migrates v4 saves with new paths and mastery', () => {
    const v4 = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    v4.version = 4;
    v4.paths = { sword: { xp: 900 }, body: { xp: 0 } };
    delete v4.techniqueMastery;
    delete v4.dungeonRecords;
    const s = upgradeRaw(v4);
    expect(s.paths.jian.xp).toBe(900);
    expect(s.paths.soul.xp).toBe(0);
    expect(s.techniqueMastery).toEqual({});
    expect(s.dungeonRecords).toEqual({});
  });
});

describe('sects, rivals & karma', () => {
  function newGameAt(realm: number): Game {
    const game = newGame();
    atPeak(game, realm);
    game.state.daily.fortune = 0;
    return game;
  }

  it('karma is clamped and shifts alignment; heaven punishes the wicked', () => {
    const game = newGame();
    addKarma(game, -500);
    expect(game.state.player.karma).toBe(-100);
    expect(alignmentOf(game.state.player.karma)).toBe('demonic');
    expect(disfavourSteps(game.state).filter((x) => x.reason.startsWith('Karma')).map((x) => x.name)).toEqual(['Heaven counts you wicked', 'Heaven counts you a scourge']);
  });

  it('sects require Qi Refining, test the spirit root, and enforce alignment', () => {
    const game = newGame();
    expect(game.state.player.realm).toBe(0);
    game.joinSect('azureCloud');
    expect(game.state.sect.id).toBeNull();

    game.state.player.realm = 1;
    game.state.player.karma = 50;
    game.joinSect('bloodMoon');
    expect(game.state.sect.id).toBeNull();
    game.joinSect('azureCloud');
    expect(game.state.sect.id).toBe('azureCloud');
    expect(game.state.sect.rank).toBe(1);
    expect(game.state.sect.missions).toHaveLength(MISSION_SLOTS);

    const bonus = game.mods().swordIntentGainPct;
    expect(bonus).toBeCloseTo(20 * 1.4);

    game.leaveSect();
    expect(game.state.sect.id).toBeNull();
    expect(game.state.player.karma).toBe(40);
    game.joinSect('azureCloud');
    expect(game.state.sect.id).toBeNull();

    const genius = newGame();
    genius.state.player.realm = 1;
    genius.state.player.root = { grade: 'heavenly', elements: [{ element: 'fire', purity: 90 }] };
    genius.joinSect('hundredPills');
    expect(genius.state.sect.rank).toBe(2);
  });

  it('missions track progress, pay contribution and replace themselves', () => {
    const game = newGame();
    game.state.player.realm = 1;
    game.joinSect('nineStar');
    game.state.sect.missions[0] = { uid: 999, type: 'deliver', target: 'qi_gathering_pill', qty: 3, stat: null, base: 0, contribution: 50, stones: 10 };
    game.state.bank.qi_gathering_pill = 1;
    game.state.bank.qi_gathering_pill_low = 2;
    const hunt = { uid: 998, type: 'hunt' as const, target: 'greyWolf', qty: 2, stat: 'kill_greyWolf', base: game.state.stats.kill_greyWolf ?? 0, contribution: 30, stones: 5 };
    game.state.sect.missions[1] = hunt;
    expect(missionProgress(game.state, hunt).done).toBe(false);
    game.state.stats.kill_greyWolf = hunt.base + 2;
    expect(missionProgress(game.state, hunt).done).toBe(true);

    game.claimMission(999);
    game.claimMission(998);
    expect(game.state.sect.contribution).toBe(80);
    expect(game.state.bank.qi_gathering_pill ?? 0).toBe(0);
    expect(game.state.bank.qi_gathering_pill_low ?? 0).toBe(0);
    expect(game.state.sect.missions).toHaveLength(MISSION_SLOTS);
    expect(game.state.sect.missions.some((m) => m.uid === 999 || m.uid === 998)).toBe(false);
  });

  it('an abandoned mission leaves its place empty for an hour; a new board fills it now', () => {
    // Abandoning was free and instant, so a whole board could be turned over for nothing and the
    // paid New Board was pointless.
    const game = newGame();
    game.state.player.realm = 1;
    game.joinSect('nineStar');
    const [first, second] = game.state.sect.missions;
    game.abandonMission(first.uid);
    expect(game.state.sect.missions).toHaveLength(MISSION_SLOTS - 1);
    const due = game.state.sect.nextPostAt;
    expect(due).toBe(game.state.lastUpdate + MISSION_REPOST_MS);
    // A second one does not push the first one's hour back.
    game.abandonMission(second.uid);
    expect(game.state.sect.missions).toHaveLength(MISSION_SLOTS - 2);
    expect(game.state.sect.nextPostAt).toBe(due);

    tickSect(game);
    expect(game.state.sect.missions).toHaveLength(MISSION_SLOTS - 2);
    game.state.lastUpdate = due;
    tickSect(game);
    expect(game.state.sect.missions).toHaveLength(MISSION_SLOTS);
    expect(game.state.sect.nextPostAt).toBe(0);

    game.abandonMission(game.state.sect.missions[0].uid);
    game.state.sect.contribution = MISSION_REROLL_COST;
    game.rerollMissions();
    expect(game.state.sect.missions).toHaveLength(MISSION_SLOTS);
    expect(game.state.sect.contribution).toBe(0);
    expect(game.state.sect.nextPostAt).toBe(0);
  });

  it('a new board keeps a finished mission until it is claimed', () => {
    const game = newGame();
    game.state.player.realm = 1;
    game.joinSect('hundredPills');
    const done = game.state.sect.missions.find((m) => m.type === 'cultivate' && !m.perilous) ?? game.state.sect.missions.find((m) => !m.perilous)!;
    done.type = 'cultivate';
    done.stat = 'qiCultivated';
    done.base = 0;
    done.qty = 1;
    game.state.stats.qiCultivated = 5;
    expect(missionProgress(game.state, done).done).toBe(true);
    game.state.sect.contribution = MISSION_REROLL_COST;
    game.rerollMissions();
    expect(game.state.sect.contribution).toBe(0);
    expect(game.state.sect.missions.some((m) => m.uid === done.uid)).toBe(true);
    const before = game.state.sect.totalContribution;
    game.claimMission(done.uid);
    expect(game.state.sect.totalContribution).toBeGreaterThan(before);
  });

  it('promotion needs contribution and realm; the treasury is rank-gated', () => {
    const game = newGame();
    game.state.player.realm = 1;
    game.joinSect('hundredPills');
    game.promoteInSect();
    expect(game.state.sect.rank).toBe(1);
    game.state.sect.totalContribution = 1000;
    game.state.sect.contribution = 1000;
    game.promoteInSect();
    expect(game.state.sect.rank).toBe(2);
    game.buySectItem('treasury', 'purple_gold_furnace');
    expect(game.state.bank.purple_gold_furnace ?? 0).toBe(0);
    game.buySectItem('treasury', 'jade_furnace');
    expect(game.state.bank.jade_furnace).toBe(1);
    expect(game.state.sect.contribution).toBe(100);
  });

  it('pays a stipend every in-game month', () => {
    const game = newGame();
    game.state.player.realm = 1;
    game.joinSect('myriadBeast');
    const before = game.state.spiritStones;
    game.simulate(DAY_REAL_SEC * DAYS_PER_MONTH + 5, 5);
    expect(game.state.spiritStones - before).toBeGreaterThanOrEqual(stipendAmount(game.state));
  });

  it('rivals grow on their own clock, prodigies faster, and one left far behind closes on you (rockinroll39)', () => {
    const game = newGame();
    const s = game.state;
    // A new life: they are established cultivators, you are tempering your body.
    for (const r of RIVALS) expect(rivalProgress(s, r)).toBeGreaterThan(playerProgress(s));
    const before = rivalProgress(s, RIVAL_BY_ID.guYan);
    // Climb far past them quickly, and none is left more than their lag behind; nobody passes you.
    const fast = newGame();
    atPeak(fast, 9);
    for (const r of RIVALS) {
      expect(rivalProgress(fast.state, r), r.id).toBeGreaterThanOrEqual(playerProgress(fast.state) - rivalLag(r.talent) - 1e-9);
      expect(rivalProgress(fast.state, r), r.id).toBeLessThan(playerProgress(fast.state));
    }
    // The most talented keep closest.
    expect(rivalProgress(fast.state, RIVAL_BY_ID.yanHongluan)).toBeGreaterThan(rivalProgress(fast.state, RIVAL_BY_ID.shiTiezhu));
    // Years pass: everyone climbs, the prodigy furthest.
    s.time.worldSec += DAY_REAL_SEC * DAYS_PER_MONTH * 12 * 2;
    expect(rivalProgress(s, RIVAL_BY_ID.guYan)).toBeGreaterThan(before);
    expect(rivalProgress(s, RIVAL_BY_ID.linTian)).toBeGreaterThan(rivalProgress(s, RIVAL_BY_ID.baiShou));
    // A setback takes a share of their years: they fall back, and are easier to beat.
    const unbroken = rivalProgress(s, RIVAL_BY_ID.linTian);
    const odds = duelOdds(game, 'linTian');
    s.rivals.linTian.setback = 0.2;
    expect(rivalProgress(s, RIVAL_BY_ID.linTian)).toBeLessThan(unbroken);
    expect(duelOdds(game, 'linTian')).toBeGreaterThanOrEqual(odds);
  });

  it('duels favour the stronger fighter, and prodigies are harder to beat', () => {
    const game = newGameAt(2);
    // A well-equipped, well-trained cultivator, enough to contest rivals near their own level.
    game.state.buffs.push({ id: 'testGear', name: 'Test Gear', kind: 'state', remainingSec: 1e12, modifiers: [{ key: 'attackPct', value: 60 }, { key: 'maxHpPct', value: 60 }] });
    game.invalidate();
    const prodigy = duelOdds(game, 'linTian');
    const laggard = duelOdds(game, 'baiShou');
    expect(laggard).toBeGreaterThan(0.2);
    expect(prodigy).toBeLessThan(laggard);
    game.state.rivals.baiShou.setback = 0.5;
    expect(duelOdds(game, 'baiShou')).toBeGreaterThan(0.9);
  });

  it('the tournament runs once per day against three rivals and rewards each victory', () => {
    const game = newGameAt(2);
    game.joinSect('azureCloud');
    const report = game.runTournament()!;
    expect(report.rounds).toHaveLength(3);
    const wins = report.rounds.filter((r) => r.won).length;
    const perWin = 50 * (1 + 2);
    expect(report.contribution).toBe(wins === 3 ? perWin * 3 * 3 : perWin * wins);
    expect(report.champion !== null).toBe(wins === 3);
    for (const r of report.rounds) expect(game.state.rivals[r.rivalId!].relation).toBe(r.won ? -5 : 2);
    expect(game.runTournament()).toBeNull();
  });

  it('the Inner and Elder tournaments open by rank, once a week and once a month, and an elder tests the Elder finalists', () => {
    const game = newGameAt(4);
    game.joinSect('azureCloud');
    expect(tournamentBlocker(game.state, Date.now(), 'inner')).toMatch(/inner disciples/);
    game.state.sect.rank = 3;
    const inner = game.runTournament('inner')!;
    expect(inner.rounds).toHaveLength(4);
    expect(game.runTournament('inner')).toBeNull();
    const elder = game.runTournament('elder')!;
    expect(elder.rounds).toHaveLength(5);
    const last = elder.rounds.at(-1)!;
    expect(ELDER_BY_ID[last.elderId!].sect).toBe('azureCloud');
    expect(game.runTournament('elder')).toBeNull();
    // Each pays more a win than the one below it.
    const perWin = (r: typeof inner) => r.contribution / Math.max(1, r.rounds.filter((x) => x.won).length) / (r.champion ? 3 : 1);
    if (inner.rounds.some((r) => r.won) && elder.rounds.some((r) => r.won)) expect(perWin(elder)).toBeGreaterThan(perWin(inner));
  });

  it('rival opportunities name the rival, respect relationships and change them', () => {
    const game = newGame();
    game.state.player.realm = 1;
    expect(eligibleRivals(game.state, { maxRelation: -30 })).toHaveLength(0);
    game.state.rivals.xueWuhen.relation = -50;
    expect(eligibleRivals(game.state, { maxRelation: -30 }).map((r) => r.id)).toEqual(['xueWuhen']);

    game.state.opportunities.inbox = [{ uid: 7, id: 'rivalTreasure', foundAt: Date.now(), realm: 1, rivalId: 'guYan' }];
    const result = game.resolveOpportunity(7, 'share');
    expect(result?.text).toContain('Gu Yan');
    expect(game.state.rivals.guYan.relation).toBe(10);

    for (let i = 0; i < 40; i++) discoverOpportunity(game, 'explore');
    for (const inst of game.state.opportunities.inbox) {
      if (OPPORTUNITY_BY_ID[inst.id].rival) expect(inst.rivalId).toBeTruthy();
    }
  });

  it('every sect shop item and rival sect exists', () => {
    for (const sect of SECTS) {
      for (const e of [...sect.treasury, ...sect.library]) expect(ITEMS[e.itemId], `${sect.id} sells ${e.itemId}`).toBeDefined();
    }
    for (const r of RIVALS) expect(SECT_BY_ID[r.sect], r.id).toBeDefined();
  });

  it('migrates v5 saves with sect and rival state', () => {
    const v5 = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    v5.version = 5;
    v5.player.karma = 12;
    delete v5.sect;
    delete v5.rivals;
    const s = upgradeRaw(v5);
    expect(s.player.karma).toBe(12);
    expect(s.sect.id).toBeNull();
    expect(Object.keys(s.rivals)).toHaveLength(RIVALS.length);
  });
});

describe('secret realms & world events', () => {
  const HOUR = 3_600_000;

  function strongAt(realm: number): Game {
    const game = newGame();
    atPeak(game, realm);
    game.state.daily.fortune = 0;
    game.state.buffs.push({ id: 'testPower', name: 'Test Power', kind: 'state', remainingSec: 1e12, modifiers: [{ key: 'attackPct', value: 600 }, { key: 'maxHpPct', value: 600 }] });
    game.invalidate();
    game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
    return game;
  }

  it('secret realms open on a real-time schedule', () => {
    const def = SECRET_REALM_BY_ID.crimsonFlame;
    const offset = def.offsetHours * HOUR;
    expect(realmSchedule(def, offset + 60_000).open).toBe(true);
    const closed = realmSchedule(def, offset + def.openMinutes * 60_000 + 1);
    expect(closed.open).toBe(false);
    expect(closed.opensAt).toBe(offset + def.periodHours * HOUR);
  });

  it('the Ancient Immortal’s Cave opens twice a day for half as long, and still takes one entry a day', () => {
    const def = SECRET_REALM_BY_ID.immortalCave;
    const first = def.offsetHours * HOUR;
    const second = first + 12 * HOUR;
    for (const at of [first, second]) expect(realmSchedule(def, at + 60_000).open).toBe(true);
    expect(realmSchedule(def, first + 90 * 60_000 + 1).open).toBe(false);
    const game = strongAt(def.minRealm);
    expect(enterSecretRealm(game, def.id, first + 60_000)).toBe(true);
    // The number a 24 hour opening recorded, so a save from before reads the same.
    expect(game.state.secretRealms.entered[def.id]).toBe(0);
    game.state.secretRealms.run = null;
    expect(enterSecretRealm(game, def.id, second + 60_000)).toBe(false);
    expect(enterSecretRealm(game, def.id, first + 24 * HOUR + 12 * HOUR + 60_000)).toBe(true);
  });

  it('enforces the realm cap and one entry per opening', () => {
    const now = 1000;
    const tooStrong = strongAt(2);
    expect(entryRequirements(tooStrong, SECRET_REALM_BY_ID.witheredBone, now).find((r) => r.label.startsWith('Realm'))?.met).toBe(false);

    const game = strongAt(1);
    expect(enterSecretRealm(game, 'witheredBone', now)).toBe(true);
    expect(game.state.secretRealms.run?.floor).toBe(1);
    game.state.secretRealms.run = null;
    expect(enterSecretRealm(game, 'witheredBone', now)).toBe(false);
  });

  it('a strong cultivator can clear a realm floor by floor and conquer the guardian', () => {
    const game = strongAt(1);
    const now = 1000;
    enterSecretRealm(game, 'witheredBone', now);
    const prefer = ['fight', 'search', 'gather', 'rest', 'trial', 'duel', 'deeper'];
    // Hurt, a sensible cultivator stops opening trapped chambers on the way to the guardian.
    const careful = [...prefer.filter((p) => p !== 'search' && p !== 'gather'), 'skip'];
    const maxHp = playerStats(game.state, game.mods()).maxHp;
    for (let i = 0; i < 60 && game.state.secretRealms.run; i++) {
      const choices = floorChoices(game).map((c) => c.id);
      const hurt = (game.state.secretRealms.run?.hp ?? maxHp) < maxHp * 0.6;
      const pick = (hurt ? careful : prefer).find((p) => choices.includes(p)) ?? choices[0];
      chooseFloor(game, pick, now);
    }
    expect(game.state.secretRealms.run).toBeNull();
    expect(game.state.secretRealms.clears.witheredBone).toBe(1);
    expect(game.state.stats.secretRealmClears).toBe(1);
  });

  it('defeat ejects you: the bag is lost, secured loot kept, wounds suffered', () => {
    const game = newGame();
    game.state.player.realm = 1;
    game.invalidate();
    game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
    const now = 1000;
    expect(enterSecretRealm(game, 'witheredBone', now)).toBe(true);
    const run = game.state.secretRealms.run!;
    run.floor = 9;
    run.event = { type: 'guardian', monsterId: 'moonshadowWolfKing', resolved: false, result: null, success: null };
    run.bag = { spirit_grass: 99 };
    run.secured = { dew_lotus: 2 };
    const grass = game.state.bank.spirit_grass ?? 0;
    chooseFloor(game, 'fight', now);
    expect(game.state.secretRealms.run).toBeNull();
    expect(game.state.bank.spirit_grass ?? 0).toBe(grass);
    expect(game.state.bank.dew_lotus).toBe(2);
    expect(game.state.buffs.some((b) => b.id === 'expulsionWounds')).toBe(true);
  });

  it('safe points secure the bag; closing expels you with it', () => {
    const game = strongAt(1);
    const now = 1000;
    enterSecretRealm(game, 'witheredBone', now);
    const run = game.state.secretRealms.run!;
    run.floor = 3;
    run.event = { type: 'herbs', resolved: false, result: null, success: null };
    run.bag = { jade_ginseng: 4 };
    chooseFloor(game, 'skip', now);
    expect(run.bag).toEqual({});
    expect(run.secured.jade_ginseng).toBe(4);

    run.bag = { bloodvine: 3 };
    checkRealmClosing(game, run.closesAt);
    expect(game.state.secretRealms.run).toBeNull();
    expect(game.state.bank.bloodvine).toBe(3);
    expect(game.state.bank.jade_ginseng).toBe(4);
  });

  it('the Heaven-Defying Spirit Fruit purifies every root', () => {
    const game = newGame();
    game.state.bank.heaven_defying_fruit = 1;
    game.usePill('heaven_defying_fruit');
    expect(game.state.player.root.elements.every((e) => e.purity === 58)).toBe(true);
  });

  it('world bosses spawn, weather the world, take limited assaults, and pay by share', () => {
    const now = 10 * HOUR;
    const game = strongAt(1);
    game.state.player.realm = 0;
    tickWorldBoss(game, now);
    expect(game.state.worldBoss.bossId).toBeNull();
    game.state.player.realm = 1;
    tickWorldBoss(game, now);
    const wb = game.state.worldBoss;
    expect(wb.bossId).toBe('earthTurtle');

    tickWorldBoss(game, now + 10 * HOUR);
    expect(wb.hp).toBeCloseTo(wb.maxHp * 0.7);

    const later = now + 10 * HOUR;
    for (let i = 0; i < 3; i++) {
      game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
      expect(assaultWorldBoss(game, later)).not.toBeNull();
    }
    expect(assaultWorldBoss(game, later)).toBeNull();
    expect(wb.playerDamage).toBeGreaterThan(0);

    wb.hp = 1;
    wb.attempts = 0;
    wb.attemptsDate = '';
    wb.playerDamage = wb.maxHp * 0.2;
    game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
    expect(assaultWorldBoss(game, later)?.slain).toBe(true);
    const stones = game.state.spiritStones;
    expect(claimWorldBoss(game)?.length).toBe(3);
    expect(game.state.spiritStones - stones).toBe(400 * 5);
    expect(claimWorldBoss(game)).toBeNull();

    tickWorldBoss(game, later + 11 * HOUR);
    expect(wb.slainAt).not.toBeNull();
    tickWorldBoss(game, later + 13 * HOUR);
    expect(wb.slainAt).toBeNull();
    expect(wb.hp).toBe(wb.maxHp);
  });

  it('sect wars: five battles a day against the enemy sect, and a weekly war chest', () => {
    const now = Date.now();
    const game = strongAt(1);
    game.joinSect('azureCloud');
    expect(enemySect(game.state, now)?.id).toBe('bloodMoon');
    const results = [];
    for (let i = 0; i < 5; i++) results.push(fightWarBattle(game, now));
    expect(results.every(Boolean)).toBe(true);
    expect(fightWarBattle(game, now)).toBeNull();
    expect(results[4]!.opponent).toContain('Xue Wuhen');
    expect(game.state.sectWar.weekMerit).toBeGreaterThanOrEqual(25);

    game.state.sectWar.weekMerit = 150;
    game.state.sectWar.week = weekIndex(now) - 1;
    const stones = game.state.spiritStones;
    tickSectWar(game, now);
    expect(game.state.spiritStones).toBeGreaterThan(stones);
    expect(game.state.sectWar.week).toBe(weekIndex(now));
    expect(game.state.sectWar.weekMerit).toBe(0);
  });

  it('every secret realm, world boss and heaven manual reference is valid', () => {
    for (const r of SECRET_REALMS) {
      for (const id of [...r.monsters, r.guardian]) expect(MONSTERS[id], `${r.id} uses ${id}`).toBeDefined();
      for (const t of [...r.herbs, ...r.treasures, ...r.guardianLoot, ...r.inheritance]) expect(ITEMS[t.itemId], `${r.id} gives ${t.itemId}`).toBeDefined();
    }
    for (const b of WORLD_BOSSES) for (const t of [...b.silver, ...b.gold]) expect(ITEMS[t.itemId], `${b.id} gives ${t.itemId}`).toBeDefined();
    for (const item of Object.values(ITEMS)) {
      if (item.teaches?.kind === 'manual') expect(MANUALS[item.teaches.id], item.id).toBeDefined();
    }
  });

  it('migrates v6 saves with world event state', () => {
    const v6 = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    v6.version = 6;
    delete v6.secretRealms;
    delete v6.worldBoss;
    delete v6.sectWar;
    const s = upgradeRaw(v6);
    expect(s.secretRealms.run).toBeNull();
    expect(s.worldBoss.bossId).toBeNull();
    expect(s.sectWar.week).toBe(-1);
  });
});

describe('artisans', () => {
  it('pill grades scale every effect; equipment grades scale modifiers', () => {
    expect(ITEMS.foundation_establishment_pill_peak.pill!.breakthroughBonus).toBeCloseTo(0.45);
    expect(ITEMS.foundation_establishment_pill_low.pill!.toxicity).toBeCloseTo(26);
    expect(ITEMS.iron_sword_flawless.equip!.modifiers[0].value).toBeCloseTo(9 * 1.5);
    expect(gradedItemId('qi_gathering_pill', 1)).toBe('qi_gathering_pill');
    expect(gradedItemId('iron_sword', 2)).toBe('iron_sword_superior');
  });

  it('crude crafting yields low grades; masterful setups yield peak grades', () => {
    const novice = newGame();
    novice.state.bank.spirit_grass = 600;
    novice.startSkill('brew_qi_gathering');
    novice.simulate(400, 0.1);
    expect(novice.state.bank.qi_gathering_pill_low ?? 0).toBeGreaterThan(0);

    const master = newGame();
    master.state.bank.spirit_grass = 600;
    Object.assign(master.state.crafting, { furnace: 'star_iron_furnace', flame: 'nine_nether_flame', fireMode: 'gentle' });
    master.startSkill('brew_qi_gathering');
    master.simulate(400, 0.1);
    expect(master.state.bank.qi_gathering_pill_peak ?? 0).toBeGreaterThan(0);
    expect(master.state.bank.qi_gathering_pill_low ?? 0).toBe(0);
  });

  it('fierce fire is faster but ruins batches into pill dregs', () => {
    const game = newGame();
    game.state.bank.spirit_grass = 3000;
    game.setFireMode('fierce');
    game.startSkill('brew_qi_gathering');
    game.simulate(1200, 0.1);
    expect(game.state.stats.ruinedBatches ?? 0).toBeGreaterThan(0);
    expect(game.state.bank.pill_dregs ?? 0).toBeGreaterThan(0);
  });

  it('farms grow in real time, auto-harvest and replant', () => {
    const game = newGame();
    game.state.bank.spirit_rice = 5;
    game.plant(0, 'spiritRice');
    expect(game.state.farming.plots[0].crop).toBe('spiritRice');
    game.plant(2, 'spiritRice');
    expect(game.state.farming.plots[2].crop).toBeNull();
    game.simulate(5 * 60 + 1, 1);
    expect(game.state.stats.harvests).toBe(1);
    expect(game.state.bank.spirit_rice).toBeGreaterThanOrEqual(5 - 2 + 3);
    expect(game.state.farming.plots[0].crop).toBe('spiritRice');
    expect(game.state.skills.farming.xp).toBeGreaterThan(0);
  });

  it('formations grant bonuses only while their upkeep is paid', () => {
    const game = newGame();
    game.state.bank.disc_lesserGathering = 1;
    const base = game.mods().cultivationPct;
    game.installFormation(0, 'disc_lesserGathering');
    expect(game.mods().cultivationPct).toBe(base + 6);
    game.state.spiritStones = 0;
    game.simulate(10, 1);
    expect(game.state.formations.powered).toBe(false);
    expect(game.mods().cultivationPct).toBe(base);
    game.state.spiritStones = 100;
    game.simulate(10, 1);
    expect(game.state.formations.powered).toBe(true);
    expect(game.state.spiritStones).toBeLessThan(100);
  });

  it('refinement runes strengthen whatever is equipped in the slot', () => {
    const game = newGame();
    game.state.bank.refining_stone = 50;
    game.state.spiritStones = 100000;
    const before = game.mods().attackFlat;
    for (let i = 0; i < 20 && game.state.refinement.weapon < 1; i++) game.refine('weapon');
    expect(game.state.refinement.weapon).toBeGreaterThanOrEqual(1);
    expect(game.mods().attackFlat).toBeCloseTo(before * (1 + 0.08 * game.state.refinement.weapon));
  });

  it('belt talismans fire in combat and escape talismans prevent defeat', () => {
    const fighter = newGame();
    fighter.state.bank.fireball_talisman = 5;
    fighter.setTalismanSlot(0, 'fireball_talisman');
    fighter.startCombat('azureFoothills', 'greyWolf');
    fighter.simulate(60, 0.05);
    expect(fighter.state.stats.talismansUsed ?? 0).toBeGreaterThan(0);

    const doomed = newGame();
    doomed.state.autoHeal.itemId = null;
    doomed.state.bank.escape_talisman = 1;
    doomed.setTalismanSlot(2, 'escape_talisman');
    doomed.startCombat('blackwindMarsh', 'blackwaterCrocKing');
    doomed.simulate(120, 0.05);
    expect(doomed.state.stats.escapes).toBe(1);
    expect(doomed.state.stats.defeats ?? 0).toBe(0);
    expect(doomed.state.action?.type).toBe('meditate');
  });

  it('food heals without toxicity and grants one meal buff at a time', () => {
    const game = newGame();
    game.state.bank.herb_braised_meat = 1;
    game.state.bank.bloodvine_stew = 1;
    game.state.player.hp = 1;
    game.usePill('herb_braised_meat');
    game.usePill('bloodvine_stew');
    expect(game.state.player.toxicity).toBe(0);
    expect(game.state.player.hp).toBeGreaterThan(1);
    expect(game.state.buffs.filter((b) => b.id === 'meal')).toHaveLength(1);
    expect(game.state.buffs.find((b) => b.id === 'meal')!.name).toBe('Warm Blood');
  });

  it('migrates v3 saves with the new artisan state', () => {
    const v3 = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    v3.version = 3;
    v3.skills = { herbGathering: { xp: 500, comprehension: {} }, mining: { xp: 0, comprehension: {} }, alchemy: { xp: 0, comprehension: {} } };
    delete v3.crafting;
    delete v3.farming;
    delete v3.formations;
    delete v3.refinement;
    delete v3.talismanBelt;
    const s = upgradeRaw(v3);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.skills.herbGathering.xp).toBe(500);
    expect(s.skills.forging.xp).toBe(0);
    expect(s.farming.plots).toHaveLength(6);
    expect(s.crafting.fireMode).toBe('steady');
    expect(s.talismanBelt).toEqual([null, null, null]);
  });
});

describe('persistence', () => {
  it('round-trips a save through export/import', () => {
    const game = newGame();
    game.meditate();
    game.simulate(60, 0.05);
    expect(importString(exportString(game.state))).toEqual(JSON.parse(JSON.stringify(game.state)));
  });

  it('migrates v1 saves: Foundation stages 4 → 9 and new systems default sensibly', () => {
    const v1 = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    v1.version = 1;
    delete v1.circulation;
    delete v1.time;
    delete v1.player.luck;
    v1.created = true;
    v1.playSec = 5000;
    v1.player.realm = 2;
    v1.player.stage = 3;
    v1.player.cultivation = 60000 * (1 + 0.35 * 3) * 0.5;
    const s = upgradeRaw(v1);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.player.stage).toBe(8);
    expect(s.player.cultivation).toBeCloseTo(stageRequirement(2, 8) * 0.5);
    expect(s.player.luck).toBe(50);
    expect(s.circulation.opened).toEqual(expect.arrayContaining(ROUTES[1].points));
    expect(s.time.worldSec).toBe(5000);
  });

  it('offline catch-up runs cycles and summarises them', () => {
    const game = newGame();
    game.meditate();
    game.state.lastUpdate = 0;
    game.catchUp(2 * 3600 * 1000);
    const summary = game.offlineSummary!;
    expect(summary.simulatedSeconds).toBe(7200);
    expect(summary.cycles).toBeGreaterThan(500);
    expect(game.state.time.offlineSec).toBe(7200);
  });
});

describe('cave abode & companions', () => {
  const stocked = () => ({ spirit_wood: 999, copper_ore: 999, iron_ore: 999, spirit_grass: 999, ironwood: 999, spirit_jade: 999 });

  it('rooms cost resources, respect the location cap and grant bonuses', () => {
    const game = newGame();
    const s = game.state;
    s.spiritStones = 1e6;
    s.bank = stocked();
    const base = game.mods().cultivationPct;
    expect(upgradeRoom(game, 'spiritVein')).toBe(true);
    expect(game.mods().cultivationPct).toBeCloseTo(base + 3);
    expect(s.bank.spirit_wood).toBeLessThan(999);
    expect(upgradeRoom(game, 'meditation')).toBe(true);
    expect(upgradeRoom(game, 'meditation')).toBe(true);
    // Mountain Hollow caps ordinary rooms at level 2.
    expect(roomUpgradeCheck(s, 'meditation').ok).toBe(false);
    expect(upgradeRoom(game, 'meditation')).toBe(false);
  });

  it('relocating needs a realm and multiplies cultivation by qi density', () => {
    const game = newGame();
    const s = game.state;
    s.spiritStones = 1e6;
    expect(relocate(game, 'springValley')).toBe(false);
    s.player.realm = 1;
    game.invalidate();
    const before = cultivationRate(s, game.mods()).total;
    expect(relocate(game, 'springValley')).toBe(true);
    expect(cultivationRate(s, game.mods()).total / before).toBeCloseTo(1.15);
    expect(relocate(game, 'hollow')).toBe(false);
  });

  it('the Formation Core adds formation slots', () => {
    const game = newGame();
    const s = game.state;
    const base = formationSlotCount(s);
    s.abode.rooms.formationCore = 2;
    expect(formationSlotCount(s)).toBe(base + 2);
    expect(s.formations.slots.length).toBeGreaterThanOrEqual(base + 2);
  });

  it('eggs hatch in the beast pen and companions grow, grant bonuses and fight', () => {
    const game = newGame();
    const s = game.state;
    s.bank.egg_jadeRabbit = 1;
    expect(placeEgg(game, 0, 'egg_jadeRabbit')).toBe(false); // no Beast Pen yet
    s.abode.rooms.beastPen = 1;
    expect(placeEgg(game, 0, 'egg_jadeRabbit')).toBe(true);
    s.bank.egg_qilin = 1;
    expect(eggCheck(s, 'egg_qilin').ok).toBe(false);

    game.simulate(BEAST_BY_ID.jadeRabbit.hatchSec + 1, 0.25);
    expect(s.beasts.owned).toHaveLength(1);
    const beast = s.beasts.owned[0];
    expect(s.beasts.companions[0]).toBe(beast.uid);

    s.skills.beastTaming.xp = xpForLevel(15);
    s.bank.beast_core_2 = 50;
    const fed = feedBeast(game, beast.uid, 'beast_core_2', 50);
    expect(fed).toBeGreaterThan(0);
    const level = beastLevel(s, beast);
    expect(level).toBeGreaterThan(1);
    expect(level).toBeLessThanOrEqual(skillLevel(s, 'beastTaming'));
    // Feeding also trains Beast Taming; pin the tamer at the beast's level to test the cap.
    s.skills.beastTaming.xp = xpForLevel(level);
    expect(feedBeast(game, beast.uid, 'beast_core_2', 1)).toBe(0);
    expect(game.mods().farmingSpeedPct).toBeGreaterThanOrEqual(level);

    game.startCombat('azureFoothills', 'spiritRabbit');
    game.simulate(20, 0.05);
    expect(s.stats.allyDamage ?? 0).toBeGreaterThan(0);
  });

  it('worker puppets gather on their own while the player meditates', () => {
    const game = newGame();
    const s = game.state;
    s.abode.rooms.puppetWorkshop = 1;
    s.bank = { puppet_woodenGatherer: 2 };
    expect(installWorker(game, 0, 'puppet_woodenGatherer')).toBe(true);
    expect(installWorker(game, 1, 'puppet_woodenGatherer')).toBe(false); // slot 2 needs workshop level 3
    setWorkerAction(game, 0, 'mine_copper');
    expect(s.puppets.workers[0].actionId).toBeNull();
    setWorkerAction(game, 0, 'gather_spirit_grass');
    game.meditate();
    game.simulate(60, 0.25);
    expect(s.bank.spirit_grass ?? 0).toBeGreaterThanOrEqual(8);
    expect(s.skills.herbGathering.xp).toBeGreaterThan(0);
    expect(s.action?.type).toBe('meditate');
  });

  it('combat puppets need the workshop slot and grant their bonuses', () => {
    const game = newGame();
    const s = game.state;
    s.bank.puppet_bronzeGuardian = 1;
    s.abode.rooms.puppetWorkshop = 1;
    setCombatPuppet(game, 'puppet_bronzeGuardian');
    expect(s.puppets.combat).toBeNull();
    s.abode.rooms.puppetWorkshop = 2;
    const base = game.mods().physiqueFlat;
    setCombatPuppet(game, 'puppet_bronzeGuardian');
    expect(s.puppets.combat).toBe('puppet_bronzeGuardian');
    expect(game.mods().physiqueFlat).toBeCloseTo(base + 20);
  });

  it('attuning star mansions costs fate threads and grants permanent bonuses', () => {
    const game = newGame();
    const s = game.state;
    s.bank.fate_thread = 1000;
    const base = game.mods().cultivationPct;
    expect(attuneMansion(game, 'horn')).toBe(true);
    expect(s.bank.fate_thread).toBe(980);
    expect(game.mods().cultivationPct).toBeCloseTo(base + 1.5);
    expect(attuneMansion(game, 'heart')).toBe(false); // Divination 15
    s.divination.mansions.horn = 3;
    const check = attuneCheck(s, 'horn');
    expect(check.cost?.fragments).toBe(1);
    expect(check.ok).toBe(false);
  });

  it('fortune can be rerolled once per day for fate threads', () => {
    const game = newGame();
    const s = game.state;
    const now = Date.now();
    checkDailyReset(game, now);
    s.bank.fate_thread = 100;
    expect(rerollFortune(game, now)).not.toBeNull();
    expect(s.bank.fate_thread).toBe(75);
    expect(Math.abs(s.daily.fortune)).toBeLessThanOrEqual(15);
    expect(rerollFortune(game, now)).toBeNull();
  });

  it('every egg and puppet can be obtained', () => {
    const drops = new Set([
      ...Object.values(MONSTERS).flatMap((m) => m.loot.map((l) => l.itemId)),
      ...WORLD_BOSSES.flatMap((b) => [...b.silver, ...b.gold].map((i) => i.itemId)),
      ...SECRET_REALMS.flatMap((r) => r.guardianLoot.map((i) => i.itemId)),
    ]);
    for (const b of BEAST_SPECIES) expect(drops.has(b.eggItem), `${b.id} egg`).toBe(true);
    for (const p of PUPPETS) {
      expect(Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => o.itemId === puppetItemId(p.id))), p.id).toBe(true);
    }
  });

  it('v7 saves gain the abode, companions and extra formation slots', () => {
    const raw = JSON.parse(JSON.stringify(newGame().state));
    raw.version = 7;
    for (const k of ['abode', 'beasts', 'puppets', 'divination']) delete raw[k];
    delete raw.skills.divination;
    raw.formations.slots = [null, null, null, null];
    const s = upgradeRaw(raw);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.abode.location).toBe('hollow');
    expect(s.formations.slots).toHaveLength(7);
    expect(s.skills.divination.xp).toBe(0);
    expect(s.beasts.incubators).toHaveLength(5);
  });

  it('saves already at the current version still get short slot arrays topped up', () => {
    const raw = JSON.parse(JSON.stringify(newGame().state));
    raw.formations.slots = ['disc_lesserGathering', null, null, null];
    raw.puppets.workers = [{ puppet: 'puppet_woodenGatherer', actionId: null, progressSec: 0 }];
    const s = upgradeRaw(raw);
    expect(s.formations.slots).toHaveLength(7);
    expect(s.formations.slots[0]).toBe('disc_lesserGathering');
    expect(s.puppets.workers).toHaveLength(WORKER_ROOM);
    expect(s.puppets.workers[0].puppet).toBe('puppet_woodenGatherer');
  });
});

describe('lifespan, reincarnation & legacy', () => {
  const rebornOptions = {
    name: 'Reborn',
    root: { grade: 'human' as const, elements: [{ element: 'wood' as const, purity: 50 }, { element: 'fire' as const, purity: 50 }, { element: 'earth' as const, purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian' as const,
  };

  it('age counts from birth; twilight halves cultivation and the life ends past the death age', () => {
    const game = newGame();
    const s = game.state;
    expect(s.player.ageYears).toBe(16);
    game.meditate();
    const lifespan = effectiveLifespan(s, game.mods());
    s.time.worldSec = s.player.bornWorldSec + (lifespan * 1.05 - 16) * YEAR_REAL_SEC;
    game.simulate(1, 0.5);
    expect(s.player.lifespanWarning).toBe(2);
    expect(s.legacy.ending).toBeNull();

    s.time.worldSec = s.player.bornWorldSec + (deathAge(s, game.mods()) - 16 + 0.01) * YEAR_REAL_SEC;
    game.simulate(1, 0.5);
    expect(s.legacy.ending?.cause).toBe('oldAge');
    expect(s.action).toBeNull();
    const cultivation = s.player.cultivation;
    const worldSec = s.time.worldSec;
    game.simulate(30, 1);
    expect(s.player.cultivation).toBe(cultivation);
    expect(s.time.worldSec).toBeGreaterThan(worldSec);
  });

  it('longevity pills extend lifespan with diminishing returns', () => {
    const game = newGame();
    const s = game.state;
    s.bank.longevity_pill = 2;
    const base = effectiveLifespan(s, game.mods());
    game.usePill('longevity_pill');
    expect(effectiveLifespan(s, game.mods())).toBeCloseTo(base + 10);
    game.usePill('longevity_pill');
    const after = effectiveLifespan(s, game.mods());
    expect(after).toBeGreaterThan(base + 10);
    expect(after).toBeLessThanOrEqual(base + 15.001);
  });

  it('voluntary reincarnation needs Foundation and carries imprints and perks into the next life', () => {
    const game = newGame();
    game.endLife();
    expect(game.state.legacy.ending).toBeNull();

    atPeak(game, 2);
    const s = game.state;
    s.legacy.imprints = 100;
    const cultBefore = game.mods().cultivationPct;
    // In the imprint tree's order: each grows from the one before it on its branch.
    for (const id of ['cultivationMemory', 'craftMemory', 'skillRetention', 'longLife', 'inheritedWealth', 'rememberedManuals']) game.buyPerk(id);
    expect(s.legacy.imprints).toBe(100 - 6 - 5 - 10 - 8 - 3 - 30);
    // A past life's perks multiply the pile (modifiers.ts, LAYERED): +5% of it, not +5 on it.
    expect(game.mods().cultivationPct).toBeCloseTo((100 + cultBefore) * 1.05 - 100);

    const extraManual = Object.keys(MANUALS).find((id) => !s.player.learnedManuals.includes(id))!;
    s.player.learnedManuals.push(extraManual);
    s.skills.mining.xp = 10000;
    s.stats.kills = 42;
    s.bank.spirit_grass = 50;
    const preview = lifeImprints(s, 'voluntary');
    const unspent = s.legacy.imprints;

    game.endLife();
    expect(s.legacy.ending?.imprints).toBe(preview);
    game.reincarnate();

    const n = game.state;
    expect(n).not.toBe(s);
    expect(n.created).toBe(false);
    expect(n.legacy.lives).toBe(1);
    expect(n.legacy.imprints).toBe(unspent + preview);
    expect(n.legacy.highestRealm).toBe(2);
    expect(n.legacy.pastLives).toHaveLength(1);
    expect(n.player.realm).toBe(0);
    expect(n.bank).toEqual({});
    // Muscle Memory keeps no XP now; it remembers how far the skill got, to hurry the next life back.
    expect(n.skills.mining.xp).toBe(0);
    expect(n.legacy.remembered.skills.mining).toBe(10000);
    expect(n.stats.kills).toBe(42);
    expect(n.player.learnedManuals).toContain(extraManual);

    game.createCharacter(rebornOptions);
    expect(n.created).toBe(true);
    expect(n.spiritStones).toBe(520);
    expect(n.player.ageYears).toBe(16);
    expect(n.player.bornWorldSec).toBe(n.time.worldSec);
    expect(game.mods().cultivationPct).toBeCloseTo((100 + newGame().mods().cultivationPct) * 1.05 - 100);
  });

  it('achievements unlock once and grant their imprints', () => {
    const game = newGame();
    const s = game.state;
    s.stats.kills = 100;
    expect(checkAchievements(game)).toContain('kills100');
    const imprints = s.legacy.imprints;
    expect(imprints).toBeGreaterThanOrEqual(ACHIEVEMENT_BY_ID.kills100.imprints);
    expect(checkAchievements(game)).not.toContain('kills100');
    expect(s.legacy.imprints).toBe(imprints);
  });

  it('every achievement reads real state and has a unique id', () => {
    const game = newGame();
    for (const a of ACHIEVEMENTS) {
      const [value, target] = a.progress(game.state);
      expect(Number.isFinite(value), a.id).toBe(true);
      expect(target, a.id).toBeGreaterThan(0);
    }
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
  });

  it('the codex records items (grade variants count toward the base), techniques and beasts', () => {
    const game = newGame();
    const s = game.state;
    expect(s.codex.items.minor_healing_pill).toBe(5);
    addItem(s, gradedItemId('qi_gathering_pill', 3), 1);
    expect(s.codex.items.qi_gathering_pill).toBe(3);
    const c = codexCompletion(s);
    expect(c.items.found).toBeGreaterThan(0);
    expect(c.techniques.found).toBeGreaterThan(0);
    expect(c.overall).toBeGreaterThan(0);
  });

  it('v8 saves gain a seeded codex, an empty legacy and an unchanged age', () => {
    const raw = JSON.parse(JSON.stringify(newGame().state));
    raw.version = 8;
    delete raw.codex;
    delete raw.legacy;
    delete raw.player.bornWorldSec;
    const s = upgradeRaw(raw);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.codex.items.minor_healing_pill).toBe(5);
    expect(s.codex.techniques.cloudPiercingThrust).toBe(1);
    expect(s.legacy.lives).toBe(0);
    expect(s.legacy.ending).toBeNull();
    expect(s.player.bornWorldSec).toBe(0);
  });

  it('a shaken Dao Heart slowly mends toward calm, but a strong one does not decay', () => {
    const game = newGame();
    const s = game.state;
    s.player.daoHeart = 20;
    game.simulate(3600, 5);
    expect(s.player.daoHeart).toBeCloseTo(26, 0);
    game.simulate(10 * 3600, 30);
    expect(s.player.daoHeart).toBe(50);
    s.player.daoHeart = 80;
    game.simulate(3600, 5);
    expect(s.player.daoHeart).toBe(80);
  });
});

describe('dao companions', () => {
  const NOW = Date.UTC(2026, 8, 15, 12);
  const DAY = 24 * 3600 * 1000;

  it('rivals need a warm rivalry and wanderers must be met before courting', () => {
    const game = newGame();
    const s = game.state;
    expect(courtCheck(s, 'linTian').ok).toBe(false);
    s.rivals.linTian.relation = 30;
    expect(courtCheck(s, 'linTian').ok).toBe(true);
    expect(courtCheck(s, 'huaLian').ok).toBe(false);
    meetCompanion(game, 'huaLian');
    expect(courtCheck(s, 'huaLian').ok).toBe(true);
  });

  it('meeting a wanderer in person is the same as introducing yourself, once, and never a rival', () => {
    const game = newGame();
    const s = game.state;
    expect(s.companions.met).not.toContain('yunQingxuan');
    game.meetInPerson('yunQingxuan');
    expect(s.companions.met).toContain('yunQingxuan');
    expect(s.companions.affinity.yunQingxuan).toBe(IN_PERSON_AFFINITY);
    // Not twice: walking up again changes nothing.
    game.meetInPerson('yunQingxuan');
    expect(s.companions.met.filter((id) => id === 'yunQingxuan')).toHaveLength(1);
    expect(s.companions.affinity.yunQingxuan).toBe(IN_PERSON_AFFINITY);
    // A rival is known from the stele, and is not "met".
    game.meetInPerson('linTian');
    expect(s.companions.met).not.toContain('linTian');
  });

  it('a gift of zero, a negative or a fraction is refused and takes nothing', () => {
    const game = newGame();
    const s = game.state;
    meetCompanion(game, 'huaLian');
    s.bank.hundred_year_ginseng = 3;
    for (const q of [0, -1, 1.5, NaN]) expect(giveGift(game, 'huaLian', 'hundred_year_ginseng', NOW, q)).toBeNull();
    expect(s.bank.hundred_year_ginseng).toBe(3);
    expect(giveGift(game, 'huaLian', 'hundred_year_ginseng', NOW)).not.toBeNull();
  });

  it('gifts follow each candidate’s tastes and are limited to one a day', () => {
    const game = newGame();
    const s = game.state;
    meetCompanion(game, 'huaLian');
    const def = COMPANION_BY_ID.huaLian;
    expect(giftTaste(def, 'hundred_year_ginseng')).toBe('loved');
    expect(giftTaste(def, 'iron_ore')).toBe('disliked');
    expect(giftPoints(def, 'iron_ore')).toBeLessThan(0);
    expect(giftPoints(def, 'hundred_year_ginseng')).toBeGreaterThan(giftPoints(def, 'minor_healing_pill'));
    s.bank.hundred_year_ginseng = 2;
    expect(giveGift(game, 'huaLian', 'hundred_year_ginseng', NOW)).toBe(giftPoints(def, 'hundred_year_ginseng'));
    expect(giveGift(game, 'huaLian', 'hundred_year_ginseng', NOW)).toBeNull();
    expect(giveGift(game, 'huaLian', 'hundred_year_ginseng', NOW + DAY)).not.toBeNull();
    expect(affinity(s, 'huaLian')).toBe(2 * giftPoints(def, 'hundred_year_ginseng'));
  });

  it('the Dao vow needs devotion, spirit stones and compatible karma', () => {
    const game = newGame();
    const s = game.state;
    meetCompanion(game, 'heiYao');
    // Within a realm of them: they have been cultivating longer than this life has.
    s.player.realm = companionCultivation(s, 'heiYao').realm;
    s.companions.affinity.heiYao = 80;
    s.spiritStones = 0;
    expect(vowRequirements(s, 'heiYao').some((r) => !r.met)).toBe(true);
    s.spiritStones = 1e6;
    s.player.karma = 300; // a demonic cultivator will not bind themselves to a saint
    game.proposeVow('heiYao');
    expect(s.companions.partner).toBeNull();
    s.player.karma = 0;
    game.proposeVow('heiYao');
    expect(s.companions.partner).toBe('heiYao');
    expect(bondLevel(s)).toBe(1);
  });

  it('dual cultivation speeds meditation and grows the bond', () => {
    const game = newGame();
    const s = game.state;
    meetCompanion(game, 'huaLian');
    s.companions.partner = 'huaLian';
    game.invalidate();
    const alone = game.mods().cultivationPct;
    game.meditate();
    // Bonds of the heart multiply the pile (the progression rework): dual cultivation at bond 1 is +10%, with the elements' harmony.
    const layer = 1 + (dualCultivationPct(1) + elementHarmony(s)) / 100;
    expect(game.mods().cultivationPct).toBeCloseTo(((1 + alone / 100) * layer - 1) * 100);
    game.simulate(3600, 5);
    expect(s.companions.bond).toBeGreaterThan(29);
    expect(s.stats.dualCultivationSec).toBeCloseTo(3600, -1);
    // Acupoints opened during the hour add their own bonus, so compare dual on/off at the same moment.
    const together = game.mods().cultivationPct;
    game.setDualCultivation(false);
    const apart = game.mods().cultivationPct;
    expect((1 + together / 100) / (1 + apart / 100)).toBeCloseTo(1 + (dualCultivationPct(bondLevel(s)) + elementHarmony(s)) / 100);
  });

  it('your partner takes lightning in a tribulation and fights beside you', () => {
    const game = newGame();
    const s = game.state;
    atPeak(game, 2);
    const bare = estimateTribulation(game, 3).lightning;
    meetCompanion(game, 'fengXiao');
    s.companions.partner = 'fengXiao';
    game.invalidate();
    expect(tribulationAbsorb(s)).toBeCloseTo(0.115);
    expect(estimateTribulation(game, 3).lightning).toBeGreaterThanOrEqual(bare);

    const fighter = newGame();
    meetCompanion(fighter, 'fengXiao');
    fighter.state.companions.partner = 'fengXiao';
    fighter.startCombat('azureFoothills', 'spiritRabbit');
    fighter.simulate(20, 0.05);
    expect(fighter.state.stats.allyDamage ?? 0).toBeGreaterThan(0);
  });

  it('companion opportunities introduce wanderers by name', () => {
    const game = newGame();
    const s = game.state;
    const inst = { uid: 99, id: 'companionMeeting', foundAt: NOW, realm: 0, rivalId: null, companionId: 'fengXiao' };
    s.opportunities.inbox.push(inst);
    expect(fillText(inst, OPPORTUNITY_BY_ID.companionMeeting.text)).toContain('Feng Xiao');
    expect(game.resolveOpportunity(99, 'greet')?.success).toBe(true);
    expect(s.companions.met).toContain('fengXiao');
    expect(affinity(s, 'fengXiao')).toBe(8);
    expect(eligibleCompanions(s, { stage: 'unmet' }).map((c) => c.id)).not.toContain('fengXiao');
  });

  it('Beneath the Moon is asked only of one with no Dao companion (JOLicorice, 2026-12-05)', () => {
    const game = newGame();
    const s = game.state;
    const cond = OPPORTUNITY_BY_ID.companionConfession.companion!;
    expect(cond.unattached).toBe(true);
    meetCompanion(game, 'heiYao');
    meetCompanion(game, 'fengXiao');
    s.companions.affinity.fengXiao = 90;
    const alone = eligibleCompanions(s, cond).length;
    s.companions.partner = 'heiYao';
    expect(eligibleCompanions(s, cond)).toHaveLength(0);
    // Without the rule the same suitor would still be offered beside a partner.
    expect(eligibleCompanions(s, { ...cond, unattached: false }).length).toBe(alone);
  });

  it('a betrayal can break the bond, and a broken vow is never renewed', () => {
    const game = newGame();
    const s = game.state;
    meetCompanion(game, 'heiYao');
    s.companions.partner = 'heiYao';
    expect(eligibleCompanions(s, { stage: 'partner', betrayal: true })).toHaveLength(0);
    s.player.karma = 300;
    expect(eligibleCompanions(s, { stage: 'partner', betrayal: true })).toHaveLength(1);
    s.opportunities.inbox.push({ uid: 7, id: 'partnerBetrayal', foundAt: NOW, realm: 1, rivalId: null, companionId: 'heiYao' });
    game.resolveOpportunity(7, 'strike');
    expect(s.companions.partner).toBeNull();
    expect(s.companions.exes).toContain('heiYao');
    expect(courtCheck(s, 'heiYao').ok).toBe(false);
  });

  it('an Eternal Vow carries your partner into the next life', () => {
    const game = newGame();
    atPeak(game, 2);
    meetCompanion(game, 'shenYue');
    game.state.companions.partner = 'shenYue';
    game.state.companions.bond = bondForLevel(10);
    game.endLife();
    game.reincarnate();
    expect(game.state.companions.partner).toBeNull();
    expect(game.state.companions.met).toContain('shenYue');
    expect(game.state.companions.affinity.shenYue).toBe(80);
  });

  it('every companion’s treasured gifts exist and every wanderer has a meeting', () => {
    for (const c of COMPANIONS) {
      for (const id of c.loves) expect(ITEMS[id], `${c.id} loves ${id}`).toBeDefined();
      if (c.kind === 'wanderer') expect(c.meetText, c.id).toBeTruthy();
    }
  });

  it('v9 saves gain companion state', () => {
    const raw = JSON.parse(JSON.stringify(newGame().state));
    raw.version = 9;
    delete raw.companions;
    const s = upgradeRaw(raw);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.companions.partner).toBeNull();
    expect(s.companions.dualCultivation).toBe(true);
  });

  it('pronouns follow each cultivator’s gender, and the cast is evenly split', () => {
    expect(fillPronouns('{c:They} kept {c:their} word.', 'c', 'female')).toBe('She kept her word.');
    expect(fillPronouns('{c:They} kept {c:their} word.', 'c', 'male')).toBe('He kept his word.');
    expect(fillPronouns('{c:they}', 'c', null)).toBe('they');
    const inst = { uid: 1, id: 'companionStroll', foundAt: NOW, realm: 0, rivalId: null, companionId: 'fengXiao' };
    const decline = OPPORTUNITY_BY_ID.companionStroll.choices.find((c) => c.id === 'decline')!.success.text;
    expect(fillText(inst, decline)).toBe('Feng Xiao hides his disappointment well. Not well enough.');
    for (const o of OPPORTUNITIES) {
      for (const c of o.choices) {
        for (const text of [o.title, o.text, c.label, c.success.text, c.failure?.text ?? '']) {
          expect(fillText({ ...inst, rivalId: 'suMeiyue' }, text), `${o.id}/${c.id}`).not.toMatch(/\{[a-z]+:/i);
        }
      }
    }
    // A Dao partner is of the opposite gender, so an uneven cast means one kind of player simply
    // gets fewer people to choose from. The count is not the rule; the balance is.
    const female = COMPANIONS.filter((c) => c.gender === 'female').length;
    const male = COMPANIONS.filter((c) => c.gender === 'male').length;
    expect(female, `the cast is lopsided: ${female} women, ${male} men`).toBe(male);
    expect(female, 'too few partners for a game eighteen realms long').toBeGreaterThanOrEqual(10);
  });

  it('the cultivator’s gender is chosen at creation, can be set later, and older saves ask for it', () => {
    const game = newGame();
    expect(game.state.player.gender).toBeNull();
    game.setGender('female');
    expect(game.state.player.gender).toBe('female');
    const raw = JSON.parse(JSON.stringify(game.state));
    raw.version = 10;
    delete raw.player.gender;
    expect(upgradeRaw(raw).player.gender).toBeNull();
  });
});
