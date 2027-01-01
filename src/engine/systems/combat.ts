import { frameStands, imprintGuard, ironAtSpawn, mindOverFlesh, notePathLevel, openingMult, shadowMult } from './imprintBody';
import { owns } from './imprints';
import { COLLECTOR_MULT, HUNTER_LORE_MULT, OFF_HAND_CAST_SHARE } from '../../data/imprints';
import { disciplineKill, masteryStep } from './disciplines';
import { magmaRelease, bankVoid, drawVoid, ironRelease, namedRootActive, onFightWon, onPhaseCycle, onFoeFelled, onMountainBlow, voidQi } from './namedRoots';
import { afterSpoils, beforeSpoils } from './fortuneMarks';
import { carries, claimFamiliar, familiarWaiting, noteBoss } from './carryRecords';
import { OFF_HAND_MULT, OFF_HAND_SHARE } from '../../data/carry';
import { noteLordBeaten } from './lordNod';
import { armPearlWard, burnEmbers, dragonRelease, dragonStore, ghostSoulArtLanded, mirrorReturn, packKill, raceFoeAppears, takeInscription, takeRehearsal, tickPack, tickRaceFight } from './races';
import { RACE_NUMBERS } from '../../data/races';
import type { PaperTrigger } from '../state';
import { kinOfTheSlain } from './renown';
import { finishedThisLife, frameHolds } from './routes';
import { FRAME_COUNTER_PER_MISSING, LANTERN_VERDICT_MULT } from '../../data/routes';
import { HEAVEN_PRESSING_SLOWER, PRESSING_GAZE_SOFTER, SMALL_WORLD_SLOWER } from '../../data/soul';
import { refineBlood } from './karmaRings';
import { meditationRate } from './cultivation';
import { addCultivatedQi, addTurbulence } from './circulation';
import { addKarma } from './karma';
import { lineCoreSpecies } from '../../data/lineCores';
import { HUNTED_FOE_PCT, huntedLife } from '../../data/legacy';
import { baseArtId, formUseKey } from '../../data/artForms';
import { CHAOS_SOUL_RANK, CHAOS_TURNS, DIVINE_READ_RANK, DIVINE_READ_TURNS, MARGIN_SEE_BLOW, MARGIN_SEE_TURNS, ORIGIN_SOUL_RANK, ORIGIN_WARNING, palaceArtMult, SOUL_WARD_TURNS, SOUL_WEAK_CAP, soulDamageBonusPct, soulWeak } from '../../data/soul';
import { senseMargin } from './sense';
import { CHAOS_AFTER, CHAOS_HEAL_SHARE, CHAOS_RARE_CHANCE, CHAOS_STONES_MULT, SECOND_PATH_REALM, SECOND_PATH_SHARE, SECOND_PATH_XP_SHARE } from '../../data/deeperFights';
import { learnFrom, learns, openLearning } from './foesThatLearn';
import { HOLD_INSIGHT_MULT, HOLD_RARE_MULT, PRESSURE_PACE, SENSE_DANGER_HOLD_SEC, WOUND_NARROW_SEC, WOUND_SEC, woundFrom } from '../../data/aroundFights';
import { crackedCostMult, healShare, heldShare, holdShare, holdsBack, pressureSec, sensesDanger, takeWound } from './aroundFights';
import { daoPress } from './beyond';
import { deferJob, fightGot, fightMark, finishJob, jobName, queueKill, runningJob } from './activityQueue';
import { abilityExtra, abilityTier, abilityValue, atUnity, fusedIs } from './daoAbilities';
import { BOW_STRIKES, WALL_SEC, WALL_SHARE, SPEAR_UNITY_HP_SHARE, SPEAR_UNITY_ATTACK_CAP, BURN_SEC, BURN_STACKS, CHAOS_EFFECTS, CHAOS_SEC, DEATH_STACKS, FLOW_GUARD_SEC, SPEAR_PIERCE, LIFE_COOLDOWN_SEC, PAINTING_SEC, ROOTED_AFTER_SEC, ROOTED_HOLD_SHARE, SABER_PAUSE_SEC, SLOW_STACKS } from '../../data/daoAbilities';
import { beltSize } from './beyondPath';
import { rollRealmSeal } from './secretRealm';
import { turnDefeatAside } from './favours';
import { goldenBodyHolds } from './immortal';
import { TECHNIQUE_LIST,
  MASTERY_COOLDOWN_PER_TIER,
  MASTERY_EFFECT_PER_TIER,
  MASTERY_TIERS,
  MONSTERS,
  PATHS,
  TECHNIQUES,
} from '../../data/combat';
import type { DaoId } from '../../data/daos';
import { DUNGEON_BY_ID, DUNGEON_NEXT_ENEMY_SEC, DUNGEONS, dungeonPathKey, TREATISE_CHANCE, TREATISE_ITEM, type DungeonDef } from '../../data/dungeons';
import { ITEMS } from '../../data/items';
import { MANUALS } from '../../data/manuals';
import { REALMS, statGrowth } from '../../data/realms';
import { PLAYER_ARMOUR_SCALE, usualArmour } from '../../data/combat';
import { familyUses } from '../../data/techniqueFamilies';
import { BACKLASH_SHARE, BACKLASH_WINDOW_SEC, HABITS, habitOf, LAST_STAND_BELOW, LAST_STAND_SPEED, SHELL_EVERY_SEC, SHELL_SEC, SHELL_TAKES, TIDE_DRAIN_PCT, TIDE_EVERY_SEC, TIDE_MAX_STACKS, type HabitId } from '../../data/bossHabits';
import { UNBROKEN_MULT } from '../../data/daoTrials';
import { failDaoTrial, judgeDaoTrial } from './daoTrials';
import { pathLevel } from '../modifiers';
import { GENERATES, giftShare, MASTERY_DAMAGE, MASTERY_RESIST, OVERCOMES } from '../../data/roots';
import type { BaseElement, BlowNature, CombatElement, DamageType, LootEntry, Modifier, MonsterDef, PathId, TechniqueDef } from '../../data/types';
import { deathResist, karmicResist, natureMult, RING_NATURE_PER_TURN } from '../../data/blowNatures';
import { turnsLit } from './karmaRings';
import { artFitsPath, sixPathPower } from './sixPaths';
import { chance, randInt, randRange } from '../rng';
import { CHEST_CORE_CHANCE, CHEST_CORE_QTY, coreId, coreTierOf } from '../../data/beastCores';
import { addStat, type CombatState, type DaoFight, type DungeonRecord, type HabitFight, type DefeatReport, type EnemyEffects, type GameContext, type GameState, type ModifierTotals, earnStones, spendStones } from '../state';
import { matchupPower } from './power';
import { monsterDuelStats } from './quickFight';
import { playerDuelStats } from './rivals';
import { critMultOf, playerStats, toxicityThreshold, type CombatStats } from '../stats';
import { DEATHS_DOOR_SHARE, stirSleepingBody } from './ascent';
import { wholeDaoAnswers } from './daoIdeas';
import { DAY_REAL_SEC } from '../../data/time';
import { levelFromXp } from '../xp';
import { weaponMatches } from './weaponStyle';
import { elementBase, masteredElements, rootCount } from './character';
import { daoLevelsOpen, feedDaos } from './dao';
import { invasionHeld } from './invasion';
import { addItem, haveForCost, itemCount, removeItem, useItem } from './inventory';
import { ammoHeld, spendAmmo } from './ammo';
import { paintCreature, paintedAllies, tickPaintings } from './paintings';
import { readWords, tickWords, WORD_BLUNT, WORD_GUARD, wordsOn, writeWord } from './calligraphy';
import { effectiveLuck, luckChanceMult } from './luck';
import { skillLevel } from './skills';
import { progressLeads } from './treasureLeads';
import { onTerrorSlain, wildsKill } from './wilds';
import { isTerror } from '../../data/terrors';
import { maybeUnfoldDomain } from './domain';
import { LORE_TIERS, type LoreTier } from '../../data/beastLore';
import { armsChance, dharmaForm, gainSupremeMastery, incarnationEcho, supremeRebirth, supremeSeal } from './supreme';
import { combatAllies } from './allies';
import { onCompanionKill } from './beasts';
import { onPartnerKill } from './companions';
import { onDiscipleKill } from './lineage';
import { BEAST_BY_ID, COMPANION_STRIKE_SEC } from '../../data/beasts';
import { activeCompanions, beastName, companionPower, onCompanionLoss } from './beasts';
import { amount, an, sentence, theName } from '../numText';
import { anchorHolds, soulGuardHeld, soulSpoils, soulTrigger } from './soul';
import { markFightWon, markKill, markTalismanEscape } from './lifeMarks';
import { bossRoadFind } from './roads';
import { PEAK_DEATHS_DOOR } from './peak';
import { activeStance, hasAwakened, hasTrait, indestructible, masteryOnKill, roadPierce, roadSpoils, saintTurns, skinSoftens, staggerOnStrike } from './bodyRoad';
import { BLOODLINE_BY_ID, BLOODLINE_NUMBERS as BLOOD } from '../../data/bodyRoad';
import { COMBO_MULT, OPENED_MULT, PERFECTION_BUFF_SHARE, PERFECTION_HOLD_SEC, PERFECTION_LINGER_SEC, PERFECTION_MEND_SHARE, PERFECTION_PIERCE, reactionOf, SURGE_EFFECT_SEC, type MarkElement, type SurgeDef } from '../../data/moments';
import { roleOf } from '../../data/techniqueRole';
import { FIVE_PHASES, PRIMAL_CYCLE_PCT, PRIMAL_ELEMENTS, PRIMAL_STEP_PCT, FROST_SLOW, FROST_STACKS, MIRROR_BOSS_PCT, MIRROR_PCT, MOMENTUM_MAX, MOMENTUM_PCT, SPRING_LOW, VEIL_COOLDOWN_SEC, VEIL_EVASION_PCT, VEIL_EVASION_SEC, VEIL_GUARD_PCT, VEIL_GUARD_SEC } from '../../data/namedRoots';
import { breakBlow, comboFor, finisherNear, fightRead, inWindup, marksOn, isSetup, markSec, noteMarker, noteSetup, openGuard, show as showRead, takeSurge, throughOpenGuard, tickRead, touchElement } from './moments';
import { wallClock } from '../clock';
import { isTravelling } from './place';

/** The mastery tier whose gift is the art's own extra (data/moments.ts): Perfection. */
const PERFECTION_TIER = 3;

export const RESPAWN_SEC = 1.5;

/** The healing the fight under way was told to keep: a queued fight's, or a dungeon run's. */
export function healReserve(s: GameState): number | undefined {
  const job = runningJob(s);
  if ((job?.kind === 'fight' || job?.kind === 'dungeon') && job.keepHeal !== undefined) return job.keepHeal;
  if (s.action?.type === 'dungeon' && s.action.keepHeal !== undefined) return s.action.keepHeal;
  return undefined;
}

/** A heal is needed and only the reserve is left: the fight ends here, as the player was promised. */
function stopAtHealReserve(g: GameContext, itemId: string, reserve: number): void {
  const s = g.state;
  const name = ITEMS[itemId]?.name ?? 'healing items';
  if (s.action?.type === 'dungeon') {
    const d = DUNGEON_BY_ID[s.action.dungeonId];
    const queued = runningJob(s)?.kind === 'dungeon';
    pauseDungeon(s);
    g.log(`You leave the ${d?.name ?? 'dungeon'}: your ${name} is down to the ${amount(reserve)} you keep. The run waits for you to take it up.`, 'info');
    s.action = { type: 'meditate' };
    s.combat = null;
    // A queued run waits its turn, and takes up its place when it comes round again.
    if (queued) deferJob(g, `Keeping your last ${amount(reserve)} ${name}`);
    return;
  }
  deferJob(g, `Keeping your last ${amount(reserve)} ${name}`);
}

/** Below this share of your vitality a fight is not started: rest first. */
export const WOUNDED_FIGHT_SHARE = 0.1;

/**
 * Why a fight cannot be started now because you are too hurt, or null. Asked wherever a fight starts:
 * a fight you start yourself and a fight the queue starts alike. The queue asked only of its first job,
 * so a fight queued behind a craft that could not start went in at 1 vitality (bug sprint 2026-11-24).
 */
export function woundBlocker(g: { state: GameState; mods(): ModifierTotals }): string | null {
  return g.state.player.hp < playerStats(g.state, g.mods()).maxHp * WOUNDED_FIGHT_SHARE ? 'You are too wounded to fight. Rest first.' : null;
}
export const IN_COMBAT_HP_REGEN_PCT = 0.3;
export const BETWEEN_FIGHTS_HP_REGEN_PCT = 4;
export const KILL_INSIGHT = 1.5;
export const VENOM_DPS_PER_STACK = 0.03;
export const VENOM_DEFENSE_IGNORED = 0.5;
export const CHAIN_BONUS_PER_LINK = 0.25;
export const DETONATE_MIN_STACKS = 5;
export const AMBUSH_MULT = 1;
export const MAX_SUPPRESSION_PCT = 80;

/**
 * How long before a blow its wind-up shows (roadmap stage 43), at most: a quick fighter's is shorter,
 * a share of its time between blows, so the tell never overlaps the blow before.
 */
export const WINDUP_SEC = 0.35;
export const WINDUP_SHARE = 0.4;

/** Tell the screen an attack is coming, once, as its timer passes into the wind-up. */
function windupAt(g: GameContext, by: 'you' | 'foe', before: number, after: number, interval: number): void {
  if (!g.blow) return;
  const w = Math.min(WINDUP_SEC, interval * WINDUP_SHARE);
  if (before > w && after <= w && after > 0) g.blow({ kind: 'windup', by });
}

/** The Daos a kill on each path feeds (data/daos.ts): its weapon's, or its discipline's. */
export function pathDaos(path: PathId): DaoId[] {
  return PATH_DAOS[path];
}

export const PATH_DAOS: Record<PathId, DaoId[]> = {
  jian: ['sword'],
  dao: ['saber'],
  qiang: ['spear'],
  gun: ['staff'],
  bian: ['whip'],
  shan: ['fan'],
  quan: ['fist', 'strength'],
  gong: ['bow'],
  kuilei: ['puppet'],
  hua: ['painting'],
  shu: ['calligraphy'],
  soul: ['soul'],
  spell: ['fire'],
  poison: ['poison', 'gu'],
  formation: ['formation'],
};

interface Combatant {
  realm: number;
  /** A cultivator's own armour, weighed against their realm (damageReduction). */
  ward?: boolean;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: Record<DamageType, number>;
  /** A monster's armour of each kind before anything cut it: what a cut is measured against (damageReduction, `whole`). */
  whole?: Record<DamageType, number>;
  element: CombatElement | null;
  critChance: number;
  critMult?: number;
  /** Elements this fighter's root has mastered, and how strongly (data/roots.ts). */
  mastered?: BaseElement[];
  mastery?: number;
  boss?: boolean;
  // What Dao abilities change about a blow (data/daoAbilities.ts). All of them yours, none a foe's.
  /** Share of a defender's armour this blow ignores. */
  pierce?: number;
  /** Share of armour a physical blow ignores: the Body Road from Golden Body (data/bodyRoad.ts). */
  bodyPierce?: number;
  /** Share of a blow that simply misses this defender. */
  fade?: number;
  /** A blow's extra share when its element overcomes the defender's. */
  overcome?: number;
  soulDealt?: number;
  soulTaken?: number;
  /** Spiritual weakness: armour turns at most SOUL_WEAK_CAP of a soul blow. */
  soulWeak?: boolean;
  /** Share of evasion taken from foes, and from bosses. */
  ground?: number;
  groundBoss?: number;
  /** Elements a plain strike may use instead of the manual's, and what it adds. */
  rootElements?: BaseElement[];
  rootBonus?: number;
  /** Share of armour ignored on a foe's weakness; a yielding element no longer weakens. */
  flawPierce?: number;
  noYield?: boolean;
  /** A Stone shell is up: blows do only a share of their damage (data/bossHabits.ts). */
  shell?: boolean;
  /** Shares of every blow turned karmic and to death by the rings of karma (data/blowNatures.ts). Yours. */
  karmicShare?: number;
  deathShare?: number;
  /** What this foe turns aside of a karmic and a death blow (data/blowNatures.ts). A foe's. */
  karmicResist?: number;
  deathResist?: number;
}

// ── Formulas ─────────────────────────────────────────────

export function monsterCombatant(m: MonsterDef, effects?: EnemyEffects): Combatant {
  const lore = 1 - (effects?.loreGuardPct ?? 0) / 100;
  const shred = (effects && effects.shredSec > 0 ? 1 - effects.shredPct / 100 : 1) * lore;
  const suppress = effects && effects.suppressSec > 0 ? 1 - effects.suppressPct / 100 : 1;
  // The calligrapher's words wear at its guard and its blows (systems/calligraphy.ts).
  const words = wordsOn(effects);
  return {
    realm: m.realm,
    attack: m.attack * suppress * (1 - WORD_BLUNT * words),
    accuracy: m.accuracy,
    evasion: m.evasion * (1 - (effects?.loreEvasionPct ?? 0) / 100),
    defense: { physical: m.defense * shred * (1 - WORD_GUARD * words), qi: m.defense * 0.8 * shred * (1 - WORD_GUARD * words), soul: m.defense * 0.5 * shred * (1 - WORD_GUARD * words) },
    whole: { physical: m.defense, qi: m.defense * 0.8, soul: m.defense * 0.5 },
    element: m.element,
    critChance: 0,
    boss: !!m.boss,
    // Spiritual weakness (data/soul.ts): armour that turns less of a soul blow.
    soulWeak: soulWeak(m.name),
    // A Stone shell hardening (data/bossHabits.ts).
    shell: (effects?.shellSec ?? 0) > 0,
    // What it is, against karma and death (roadmap stage 65).
    karmicResist: karmicResist(m),
    deathResist: deathResist(m),
  };
}

/** A beast striking a Dao Emperor, its blow pressed softer by their Daos (systems/beyond.ts). */
function pressed(state: GameState, c: Combatant): Combatant {
  const p = daoPress(state);
  // The Vow of the Hunted Life: every foe strikes harder (data/legacy.ts).
  const hunted = huntedLife(state) ? 1 + HUNTED_FOE_PCT / 100 : 1;
  return p || hunted !== 1 ? { ...c, attack: c.attack * (1 - p) * hunted } : c;
}

function playerCombatant(state: GameState, stats: CombatStats): Combatant {
  const root = state.player.root;
  const me: Combatant = { ...stats, ward: true, element: MANUALS[state.player.manual]?.element ?? null, mastered: masteredElements(root), mastery: giftShare(rootCount(root)) };
  // The rings of karma turn a share of every blow (data/blowNatures.ts): merit karmic, sin to death.
  const merit = turnsLit(state, 'merit') * RING_NATURE_PER_TURN;
  const sin = turnsLit(state, 'sin') * RING_NATURE_PER_TURN;
  if (merit) me.karmicShare = merit;
  if (sin) me.deathShare = sin;
  const metal = abilityValue(state, 'metal');
  if (metal) me.pierce = metal / 100;
  const body = roadPierce(state);
  if (body) me.bodyPierce = body;
  const mist = abilityValue(state, 'mist');
  if (mist) me.fade = mist / 100;
  const crystal = abilityValue(state, 'crystal');
  if (crystal) me.overcome = crystal / 100;
  if (crystal && atUnity(state, 'crystal')) me.flawPierce = 0.25;
  if (atUnity(state, 'primordial')) me.noYield = true;
  // Soul blows: the Soul Dao, and the soul's own realm (the Soul Road), each once, multiplied.
  const soul = abilityValue(state, 'soul');
  const road = soulDamageBonusPct(state.soul.rank, state.soul.stage);
  if (soul || road) me.soulDealt = (1 + soul / 100) * (1 + road / 100) - 1;
  const ward =
    (state.buffs.some((b) => b.id === 'soulWard') ? SOUL_WARD_TURNS : 0) +
    (state.soul.rank >= DIVINE_READ_RANK ? DIVINE_READ_TURNS : 0) +
    (state.soul.rank >= CHAOS_SOUL_RANK ? CHAOS_TURNS : 0);
  const daoTaken = soul ? abilityExtra(state, 'soul') / 100 : 0;
  if (daoTaken || ward) me.soulTaken = 1 - (1 - daoTaken) * (1 - ward);
  const gravity = abilityValue(state, 'gravity');
  if (gravity) {
    me.ground = gravity / 100;
    me.groundBoss = abilityExtra(state, 'gravity') / 100;
  }
  const primordial = abilityValue(state, 'primordial');
  if (primordial) {
    me.rootElements = masteredElements(root);
    me.rootBonus = primordial / 100;
  }
  // Neither Side: the weakest of the three defences comes part of the way to their average.
  const balance = abilityValue(state, 'balance');
  if (balance) {
    const types = Object.keys(me.defense) as DamageType[];
    const average = types.reduce((sum, t) => sum + me.defense[t], 0) / types.length;
    const weakest = types.reduce((low, t) => (me.defense[t] < me.defense[low] ? t : low), types[0]);
    me.defense = { ...me.defense, [weakest]: me.defense[weakest] + (average - me.defense[weakest]) * (balance / 100) };
  }
  return me;
}

/**
 * Element mastery (data/roots.ts): a blow of an element the striker's root holds lands harder, and
 * one of an element the defender's root holds lands softer. Whole for a single root, spread thinner
 * over many.
 */
export function masteryMultiplier(
  a: { mastered?: BaseElement[]; mastery?: number },
  d: { mastered?: BaseElement[]; mastery?: number },
  blow: CombatElement | null,
): number {
  if (!blow) return 1;
  // A Water or an Ice root masters cold: a root's mastery is of its base element.
  const element = elementBase(blow);
  let m = 1;
  if (a.mastered?.includes(element)) m *= 1 + MASTERY_DAMAGE * (a.mastery ?? 0);
  if (d.mastered?.includes(element)) m *= 1 - MASTERY_RESIST * (d.mastery ?? 0);
  return m;
}

export function hitChance(accuracy: number, evasion: number): number {
  if (evasion <= 0) return 1;
  return accuracy < evasion ? (0.5 * accuracy) / evasion : 1 - (0.5 * evasion) / accuracy;
}

/** Fire against Wood: not the full cycle's overcoming, but more than even. */
export const FIRE_BURNS_WOOD = 1.1;

/**
 * Ice fights as itself (roadmap stage 65, docs/STAGE-65-ICE-KARMA-DEATH-PLAN.md): it kills what grows
 * and melts in fire; fire melts it, and water and cold only feed it. Anything else meets it evenly.
 */
export const ICE_VERSUS: Partial<Record<CombatElement, number>> = { wood: 1.3, fire: 0.8, ice: 0.8 };
export const VERSUS_ICE: Partial<Record<CombatElement, number>> = { fire: 1.3, water: 0.8, ice: 0.8 };

export function elementMultiplier(att: CombatElement | null, def: CombatElement | null): number {
  if (!att || !def) return 1;
  if (att === 'ice') return ICE_VERSUS[def] ?? 1;
  if (def === 'ice') return VERSUS_ICE[att] ?? 1;
  if (OVERCOMES[att] === def) return 1.3;
  if (GENERATES[att] === def) return 0.8;
  // Fire takes the wood that feeds it (players, 2026-11-21): a Fire cultivator's strikes burn a Wood
  // foe, as a Wood foe's blows only feed the fire (0.8 above).
  if (att === 'fire' && def === 'wood') return FIRE_BURNS_WOOD;
  return 1;
}

export function realmSuppression(attackerRealm: number, defenderRealm: number): number {
  return Math.pow(1.25, Math.max(-3, Math.min(3, attackerRealm - defenderRealm)));
}

/**
 * How much of a blow armour turns. Against a fixed yardstick that grew by a little each realm, the
 * millions of defence a cultivator has from Spirit Severing on sat at the 75% cap whatever they wore,
 * and nothing past Nascent Soul could hurt them (O_foR_LiL_olD). `ward`: a cultivator's own armour,
 * weighed against what their realm's body already has (PLAYER_ARMOUR_SCALE), so better armour still
 * counts and the cap is out of reach. A monster's stays on the old yardstick, so how fast you kill, and
 * what that pays, is as it was.
 *
 * `whole`: a monster's armour of this kind before anything cut it (a shred art, beast lore, a
 * calligrapher's words, a blow that ignores a share). A monster's armour grows about 3.6 times a realm
 * and the old yardstick by 120, so from Void Refinement every monster stood many times past the cap
 * (11 times at Void Refinement, 120 at Great Ascension), and no cut by a share changed anything: Severing
 * Edge's 20% gave +15% at Spirit Severing and nothing after it. So a monster that is past its cap whole
 * is weighed against itself: whole, it turns exactly the cap, as it always did, and with a share cut
 * away it turns less, by the same amount at every realm (20% cut: about +18% damage; half: +60%; all
 * of it: four times). A monster under its cap, and armour with nothing cut, weigh as they always have,
 * so the callers that cut nothing (the instant fights, Combat Power) leave `whole` out.
 */
export function damageReduction(defense: number, defenderRealm: number, ward = false, cap = 0.75, whole = 0): number {
  const d = Math.max(0, defense);
  const plain = 60 * (1 + 2 * defenderRealm);
  if (ward) return Math.min(cap, d / (d + Math.max(plain, PLAYER_ARMOUR_SCALE * (REALMS[defenderRealm]?.stats.defense ?? 0))));
  // Past its cap whole (whole / (whole + plain) > cap): the yardstick is the share of itself that
  // leaves it exactly at the cap, whole × (1 - cap) / cap. Written by the share left, so that nothing
  // cut gives the cap to the last digit and kill speed without a cut cannot move.
  if (whole * (1 - cap) > plain * cap) {
    const left = cap * Math.min(1, d / whole);
    return left / (left + (1 - cap));
  }
  return Math.min(cap, d / (d + plain));
}

const USUAL_SHARE = new Map<string, number>();
/**
 * What an instant fight (rivals.ts, strike) and Combat Power (power.ts) multiply a blow at a cultivator
 * by, once their armour is weighed as a hunt weighs it. Those fights, and that number, were set when a
 * cultivator's armour turned three quarters of every blow from Spirit Severing on, whatever they wore.
 * Weighed properly it turns a third to two fifths, so on its own every beast there would hit about 2.5
 * times harder. This is what a cultivator in their realm's usual armour (data/combat.ts, usualArmour) took on
 * the old yardstick over what they take on the new: in usual armour the fight is exactly the one it
 * was, and more or less armour than that now moves it. By the kind of blow, since armour against the
 * soul runs to a third of armour against the body: set against one figure, every soul-striking rival
 * and beast hit half as hard again (a geared cultivator at Void Refinement fell from an even duel
 * with one to one win in thirteen).
 */
export function usualArmourShare(realm: number, kind: DamageType = 'physical'): number {
  const key = `${realm}:${kind}`;
  let share = USUAL_SHARE.get(key);
  if (share === undefined) {
    const usual = usualArmour(realm, kind) * (REALMS[realm]?.stats.defense ?? 0);
    share = (1 - damageReduction(usual, realm)) / (1 - damageReduction(usual, realm, true));
    USUAL_SHARE.set(key, share);
  }
  return share;
}

/** The share of a blow of this kind that gets through a fighter's armour in an instant fight: a cultivator's weighed as their own, a beast's as ever. */
export function instantThrough(defense: number, realm: number, ward = false, kind: DamageType = 'physical'): number {
  const through = 1 - damageReduction(defense, realm, ward);
  return ward ? through * usualArmourShare(realm, kind) : through;
}

/** What a fighter's armour of a kind turns as it stands: a monster's cut armour against its whole, a cultivator's against their realm. */
function turned(d: Combatant, type: DamageType, pierce = 0, cap = 0.75): number {
  return damageReduction(d.defense[type] * (1 - pierce), d.realm, d.ward, cap, d.whole?.[type]);
}

/**
 * A blow struck by hand (the hunt, hunt.ts): yours at a monster, `mult` times a basic strike, or
 * its at you. The idle fight's own roll: hit chance, crits, elements, realm and armour.
 */
export function blowAt(g: GameContext, m: MonsterDef, mult: number) {
  const s = g.state;
  const stats = playerStats(s, g.mods());
  return roll(g, playerCombatant(s, stats), monsterCombatant(m), mult, PATHS[s.player.activePath].damageType);
}
/**
 * An art's blow struck by hand (hunt.ts, castByHand): the idle fight's roll with the art's own
 * multiplier, damage type and element.
 */
export function artBlowAt(g: GameContext, m: MonsterDef, mult: number, type: DamageType, element: CombatElement | null, cannotMiss = false, nature?: BlowNature) {
  const s = g.state;
  const stats = playerStats(s, g.mods());
  const me = playerCombatant(s, stats);
  return roll(g, me, monsterCombatant(m), mult, type, cannotMiss, element ?? me.element, nature);
}
export function blowFrom(g: GameContext, m: MonsterDef) {
  const s = g.state;
  return roll(g, pressed(s, monsterCombatant(m)), playerCombatant(s, playerStats(s, g.mods())), 1, m.damageType);
}

/** The accuracy roll of one strike, with Gravity's pull on the defender's evasion (normal foes and bosses differ). */
function landChance(a: Combatant, d: Combatant): number {
  const ground = d.boss ? (a.groundBoss ?? 0) : (a.ground ?? 0);
  return hitChance(a.accuracy, d.evasion * (1 - ground));
}

/**
 * Odds that one ordinary strike lands, for the fight screen: the same accuracy roll and Half-There
 * (Mist) avoidance as `roll`, multiplied (the avoidance rolls first, independently). `cannotMiss` arts
 * skip the accuracy roll but not Mist. Never touches the RNG.
 */
function strikeOdds(a: Combatant, d: Combatant, cannotMiss: boolean): number {
  return (1 - (d.fade ?? 0)) * (cannotMiss ? 1 : landChance(a, d));
}

/** Your chance to land an ordinary strike on `m` (Gravity counted). */
export function yourStrikeChance(g: GameContext, m: MonsterDef, effects?: EnemyEffects, cannotMiss = false): number {
  const s = g.state;
  return strikeOdds(playerCombatant(s, playerStats(s, g.mods())), monsterCombatant(m, effects), cannotMiss);
}

/** Chance that `m`'s ordinary strike hits you (Mist counted, even for a blow that cannot miss). */
export function enemyStrikeChance(g: GameContext, m: MonsterDef, effects?: EnemyEffects, cannotMiss = false): number {
  const s = g.state;
  return strikeOdds(pressed(s, monsterCombatant(m, effects)), playerCombatant(s, playerStats(s, g.mods())), cannotMiss);
}

/**
 * Karma and death on a blow (roadmap stage 65, data/blowNatures.ts). An art of a nature is judged in full
 * against the foe's resistance; otherwise the rings' shares each land as their nature only where that
 * bites deeper than an ordinary blow, so a ring never makes a blow weaker.
 */
export function natureFactor(a: Pick<Combatant, 'karmicShare' | 'deathShare'>, d: Pick<Combatant, 'karmicResist' | 'deathResist'>, nature?: BlowNature): number {
  const resist = (n: BlowNature) => (n === 'karmic' ? d.karmicResist : d.deathResist) ?? 0;
  if (nature) return natureMult(nature, resist(nature));
  let f = 1;
  if (a.karmicShare) f += a.karmicShare * Math.max(0, natureMult('karmic', resist('karmic')) - 1);
  if (a.deathShare) f += a.deathShare * Math.max(0, natureMult('death', resist('death')) - 1);
  return f;
}

/** One line of what karma and death come to against a foe, as `natureFactor` reckons it in the fight. */
export interface NatureReading {
  nature: BlowNature;
  /** A belted art of this nature (judged in full), or a lit ring's share of every blow. */
  from: 'art' | 'ring';
  /** The art's name, for an art. */
  name?: string;
  /** A blow of this nature against this foe, against an ordinary blow's 1. */
  mult: number;
  /** For a ring: its share of each blow, and what every blow comes to with it (1 where it does not bite). */
  share?: number;
  factor?: number;
}

/**
 * Karma and death against this foe for what you carry (stage 65): each belted art of a nature, and
 * each lit ring. The very numbers a blow is struck with (natureFactor, playerCombatant, monsterCombatant),
 * so the card says what the fight does. Empty for anyone who carries neither.
 */
export function natureReadout(g: GameContext, m: MonsterDef, effects?: EnemyEffects): NatureReading[] {
  const s = g.state;
  const me = playerCombatant(s, playerStats(s, g.mods()));
  const foe = monsterCombatant(m, effects);
  const out: NatureReading[] = [];
  for (const id of s.player.loadout) {
    const t = id ? TECHNIQUES[id] : undefined;
    if (t?.nature) out.push({ nature: t.nature, from: 'art', name: t.name, mult: natureFactor({}, foe, t.nature) });
  }
  const ring = (nature: BlowNature, share: number | undefined) => {
    if (!share) return;
    const only = nature === 'karmic' ? { karmicShare: share } : { deathShare: share };
    out.push({ nature, from: 'ring', share, mult: natureFactor({}, foe, nature), factor: natureFactor(only, foe) });
  };
  ring('karmic', me.karmicShare);
  ring('death', me.deathShare);
  return out;
}

function roll(g: GameContext, a: Combatant, d: Combatant, mult: number, type: DamageType, cannotMiss = false, element = a.element, nature?: BlowNature) {
  const rng = g.state.rng;
  // Half-There misses even what cannot miss.
  if (d.fade && chance(rng, d.fade)) return { hit: false, amount: 0, crit: false, faded: true };
  if (!cannotMiss && !chance(rng, landChance(a, d))) return { hit: false, amount: 0, crit: false };
  const crit = chance(rng, a.critChance / 100);
  // Before Told Apart: a plain strike takes whichever of your root's elements bites deepest.
  if (a.rootElements && element === a.element) {
    for (const e of a.rootElements) if (elementMultiplier(e, d.element) > elementMultiplier(element, d.element)) element = e;
    mult *= 1 + (a.rootBonus ?? 0);
  }
  // See Through: a foe's weakness, or one of your own root's elements (2026-12-10: it never woke otherwise).
  if (a.overcome && (elementMultiplier(element, d.element) > 1 || (!!element && !!a.mastered?.includes(elementBase(element))))) mult *= 1 + a.overcome;
  // Before Names: what would yield no longer does.
  if (a.noYield && elementMultiplier(element, d.element) < 1) mult /= elementMultiplier(element, d.element);
  const pierce = Math.max(a.pierce ?? 0, a.flawPierce && elementMultiplier(element, d.element) > 1 ? a.flawPierce : 0, type === 'physical' ? (a.bodyPierce ?? 0) : 0);
  if (type === 'soul') mult *= (1 + (a.soulDealt ?? 0)) * (1 - (d.soulTaken ?? 0));
  const amount =
    randRange(rng, 0.7, 1) *
    a.attack *
    mult *
    (crit ? critMultOf(a) : 1) *
    // The blow's own element meets the foe's: a fire art against a metal beast overcomes it whatever
    // your manual circulates (ElOP: elements in skills, for counters). A plain strike is the manual's.
    elementMultiplier(element, d.element) *
    masteryMultiplier(a, d, element) *
    realmSuppression(a.realm, d.realm) *
    natureFactor(a, d, nature) *
    (1 - turned(d, type, pierce, type === 'soul' && d.soulWeak ? SOUL_WEAK_CAP : 0.75)) *
    (d.shell ? SHELL_TAKES[type] : 1);
  return { hit: true, amount: Math.max(1, Math.round(amount)), crit };
}

// ── Paths & mastery ──────────────────────────────────────

/** Sword and Body are known from the start; other paths awaken with their first technique. */
export function isPathAwakened(state: GameState, path: PathId): boolean {
  if (path === 'jian' || path === 'quan') return true;
  return state.player.learnedTechniques.some((id) => TECHNIQUES[id]?.path === path);
}

/**
 * Put a newly worked-out art in the first empty slot on the belt, and report whether it went.
 *
 * Only belted techniques are ever cast. Five of the seven martial paths happen to begin with an
 * art in slot 0, because their level-1 technique IS an art — so their arts have always fired.
 * Jian and Quan begin with an ordinary opener and do not meet an art until path level 5, and for
 * those two the art was learned, announced in the log, and then sat in the codex doing nothing
 * until the player thought to open the belt. Quan felt worst, since every one of its arts out-hits
 * the opener it was still using.
 *
 * A slot the player has deliberately filled is never touched; this only uses empty ones.
 */
function beltIfRoom(state: GameState, techniqueId: string): boolean {
  const p = state.player;
  const slot = p.loadout.indexOf(null);
  if (slot < 0 || p.loadout.includes(techniqueId)) return false;
  p.loadout[slot] = techniqueId;
  p.loadouts[p.activePath] = [...p.loadout];
  return true;
}

/**
 * Every art of a path that the cultivator has now reached and not yet worked out, learned and
 * returned. Belting and announcing them is the caller's business.
 *
 * This used to run only when a path's level went up, and that left most of the ladder out of
 * reach. An art belongs to a rank as well as a level, so one gated by the next rank waited for a
 * level-up after the breakthrough; and a path at its cap (99, from Void Refinement up) never levels
 * again, so every art from Body Integration to Dao Ancestor never arrived at all. A player wrote in
 * that the game was full of techniques with no way to get them. So it also runs at every
 * breakthrough, when a weapon awakens a path, and when a save is opened.
 */
export function learnReachedArts(state: GameState, pathId: PathId): TechniqueDef[] {
  const learned: TechniqueDef[] = [];
  for (const t of TECHNIQUE_LIST) {
    if (!t.innate || t.path !== pathId || !techniqueReached(state, t)) continue;
    if (state.player.learnedTechniques.includes(t.id)) continue;
    state.player.learnedTechniques.push(t.id);
    learned.push(t);
  }
  return learned;
}

/**
 * Catch up every path the cultivator has walked: the one in hand, and any other awakened path with
 * experience in it. A path never walked is left alone, or a sword cultivator would find fist arts
 * in their codex for paths they have never practised.
 */
export function learnAllReachedArts(g: GameContext): void {
  const s = g.state;
  const found: TechniqueDef[] = [];
  for (const id of Object.keys(PATHS) as PathId[]) {
    if (!isPathAwakened(s, id)) continue;
    if (id !== s.player.activePath && s.paths[id].xp <= 0) continue;
    for (const t of learnReachedArts(s, id)) {
      found.push(t);
      if (id === s.player.activePath) beltIfRoom(s, t.id);
    }
  }
  if (restoreBelts(s)) g.invalidate();
  if (!found.length) return;
  const names = found.map((t) => t.name);
  const list = names.length > 4 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : names.join(', ');
  g.log(`What you have become opens arts your paths were holding back: ${list}.`, 'realm');
  g.invalidate();
}

/**
 * Remembered Arts and Off Hand (Imprint Tree): the belts of the life before, put back an art at a
 * time as each becomes usable again, in the slot it had. True when an art went back on.
 */
export function restoreBelts(s: GameState): boolean {
  const imp = s.legacy.carry?.active.imp;
  if (!imp?.belts && !imp?.offBelt) return false;
  const p = s.player;
  const usable = (id: string | null): id is string => !!id && p.learnedTechniques.includes(id) && !!TECHNIQUES[id] && techniqueReached(s, TECHNIQUES[id]);
  let put = false;
  const fill = (belt: (string | null)[], saved: (string | null)[] | undefined) => {
    saved?.forEach((id, i) => {
      if (i < belt.length && !belt[i] && usable(id) && !belt.includes(id)) {
        belt[i] = id;
        put = true;
      }
    });
  };
  if (imp.belts) {
    fill(p.loadout, imp.belts[p.activePath]);
    p.loadouts[p.activePath] = [...p.loadout];
  }
  if (imp.offBelt && p.secondPath === imp.offBelt.path) fill(p.secondBelt, imp.offBelt.belt);
  return put;
}

/**
 * Picking up a weapon of a path you have never walked awakens it: the weapon starts to teach you.
 * Paths are awakened by learning one of their techniques, and the five weapon paths beyond the
 * sword and the fist teach every technique they have by walking them, so before this a cultivator
 * who did not choose a saber, spear, staff, whip or fan at the start could never take one up.
 */
export function awakenByWeapon(g: GameContext, itemId: string): void {
  const s = g.state;
  const type = ITEMS[itemId]?.equip?.weaponType;
  if (!type || s.equipment.weapon !== itemId) return;
  for (const id of Object.keys(PATHS) as PathId[]) {
    const path = PATHS[id];
    if (!path.weapons?.includes(type) || isPathAwakened(s, id)) continue;
    const opener = TECHNIQUE_LIST.filter((t) => t.path === id && t.innate && !(t.realm ?? 0)).sort((a, b) => a.pathLevel - b.pathLevel)[0];
    if (!opener) continue;
    s.player.learnedTechniques.push(opener.id);
    const belt = (s.player.loadouts[id] ??= Array.from({ length: beltSize(s) }, () => null));
    if (!belt.includes(opener.id) && belt.indexOf(null) >= 0) belt[belt.indexOf(null)] = opener.id;
    g.log(`The ${ITEMS[itemId].name} starts to teach you: ${path.name} awakens with ${opener.name}. Take it up on the Techniques page.`, 'realm');
    g.invalidate();
  }
}

/**
 * Whether a cultivator has climbed far enough to use a technique.
 *
 * Two gates, coarse then fine. The LADDER of ranks is the coarse one: a technique belonging to
 * Golden Immortal is not something a Foundation Establishment cultivator can be taught, however
 * long they have walked their path. Path level is the fine one, placing it within the rank.
 *
 * Techniques written before the ladder existed carry no realm and are treated as rank 0, which is
 * where they have always effectively been.
 */
export function techniqueReached(state: GameState, t: TechniqueDef): boolean {
  // A Six Paths art asks its realm and its ring, not a level on a path it is not of.
  if (t.sixPath) return state.player.realm >= (t.realm ?? 0);
  return state.player.realm >= (t.realm ?? 0) && pathLevel(state, t.path) >= t.pathLevel;
}

/** Casts an art counts as having: its own, or half the best earlier chapter of its family (data/techniqueFamilies.ts). */
export function masteryUses(state: GameState, techniqueId: string): number {
  // A changed form shares its original's mastery (data/artForms.ts).
  return familyUses(state.techniqueMastery, baseArtId(techniqueId));
}

export function masteryTier(state: GameState, techniqueId: string): number {
  const uses = masteryUses(state, techniqueId);
  let tier = 0;
  MASTERY_TIERS.forEach((t, i) => {
    if (uses >= t.uses) tier = i;
  });
  return tier;
}

export const masteryEffectMult = (tier: number) => 1 + MASTERY_EFFECT_PER_TIER * tier;
/**
 * A stance's buff at your mastery of it. The card promised "effect +48%" at Great Perfection, and
 * damage and healing grew while a stance stayed as it was (2026-11-11; the owner chose to grow them).
 * Only the bonuses grow: a drawback a stance carries does not get worse with practice.
 */
export const masteredBuff = (modifiers: Modifier[], eff: number): Modifier[] => modifiers.map((m) => (m.value > 0 ? { ...m, value: m.value * eff } : m));
export const masteryCooldownMult = (tier: number) => 1 - MASTERY_COOLDOWN_PER_TIER * tier;
export const masteryCostMult = (tier: number) => (tier >= MASTERY_TIERS.length - 1 ? 0.5 : 1);

/** The value shown on the path's resource bar. */
export function resourceValue(state: GameState): number {
  const c = state.combat;
  if (!c) return 0;
  return PATHS[state.player.activePath].resource === 'venom' ? c.effects.venom : c.resource;
}

/** How many stacks an ability's count can hold, with More, Always. */
function stackLimit(state: GameState, base: number): number {
  return base + abilityValue(state, 'infinity');
}

function venomLimit(state: GameState): number {
  return stackLimit(state, PATHS.poison.resourceMax);
}

export function fightOf(c: CombatState): DaoFight {
  c.dao ??= { first: true, bigHit: false, slow: 0, guardSec: 0, rootedSec: 0, rootedLost: false, kills: 0, saberSec: 0, strikes: 0 };
  return c.dao;
}

/** A heal that may overflow full vitality: an awake Withered Spring Root keeps count of what spills (systems/namedRoots.ts). */
export function mendTo(s: GameState, maxHp: number, raw: number): number {
  if (raw > maxHp && s.combat && namedRootActive(s, 'witheredSpring')) {
    const f = fightOf(s.combat);
    f.overflow = (f.overflow ?? 0) + raw - maxHp;
  }
  return Math.min(maxHp, raw);
}

/**
 * An element art cast (systems/namedRoots.ts): a Steam Veil Root veils you between fire and water, and a
 * Thunderline Root gathers momentum between metal and wood. Returns the art's multiplier.
 */
export function elementArtRoots(g: GameContext, el: string): number {
  const s = g.state;
  const c = s.combat!;
  const f = fightOf(c);
  const clock = fightRead(c).clock;
  if ((el === 'fire' || el === 'water') && namedRootActive(s, 'steamVeil')) {
    if (f.veilLast && f.veilLast !== el && clock >= (f.veilCd ?? 0)) {
      if (el === 'water') {
        s.buffs = s.buffs.filter((b) => b.id !== 'steamVeil');
        s.buffs.push({ id: 'steamVeil', name: 'Steam Veil', kind: 'technique', modifiers: [{ key: 'evasionPct', value: VEIL_EVASION_PCT }], remainingSec: VEIL_EVASION_SEC });
        g.invalidate();
      } else f.veilGuard = clock + VEIL_GUARD_SEC;
      f.veilCd = clock + VEIL_COOLDOWN_SEC;
      showRead(c, '♨️ Steam Veil');
    }
    f.veilLast = el;
  }
  // The cycle of the elements: the Primordial Five-Phase Root's deed, and its strength once awake. Each element
  // not yet cast in the cycle is a step; once PRIMAL_ELEMENTS have answered, the next element art closes it.
  let phase = 1;
  if ((FIVE_PHASES as string[]).includes(el)) {
    const seen = f.phaseEls ? f.phaseEls.split(',') : [];
    const awake = namedRootActive(s, 'primordial');
    if (seen.length >= PRIMAL_ELEMENTS) {
      f.phaseEls = '';
      f.phaseStep = 0;
      onPhaseCycle(g);
      if (awake) {
        phase = 1 + PRIMAL_CYCLE_PCT / 100;
        showRead(c, '☯️ The cycle closes');
      }
    } else {
      if (!seen.includes(el)) seen.push(el);
      f.phaseEls = seen.join(',');
      f.phaseStep = seen.length;
      if (awake) phase = 1 + (PRIMAL_STEP_PCT * (seen.length - 1)) / 100;
    }
  }
  if (!namedRootActive(s, 'thunderline')) return phase;
  if (el === 'metal' || el === 'wood') {
    const prev = f.momentumEl;
    f.momentum = prev === el ? Math.max(0, (f.momentum ?? 0) - 1) : prev ? Math.min(MOMENTUM_MAX, (f.momentum ?? 0) + 1) : (f.momentum ?? 0);
    f.momentumEl = el;
  }
  return phase * (1 + (MOMENTUM_PCT * (f.momentum ?? 0)) / 100);
}

/** A blow taken, through the named roots: Steam Veil's guard, Mirror Lake's foreseen blow, Deepfrost's frost. */
export function namedRootTakes(g: GameContext, taken: number, _stats: CombatStats): number {
  const s = g.state;
  const c = s.combat;
  if (!c) return taken;
  const m = MONSTERS[c.monsterId];
  if ((c.dao?.veilGuard ?? 0) > fightRead(c).clock) taken *= 1 - VEIL_GUARD_PCT / 100;
  if (!m || taken <= 0) return taken;
  // A foe beaten before: a boss or named foe is marked for the Mirror Lake's deed (the only foes it
  // counts), and its blows foreseen once awake. An ordinary foe starts no fight record of its own.
  if ((s.stats[`kill_${m.id}`] ?? 0) > 0) {
    if (learns(m)) fightOf(c).mirrored = true;
    if (namedRootActive(s, 'mirrorLake')) taken *= 1 - (learns(m) ? MIRROR_BOSS_PCT : MIRROR_PCT) / 100;
  }
  if (namedRootActive(s, 'deepfrost')) {
    const f = fightOf(c);
    f.frost = (f.frost ?? 0) + 1;
    if (f.frost >= FROST_STACKS) {
      f.frost = 0;
      c.enemyAttackTimer += m.attackIntervalSec * FROST_SLOW;
      showRead(c, '🧊 Deepfrost');
    }
  }
  return taken;
}

function newEffects(): EnemyEffects {
  return { venom: 0, suppressPct: 0, suppressSec: 0, shredPct: 0, shredSec: 0, dots: [] };
}

export function newCombatState(monsterId: string): CombatState {
  const m = MONSTERS[monsterId];
  return {
    monsterId,
    enemyHp: m.hp,
    enemyAttackTimer: m.attackIntervalSec,
    enemyStunSec: 0,
    playerAttackTimer: 0.5,
    respawnSec: 0,
    cooldowns: {},
    resource: 0,
    effects: newEffects(),
    chain: 0,
    lastElement: null,
    ambushed: false,
    nextMonsterId: null,
    dungeonElapsed: 0,
    allyTimer: COMPANION_STRIKE_SEC,
    tally: { sec: 0, biggestHit: 0, heals: 0, qiShort: {} },
    // Set so a new foe does not inherit the last one's (spawn assigns over the old state).
    habit: undefined,
    read: undefined,
    imp: undefined,
  };
}

/** Boss habits on or off: on in the game; a measurement turns them off to compare. */
export const habitSwitch = { on: true };

/**
 * The habit of the foe in this fight, if it has one and habits are on. In a chaos run (roadmap stage
 * 61, Release 3) every foe has one, the habit a boss of its kind would have.
 */
export function fightHabit(m: MonsterDef, s?: GameState): HabitId | null {
  if (!habitSwitch.on) return null;
  return habitOf(s && chaosRun(s) ? { ...m, boss: true } : m);
}

/** Whether this is a chaos run of a dungeon (roadmap stage 61, Release 3). */
export function chaosRun(s: GameState): boolean {
  return s.action?.type === 'dungeon' && !!s.action.chaos;
}

function habitFight(c: CombatState): HabitFight {
  return (c.habit ??= { clock: 0, timer: 0, stacks: 0, lastCast: -Infinity });
}

/**
 * A boss's habit, a tick of it (data/bossHabits.ts). The venom tide wears you down but never alone
 * below 1 vitality: its blows are what kill, so the tide is answered by healing, not by dying to it.
 */
function tickHabit(g: GameContext, dt: number, stats: CombatStats, m: MonsterDef): void {
  const id = fightHabit(m, g.state);
  if (!id) return;
  const c = g.state.combat!;
  const h = habitFight(c);
  h.clock += dt;
  if (id === 'venomTide') {
    h.timer += dt;
    while (h.timer >= TIDE_EVERY_SEC) {
      h.timer -= TIDE_EVERY_SEC;
      if (!undoHabit(g, m) && h.stacks < TIDE_MAX_STACKS) h.stacks++;
    }
    if (h.stacks > 0) {
      const p = g.state.player;
      const drain = stats.maxHp * (TIDE_DRAIN_PCT / 100) * h.stacks * dt;
      p.hp = Math.max(Math.min(p.hp, 1), p.hp - drain);
    }
  } else if (id === 'stoneShell') {
    const e = c.effects;
    // A stun or broken armour cracks the shell, and it does not harden while either holds.
    const cracked = c.enemyStunSec > 0 || e.shredSec > 0;
    if (cracked) e.shellSec = 0;
    else if ((e.shellSec ?? 0) > 0) e.shellSec = Math.max(0, e.shellSec! - dt);
    h.timer += dt;
    if (h.timer >= SHELL_EVERY_SEC) {
      h.timer -= SHELL_EVERY_SEC;
      if (!cracked && !undoHabit(g, m)) e.shellSec = SHELL_SEC;
    }
  } else if (id === 'lastStand' && !h.countered && c.enemyHp > 0 && c.enemyHp < m.hp * LAST_STAND_BELOW && undoHabit(g, m)) {
    h.countered = true;
  }
}

/** A Familiar Opponent (systems/carryRecords.ts): the habit of a foe an earlier life beat fails the first time it shows. */
function undoHabit(g: GameContext, m: MonsterDef): boolean {
  // A Familiar Opponent: the first showing of the habit, in every fight against it this life.
  const c = g.state.combat;
  if (!c || c.imp?.familiar || !claimFamiliar(g.state, m.id)) return false;
  (c.imp ??= {}).familiar = true;
  g.log(`👹 You have seen this before: ${m.name}’s habit comes to nothing.`, 'success');
  return true;
}

/** What a soul backlash takes, weighed as a blow at you is: for a terror fought by hand too (steam/terror.ts). */
export function backlashOf(g: GameContext, m: MonsterDef): number {
  const s = g.state;
  return Math.max(1, Math.round(m.attack * BACKLASH_SHARE * (1 - turned(playerCombatant(s, playerStats(s, g.mods())), 'soul'))));
}

/** Soul backlash: an art cast too soon after the last one strikes back, softened by your soul defence. */
function soulBacklash(g: GameContext, stats: CombatStats, m: MonsterDef): void {
  const s = g.state;
  if (fightHabit(m, s) !== 'soulBacklash') return;
  const h = habitFight(s.combat!);
  if (h.clock - h.lastCast < BACKLASH_WINDOW_SEC && !undoHabit(g, m)) {
    const me = playerCombatant(s, stats);
    // Weighed as a blow at you is (roll): it was the old yardstick, which turned three quarters of it
    // from Void Refinement whatever your soul defence.
    const amount = Math.max(1, Math.round(m.attack * BACKLASH_SHARE * (1 - turned(me, 'soul'))));
    s.player.hp = Math.max(Math.min(s.player.hp, 1), s.player.hp - amount);
    g.blow?.({ kind: 'struck', amount, crit: false });
  }
  h.lastCast = h.clock;
}

/** Last stand: how much faster it strikes now. */
function lastStandSpeed(s: GameState, c: CombatState, m: MonsterDef): number {
  if (c.habit?.countered || familiarWaiting(s, m.id)) return 1;
  return fightHabit(m, s) === 'lastStand' && c.enemyHp < m.hp * LAST_STAND_BELOW ? LAST_STAND_SPEED : 1;
}

function gainResource(g: GameContext, base: number): void {
  if (base <= 0) return;
  const c = g.state.combat!;
  const path = PATHS[g.state.player.activePath];
  const mods = g.mods();
  if (path.resource === 'venom') {
    c.effects.venom = Math.min(venomLimit(g.state), c.effects.venom + base);
    return;
  }
  const pct = path.resource === 'swordIntent' ? mods.swordIntentGainPct : path.resource === 'bloodQi' ? mods.bloodQiGainPct : 0;
  c.resource = Math.min(path.resourceMax, c.resource + base * (1 + pct / 100));
}

function dealDirect(g: GameContext, amount: number): void {
  if (amount <= 0) return;
  // Held back, a blow lands for its share (roadmap stage 61, Release 2).
  amount *= heldShare(g.state);
  g.state.combat!.enemyHp -= amount;
  addStat(g.state, 'damageDealt', amount);
}

function applyPlayerHit(g: GameContext, amount: number, stats: CombatStats): void {
  const s = g.state;
  // Read the Opening (Imprint Tree): the first blow against a beast beaten before in this life.
  if (s.combat) amount *= openingMult(s, s.combat);
  dealDirect(g, amount);
  // The River Turned: below half health, doubled.
  const steal = stats.lifesteal * (atUnity(s, 'blood') && s.player.hp < stats.maxHp / 2 ? 2 : 1);
  if (steal > 0) s.player.hp = Math.min(stats.maxHp, s.player.hp + (amount * steal) / 100);
}

// ── Techniques ───────────────────────────────────────────

/** What an art costs in qi once mastery and Yang's discount are counted. Combat and the Techniques page both use this. */
export function techniqueQiCost(s: GameState, t: TechniqueDef): number {
  return t.qiCost * masteryCostMult(masteryTier(s, t.id)) * (1 - abilityValue(s, 'yang') / 100) * crackedCostMult(s);
}

/** The Inexhaustible: the next cast of the fight is the fifth, so it costs no qi. */
function nextCastFree(s: GameState, c: CombatState): boolean {
  return atUnity(s, 'yang') && ((c.dao?.casts ?? 0) + 1) % 5 === 0;
}

export function techniqueReady(g: GameContext, t: TechniqueDef, stats: CombatStats): boolean {
  const s = g.state;
  const c = s.combat!;
  const path = PATHS[t.sixPath ? s.player.activePath : t.path];
  const costMult = masteryCostMult(masteryTier(s, t.id));
  const qiCost = nextCastFree(s, c) ? 0 : techniqueQiCost(s, t);
  const value = resourceValue(s);
  if ((c.cooldowns[t.id] ?? 0) > 0) return false;
  if (s.player.qi + voidQi(s) < qiCost) {
    // Ready and waiting for qi: the report of a lost fight names it (onDefeat).
    if (c.tally) c.tally.qiShort[t.id] = (c.tally.qiShort[t.id] ?? 0) + 1;
    return false;
  }
  if (typeof t.resourceCost === 'number' && value < t.resourceCost * costMult) return false;
  if (t.resourceCost === 'all' && value < path.resourceMax / 2) return false;
  if (t.flagCost && itemCount(s, t.flagCost.itemId) < t.flagCost.qty) return false;
  // An art that spends what its path makes waits with too little of it, as it waits for qi (roadmap stage 41).
  if (t.ammo && ammoHeld(s, t.path) < t.ammo) return false;
  if (t.hpCostPct && s.player.hp <= stats.maxHp * (t.hpCostPct / 100 + 0.25)) return false;
  if (t.buff && !t.damageMult && s.buffs.some((b) => b.id === t.buff!.id)) return false;
  // A heal waits until you are hurt, unless you chose "whenever it is ready" for it (the rule is kept for heals).
  const castAnyway = s.player.artRules?.[t.id]?.when === 'always';
  if (t.healPctMaxHp && !t.damageMult && !castAnyway && s.player.hp > stats.maxHp * 0.6) return false;
  // A whip's beast art waits for a beast at your side; the mending one for a wound worth it.
  if (t.beastArt && activeCompanions(s).length === 0) return false;
  if (t.beastArt === 'mend' && !castAnyway && s.player.hp > stats.maxHp * 0.6) return false;
  if (t.detonatePerStack && c.effects.venom < DETONATE_MIN_STACKS) return false;
  if (t.chainDamagePerLink && c.chain < 2) return false;
  return ruleAllows(s, t, stats);
}

/**
 * The player's own rule for this art (state.player.artRules), on top of being ready: save qi for a
 * finisher, heal only when it is needed, keep the great arts for a boss, spend stacks only once
 * there are enough. Automatic as ever; the rule is chosen once, on the Techniques page.
 */
export function ruleAllows(s: GameState, t: TechniqueDef, stats: CombatStats): boolean {
  const rule = s.player.artRules?.[t.id];
  if (!rule || rule.when === 'always') return true;
  const c = s.combat;
  const v = rule.value ?? 0;
  switch (rule.when) {
    case 'hpBelow':
      return s.player.hp < (stats.maxHp * v) / 100;
    case 'qiAbove':
      return s.player.qi >= (stats.maxQi * v) / 100;
    case 'bosses':
      return !!(c && MONSTERS[c.monsterId]?.boss);
    case 'stacks':
      return (PATHS[t.path].resource === 'elementChain' ? (c?.chain ?? 0) : resourceValue(s)) >= v;
    // Roadmap stage 61: a breaker waits for the foe's wind-up; a waiter for a finisher about to be ready.
    case 'windup':
      return !!c && inWindup(c);
    case 'finisher':
      return !!c && finisherNear(s, c, t);
  }
}

/**
 * `free`: an arms art's second cast, which comes at no cost (systems/supreme.ts). It pays no qi, is not
 * one of the five The Inexhaustible counts, and is no new art cast too soon (Soul Backlash). It was
 * done by handing back the art's written price before a second paid cast, and that cast paid the
 * price as mastery and Yang had cut it, so every doubled cast left more qi than a single one: half the
 * art's price at Great Perfection, all of it on a fifth cast.
 */
function castTechnique(g: GameContext, t: TechniqueDef, stats: CombatStats, m: MonsterDef, free = false): void {
  const s = g.state;
  const c = s.combat!;
  const p = s.player;
  const path = PATHS[t.sixPath ? p.activePath : t.path];
  const tier = masteryTier(s, t.id);
  // A Six Paths art: stronger for every lit turn of its ring (data/sixPaths.ts).
  const eff = masteryEffectMult(tier) * sixPathPower(s, t);
  const costMult = masteryCostMult(tier);
  if (!free) soulBacklash(g, stats, m);
  const role = roleOf(t);
  const perfected = tier >= PERFECTION_TIER;
  // A Dreamborn's rehearsed art, its first cast out of seclusion (roadmap stage 63).
  const gift = takeRehearsal(s, t);

  // The Inexhaustible: every fifth comes free. One Sword Breaks All Laws: cast at full intent, it bites deeper.
  const fullIntent = atUnity(s, 'sword') && path.resource === 'swordIntent' && c.resource >= path.resourceMax;
  // Fights that read the moment (roadmap stage 61): a full resource surges, an art after a setup makes a
  // combo, a finisher through an open guard strikes harder. Read before the art spends anything.
  const surge = takeSurge(c, t, resourceValue(s) >= path.resourceMax);
  const markEl: MarkElement | null = t.damageMult ? (t.element ?? MANUALS[p.manual]?.element ?? null) : null;
  // An art that will react with a mark another art left makes a pair with it, whatever their roles.
  const mark = markEl ? marksOn(c).find((x) => x.el !== markEl && !!reactionOf(markEl, x.el)) : undefined;
  if (mark?.by && mark.by !== t.id) noteMarker(c, mark.by);
  const combo = t.damageMult ? comboFor(g, t, (id) => masteryTier(s, id)) : null;
  const opened = t.damageMult ? throughOpenGuard(c, t) : false;
  // A boss or named foe that has learned this art guards against it (roadmap stage 61, Release 3).
  const learned = learnFrom(g, t, m);
  const guard = gift === 'sure' ? Math.max(1, learned) : learned;
  let freeCast = free;
  // An awake Void Root's arts paid from the void strike harder (systems/namedRoots.ts).
  let voidMult = 1;
  if (!free && atUnity(s, 'yang')) {
    const f = fightOf(c);
    f.casts = (f.casts ?? 0) + 1;
    freeCast = f.casts % 5 === 0;
  }
  if (!freeCast) {
    const paid = techniqueQiCost(s, t);
    // An awake Void Root pays first, from the void (systems/namedRoots.ts).
    voidMult = drawVoid(g, paid);
    p.qi -= paid;
    if (c.trial) c.trial.qiSpent += paid;
    // A Dragonkin's pearl takes its share of the qi spent (roadmap stage 63).
    dragonStore(s, paid, stats.maxQi);
  }
  c.cooldowns[t.id] = t.cooldownSec * masteryCooldownMult(tier);
  s.techniqueMastery[baseArtId(t.id)] = masteryUses(s, t.id) + masteryStep(s, t.id, atUnity(s, 'calligraphy') ? 2 : 1);
  const newTier = masteryTier(s, t.id);
  if (newTier > tier) g.log(`${t.name} reaches ${MASTERY_TIERS[newTier].name}!`, 'success');

  let consumed = 0;
  if (t.resourceCost === 'all') {
    consumed = c.resource;
    c.resource = 0;
  } else if (typeof t.resourceCost === 'number') {
    consumed = t.resourceCost * costMult;
    c.resource = Math.max(0, c.resource - consumed);
  }
  if (t.flagCost) removeItem(s, t.flagCost.itemId, t.flagCost.qty);
  // The arrows or parts go with the art, the best first; made near your realm, they bite harder.
  const arrowMult = t.ammo ? spendAmmo(s, t.path, t.ammo) : 1;
  // The painter's art: what it painted steps off the paper and joins the fight (systems/paintings.ts).
  if (t.ammo) paintCreature(s, t, arrowMult);
  // The calligrapher's great arts read every word out; the rest write one (systems/calligraphy.ts).
  const readMult = t.ammo ? readWords(c.effects, t) : 1;
  if (t.ammo) writeWord(c.effects, t);
  if (t.hpCostPct) p.hp -= (stats.maxHp * t.hpCostPct) / 100;
  const dream = RACE_NUMBERS.dreamDouble;
  if (t.healPctMaxHp) p.hp = mendTo(s, stats.maxHp, p.hp + (stats.maxHp * t.healPctMaxHp * eff * (perfected && role === 'mend' ? PERFECTION_MEND_SHARE : 1) * (gift === 'heal' ? dream : 1)) / 100);
  if (t.buff) {
    const lasts = (perfected && (role === 'stance' || role === 'guard') ? PERFECTION_BUFF_SHARE : 1) * (gift === 'last' ? dream : 1);
    s.buffs = s.buffs.filter((b) => b.id !== t.buff!.id);
    s.buffs.push({ id: t.buff.id, name: t.buff.name, kind: 'technique', modifiers: masteredBuff(t.buff.modifiers, eff), remainingSec: t.buff.durationSec * lasts });
    g.invalidate();
  }
  if (t.beastArt) beastArt(g, t, stats, m, eff);

  // Spellcraft: the generating chain.
  let chainMult = 1;
  if (t.element) {
    // Ice runs the chain as water, the base it grew from.
    const el = elementBase(t.element);
    c.chain = c.lastElement && GENERATES[c.lastElement] === el ? Math.min(PATHS.spell.resourceMax, c.chain + 1) : 1;
    c.lastElement = el;
    chainMult = 1 + CHAIN_BONUS_PER_LINK * (c.chain - 1);
  }
  // Named roots that read an art's element (systems/namedRoots.ts): Steam Veil, Thunderline and the Primordial Five-Phase.
  // A striking art also lets out a Magma Root's heat and a Black Iron Root's stored blows, as a plain strike does.
  const rootArtMult = (t.element ? elementArtRoots(g, elementBase(t.element)) : 1) * (t.damageMult ? voidMult * magmaRelease(g) * ironRelease(g, stats.maxHp) : 1);
  let links = 0;
  if (t.chainDamagePerLink) {
    links = c.chain;
    c.chain = 0;
    c.lastElement = null;
  }
  if (path.resource === 'elementChain') c.resource = c.chain;

  // Poison: detonation.
  let stacks = 0;
  if (t.detonatePerStack) {
    stacks = c.effects.venom;
    c.effects.venom = Math.floor(stacks * (t.detonateKeeps ?? 0));
  }

  const bossMult = m.boss && t.bossMult ? t.bossMult : 1;
  let landed = !t.damageMult;
  let dealt = 0;
  if (t.damageMult) {
    const mult =
      (t.damageMult + (t.damagePerResource ?? 0) * consumed + (t.chainDamagePerLink ?? 0) * links + (t.detonatePerStack ?? 0) * stacks) *
      eff *
      chainMult *
      rootArtMult *
      bossMult *
      arrowMult *
      readMult *
      // The soul art at the palace's centre (the Soul Road).
      (t.id === s.soul.palaceArt ? palaceArtMult(s.soul.rank) : 1) *
      // A combo, a guard held open by a waiter, a surge that cleaves (roadmap stage 61).
      (combo ? COMBO_MULT : 1) *
      (opened ? OPENED_MULT : 1) *
      (surge?.kind === 'mult' ? surge.value : 1) *
      // A Dragonkin's full pearl, broken into the art (roadmap stage 63).
      dragonRelease(g, !!m.boss, stats.maxQi) *
      guard;
    // A technique may strike more than once. Each blow is rolled on its own, so a five-strike art
    // can partly miss, and the technique counts as landed if any of them did.
    const me = playerCombatant(s, stats);
    if (fullIntent) me.pierce = Math.max(me.pierce ?? 0, 0.25);
    if (surge?.kind === 'pierce') me.pierce = Math.max(me.pierce ?? 0, surge.value);
    if (perfected && PERFECTION_PIERCE[role]) me.pierce = Math.max(me.pierce ?? 0, PERFECTION_PIERCE[role]!);
    if (surge?.kind === 'crit' || gift === 'crit') me.critChance = Math.max(me.critChance, 100);
    const target = monsterCombatant(m, c.effects);
    landed = false;
    for (let i = 0; i < (t.hits ?? 1) && c.enemyHp > 0; i++) {
      const r = roll(g, me, target, mult, t.damageType ?? path.damageType, t.cannotMiss, t.element ?? me.element, t.nature);
      if (r.hit) {
        applyPlayerHit(g, r.amount, stats);
        afterBlow(g, r.amount, r.crit, stats);
        dealt += r.amount;
        landed = true;
        g.blow?.({ kind: 'strike', by: 'you', amount: r.amount, crit: r.crit, technique: t.name, element: t.element ?? me.element });
      } else {
        g.blow?.({ kind: 'miss', by: 'you', technique: t.name });
      }
    }
  }
  // A combo or a finisher through a held-open guard that landed (achievements: Duet of Blades, Word of the Ward).
  if (landed && combo) addStat(s, 'combosLanded');
  if (landed && opened) addStat(s, 'openedFinishers');
  // Landed on a boss or a foe above you: toward a changed form of the art (data/artForms.ts).
  if (landed && (m.boss || m.realm > p.realm)) addStat(s, formUseKey(t.id));
  if (landed || t.cannotMiss) {
    const e = c.effects;
    // Perfection: a control art holds longer, what weakens or afflicts lingers longer.
    const linger = perfected && (role === 'weaken' || role === 'affliction') ? PERFECTION_LINGER_SEC : 0;
    // A breaker in the foe's wind-up breaks the blow before the stun lands on it (roadmap stage 61).
    breakBlow(g, t);
    if (t.stunSec) c.enemyStunSec = Math.max(c.enemyStunSec, (t.stunSec + (perfected && role === 'control' ? PERFECTION_HOLD_SEC : 0)) * guard);
    if (t.suppress) {
      e.suppressPct = Math.min(MAX_SUPPRESSION_PCT, Math.max(e.suppressSec > 0 ? e.suppressPct : 0, t.suppress.pct * eff));
      e.suppressSec = Math.max(e.suppressSec, t.suppress.sec + linger);
    }
    if (t.shred) {
      e.shredPct = Math.min(75, Math.max(e.shredSec > 0 ? e.shredPct : 0, t.shred.pct * eff));
      e.shredSec = Math.max(e.shredSec, t.shred.sec + linger);
    }
    if (t.venomStacks) e.venom = Math.min(venomLimit(s), e.venom + Math.round(t.venomStacks * eff) + (linger ? 1 : 0));
    if (t.venomStacks && t.lingerSec) c.cloud = { stacks: Math.round(t.venomStacks * eff), sec: t.lingerSec };
    if (t.dot) e.dots.push({ mult: t.dot.mult * eff * bossMult, remainingSec: t.dot.sec + linger });
    openGuard(c, t);
    if (isSetup(t)) noteSetup(c, t);
  }
  // A Ghost Cultivator's soul arts build Spiritual Sense as they land (systems/races.ts).
  if (landed && t.damageMult && (t.damageType ?? path.damageType) === 'soul') ghostSoulArtLanded(s);
  if (landed && t.damageMult) {
    // The art's element lingers on the foe, or reacts with what lingers there.
    const touched = touchElement(g, markEl, dealt, 'art', markSec(tier), t.id);
    if (touched.burst > 0 && c.enemyHp > 0) dealDirect(g, touched.burst);
    if (surge) surgeLands(g, surge, stats);
  }
  if (t.resourceGain) gainResource(g, t.resourceGain);
  addStat(s, `cast_${t.id}`);
}

/** What a surge does once its art has landed, beyond the blow itself (roadmap stage 61, data/moments.ts). */
function surgeLands(g: GameContext, surge: SurgeDef, stats: CombatStats): void {
  const s = g.state;
  const c = s.combat!;
  const e = c.effects;
  switch (surge.kind) {
    case 'stun':
      c.enemyStunSec = Math.max(c.enemyStunSec, surge.value);
      break;
    case 'turn':
      fightRead(c).turn = true;
      break;
    case 'qi':
      s.player.qi = Math.min(stats.maxQi, s.player.qi + (stats.maxQi * surge.value) / 100);
      break;
    case 'mend':
      s.player.hp = Math.min(stats.maxHp, s.player.hp + (stats.maxHp * surge.value) / 100);
      break;
    case 'shred':
      e.shredPct = Math.min(75, Math.max(e.shredSec > 0 ? e.shredPct : 0, surge.value));
      e.shredSec = Math.max(e.shredSec, SURGE_EFFECT_SEC);
      break;
    case 'weaken':
      e.suppressPct = Math.min(MAX_SUPPRESSION_PCT, Math.max(e.suppressSec > 0 ? e.suppressPct : 0, surge.value));
      e.suppressSec = Math.max(e.suppressSec, SURGE_EFFECT_SEC);
      break;
  }
}

/** Venom and arrays tick; suppression and corrosion wear off. */
export function tickEnemyEffects(g: GameContext, dt: number, stats: CombatStats, m: MonsterDef): void {
  const c = g.state.combat!;
  const e = c.effects;
  e.suppressSec = Math.max(0, e.suppressSec - dt);
  e.shredSec = Math.max(0, e.shredSec - dt);
  tickWords(e, dt);
  const enemy = monsterCombatant(m, e);
  let dmg = 0;
  // No Last Number: they ignore all armour.
  const bare = atUnity(g.state, 'infinity');
  if (e.venom > 0) {
    const dr = bare ? 0 : turned(enemy, 'qi') * (1 - VENOM_DEFENSE_IGNORED);
    dmg += stats.attack * VENOM_DPS_PER_STACK * e.venom * dt * (1 - dr);
  }
  if (e.dots.length) {
    const dr = bare ? 0 : turned(enemy, 'physical') * 0.5;
    for (const d of e.dots) {
      dmg += stats.attack * d.mult * Math.min(dt, d.remainingSec) * (1 - dr);
      d.remainingSec -= dt;
    }
    e.dots = e.dots.filter((d) => d.remainingSec > 0);
  }
  dealDirect(g, dmg);
}

/**
 * A blow landed with a blade poison on it (roadmap stage 58): venom, the foe's next strike held back,
 * or its attack weakened, and one blow fewer on the coating.
 */
function coatedBlow(g: GameContext): void {
  const s = g.state;
  const c = s.combat!;
  const coat = c.coat;
  const effect = coat ? ITEMS[coat.itemId]?.talisman?.combat : undefined;
  if (!coat || coat.blows <= 0 || effect?.kind !== 'coat') return;
  const e = c.effects;
  if (effect.venom) e.venom = Math.min(venomLimit(s), e.venom + effect.venom);
  if (effect.slowSec) c.enemyAttackTimer += effect.slowSec;
  if (effect.weaken) {
    e.suppressPct = Math.min(MAX_SUPPRESSION_PCT, Math.max(e.suppressSec > 0 ? e.suppressPct : 0, effect.weaken.pct));
    e.suppressSec = Math.max(e.suppressSec, effect.weaken.sec);
  }
  coat.blows -= 1;
}

/** Belt talismans: attack talismans fire off cooldown; shields trigger at low vitality; a blade poison coats the blade. */
function fireTalismans(g: GameContext, stats: CombatStats, m: MonsterDef): void {
  const s = g.state;
  const c = s.combat!;
  for (const id of s.talismanBelt) {
    const effect = id ? ITEMS[id]?.talisman?.combat : undefined;
    if (!id || !effect || effect.kind === 'escape' || itemCount(s, id) <= 0 || c.enemyHp <= 0) continue;
    const key = `talisman:${id}`;
    if ((c.cooldowns[key] ?? 0) > 0) continue;
    // Holds a Storm: now and then it is not used up.
    const kept = abilityValue(s, 'talisman') > 0 && chance(s.rng, abilityValue(s, 'talisman') / 100);
    if (effect.kind === 'coat') {
      // One coating at a time: the next goes on as the last wears off.
      if (c.coat && c.coat.blows > 0) continue;
      if (!kept) removeItem(s, id, 1);
      c.coat = { itemId: id, blows: effect.blows };
      addStat(s, 'coatingsUsed');
    } else if (effect.kind === 'attack') {
      if (!kept) removeItem(s, id, 1);
      c.cooldowns[key] = effect.cooldownSec;
      const r = roll(g, playerCombatant(s, stats), monsterCombatant(m, c.effects), effect.mult, effect.damageType, true);
      applyPlayerHit(g, r.amount, stats);
      addStat(s, 'talismansUsed');
    } else if (effect.kind === 'shield' && s.player.hp < (stats.maxHp * effect.hpBelowPct) / 100) {
      raiseShield(g, id, kept);
    }
  }
}

/** A shield talisman from the belt raised: its buff on, its cooldown begun, one used unless kept. */
function raiseShield(g: GameContext, id: string, kept: boolean): void {
  const s = g.state;
  const effect = ITEMS[id]?.talisman?.combat;
  if (!effect || effect.kind !== 'shield') return;
  const key = `talisman:${id}`;
  if (!kept) removeItem(s, id, 1);
  s.combat!.cooldowns[key] = effect.cooldownSec;
  s.buffs = s.buffs.filter((b) => b.id !== key);
  // A shield made for an earlier realm still holds: its flat numbers grow with yours (statGrowth).
  const modifiers = effect.modifiers.map((x) => ({ key: x.key, value: x.value * statGrowth(x.key, effect.realm ?? 0, s.player.realm) }));
  s.buffs.push({ id: key, name: ITEMS[id].name, kind: 'technique', modifiers, remainingSec: effect.durationSec });
  // A Jiaoren's pearl woven into it rises when it ends (roadmap stage 63).
  armPearlWard(s, key, ITEMS[id].name, modifiers, effect.durationSec);
  g.invalidate();
  addStat(s, 'talismansUsed');
}

/** A Paper Spirit's inscribed talisman fires by itself, once, and burns away (roadmap stage 63). */
function firePaper(g: GameContext, stats: CombatStats, m: MonsterDef, trigger: PaperTrigger): void {
  const s = g.state;
  const c = s.combat;
  if (!c) return;
  const id = takeInscription(s, trigger);
  const effect = id ? ITEMS[id]?.talisman?.combat : undefined;
  if (!id || !effect) return;
  g.log(`📜 The ${ITEMS[id].name} inscribed on you flares and burns away.`, 'info');
  if (effect.kind === 'shield') raiseShield(g, id, true);
  else if (effect.kind === 'coat') c.coat = { itemId: id, blows: effect.blows };
  else if (effect.kind === 'attack' && c.enemyHp > 0) {
    const r = roll(g, playerCombatant(s, stats), monsterCombatant(m, c.effects), effect.mult, effect.damageType, true);
    applyPlayerHit(g, r.amount, stats);
  }
}

/**
 * As a foe stands before you (roadmap stage 61, Release 2): a greater realm presses on you for a few
 * seconds, a lesser foe is fought at its measure if you hold back, and a dangerous one is felt before
 * it comes, its first blow held back and a shield talisman from your belt raised against it.
 */
function beforeTheFight(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  const c = s.combat!;
  const r = fightRead(c);
  r.pressed = pressureSec(s, m);
  r.heldBack = holdsBack(s, m) ? holdShare(g, m) : undefined;
  r.sensed = false;
  openLearning(g, m);
  if (!sensesDanger(s, m)) return;
  r.sensed = true;
  c.enemyAttackTimer += SENSE_DANGER_HOLD_SEC;
  const shield = s.talismanBelt.find((id) => !!id && ITEMS[id]?.talisman?.combat?.kind === 'shield' && itemCount(s, id) > 0 && (c.cooldowns[`talisman:${id}`] ?? 0) <= 0);
  if (shield) raiseShield(g, shield, false);
  showRead(c, shield ? `👁️ Sensed: ${ITEMS[shield].name} raised` : '👁️ Sensed before it came');
}

// ── Enemies, loot & dungeons ─────────────────────────────

function spawn(g: GameContext, monsterId: string): void {
  const c = g.state.combat!;
  const dao = c.dao ? { ...c.dao, first: true, bigHit: false, slow: 0, frozen: false, walled: false, skin: false, rocFirst: false, roadStored: false, roadCharge: 0, unbroken: false, dragonBlows: 0, scale: false, ember: false, qilinStruck: false, kunBraced: false, bellRung: false, foxUsed: false, afterimage: false, hundunRead: false, qiongqiStrikes: 0, frame: false, frameCounter: false, ninth: false, verdict: false, steamMade: false, veilLast: null, veilCd: 0, veilGuard: 0, frost: 0, mirrored: false, momentum: 0, momentumEl: null, overflow: 0, lowHp: false, phaseStep: 0, phaseEls: '' } : undefined;
  const cloud = c.cloud;
  const keep = { cooldowns: c.cooldowns, resource: c.resource, chain: c.chain, lastElement: c.lastElement, dungeonElapsed: c.dungeonElapsed, dao, coat: c.coat };
  // Wildfire: the burns go with you.
  const burns = atUnity(g.state, 'fire') ? c.effects.dots.filter((d) => d.burn) : [];
  Object.assign(c, newCombatState(monsterId), keep);
  c.effects.dots = burns;
  // Miasma Cloud: a foe that steps into the cloud starts already envenomed.
  if (cloud && cloud.sec > 0) {
    c.cloud = cloud;
    c.effects.venom = Math.min(venomLimit(g.state), cloud.stacks);
  }
}

/** A drop is rare at this chance or below: fortune touches only rare drops. */
export const RARE_DROP = 0.1;

export interface DropOdds {
  /** The chance the beast's own table gives. */
  base: number;
  /** Fortune's multiplier, on a rare drop only (1 otherwise). */
  fortune: number;
  /** Your loot chance bonus, as a multiplier. */
  loot: number;
  /** A Collector's Bargain, on a boss's drops (1 otherwise). */
  collector: number;
  /** What you really get, capped at certainty. */
  chance: number;
}

/**
 * The real chance of a drop and how it is reached (roadmap stage 40, Haru: "see the math behind the
 * numbers"): the table's chance, times fortune on a rare drop, times your loot chance bonus. The roll
 * itself uses this, so the working shown is the working done.
 */
export function dropOdds(state: GameState, mods: ModifierTotals, base: number, boss = false): DropOdds {
  const fortune = base <= RARE_DROP ? luckChanceMult(effectiveLuck(state, mods)) : 1;
  const loot = 1 + mods.lootChancePct / 100;
  // A Collector's Bargain (Imprint Tree): a boss's drops and a dungeon chest's, a tenth more often.
  const collector = boss && base < 1 && owns(state, 'collectorsBargain') ? COLLECTOR_MULT : 1;
  return { base, fortune, loot, collector, chance: Math.min(1, base * fortune * loot * collector) };
}

/** The Cloud Sea doubles a successful loot entry one time in ten: 1.1 items per drop on average. */
export const CLOUD_DOUBLE_CHANCE = 0.1;
export function lootDoubling(state: GameState): number {
  return atUnity(state, 'cloud') ? 1 + CLOUD_DOUBLE_CHANCE : 1;
}

/** A roll in [0, 1) for a line core, from the stream's state and a count of its own, without advancing the stream. */
function lineCoreRoll(s: GameState): number {
  const n = (s.stats.lineCoreRolls = (s.stats.lineCoreRolls ?? 0) + 1);
  const x = Math.sin(Number(s.rng.seed) * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function rollLoot(g: GameContext, loot: LootEntry[], source: string, boss = false): void {
  const s = g.state;
  const mods = g.mods();
  for (const entry of loot) {
    // Held back, a rare drop comes more often (roadmap stage 61, Release 2); never more stones.
    const held = s.combat?.read?.heldBack !== undefined && entry.chance <= RARE_DROP ? HOLD_RARE_MULT : 1;
    const odds = Math.min(1, dropOdds(s, mods, entry.chance, boss).chance * held);
    // A line core (data/lineCores.ts) rolls by a hash, never the game's random stream, so adding it
    // left every other drop, encounter and pacing as it was.
    const line = lineCoreSpecies(entry.itemId) !== null;
    if (line ? lineCoreRoll(s) >= odds : !chance(s.rng, odds)) continue;
    // The Cloud Sea: now and then it comes twice.
    const qty = line ? 1 : randInt(s.rng, entry.min, entry.max) * (atUnity(s, 'cloud') && chance(s.rng, CLOUD_DOUBLE_CHANCE) ? 2 : 1);
    // The first of its kind is news, and stays in the Chronicle whatever is switched off; the
    // hundredth scroll from the same shaman is a repeating find (Agralian, 2026-11-27).
    const first = !s.codex.items[ITEMS[entry.itemId]?.baseId ?? entry.itemId];
    addItem(s, entry.itemId, qty);
    if (entry.chance <= RARE_DROP) g.log(`${source} yields ${qty > 1 ? `${qty}× ` : ''}${ITEMS[entry.itemId].name}!${first ? ' The first you have held.' : ''}`, first ? 'loot' : 'find');
  }
}

/**
 * Why a dungeon cannot be entered now, or null: its chaos not yet open, a sealed vault beyond your
 * realm or without its key, the entry not affordable, or too hurt. Asked by the Enter button and by
 * a queued run (Kit, 2026-12-06), so both refuse for the same reasons in the same words.
 */
export function dungeonBlocker(g: GameContext, dungeonId: string, chaos = false): string | null {
  const s = g.state;
  const d = DUNGEON_BY_ID[dungeonId];
  if (!d) return 'No such dungeon';
  if (isTravelling(s)) return 'You are on the road.';
  if (chaos && !chaosOpen(s, dungeonId)) return `The chaos of ${theName(d.name)} opens after ${CHAOS_AFTER} clears.`;
  // A sealed vault (roadmap stage 46, data/roads.ts): a key turned in its door for each run. Run
  // again as any dungeon is, while the keys last (Laughterer: it stopped after one, keys or not).
  if (d.key) {
    const v = MONSTERS[d.monsters[d.monsters.length - 1]];
    if (v && v.realm > s.player.realm) return `${sentence(theName(d.name))} is sealed beyond your realm.`;
    if (itemCount(s, d.key) <= 0) return `${sentence(theName(d.name))} opens only to ${an(ITEMS[d.key]?.name ?? 'key')}.`;
  }
  if (s.spiritStones < d.entryStones) return `Entering ${theName(d.name)} costs ${amount(d.entryStones)} spirit stones.`;
  if (s.player.hp < playerStats(s, g.mods()).maxHp * 0.5) return 'Recover at least half your vitality before entering a dungeon.';
  return null;
}

/**
 * Enter a dungeon for a run, or for `runs` of them (roadmap stage 40, Haru: "select how many dungeon
 * runs you want"), each paid as it begins. Unset, it repeats while you can pay, as it always did.
 * A fresh run lets go of one left part-way there.
 */
export function startDungeon(g: GameContext, dungeonId: string, runs?: number, stops: { until?: { itemId: string; qty: number }; keepHeal?: number; chaos?: boolean } = {}): boolean {
  const s = g.state;
  const d = Object.hasOwn(DUNGEON_BY_ID, dungeonId) ? DUNGEON_BY_ID[dungeonId] : undefined;
  if (!d) return false;
  const blocked = dungeonBlocker(g, dungeonId, !!stops.chaos);
  if (blocked) {
    g.log(blocked, 'warning');
    return false;
  }
  spendStones(s, d.entryStones, 'Dungeons');
  if (d.key) removeItem(s, d.key, 1);
  // null is a run count left out, as a season's replay sends it (rankedRecorder.ts).
  const total = runs == null ? undefined : Math.max(1, Math.floor(runs));
  s.action = total === undefined ? { type: 'dungeon', dungeonId, index: 0 } : { type: 'dungeon', dungeonId, index: 0, runs: total - 1 };
  // When to stop besides the count (roadmap stage 52): a drop held, or the healing down to a reserve.
  if (stops.until && stops.until.qty >= 1) s.action.until = { itemId: stops.until.itemId, qty: Math.floor(stops.until.qty) };
  if (stops.keepHeal !== undefined && stops.keepHeal >= 1) s.action.keepHeal = Math.floor(stops.keepHeal);
  if (stops.chaos) s.action.chaos = true;
  s.combat = newCombatState(d.monsters[0]);
  const rec = s.dungeonRecords[dungeonId];
  if (rec) rec.paused = null;
  addStat(s, 'dungeonRuns');
  g.log(`You enter ${stops.chaos ? 'the chaos of ' : ''}${theName(d.name)}${total && total > 1 ? ` for ${total} runs` : ''}.`, 'info');
  return true;
}

/**
 * Leave a dungeon run part-way and keep your place (roadmap stage 40; Haru did not want to pay the
 * entry and not finish). Called whenever the fight stops for something else. The floor, the time
 * and the vitality you left with are kept, so coming back is not a way to heal between floors.
 * Returns the dungeon left, or null.
 */
export function pauseDungeon(state: GameState): string | null {
  const a = state.action;
  const c = state.combat;
  if (a?.type !== 'dungeon' || !c || !DUNGEON_BY_ID[a.dungeonId]) return null;
  const rec = (state.dungeonRecords[a.dungeonId] ??= { clears: 0, fastestSec: null, firstClearClaimed: false });
  rec.paused = { index: a.index, hp: state.player.hp, elapsed: c.dungeonElapsed, enemyHp: c.enemyHp, spent: spentSaves(c) };
  return a.dungeonId;
}

/**
 * The once-a-fight saves this fight has used. Kept with a paused run and put back when it resumes on
 * the same floor (fair-play audit F6), so a run left and taken up again is the same fight.
 */
function spentSaves(c: CombatState): string[] {
  const out: string[] = [];
  if (c.anchorHeld) out.push('anchor');
  if (c.dao?.unbroken) out.push('unbroken');
  if (c.dao?.frame) out.push('frame');
  if (c.dao?.wholeAnswered) out.push('whole');
  if (c.imp?.frame) out.push('impFrame');
  if (c.imp?.mindUsed) out.push('mind');
  return out;
}

function restoreSaves(c: CombatState, spent: readonly string[] | undefined): void {
  if (!spent?.length) return;
  const has = (k: string) => spent.includes(k);
  if (has('anchor')) c.anchorHeld = true;
  if (has('unbroken')) fightOf(c).unbroken = true;
  if (has('frame')) fightOf(c).frame = true;
  if (has('whole')) fightOf(c).wholeAnswered = true;
  if (has('impFrame') || has('mind')) {
    c.imp ??= {};
    if (has('impFrame')) c.imp.frame = true;
    if (has('mind')) c.imp.mindUsed = true;
  }
}

/** Why a run left part-way cannot be taken up again now, or null. */
export function resumeBlocker(state: GameState, dungeonId: string): string | null {
  const p = state.dungeonRecords[dungeonId]?.paused;
  if (!p) return 'No run waits there.';
  if (isTravelling(state)) return 'You are on the road.';
  if (p.hp <= 0) return 'You left with no vitality to carry back in.';
  return null;
}

/**
 * Take up a run where you left it: the same floor, the time it had taken, and no more vitality than
 * you left with. It finishes this run and stops; the entry was paid when it began.
 */
export function resumeDungeon(g: GameContext, dungeonId: string): boolean {
  const s = g.state;
  const d = DUNGEON_BY_ID[dungeonId];
  const rec = s.dungeonRecords[dungeonId];
  if (!d || !rec?.paused || resumeBlocker(s, dungeonId)) return false;
  const p = rec.paused;
  const index = Math.min(Math.max(0, p.index), d.monsters.length - 1);
  s.player.hp = Math.min(s.player.hp, p.hp);
  s.action = { type: 'dungeon', dungeonId, index, runs: 0 };
  s.combat = { ...newCombatState(d.monsters[index]), dungeonElapsed: p.elapsed };
  // The same foe on the same floor: its wounds and the saves you spent on it stay (fair-play audit F6).
  if (p.index === index) {
    if (typeof p.enemyHp === 'number' && Number.isFinite(p.enemyHp) && p.enemyHp > 0) s.combat.enemyHp = Math.min(s.combat.enemyHp, p.enemyHp);
    restoreSaves(s.combat, p.spent);
  }
  rec.paused = null;
  g.log(`You go back into ${theName(d.name)}, at floor ${index + 1} of ${d.monsters.length}.`, 'info');
  return true;
}

/** Finish the run under way and go no further: no new entry is paid (roadmap stage 40, Haru). */
export function stopAfterThisRun(state: GameState): void {
  if (state.action?.type === 'dungeon') state.action.runs = 0;
}

/**
 * Now and then a chest holds a Treatise on the Crafts, but only in a dungeon whose lord is within a realm
 * of yours (or the last dungeon there is). Otherwise an immortal clears the first den in seconds and never
 * reads anything but double experience again.
 */
export function rollTreatise(g: GameContext, boss: MonsterDef): void {
  const s = g.state;
  const top = Math.max(...DUNGEONS.map((d) => MONSTERS[d.monsters[d.monsters.length - 1]].realm));
  if (boss.realm < Math.min(s.player.realm, top) - 1 || !chance(s.rng, TREATISE_CHANCE)) return;
  addItem(s, TREATISE_ITEM, 1);
  g.log(`📜 In the chest, under the rest: ${an(ITEMS[TREATISE_ITEM].name)}.`, 'loot');
}

export function completeDungeon(g: GameContext, d: DungeonDef, boss: MonsterDef): void {
  const s = g.state;
  const c = s.combat!;
  const rec = (s.dungeonRecords[d.id] ??= { clears: 0, fastestSec: null, firstClearClaimed: false });
  rec.clears++;
  rec.fastestSec = rec.fastestSec === null ? c.dungeonElapsed : Math.min(rec.fastestSec, c.dungeonElapsed);
  const stones = randInt(s.rng, d.chest.stones[0], d.chest.stones[1]);
  earnStones(s, stones, 'Dungeons');
  rollLoot(g, d.chest.loot, `The ${d.name} chest`, true);
  // And now and then a core of its lord's realm (roadmap stage 47, data/beastCores.ts).
  if (chance(s.rng, CHEST_CORE_CHANCE)) {
    const core = coreId(coreTierOf(boss.realm));
    const n = randInt(s.rng, CHEST_CORE_QTY[0], CHEST_CORE_QTY[1]);
    addItem(s, core, n);
    g.log(`The ${d.name} chest also holds ${n}× ${ITEMS[core].name}.`, 'loot');
  }
  // The Hunter's List and Heaven's Favour read the boss's own drops (systems/fortuneMarks.ts).
  const marked = beforeSpoils(s, boss);
  rollLoot(g, boss.loot, boss.name, true);
  afterSpoils(g, boss, marked);
  rollRealmSeal(g);
  rollTreatise(g, boss);
  if (!rec.firstClearClaimed) {
    rec.firstClearClaimed = true;
    for (const it of d.firstClear) addItem(s, it.itemId, it.qty);
    g.log(`First clear of ${theName(d.name)}! Reward: ${d.firstClear.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ')}.`, 'loot');
  }
  addStat(s, 'dungeonClears');
  addStat(s, `dungeon_${d.id}`);
  // Which martial path cleared it (achievement Three Ways to Get There).
  addStat(s, dungeonPathKey(d.id, s.player.activePath));
  if (chaosRun(s)) chaosCache(g, d, rec, stones);
  g.log(`${d.name} cleared in ${Math.round(c.dungeonElapsed)}s. The chest holds ${amount(stones)} spirit stones.`, 'success');

  const left = s.action?.type === 'dungeon' ? s.action.runs : undefined;
  const run = s.action?.type === 'dungeon' ? s.action : null;
  const heal = s.autoHeal.itemId;
  // A run the queue started (Kit, 2026-12-06): counted, and on leaving the queue moves on, done or
  // waiting its turn again, rather than stopping in meditation as a run started by hand does.
  const running = runningJob(s);
  const job = running?.kind === 'dungeon' ? running : null;
  if (job) job.done++;
  const leave = (line: string, done: boolean) => {
    g.log(`You leave ${theName(d.name)}: ${line}`, 'info');
    s.action = { type: 'meditate' };
    s.combat = null;
    if (!job) return;
    if (done) finishJob(g, `${jobName(job)} done, ${amount(job.done)} ${job.done === 1 ? 'run' : 'runs'}.`);
    else deferJob(g, line.replace(/\.$/, ''));
  };
  if (run?.until && haveForCost(s, run.until.itemId) >= run.until.qty) {
    leave(`you hold ${amount(run.until.qty)} ${ITEMS[run.until.itemId]?.name ?? ''}, as you set.`, true);
  } else if (run?.keepHeal !== undefined && heal && itemCount(s, heal) <= run.keepHeal) {
    leave(`your ${ITEMS[heal]?.name ?? 'healing'} is down to the ${amount(run.keepHeal)} you keep.`, false);
  } else if (left === 0) {
    // The runs asked for are done: out, with no new entry paid.
    leave('the runs you set are done.', true);
  } else if (d.key && itemCount(s, d.key) <= 0) {
    // A sealed vault takes a key a run: out when the keys are gone.
    leave(`you have no ${ITEMS[d.key]?.name ?? 'key'} left to open it again.`, false);
  } else if (s.spiritStones >= d.entryStones && s.action?.type === 'dungeon') {
    spendStones(s, d.entryStones, 'Dungeons');
    if (d.key) removeItem(s, d.key, 1);
    if (left !== undefined) s.action.runs = left - 1;
    s.action.index = 0;
    c.nextMonsterId = d.monsters[0];
    c.respawnSec = DUNGEON_NEXT_ENEMY_SEC * 3;
    c.dungeonElapsed = 0;
    c.enemyHp = 0;
    addStat(s, 'dungeonRuns');
  } else if (job) {
    leave(`another run costs ${amount(d.entryStones)} spirit stones.`, false);
  } else {
    g.log(`You cannot afford another run of ${theName(d.name)}.`, 'warning');
    s.action = { type: 'meditate' };
    s.combat = null;
  }
}

/**
 * What killing a monster teaches, wherever it was killed: its path experience (and any art that
 * opens with it), insight into the path's Dao, the kill counts, and what the companions make of it.
 * The idle fight and the hunt on foot (hunt.ts) both call this, so a kill is a kill.
 */
/** A boss won with this share of your life left or less counts as won by a breath (achievement). */
export const BOSS_NARROW_SHARE = 0.05;

export function killExperience(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  const mods = g.mods();
  const pathId = s.player.activePath;
  const cap = REALMS[s.player.realm].skillCap;
  const before = levelFromXp(s.paths[pathId].xp, cap);
  // Walk Beside My Shadow (Imprint Tree): doubled until halfway back to the best a life reached.
  s.paths[pathId].xp += m.pathXp * (1 + mods.pathXpPct / 100) * shadowMult(s, pathId, before);
  const after = levelFromXp(s.paths[pathId].xp, cap);
  if (after > before) notePathLevel(s, pathId, after);
  if (after > before) {
    g.log(`${PATHS[pathId].name} reached level ${after}.`, 'success');
    // A path teaches its own arts. Anything it has earned and not yet opened, opens now.
    for (const t of learnReachedArts(s, pathId)) {
      g.log(`You work out ${t.name}.`, 'realm');
      if (beltIfRoom(s, t.id)) g.log(`${t.name} takes an empty place on your belt.`, 'success');
    }
    g.invalidate();
  }
  // A win held back teaches more (roadmap stage 61, Release 2).
  const held = s.combat?.read?.heldBack !== undefined ? HOLD_INSIGHT_MULT : 1;
  feedDaos(g, PATH_DAOS[pathId], KILL_INSIGHT * (1 + m.realm) * held);
  // Every life taken is a lesson in the Dao of Death, once it is open to you.
  feedDaos(g, ['death'], KILL_INSIGHT * (1 + m.realm) * 0.3);
  secondPathXp(g, m);
  addStat(s, 'kills');
  addStat(s, `kill_${m.id}`);
  if (owns(s, 'huntersList')) addStat(s, `lore_${m.id}`, HUNTER_LORE_MULT - 1);
  noteLordBeaten(s, m);
  if (m.boss) noteBoss(s, m.id);
  disciplineKill(g, m.id);
  bloodOnKill(g, m);
  // Blood Refining (systems/karmaRings.ts): a Demonic cultivator's kills feed the dantian.
  refineBlood(
    g,
    m,
    meditationRate(s, mods).perSec,
    (qi) => addCultivatedQi(g, qi),
    (t) => addTurbulence(g, t),
    (delta, why) => addKarma(g, delta, why),
  );
  // Won at death's door: a body asleep in the blood may wake (stage 54).
  if (s.player.sleepingBody && s.player.hp < playerStats(s, mods).maxHp * DEATHS_DOOR_SHARE) stirSleepingBody(g, 'deathsDoor');
  if (m.realm > s.player.realm) addStat(s, 'killsAboveRealm');
  // The deeds a realm's peak may ask (systems/peak.ts, roadmap stage 59).
  if (s.player.hp < playerStats(s, mods).maxHp * PEAK_DEATHS_DOOR) addStat(s, 'deathsDoorWins');
  if (m.boss && m.realm === s.player.realm) addStat(s, 'equalsDefeated');
  // A boss brought down with a twentieth of your life left, and wins won holding back (achievements).
  if (m.boss && s.player.hp <= playerStats(s, mods).maxHp * BOSS_NARROW_SHARE) addStat(s, 'bossNarrowWins');
  if (held > 1) addStat(s, 'heldBackWins');
  markKill(g, m);
  // Now and then a boss leaves a road behind (systems/roads.ts).
  bossRoadFind(g, m);
  onCompanionKill(g, m);
  packKill(g);
  onPartnerKill(g);
  onDiscipleKill(g);
}

/** How much less a boss's blow takes, seen coming (the Soul Road): the Sense margin, and the Origin Soul. */
export function bossForewarned(state: GameState, bossRealm: number): number {
  return (senseMargin(state, bossRealm) >= MARGIN_SEE_BLOW ? MARGIN_SEE_TURNS : 0) + (state.soul.rank >= ORIGIN_SOUL_RANK ? ORIGIN_WARNING : 0);
}

/** What a monster leaves when it falls outside a dungeon: its spirit stones and its loot. */
export function killSpoils(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  earnStones(s, randInt(s.rng, m.spiritStones[0], m.spiritStones[1]), 'Hunting');
  // A queued fight's Make counts what of its drop these spoils put in the bag (activityQueue.ts).
  const making = fightMark(s, m.id);
  const marked = beforeSpoils(s, m);
  rollLoot(g, m.loot, m.name, !!m.boss);
  afterSpoils(g, m, marked);
  kingSpoils(g, m);
  fightGot(s, making);
}

/**
 * What a king leaves wherever it falls, in the wilds or in a dungeon: the rare material your next body
 * realm needs (once a life), and the next soul realm's remnant (the Soul Road). A dungeon's kills never
 * reached it, so a king met only in a dungeon (The Last Abbot) never left its blood (Legion, 2026-11-29).
 */
function kingSpoils(g: GameContext, m: MonsterDef): void {
  roadSpoils(g, m.id);
  soulSpoils(g, m.id);
}

/** What the bloodlines found in the world take from a foe that falls (data/bodyRoad.ts). */
function bloodOnKill(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  const ferry = hasAwakened(s, 'yellowSpringsFerryman');
  const taotie = hasAwakened(s, 'taotie');
  const lantern = hasAwakened(s, 'ghostLantern') && m.damageType === 'soul';
  if (!ferry && !taotie && !lantern) return;
  const stats = playerStats(s, g.mods());
  const p = s.player;
  const hpPct = (ferry ? BLOOD.ferrymanKillPct : 0) + (taotie ? BLOOD.taotieKillPct : 0);
  const qiPct = (ferry ? BLOOD.ferrymanKillPct : 0) + (lantern ? BLOOD.lanternQiPct : 0);
  if (hpPct && p.hp > 0) p.hp = Math.min(stats.maxHp, p.hp + (stats.maxHp * hpPct) / 100);
  if (qiPct) p.qi = Math.min(stats.maxQi, p.qi + (stats.maxQi * qiPct) / 100);
}

function onKill(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  g.blow?.({ kind: 'kill', monsterId: m.id });
  // A person killed: their kin may swear vengeance (roadmap stage 60, systems/renown.ts).
  kinOfTheSlain(g, m.id);
  if (abilityValue(s, 'death')) {
    const f = fightOf(s.combat!);
    f.kills = Math.min(stackLimit(s, DEATH_STACKS), f.kills + 1);
  }
  // The Mountain Moves: the strongest you have killed is the one you can paint.
  const painted = s.daoPowers.painted ? MONSTERS[s.daoPowers.painted] : null;
  if (abilityValue(s, 'painting') && (!painted || m.attack >= painted.attack)) s.daoPowers.painted = m.id;
  killExperience(g, m);
  // A kill in a stance teaches it (data/bodyRoad.ts).
  masteryOnKill(g);
  // How near the end this fight came, for the record of this life (systems/lifeMarks.ts).
  markFightWon(s, m, s.player.hp / Math.max(1, playerStats(s, g.mods()).maxHp));
  // Won at death's door: a lighter wound of its kind (roadmap stage 61, Release 2).
  if (s.player.hp < playerStats(s, g.mods()).maxHp * DEATHS_DOOR_SHARE) takeWound(g, woundFrom(m), WOUND_NARROW_SEC, `Won at death's door against ${theName(m.name)}`);
  gainSupremeMastery(g, !!m.boss);
  // The five phases, hunted in order toward a Chaos Root (systems/namedRoots.ts).
  onFoeFelled(g, m);
  // An awake Void Root banks a quarter of the qi left unspent; Steam Veil, Mirror Lake and Withered Spring count the fight.
  const wonStats = playerStats(s, g.mods());
  bankVoid(g, wonStats.maxQi);
  if (s.combat) onFightWon(g, fightOf(s.combat), wonStats.maxHp, learns(m));
  // A Dao trial ends with its lord: judged, and the fight over (systems/daoTrials.ts).
  if (s.combat?.trial) {
    killSpoils(g, m);
    judgeDaoTrial(g, m);
    return;
  }

  const c = s.combat!;
  c.enemyHp = 0;
  const action = s.action;
  // An invasion runs as a dungeon does: the next in the line, or the town held (systems/invasion.ts).
  if (action?.type === 'invasion') {
    const force = s.invasion.active?.force ?? [];
    if (action.index + 1 < force.length) {
      action.index++;
      c.nextMonsterId = force[action.index];
      c.respawnSec = DUNGEON_NEXT_ENEMY_SEC;
    } else {
      killSpoils(g, m);
      invasionHeld(g);
    }
    return;
  }
  if (action?.type === 'dungeon') {
    kingSpoils(g, m);
    const d = DUNGEON_BY_ID[action.dungeonId];
    if (action.index + 1 < d.monsters.length) {
      action.index++;
      c.nextMonsterId = d.monsters[action.index];
      c.respawnSec = DUNGEON_NEXT_ENEMY_SEC;
    } else {
      completeDungeon(g, d, m);
    }
    return;
  }

  killSpoils(g, m);
  // A land's named terror is fought once (systems/wilds.ts): no next one, and the land is quieter.
  if (isTerror(m.id)) {
    onTerrorSlain(g, m.id);
    return;
  }
  // A treasure lead in this region comes a kill closer (systems/treasureLeads.ts), and its terror a track.
  if (action?.type === 'combat') {
    progressLeads(g, action.regionId);
    wildsKill(g, action.regionId, m.id);
  }
  c.respawnSec = RESPAWN_SEC;
  // The activity queue: this job's count reached, on to the next, or home when there are none.
  queueKill(g);
}

/** An Escape Talisman on the belt saves the cultivator from a lethal blow. */
function tryEscape(g: GameContext): boolean {
  const s = g.state;
  const id = s.talismanBelt.find((t) => t && ITEMS[t]?.talisman?.combat?.kind === 'escape' && itemCount(s, t) > 0);
  if (!id) return false;
  if (!atUnity(s, 'talisman')) removeItem(s, id, 1);
  s.combat = null;
  s.action = { type: 'meditate' };
  s.buffs = s.buffs.filter((b) => b.kind !== 'technique');
  g.invalidate();
  s.player.hp = playerStats(s, g.mods()).maxHp * 0.25;
  addStat(s, 'escapes');
  g.log('An Escape Talisman flares at the moment of death and hurls you to safety.', 'warning');
  return true;
}

/**
 * Why a fight was lost, from its tally (roadmap stage 35, a review 2026-11-10): a defeat was one line
 * in the Chronicle, and nothing said whether the foe was too tough, the healing ran out or the arts
 * sat waiting for qi. What would help comes in plain lines, most telling first.
 */
export function defeatReport(g: GameContext, m: MonsterDef): DefeatReport {
  const s = g.state;
  const c = s.combat!;
  const t = c.tally ?? { sec: 0, biggestHit: 0, heals: 0, qiShort: {} };
  const stats = playerStats(s, g.mods());
  const foeLeft = Math.max(0, Math.min(1, c.enemyHp / Math.max(1, m.hp, c.enemyHp)));
  const biggestHit = t.biggestHit / Math.max(1, stats.maxHp);
  const short = Object.entries(t.qiShort).filter(([, n]) => n >= 10).sort((a, b) => b[1] - a[1]).map(([id]) => TECHNIQUES[id]?.name ?? id);
  const match = matchupPower(playerDuelStats(g), monsterDuelStats(m), true);
  const ratio = match.theirs > 0 ? match.mine / match.theirs : 1;
  const heal = s.autoHeal.itemId;
  const tips: string[] = [];
  if (ratio < 0.7) tips.push(`${m.name} was about ${(1 / ratio).toFixed(1)} times your strength in this matchup. Grow stronger, or fight something nearer your level first.`);
  // A lord or a dungeon: say what the Daos still open to the realm would give (idle audit, Phase 3 row 3).
  if (m.boss || s.action?.type === 'dungeon') {
    const open = daoLevelsOpen(s);
    if (open.levels > 0) tips.push(`${open.daos} of your Daos can still climb in this realm, ${open.levels} levels in all. Contemplating them on the Dao page is the biggest step in strength for a fight like this.`);
  }
  if (foeLeft > 0.5) tips.push(`It still had ${Math.round(foeLeft * 100)}% of its vitality: your blows were too light. A better weapon, refined gear or harder-hitting arts would help most.`);
  if (!heal) tips.push('No healing is set to be eaten in a fight. Choose a pill or a dish under Auto-heal on this page.');
  else if (itemCount(s, heal) === 0) tips.push(`You ran out of ${ITEMS[heal]?.name ?? 'healing'}. Make or buy more, or set a healing item you hold more of.`);
  if (biggestHit >= 0.35) tips.push(`Its hardest blow took ${Math.round(biggestHit * 100)}% of your vitality. More vitality, or more defence against ${m.damageType} blows, would help.`);
  if (short.length) tips.push(`${short.join(', ')} waited for qi. More qi regeneration helps, or set a rule so only the art that matters spends it.`);
  // Its habit, and what answers it (data/bossHabits.ts).
  const habit = fightHabit(m, g.state);
  if (habit) tips.push(`Its habit is ${HABITS[habit].name}: ${HABITS[habit].line} Answered by: ${HABITS[habit].answer}`);
  if (habit && familiarWaiting(g.state, m.id)) tips.push('You beat it in your last life: the first time its habit would show, it will not.');
  if (!tips.length) tips.push('It was close. A little more of anything, or a better moment, may be enough.');
  return { monsterId: m.id, at: wallClock(), seconds: t.sec, foeLeft, biggestHit, heals: t.heals, qiShort: short, ratio, tips };
}

function onDefeat(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  failDaoTrial(g);
  onCompanionLoss(g);
  if (s.combat) s.lastDefeat = defeatReport(g, m);
  if (s.action?.type === 'dungeon') {
    g.log(`${m.name} drives you out of the ${DUNGEON_BY_ID[s.action.dungeonId].name}. You flee into seclusion to recover.`, 'danger');
    addStat(s, 'dungeonFailures');
  } else if (s.action?.type === 'invasion') {
    g.log(`${m.name} breaks your stand at the gate. You fall back to recover; the town still holds, for now.`, 'danger');
  } else {
    g.log(`You were defeated by ${m.name} and flee into seclusion to recover.`, 'danger');
  }
  // A fight lost leaves a wound of its kind, healed with time (roadmap stage 61, Release 2).
  takeWound(g, woundFrom(m), WOUND_SEC, `${m.name} leaves you wounded`);
  s.player.hp = 1;
  // Fall back to meditation so idle time is never wasted after a defeat.
  s.action = { type: 'meditate' };
  s.combat = null;
  s.buffs = s.buffs.filter((b) => b.kind !== 'technique');
  g.invalidate();
  addStat(s, 'defeats');
}

// ── Allies ───────────────────────────────────────────────

/** Companion beasts and combat puppets strike together on a shared timer; their blows never miss. */
function tickAllies(g: GameContext, dt: number, stats: CombatStats, m: MonsterDef): void {
  const c = g.state.combat!;
  const allies = combatAllies(g.state, stats.attack);
  // The painter's creatures fight until the ink runs.
  tickPaintings(g.state, dt);
  allies.push(...paintedAllies(g.state));
  // The Mountain Moves: a painted beast strikes with them while the paint holds.
  const paint = g.state.daoPowers.paintSec > 0 ? abilityValue(g.state, 'painting') : 0;
  if (paint) allies.push({ power: paint / 100 } as (typeof allies)[number]);
  if (!allies.length) return;
  // The Chorus: every so often, all of them again.
  if (atUnity(g.state, 'music') && (g.state.daoPowers.cooldowns.chorus ?? 0) <= 0) {
    g.state.daoPowers.cooldowns.chorus = CHORUS_SEC;
    c.allyTimer = 0;
  }
  // A Note Held True: they strike faster.
  c.allyTimer = (c.allyTimer ?? COMPANION_STRIKE_SEC) - dt * (1 + abilityValue(g.state, 'music') / 100);
  while (c.allyTimer <= 0 && c.enemyHp > 0) {
    c.allyTimer += COMPANION_STRIKE_SEC;
    const dr = turned(monsterCombatant(m, c.effects), 'physical');
    for (const ally of allies) {
      const dmg = stats.attack * ally.power * (1 - dr);
      dealDirect(g, dmg);
      addStat(g.state, 'allyDamage', dmg);
      g.blow?.({ kind: 'strike', by: 'ally', amount: Math.round(dmg), crit: false, element: null, who: ally.name ? `${ally.icon} ${ally.name}` : undefined });
    }
  }
}

/** Beast arts on the whip (roadmap stage 56, data/combat.ts): the beasts at your side answer the lash. */
export const SENT_STRIKES = 2;
export const MEND_PCT_PER_BEAST = 6;
export const TOGETHER_MULT = 3;

function beastArt(g: GameContext, t: TechniqueDef, stats: CombatStats, m: MonsterDef, eff: number): void {
  const s = g.state;
  const c = s.combat!;
  const beasts = activeCompanions(s);
  if (!beasts.length) return;
  if (t.beastArt === 'mend') {
    s.player.hp = Math.min(stats.maxHp, s.player.hp + (stats.maxHp * MEND_PCT_PER_BEAST * beasts.length * eff) / 100);
    for (const b of beasts) b.feeling = Math.min(100, (b.feeling ?? 50) + 0.5);
    return;
  }
  const times = t.beastArt === 'send' ? SENT_STRIKES : TOGETHER_MULT;
  const dr = turned(monsterCombatant(m, c.effects), 'physical');
  for (const b of beasts) {
    if (c.enemyHp <= 0) break;
    const dmg = stats.attack * companionPower(s, b) * times * eff * (1 - dr);
    dealDirect(g, dmg);
    addStat(s, 'allyDamage', dmg);
    g.blow?.({ kind: 'strike', by: 'ally', amount: Math.round(dmg), crit: false, element: null, who: `${BEAST_BY_ID[b.species].icon} ${beastName(b)}` });
  }
}

// ── Tick ─────────────────────────────────────────────────

export function tickCombat(g: GameContext, dt: number): void {
  const s = g.state;
  const c = s.combat;
  if (!c || (s.action?.type !== 'combat' && s.action?.type !== 'dungeon' && s.action?.type !== 'invasion')) return;
  const p = s.player;
  const mods = g.mods();
  let stats = playerStats(s, mods);
  const path = PATHS[p.activePath];
  if (s.action.type === 'dungeon') c.dungeonElapsed += dt;
  // Iron Before Flesh (Imprint Tree): an ordinary foe after a major breakthrough is met behind a shield.
  if (c.respawnSec <= 0 && !c.imp?.met) {
    (c.imp ??= {}).met = true;
    ironAtSpawn(g, c, MONSTERS[c.monsterId], stats.maxHp);
  }

  // Between foes the body recovers as if resting; mid-fight only a trickle plus bonuses.
  // A chaos run heals less between floors (roadmap stage 61, Release 3).
  const regenPct = c.respawnSec > 0 ? BETWEEN_FIGHTS_HP_REGEN_PCT * (chaosRun(s) ? CHAOS_HEAL_SHARE : 1) : IN_COMBAT_HP_REGEN_PCT;
  p.qi = Math.min(stats.maxQi, p.qi + stats.qiRegen * dt);
  p.hp = Math.min(stats.maxHp, p.hp + (stats.maxHp * (regenPct / 100) + stats.hpRegen) * dt * healShare(s));
  // Fallen below 15% in this fight: toward a Withered Spring Root (systems/namedRoots.ts).
  if (c.respawnSec <= 0 && p.hp > 0 && p.hp < stats.maxHp * SPRING_LOW) fightOf(c).lowHp = true;
  // A greater realm presses on you as the fight begins: your strikes and arts come slower (stage 61).
  const pace = (c.read?.pressed ?? 0) > 0 ? PRESSURE_PACE : 1;
  for (const id of Object.keys(c.cooldowns)) c.cooldowns[id] = Math.max(0, c.cooldowns[id] - dt * pace);
  tickRead(c, dt);
  if (c.cloud) {
    c.cloud.sec -= dt;
    if (c.cloud.sec <= 0) c.cloud = undefined;
  }
  if (path.resourceRegenPerSec) c.resource = Math.min(path.resourceMax, c.resource + path.resourceRegenPerSec * dt);
  tickDaoAbilities(g, dt, stats);

  const heal = s.autoHeal;
  if (heal.itemId && p.hp < (stats.maxHp * heal.thresholdPct) / 100 && itemCount(s, heal.itemId) > 0 && !autoHealHolds(g, p.hp / stats.maxHp)) {
    // "Stops at your last N healing" is kept in the fight too, not only between kills: a long fight
    // ate pill after pill below the reserve before the first kill was counted (bug sprint 2026-11-24).
    // At the reserve the fight stops, the queued one waiting its turn, a dungeon run paused to take up.
    const reserve = healReserve(s);
    if (reserve !== undefined && itemCount(s, heal.itemId) <= reserve) {
      stopAtHealReserve(g, heal.itemId, reserve);
      return;
    }
    useItem(g, heal.itemId, true);
    if (c.tally) c.tally.heals++;
  }

  if (c.respawnSec > 0) {
    c.respawnSec -= dt;
    // A path's resource keeps gathering between foes (Formation's charges above all, or trash dies
    // before its arrays can be paid for): that is the regeneration above, which runs every tick. A
    // second one here gave it twice over between foes (a review, 2026-11-10).
    if (c.respawnSec > 0) return;
    spawn(g, c.nextMonsterId ?? c.monsterId);
  }
  if (c.tally) c.tally.sec += dt;
  if (c.trial) {
    c.trial.sec += dt;
  }
  const m = MONSTERS[c.monsterId];
  // Old overflowed hunts saved NaN as null. Repair only the broken values,
  // without replaying the opening, paying rewards or resetting cooldowns.
  if (!Number.isFinite(c.enemyHp)) c.enemyHp = m.hp;
  if (c.read && c.read.heldBack !== undefined && !Number.isFinite(c.read.heldBack)) {
    c.read.heldBack = holdsBack(s, m) ? holdShare(g, m) : undefined;
  }
  // What you know of this kind (data/beastLore.ts), from the kills of it you have made.
  const lore = beastLore(s, m.id);
  c.effects.loreGuardPct = lore.tier?.guardPct ?? 0;
  c.effects.loreEvasionPct = lore.tier?.evasionPct ?? 0;
  // The Dao Domain unfolds when a foe stands before you and it has gathered (systems/domain.ts).
  if (maybeUnfoldDomain(g)) stats = playerStats(s, g.mods());
  if (supremeOnFoe(g)) stats = playerStats(s, g.mods());
  if (chaosTurns(g)) stats = playerStats(s, g.mods());
  const me = playerCombatant(s, stats);

  // Formation Combat: ambush each new foe the moment it appears.
  if (!c.ambushed) {
    c.ambushed = true;
    beforeTheFight(g, m);
    if (m.boss) firePaper(g, stats, m, 'boss');
    // A Gu Spirit's scouting swarm has marked the foes of its hunting ground (roadmap stage 63).
    raceFoeAppears(s, s.action?.type === 'combat' ? s.action.regionId : null);
    daoOnFoe(g, path.resource, path.resourceMax);
    if (p.activePath === 'formation') {
      const dr = turned(monsterCombatant(m), 'physical');
      dealDirect(g, stats.attack * AMBUSH_MULT * (1 + skillLevel(s, 'formations') / 50) * (1 - dr));
    }
  }

  const echo = incarnationEcho(s);
  windupAt(g, 'you', c.playerAttackTimer, c.playerAttackTimer - dt * pace, stats.attackIntervalSec);
  c.playerAttackTimer -= dt * pace;
  while (c.playerAttackTimer <= 0 && c.enemyHp > 0) {
    c.playerAttackTimer += stats.attackIntervalSec;
    const blow = plainStrike(g, me, stats);
    // No Line to Block: the whip's strike has nothing to step out of.
    const r = roll(g, blow.me, monsterCombatant(m, c.effects), blow.mult, path.damageType, atUnity(s, 'whip'));
    // The Second Arrow.
    if (blow.again && c.enemyHp > 0) {
      const second = roll(g, blow.me, monsterCombatant(m, c.effects), blow.mult, path.damageType);
      if (second.hit) applyPlayerHit(g, second.amount, stats);
    }
    if (r.hit) {
      applyPlayerHit(g, r.amount, stats);
      coatedBlow(g);
      afterBlow(g, r.amount, r.crit, stats);
      afterPlainStrike(g, stats);
      // The Crack at the End: a crit brings the next strike sooner.
      const whip = abilityValue(s, 'whip');
      if (whip && r.crit) c.playerAttackTimer -= stats.attackIntervalSec * (whip / 100);
      gainResource(g, path.basicGain ?? 0);
      g.blow?.({ kind: 'strike', by: 'you', amount: r.amount, crit: r.crit, element: me.element });
    } else {
      g.blow?.({ kind: 'miss', by: 'you' });
    }
    // An incarnation art: copies of you strike beside the blow (systems/supreme.ts).
    if (echo && c.enemyHp > 0) {
      for (let i = 0; i < echo.copies && c.enemyHp > 0; i++) {
        const e = roll(g, me, monsterCombatant(m, c.effects), echo.share, path.damageType);
        if (e.hit) applyPlayerHit(g, e.amount, stats);
      }
    }
  }
  if (c.enemyHp > 0) tickAllies(g, dt, stats, m);
  // A Spirit Beastkin's packmate, with the move its bond has taught it (systems/races.ts).
  if (c.enemyHp > 0) tickPack(g, c, dt, stats.maxHp);
  tickRaceFight(g, c, stats.maxQi);

  const arms = armsChance(s);
  if (c.enemyHp > 0) {
    for (const techId of p.loadout) {
      const t = techId ? TECHNIQUES[techId] : undefined;
      if (!t || !artFitsPath(t, p.activePath) || c.enemyHp <= 0) continue;
      // A weapon art is a form for one specific weapon, so the wrong weapon stops it dead. The
      // path's OWN techniques are qi and will, not swordsmanship: Bronze Skin Tempering hardens
      // your skin whatever you happen to be holding, and blocking it too turned a penalty into a
      // total shutdown. A Quan cultivator who picked up a sword had every technique on the belt
      // report "Ready" and cast nothing, for as long as they cared to keep fighting. They still
      // lose the arts, and everything the path grants is still worth MISMATCH_POTENCY.
      if (t.innate && !weaponMatches(s)) continue;
      if (techniqueReady(g, t, stats)) {
        castTechnique(g, t, stats, m);
        // An arms art: more hands, and the technique comes again at no cost (systems/supreme.ts).
        if (arms > 0 && c.enemyHp > 0 && chance(s.rng, arms)) castTechnique(g, t, stats, m, true);
      }
    }
  }
  // The second path's belt, at part strength (roadmap stage 61, Release 3).
  if (c.enemyHp > 0) {
    for (const t of secondBeltArts(s)) {
      if (c.enemyHp <= 0) break;
      if (secondReady(s, t, stats)) castSecond(g, t, stats, m);
    }
  }
  if (c.enemyHp > 0) fireTalismans(g, stats, m);
  if (c.enemyHp > 0) tickEnemyEffects(g, dt, stats, m);

  if (c.enemyHp <= 0) {
    onKill(g, m);
    return;
  }
  tickHabit(g, dt, stats, m);

  if (c.enemyStunSec > 0) {
    c.enemyStunSec = Math.max(0, c.enemyStunSec - dt);
  } else {
    windupAt(g, 'foe', c.enemyAttackTimer, c.enemyAttackTimer - dt, m.attackIntervalSec);
    c.enemyAttackTimer -= dt;
    while (c.enemyAttackTimer <= 0) {
      // Small World of the Mind (stage 64): the field it lays slows the foe's strikes.
      c.enemyAttackTimer += (m.attackIntervalSec * (atUnity(s, 'gravity') ? 1.1 : 1) * (soulTrigger(s) === 'smallWorld' ? 1 + SMALL_WORLD_SLOWER : 1) * (soulTrigger(s) === 'heavenPressing' && s.soul.rank > m.realm ? 1 + HEAVEN_PRESSING_SLOWER : 1)) / lastStandSpeed(s, c, m);
      if (c.dao) c.dao.slow = 0;
      // Be Believed: the image takes it.
      const image = abilityValue(s, 'illusion');
      if (image && (s.daoPowers.cooldowns.illusion ?? 0) <= 0) {
        s.daoPowers.cooldowns.illusion = image;
        // The Mirror Strikes.
        if (atUnity(s, 'illusion')) dealDirect(g, stats.attack);
        g.blow?.({ kind: 'miss', by: 'foe' });
        continue;
      }
      // A surge readied a turned blow: a stance or a puppet takes this one (roadmap stage 61).
      if (c.read?.turn) {
        c.read.turn = false;
        g.blow?.({ kind: 'miss', by: 'foe' });
        continue;
      }
      const defender = playerCombatant(s, playerStats(s, g.mods()));
      // The Trial of the Unbroken: it strikes twice as hard (data/daoTrials.ts).
      const r = roll(g, pressed(s, monsterCombatant(m, c.effects)), defender, c.trial?.id === 'unbroken' ? UNBROKEN_MULT : 1, m.damageType);
      // Soul Guard (the Soul Road): a War manual from Condensed Soul catches the first soul blow of a fight.
      if (r.hit && m.damageType === 'soul' && !c.soulGuarded && soulGuardHeld(s)) {
        c.soulGuarded = true;
        g.log(`👁️ Soul Guard catches ${theName(m.name)}’s soul blow: ${amount(Math.round(struckFor(g, r.amount, stats, m.damageType)))} absorbed.`, 'info');
        g.blow?.({ kind: 'miss', by: 'foe' });
        continue;
      }
      // A boss's blow seen coming: a Sense margin of 150 over its realm, and the Origin Soul's warning.
      if (r.hit && m.boss) r.amount *= 1 - bossForewarned(s, m.realm);
      // Pressing Mountain Gaze (stage 64): a foe whose realm is no higher than your soul's rank strikes softer.
      if (r.hit && soulTrigger(s) === 'pressingGaze' && s.soul.rank >= m.realm) r.amount *= 1 - PRESSING_GAZE_SOFTER;
      if (r.hit) {
        // Held back, its blows count for more by the same share yours count for less (stage 61).
        r.amount = Math.max(1, Math.round(struckFor(g, r.amount, stats, m.damageType) / heldShare(s)));
        // The Imprint nodes' shield and barrier (systems/imprintBody.ts) take their share first.
        r.amount = Math.round(imprintGuard(c, r.amount));
        p.hp -= r.amount;
        mindOverFlesh(g, c, stats.maxHp);
        // An Awakened mirror turns part of a soul blow back; a Paper Spirit's inscription may answer it (roadmap stage 63).
        if (m.damageType === 'soul') {
          const back = mirrorReturn(s, r.amount);
          if (back > 0) dealDirect(g, back);
          firePaper(g, stats, m, 'soul');
        }
        if (p.hp > 0 && p.hp < (stats.maxHp * RACE_NUMBERS.paperLowPct) / 100) firePaper(g, stats, m, 'low');
        // The Immortal Soul's anchor holds, once a fight, against the soul blow that would end you.
        if (p.hp <= 0 && m.damageType === 'soul' && !c.anchorHeld && anchorHolds(s)) {
          c.anchorHeld = true;
          p.hp = 1;
          g.log('👁️ The memory in your Sea holds. The soul blow that should have ended you leaves you standing.', 'info');
        }
        bloodAnswers(g, r.amount, stats, m);
        if (c.trial) c.trial.landed++;
        if (c.tally) c.tally.biggestHit = Math.max(c.tally.biggestHit, r.amount);
        addStat(s, 'damageTaken', r.amount);
        answerBlow(g, r.amount, stats, me, m, path.damageType);
        if (path.resource === 'bloodQi') gainResource(g, 8);
        g.blow?.({ kind: 'struck', amount: r.amount, crit: r.crit });
      } else {
        // Vanish: it passed through you, and you are already behind it.
        if (r.faded && atUnity(s, 'mist')) fightOf(c).vanish = true;
        // Thunder Roc (data/bodyRoad.ts): the first miss a fight quickens the next strike; awakened, in
        // Swallow, every miss charges it with thunder.
        if (hasTrait(s, 'thunderRoc')) {
          const roc = fightOf(c);
          if (hasAwakened(s, 'thunderRoc') && activeStance(s) === 'swallow') roc.roadCharge = Math.max(roc.roadCharge ?? 0, BLOOD.rocAwakenedMult);
          else if (!roc.rocFirst) {
            roc.rocFirst = true;
            roc.roadCharge = Math.max(roc.roadCharge ?? 0, BLOOD.rocTraitMult);
          }
        }
        // Nine-Tailed Cloud Fox, awakened: the first miss from each foe leaves an afterimage for its next blow.
        if (hasAwakened(s, 'nineTailedCloudFox')) {
          const fox = fightOf(c);
          if (!fox.foxUsed) {
            fox.foxUsed = true;
            fox.afterimage = true;
          }
        }
        // A Breath of Air: the fan takes back what the miss stirred up; The Wind Sent Back returns it.
        const fan = abilityValue(s, 'fan');
        if (fan) p.qi = Math.min(stats.maxQi, p.qi + stats.maxQi * (fan / 100));
        if (fan && atUnity(s, 'fan')) dealDirect(g, stats.attack * 0.25);
        g.blow?.({ kind: 'miss', by: 'foe' });
      }
      // A whole Dao answers once a fight, when a blow leaves you low (stage 54).
      if (p.hp > 0 && wholeDaoAnswers(g, !!c.dao?.wholeAnswered)) fightOf(c).wholeAnswered = true;
      if (p.hp <= 0) {
        // The Indestructible Body stands once a fight on its last breath (data/bodyRoad.ts).
        if (indestructible(s) && !fightOf(c).unbroken) {
          fightOf(c).unbroken = true;
          p.hp = 1;
          continue;
        }
        // The Unbroken Frame (roadmap stage 64, systems/routes.ts): once a foe, after the Indestructible
        // Body, before any favour or talisman. A blow after it, even the next of the same flurry, can end you.
        if (frameHolds(s) && !fightOf(c).frame) {
          fightOf(c).frame = true;
          fightOf(c).frameCounter = true;
          p.hp = 1;
          g.log('🧭 The Frame holds. The blow that should have ended you leaves you standing on 1.', 'info');
          continue;
        }
        // Indomitable Frame (Imprint Tree): once a boss fight, after the bloodlines and routes, before any favour.
        if (frameStands(g, c, m, stats.maxHp)) continue;
        // A Phoenixkin's ember feathers burn in place of you, once until they grow back (systems/races.ts).
        // Hunts, dungeons and invasions only: a storm, a duel and the Martial Stage are fought elsewhere.
        const ember = burnEmbers(g, stats.maxHp);
        if (ember > 0) {
          p.hp = ember;
          continue;
        }
        // The Widow of the Ash Gate holds the line once (systems/favours.ts); then an Escape Talisman.
        if (supremeRebirthSaves(g)) return;
        // A Golden Immortal's body turns one killing blow a day (systems/immortal.ts).
        if (goldenBodyHolds(g, playerStats(s, g.mods()).maxHp, g.stepTime?.() ?? wallClock())) return;
        if (turnDefeatAside(g)) return;
        if (doorHeldOpen(g)) return;
        if (tryEscape(g)) markTalismanEscape(s, m);
        else onDefeat(g, m);
        return;
      }
    }
  }
}

/** Below this share of health, auto-heal takes its pill whatever the toxicity: living comes first. */
export const AUTO_HEAL_DESPERATE = 0.2;

/**
 * Whether auto-heal holds off: its pill would add toxicity already over the limit, and health is not
 * yet desperate. Fighting idle, a healing pill every few blows outran toxicity's slow fall, and a
 * player who "used no pills" found 1,600 of it. Says so in the chronicle once a day.
 */
export function autoHealHolds(g: GameContext, hpShare: number): boolean {
  const s = g.state;
  const pill = s.autoHeal.itemId ? ITEMS[s.autoHeal.itemId]?.pill : undefined;
  if (!pill || !pill.toxicity || hpShare < AUTO_HEAL_DESPERATE) return false;
  if (s.player.toxicity < toxicityThreshold(g.mods())) return false;
  const day = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  if (s.autoHeal.heldDay !== day) {
    s.autoHeal.heldDay = day;
    g.log(
      `Your pill toxicity is over its limit, so auto-heal holds off its ${ITEMS[s.autoHeal.itemId!].name} until it falls (unless you are near death). Toxicity falls on its own over time.`,
      'warning',
    );
  }
  return true;
}

// ── Supreme Inheritance Arts in a fight (systems/supreme.ts) ─────────

/** The vast form every so often, and the seal on a foe as it appears. True when anything changed. */
function supremeOnFoe(g: GameContext): boolean {
  const s = g.state;
  const c = s.combat!;
  let changed = false;
  const form = dharmaForm(s);
  if (form && (c.cooldowns.supremeDharma ?? 0) <= 0) {
    c.cooldowns.supremeDharma = form.everySec;
    s.buffs = s.buffs.filter((b) => b.id !== 'supremeDharma');
    s.buffs.push({ id: 'supremeDharma', name: form.name, kind: 'technique', modifiers: [{ key: 'attackPct', value: form.attackPct }, { key: 'maxHpPct', value: form.maxHpPct }], remainingSec: form.sec });
    g.invalidate();
    changed = true;
  }
  const seal = supremeSeal(s);
  if (seal && (c.cooldowns.supremeSeal ?? 0) <= 0) {
    c.cooldowns.supremeSeal = 25;
    const e = c.effects;
    e.suppressPct = Math.min(MAX_SUPPRESSION_PCT, Math.max(e.suppressSec > 0 ? e.suppressPct : 0, seal.suppressPct));
    e.suppressSec = Math.max(e.suppressSec, seal.sec);
    e.shredPct = Math.min(75, Math.max(e.shredSec > 0 ? e.shredPct : 0, seal.shredPct));
    e.shredSec = Math.max(e.shredSec, seal.sec);
    changed = true;
  }
  return changed;
}

/** A rebirth art turns a fatal blow aside, when it has gathered. */
function supremeRebirthSaves(g: GameContext): boolean {
  const s = g.state;
  const c = s.combat!;
  const r = supremeRebirth(s);
  if (!r || (c.cooldowns.supremeRebirth ?? 0) > 0) return false;
  c.cooldowns.supremeRebirth = r.cooldownSec;
  s.player.hp = playerStats(s, g.mods()).maxHp * (r.healPct / 100);
  addStat(s, 'rebirths');
  g.log('A blow that should have ended you is turned aside, and the body rebuilds itself.', 'warning');
  return true;
}

// ── Dao abilities in a fight (data/daoAbilities.ts) ──────────────────

const CHORUS_SEC = 30;
const TURNING_SEC = 300;
const RIVER_SEC = 3600;
const ASH_SEC = 120;

/** What runs by the second, whoever is striking. */
function tickDaoAbilities(g: GameContext, dt: number, stats: CombatStats): void {
  const s = g.state;
  const p = s.player;
  const cooldowns = s.daoPowers.cooldowns;
  for (const id of Object.keys(cooldowns)) cooldowns[id] = Math.max(0, cooldowns[id] - dt);
  if (s.daoPowers.paintSec > 0) s.daoPowers.paintSec = Math.max(0, s.daoPowers.paintSec - dt);
  const f = s.combat!.dao;
  // The Deep Reserve.
  if (fusedIs(s, 'boundlessSea') && p.qi < stats.maxQi / 4) p.qi = Math.min(stats.maxQi, p.qi + stats.qiRegen * dt);
  // The Turning: once in so long, the sea pours into the body.
  if (atUnity(s, 'taiji') && p.hp < stats.maxHp * 0.3 && (cooldowns.turning ?? 0) <= 0) {
    cooldowns.turning = TURNING_SEC;
    p.hp = Math.min(stats.maxHp, p.hp + stats.maxHp * (p.qi / Math.max(1, stats.maxQi)) * 0.5);
  }
  if (f) {
    f.guardSec = Math.max(0, f.guardSec - dt);
    f.saberSec = Math.max(0, f.saberSec - dt);
    if (p.hp < stats.maxHp * ROOTED_HOLD_SHARE) {
      f.rootedSec = 0;
    } else {
      f.rootedSec += dt;
    }
  }
  // The River Inside.
  const blood = abilityValue(s, 'blood');
  if (blood && stats.lifesteal > 0) p.hp = Math.min(stats.maxHp, p.hp + stats.maxHp * (stats.lifesteal / 100) * (blood / 100) * dt);
  // Each the Other's Root: whichever is lower. It wants both its parents at Dao Seed.
  const taiji = abilityValue(s, 'taiji');
  if (taiji && abilityTier(s, 'yin') !== null && abilityTier(s, 'yang') !== null) {
    if (p.hp / stats.maxHp < p.qi / Math.max(1, stats.maxQi)) p.hp = Math.min(stats.maxHp, p.hp + stats.maxHp * (taiji / 100) * dt);
    else p.qi = Math.min(stats.maxQi, p.qi + stats.maxQi * (taiji / 100) * dt);
  }
}

/** A foe has just appeared. */
function daoOnFoe(g: GameContext, resource: string | undefined, resourceMax: number): void {
  const s = g.state;
  const c = s.combat!;
  const sword = abilityValue(s, 'sword');
  if (sword && resource === 'swordIntent') c.resource = Math.max(c.resource, resourceMax * (sword / 100));
  // The Mountain Moves: once a day.
  const day = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  const painted = s.daoPowers.painted;
  if (abilityValue(s, 'painting') && painted && s.daoPowers.paintDay !== day) {
    s.daoPowers.paintDay = day;
    s.daoPowers.paintSec = PAINTING_SEC;
    g.log(`A painted ${MONSTERS[painted].name} steps down from the scroll to fight beside you.`, 'success');
  }
  // Lord of the River: once in so long, the foe stops where it stands.
  if (atUnity(s, 'time') && (s.daoPowers.cooldowns.river ?? 0) <= 0) {
    s.daoPowers.cooldowns.river = RIVER_SEC;
    c.enemyStunSec = Math.max(c.enemyStunSec, 3);
  }
  // Laid in Advance: a small array is waiting. Formation's own path has a greater one.
  if (atUnity(s, 'formation') && s.player.activePath !== 'formation') dealDirect(g, playerStats(s, g.mods()).attack * 0.5);
  // Heaven's Own Fire.
  if (fusedIs(s, 'tribulationFire') && s.daoPowers.stormBolts > 0) {
    c.effects.dots.push({ mult: Math.min(0.5, s.daoPowers.stormBolts * 0.02) / BURN_SEC, remainingSec: BURN_SEC, burn: true });
  }
}

/** Before the Places: one of six, and another when it fades. True when your stats have changed. */
function chaosTurns(g: GameContext): boolean {
  const s = g.state;
  const c = s.combat!;
  const chaos = abilityValue(s, 'chaos');
  if (!chaos || (c.cooldowns.daoChaos ?? 0) > 0) return false;
  c.cooldowns.daoChaos = CHAOS_SEC;
  const effect = CHAOS_EFFECTS[randInt(s.rng, 0, CHAOS_EFFECTS.length - 1)];
  // Two at Once: another, not the same one.
  const left = CHAOS_EFFECTS.filter((x) => x !== effect);
  const effects = atUnity(s, 'chaos') ? [effect, left[randInt(s.rng, 0, left.length - 1)]] : [effect];
  s.buffs = s.buffs.filter((b) => b.id !== 'daoChaos');
  s.buffs.push({ id: 'daoChaos', name: effects.map((x) => x.name).join(' and '), kind: 'technique', modifiers: effects.map((x) => ({ key: x.modifier.key, value: (x.modifier.value * chaos) / 100 })), remainingSec: CHAOS_SEC });
  g.invalidate();
  return true;
}

/** What the routes' signature arts add to this plain strike, spending what each spends. */
function signatureMult(s: GameState, c: CombatState, stats: CombatStats): number {
  let mult = 1;
  // Only a fight that has a route art in play keeps count (an untouched fight keeps no record).
  if (!c.dao?.frameCounter && !finishedThisLife(s, 'nineTurnCore') && !finishedThisLife(s, 'dreamingLantern')) return mult;
  const f = fightOf(c);
  if (finishedThisLife(s, 'nineTurnCore') && !f.ninth) {
    f.ninth = true;
    mult *= 1 + s.circulation.purity / 200;
  }
  if (f.frameCounter) {
    f.frameCounter = false;
    mult *= 1 + FRAME_COUNTER_PER_MISSING * Math.max(0, 1 - s.player.hp / stats.maxHp);
  }
  if (finishedThisLife(s, 'dreamingLantern') && !f.verdict && c.read?.mark) {
    f.verdict = true;
    mult *= LANTERN_VERDICT_MULT;
  }
  return mult;
}

/** What a plain strike carries: the first strike at a foe, a held-back one, and every kill so far. */
function plainStrike(g: GameContext, me: Combatant, stats: CombatStats): { me: Combatant; mult: number; again?: boolean } {
  const s = g.state;
  const c = s.combat!;
  const m = MONSTERS[c.monsterId];
  let still = atUnity(s, 'balance') && Math.abs(s.player.hp / stats.maxHp - s.player.qi / Math.max(1, stats.maxQi)) <= 0.1 ? 1.1 : 1;
  const vanished = c.dao?.vanish;
  if (vanished) c.dao!.vanish = false;
  let base = vanished ? { ...me, critChance: Math.max(me.critChance, 100) } : me;
  // The Body Road's bloodlines (data/bodyRoad.ts): a Tortoise's stored force, a strike charged by
  // thunder, and the Blood Jiao's strike paid for in vitality.
  // A Black Iron Root's stored blows (systems/namedRoots.ts): with the Tortoise's, only the larger applies.
  const iron = ironRelease(g, stats.maxHp);
  if (c.dao?.roadStored) {
    c.dao.roadStored = false;
    still *= Math.max(BLOOD.tortoiseMult, iron);
    c.enemyStunSec = Math.max(c.enemyStunSec, BLOOD.tortoiseStun);
  } else still *= iron;
  if (c.dao?.roadCharge) {
    still *= c.dao.roadCharge;
    c.dao.roadCharge = 0;
  }
  // A Magma Root lets its heat out, every 20 seconds (systems/namedRoots.ts).
  still *= magmaRelease(g);
  if (hasAwakened(s, 'bloodJiao') && s.player.activePath === 'quan' && s.player.hp < stats.maxHp * BLOOD.jiaoBelow) {
    s.player.hp -= (s.player.hp * BLOOD.jiaoCostPct) / 100;
    still *= BLOOD.jiaoMult;
    base = { ...base, pierce: Math.max(base.pierce ?? 0, BLOOD.jiaoPierce) };
  }
  // The bloodlines found in the world: a foreseen first strike, the far bank, and a defiant heart.
  if (hasAwakened(s, 'jadeQilin') && !fightOf(c).qilinStruck) {
    fightOf(c).qilinStruck = true;
    still *= BLOOD.qilinFirstMult;
  }
  if (m.damageType === 'soul' && hasTrait(s, 'yellowSpringsFerryman')) still *= BLOOD.ferrymanSoulMult;
  if (m.realm > s.player.realm && hasTrait(s, 'qiongqi')) {
    still *= BLOOD.qiongqiTraitMult;
    if (hasAwakened(s, 'qiongqi')) {
      const road = fightOf(c);
      road.qiongqiStrikes = (road.qiongqiStrikes ?? 0) + 1;
      if (road.qiongqiStrikes % BLOOD.qiongqiEvery === 0) {
        still *= BLOOD.qiongqiMult;
        base = { ...base, pierce: Math.max(base.pierce ?? 0, BLOOD.qiongqiPierce) };
      }
    }
  }
  // The routes' signature arts (roadmap stage 64, data/routes.ts): they fire by themselves, on any path.
  still *= signatureMult(s, c, stats);
  const darkness = abilityValue(s, 'darkness');
  const bow = abilityValue(s, 'bow');
  const saber = abilityValue(s, 'saber');
  const spear = abilityValue(s, 'spear');
  const death = abilityValue(s, 'death');
  if (!darkness && !bow && !saber && !spear && !death) return { me: base, mult: still };
  const f = fightOf(c);
  let blow = base;
  let mult = (1 + (f.kills * death) / 100) * still;
  let again = false;
  // The Only Moment holds for the first few strikes on each foe, counted from the first.
  const bowNow = bow > 0 && (f.first || (f.bowLeft ?? 0) > 0);
  if (bowNow) {
    f.bowLeft = f.first ? BOW_STRIKES - 1 : (f.bowLeft ?? 0) - 1;
    blow = { ...blow, critChance: blow.critChance + bow, critMult: critMultOf(blow) * (1 + abilityExtra(s, 'bow') / 100) };
  }
  if (f.first) {
    f.first = false;
    if (darkness) mult *= 1 + darkness / 100;
    // Unseen: it never knew.
    if (darkness && atUnity(s, 'darkness')) c.enemyStunSec = Math.max(c.enemyStunSec, 2);
    if (bow && atUnity(s, 'bow')) again = true;
  }
  if (saber && f.saberSec <= 0) {
    f.saberSec = SABER_PAUSE_SEC;
    mult *= 1 + saber / 100;
    // One Cut.
    if (atUnity(s, 'saber') && c.enemyHp < m.hp / 2) mult *= 2;
  }
  if (spear && ++f.strikes % spear === 0) {
    blow = { ...blow, pierce: Math.max(blow.pierce ?? 0, SPEAR_PIERCE) };
    // Through and Through.
    if (atUnity(s, 'spear')) dealDirect(g, Math.min(m.hp * SPEAR_UNITY_HP_SHARE, stats.attack * SPEAR_UNITY_ATTACK_CAP));
  }
  return { me: blow, mult, again };
}

/** Any blow of yours that landed, a technique's too. */
function afterBlow(g: GameContext, amount: number, crit: boolean, stats: CombatStats): void {
  const s = g.state;
  const c = s.combat!;
  const fire = abilityValue(s, 'fire');
  if (fire && c.effects.dots.filter((d) => d.burn).length < stackLimit(s, BURN_STACKS)) {
    // Blood on Fire: the less health, the hotter.
    const hotter = fusedIs(s, 'burningBlood') ? 2 - s.player.hp / stats.maxHp : 1;
    c.effects.dots.push({ mult: (fire / 100 / BURN_SEC) * hotter, remainingSec: BURN_SEC, burn: true });
    // The burn kindles the foe for your arts to react with (roadmap stage 61).
    const touched = touchElement(g, 'fire', amount, 'dao');
    if (touched.burst > 0) dealDirect(g, touched.burst);
  }
  const lightning = abilityValue(s, 'lightning');
  if (lightning && crit) {
    let fork = amount * (lightning / 100);
    dealDirect(g, fork);
    const touched = touchElement(g, 'lightning', fork, 'dao');
    if (touched.burst > 0) dealDirect(g, touched.burst);
    // Chain Without End.
    for (let i = 0; atUnity(s, 'lightning') && i < 8 && chance(s.rng, 1 / 3); i++) {
      fork *= lightning / 100;
      dealDirect(g, fork);
    }
  }
  const palm = abilityValue(s, 'palm');
  if (palm) dealDirect(g, stats.attack * (palm / 100));
  // Sundering, and The Cold Edge.
  const e = c.effects;
  if (atUnity(s, 'metal')) {
    e.shredPct = Math.min(30, (e.shredSec > 0 ? e.shredPct : 0) + 2);
    e.shredSec = Math.max(e.shredSec, 5);
  }
  if (crit && fusedIs(s, 'coldMoon')) {
    e.shredPct = Math.max(e.shredSec > 0 ? e.shredPct : 0, 20);
    e.shredSec = Math.max(e.shredSec, 5);
  }
  // The Sky Divided.
  if (crit && fusedIs(s, 'heavenSplitting') && (c.cooldowns.skyDivided ?? 0) <= 0) {
    c.cooldowns.skyDivided = 8;
    dealDirect(g, amount * 1.5);
  }
  // Before the Guard Rises: the Thunder-Piercing Spear's crit arrives with the bolt (2026-11-21).
  if (crit && fusedIs(s, 'thunderSpear') && (c.cooldowns.guardRises ?? 0) <= 0) {
    c.cooldowns.guardRises = 6;
    c.enemyStunSec = Math.max(c.enemyStunSec, 0.5);
  }
  // The Inner Wound.
  if (atUnity(s, 'palm')) {
    const f = fightOf(c);
    f.blows = (f.blows ?? 0) + 1;
    if (f.blows % 10 === 0) dealDirect(g, stats.attack);
  }
  // Soul Flame.
  if (atUnity(s, 'soul') && PATHS[s.player.activePath].damageType === 'soul') s.player.qi = Math.min(stats.maxQi, s.player.qi + stats.maxQi * 0.01);
  // The Reaper.
  const m = MONSTERS[c.monsterId];
  if (atUnity(s, 'death') && !m.boss && c.enemyHp > 0 && c.enemyHp < m.hp * 0.08) c.enemyHp = 0;
}

/** A plain strike that landed: the enemy slows, and takes venom. */
function afterPlainStrike(g: GameContext, stats: CombatStats): void {
  const s = g.state;
  const c = s.combat!;
  // Blood Jiao's Crimson Tide: below half your vitality, a strike that lands heals a little.
  if (hasTrait(s, 'bloodJiao') && s.player.hp < stats.maxHp * BLOOD.jiaoBelow) s.player.hp = Math.min(stats.maxHp, s.player.hp + (stats.maxHp * BLOOD.jiaoHealPct) / 100);
  // The Mountain stance's blows stagger (data/bodyRoad.ts).
  const stagger = staggerOnStrike(s);
  if (stagger && chance(s.rng, stagger.chance)) c.enemyStunSec = Math.max(c.enemyStunSec, stagger.sec);
  const ice = abilityValue(s, 'ice');
  if (ice) {
    touchElement(g, 'ice', 0, 'dao');
    const f = fightOf(c);
    if (f.slow < stackLimit(s, SLOW_STACKS)) {
      f.slow++;
      c.enemyAttackTimer += MONSTERS[c.monsterId].attackIntervalSec * (ice / 100);
    } else if (atUnity(s, 'ice') && !f.frozen) {
      // The Frozen Moment.
      f.frozen = true;
      c.enemyStunSec = Math.max(c.enemyStunSec, 1.5);
    }
  }
  const poison = abilityValue(s, 'poison');
  if (poison) {
    const limit = stackLimit(s, poison);
    if (c.effects.venom < limit) c.effects.venom++;
    // Blood Rot.
    else if (atUnity(s, 'poison')) {
      c.effects.suppressPct = Math.max(c.effects.suppressSec > 0 ? c.effects.suppressPct : 0, 15);
      c.effects.suppressSec = Math.max(c.effects.suppressSec, 3);
    }
  }
  // The Mountain Answers.
  if (atUnity(s, 'earth') && (c.dao?.rootedSec ?? 0) >= ROOTED_AFTER_SEC) dealDirect(g, stats.maxHp * 0.0025);
  // Thunder Within.
  if (atUnity(s, 'tribulation') && s.daoPowers.stormBolts > 0 && chance(s.rng, 0.05)) dealDirect(g, stats.attack * Math.min(1.5, s.daoPowers.stormBolts * 0.1));
  // The Falling Blades.
  if (fusedIs(s, 'myriadBlades')) {
    const f = fightOf(c);
    f.blows = (f.blows ?? 0) + 1;
    if (f.blows % 8 === 0) dealDirect(g, stats.attack * 3);
  }
}

/** How much of a blow reaches you, after what your abilities take from it. */
export function struckFor(g: GameContext, amount: number, stats: CombatStats, type: DamageType): number {
  const s = g.state;
  const c = s.combat!;
  let taken = amount;
  // Skin Tempering: the first physical blow of the fight is softened (data/bodyRoad.ts).
  const skin = skinSoftens(s);
  if (skin && type === 'physical') {
    const f = fightOf(c);
    if (!f.skin) {
      f.skin = true;
      taken *= 1 - skin;
    }
  }
  // The Full Spring.
  if (fusedIs(s, 'endlessSpring') && s.player.hp >= stats.maxHp) taken *= 0.5;
  // Fire Under Water.
  if (fusedIs(s, 'yinYang') && c.effects.dots.some((d) => d.burn)) taken *= 0.85;
  // Living Ink.
  if (atUnity(s, 'painting') && s.daoPowers.paintSec > 0) taken *= 0.9;
  const water = abilityValue(s, 'water');
  const earth = abilityValue(s, 'earth');
  const shield = abilityValue(s, 'shield');
  if (water || earth) {
    const f = fightOf(c);
    if (water) {
      // The first hit from each foe (2026-12-10: a "big" hit at any share of health never came from a realm's own beasts).
      if (!f.bigHit) {
        f.bigHit = true;
        f.guardSec = FLOW_GUARD_SEC;
        // Returning Tide.
        if (atUnity(s, 'water')) dealDirect(g, taken * (water / 100));
        taken *= 1 - water / 100;
      } else if (f.guardSec > 0) {
        taken *= 1 - abilityExtra(s, 'water') / 100;
      }
    }
    if (earth && f.rootedSec >= ROOTED_AFTER_SEC) taken *= 1 - earth / 100;
  }
  if (shield && combatAllies(s, stats.attack).length > 0) {
    taken *= 1 - shield / 100;
    // The Wall: the first hit from each foe is theirs to share, but no more often than once every
    // WALL_SEC. Cancelling the hit outright, even on that cooldown, was still worth far more than any
    // other Dao on the puppeteer (docs/COMBAT-DAO-SIM.md, 2026-12-10), so it halves it.
    const f = fightOf(c);
    if (atUnity(s, 'shield') && !f.walled) {
      f.walled = true;
      if ((c.cooldowns.wall ?? 0) <= 0) {
        c.cooldowns.wall = WALL_SEC;
        taken *= 1 - WALL_SHARE;
      }
    }
  }
  // The Summit.
  if (fusedIs(s, 'immovableMountain') && (c.dao?.rootedSec ?? 0) >= ROOTED_AFTER_SEC) taken = Math.min(taken, stats.maxHp / 4);
  // The Body Road (data/bodyRoad.ts): Willowmere Reed yields under a heavy hit, the Frost Soul
  // Serpent's cold mind turns soul blows, and the Saint Body turns qi and soul blows.
  if (hasTrait(s, 'willowmereReed') && taken >= stats.maxHp * BLOOD.reedHeavyAt) taken *= 1 - BLOOD.reedTurns;
  if (type === 'soul' && hasTrait(s, 'frostSoulSerpent')) taken *= 1 - BLOOD.serpentSoulTurns;
  taken = namedRootTakes(g, taken, stats);
  taken = foundBloodTakes(g, taken, stats, type);
  const saint = saintTurns(s);
  if (saint && type !== 'physical') taken *= 1 - saint;
  return taken;
}

/**
 * What the bloodlines found in the world take from a blow (data/bodyRoad.ts): a fox's afterimage
 * struck in your place, Hundun read too slowly, the bell rung by a soul blow, the Kun-Peng braced,
 * and a dragon's scale broken on a heavy hit.
 */
function foundBloodTakes(g: GameContext, taken: number, stats: CombatStats, type: DamageType): number {
  const s = g.state;
  const blood = s.bodyRoad.bloodline ?? s.legacy.bodyRoad?.bornTrait;
  if (!blood || !BLOODLINE_BY_ID[blood]?.find) return taken;
  const f = fightOf(s.combat!);
  if (f.afterimage) {
    f.afterimage = false;
    return 0;
  }
  if (hasTrait(s, 'hundun') && !f.hundunRead) {
    f.hundunRead = true;
    taken *= 1 - BLOOD.hundunFirstTurns;
  }
  if (type === 'soul' && hasAwakened(s, 'frostpeakBellkeeper') && !f.bellRung) {
    f.bellRung = true;
    if (s.combat!.enemyHp > 0) dealDirect(g, stats.attack * BLOOD.bellStrike);
    return 0;
  }
  const heavy = taken >= stats.maxHp * BLOOD.reedHeavyAt;
  if (heavy && hasAwakened(s, 'kunPeng') && !f.kunBraced) {
    f.kunBraced = true;
    taken *= 1 - BLOOD.kunBraceTurns;
    f.roadCharge = Math.max(f.roadCharge ?? 0, BLOOD.kunDive);
  }
  if (heavy && f.scale) {
    f.scale = false;
    taken *= 1 - BLOOD.dragonScaleTurns;
  }
  return taken;
}

/** A blow has landed on you: what the awakened bloodlines make of it (data/bodyRoad.ts). */
function bloodAnswers(g: GameContext, amount: number, stats: CombatStats, m: MonsterDef): void {
  const s = g.state;
  const c = s.combat!;
  const stance = activeStance(s);
  const share = amount / Math.max(1, stats.maxHp);
  // Iron-Shell Tortoise: a heavy blow taken in Mountain is stored, for the next strike.
  if (stance === 'mountain' && share >= BLOOD.tortoiseStoreAt && hasAwakened(s, 'ironShellTortoise')) fightOf(c).roadStored = true;
  // Black Iron Root: the same heavy blow in Mountain, stored as vitality (systems/namedRoots.ts).
  if (stance === 'mountain' && amount > 0) onMountainBlow(g, amount, stats.maxHp);
  // Willowmere Reed: a heavy hit in River opens a counter, stronger the heavier the blow.
  if (stance === 'river' && share >= BLOOD.reedHeavyAt && hasAwakened(s, 'willowmereReed') && c.enemyHp > 0) {
    dealDirect(g, stats.attack * (BLOOD.reedCounterBase + BLOOD.reedCounterPerShare * share));
  }
  // Azure Dragon: in River, every third blow that lands grows a jade scale.
  if (stance === 'river' && hasAwakened(s, 'azureDragon')) {
    const f = fightOf(c);
    f.dragonBlows = (f.dragonBlows ?? 0) + 1;
    if (f.dragonBlows >= BLOOD.dragonScaleBlows && !f.scale) {
      f.scale = true;
      f.dragonBlows = 0;
    }
  }
  // Vermilion Phoenix: once each foe, falling low kindles an ember, and part of what is missing comes back.
  if (hasAwakened(s, 'vermilionPhoenix') && s.player.hp > 0 && s.player.hp < stats.maxHp * BLOOD.phoenixBelow) {
    const f = fightOf(c);
    if (!f.ember) {
      f.ember = true;
      s.player.hp += (stats.maxHp - s.player.hp) * BLOOD.phoenixRestore;
    }
  }
  // Mirror Lake: a soul blow is mirrored back at a quarter.
  if (m.damageType === 'soul' && hasAwakened(s, 'mirrorLake') && c.enemyHp > 0) dealDirect(g, amount * BLOOD.mirrorReflect);
  // Frost Soul Serpent: a soul blow leaves frost on the one who struck it.
  if (m.damageType === 'soul' && hasAwakened(s, 'frostSoulSerpent')) {
    c.effects.suppressPct = Math.max(c.effects.suppressSec > 0 ? c.effects.suppressPct : 0, BLOOD.serpentFrostPct);
    c.effects.suppressSec = Math.max(c.effects.suppressSec, BLOOD.serpentFrostSec);
  }
}

/** You have been struck: Karma returns a share, and a Firm Stand may strike back. */
function answerBlow(g: GameContext, amount: number, stats: CombatStats, me: Combatant, m: MonsterDef, type: DamageType): void {
  const s = g.state;
  const c = s.combat!;
  const karma = abilityValue(s, 'karma');
  if (karma) dealDirect(g, amount * (karma / 100) * (m.boss && atUnity(s, 'karma') ? 2 : 1));
  const staff = abilityValue(s, 'staff');
  if (staff && c.enemyHp > 0 && chance(s.rng, staff / 100)) {
    const r = roll(g, me, monsterCombatant(m, c.effects), 1, type);
    if (r.hit) {
      applyPlayerHit(g, r.amount, stats);
      g.blow?.({ kind: 'strike', by: 'you', amount: r.amount, crit: r.crit, element: me.element });
    }
    // The Firm Answer.
    if (atUnity(s, 'staff')) c.enemyStunSec = Math.max(c.enemyStunSec, 1.5);
  }
}

/** The Door Held Open: a fatal blow turned, once per so long of fighting. */
function doorHeldOpen(g: GameContext): boolean {
  const s = g.state;
  const stats = playerStats(s, g.mods());
  // From the Ash, which comes round sooner than the door does.
  if (fusedIs(s, 'ashRebirth') && (s.daoPowers.cooldowns.ash ?? 0) <= 0) {
    s.daoPowers.cooldowns.ash = ASH_SEC;
    s.player.hp = stats.maxHp / 4;
    g.log('You burn to nothing, and rise out of the ash.', 'warning');
    return true;
  }
  const life = abilityValue(s, 'life');
  if (!life || (s.daoPowers.cooldowns.life ?? 0) > 0) return false;
  s.daoPowers.cooldowns.life = LIFE_COOLDOWN_SEC;
  s.player.hp = stats.maxHp * (life / 100);
  // Second Breath.
  if (atUnity(s, 'life')) s.player.qi = stats.maxQi;
  g.log('The door holds open a moment longer. You are still here.', 'warning');
  return true;
}

// ── Beast lore (data/beastLore.ts) ───────────────────────────────────

/** What you know of a kind of beast: the step reached, the kills so far, and the next step. */
export function beastLore(state: GameState, monsterId: string): { kills: number; tier: LoreTier | null; next: LoreTier | null } {
  // The Hunter's List (Imprint Tree) counts each kill twice toward lore: its extra is kept apart, so
  // kills, loot, achievements and the ranking stay one a kill.
  const kills = (state.stats[`kill_${monsterId}`] ?? 0) + (state.stats[`lore_${monsterId}`] ?? 0);
  let tier: LoreTier | null = null;
  for (const t of LORE_TIERS) if (kills >= t.kills) tier = t;
  return { kills, tier, next: LORE_TIERS.find((t) => t.kills > kills) ?? null };
}

// ── Chaos dungeons (roadmap stage 61, Release 3; data/deeperFights.ts) ─────────

/** Whether a dungeon's chaos version is open: cleared ten times, and not a sealed vault. */
export function chaosOpen(s: GameState, dungeonId: string): boolean {
  const d = DUNGEON_BY_ID[dungeonId];
  return !!d && !d.key && (s.dungeonRecords[dungeonId]?.clears ?? 0) >= CHAOS_AFTER;
}

/** The dungeon's rarest chest drop: the chaos cache's prize. */
export function chaosPrize(d: DungeonDef): LootEntry | null {
  return [...d.chest.loot].sort((a, b) => a.chance - b.chance)[0] ?? null;
}

/** A chaos clear: its cache (more stones, a chance at the rarest drop), counted, and every dungeon's in time. */
function chaosCache(g: GameContext, d: DungeonDef, rec: DungeonRecord, stones: number): void {
  const s = g.state;
  const first = !rec.chaosClears;
  rec.chaosClears = (rec.chaosClears ?? 0) + 1;
  addStat(s, 'chaosClears');
  if (first) addStat(s, 'chaosDungeons');
  const more = Math.round(stones * (CHAOS_STONES_MULT - 1));
  earnStones(s, more, 'Dungeons');
  const prize = chaosPrize(d);
  if (prize && chance(s.rng, CHAOS_RARE_CHANCE)) {
    const qty = randInt(s.rng, prize.min, prize.max);
    addItem(s, prize.itemId, qty);
    g.log(`🌀 The chaos cache holds ${amount(more)} more spirit stones and ${qty > 1 ? `${qty}× ` : ''}${ITEMS[prize.itemId]?.name ?? prize.itemId}, the rarest ${theName(d.name)} gives.`, 'loot');
  } else {
    g.log(`🌀 The chaos cache holds ${amount(more)} more spirit stones.`, 'loot');
  }
}

// ── A second path (roadmap stage 61, Release 3) ─────────────────────────────

/** The second belt's arts, in order. */
export function secondBeltArts(s: GameState): TechniqueDef[] {
  const second = s.player.secondPath;
  if (!second || second === s.player.activePath || s.player.realm < SECOND_PATH_REALM) return [];
  return (s.player.secondBelt ?? []).flatMap((id) => {
    const t = id ? TECHNIQUES[id] : undefined;
    return t && t.path === second && secondFits(t) && techniqueReached(s, t) && s.player.learnedTechniques.includes(t.id) ? [t] : [];
  });
}

/**
 * Whether an art can go on the second belt: one that needs nothing its own path's fight builds (a
 * resource, a chain, stacks, arrows, flags, beasts, a weapon) and costs no vitality.
 */
export function secondFits(t: TechniqueDef): boolean {
  // An innate art of a weapon path is a form for that weapon; the other paths' innate arts are plain qi.
  return (!t.innate || !PATHS[t.path]?.weapons) && t.resourceCost === undefined && !t.ammo && !t.flagCost && !t.beastArt && !t.detonatePerStack && !t.chainDamagePerLink && !t.hpCostPct && !t.damagePerResource;
}

const secondKey = (id: string) => `second:${id}`;

function secondReady(s: GameState, t: TechniqueDef, stats: CombatStats): boolean {
  const c = s.combat!;
  if ((c.cooldowns[secondKey(t.id)] ?? 0) > 0) return false;
  if (s.player.qi + voidQi(s) < techniqueQiCost(s, t)) return false;
  if (t.buff && !t.damageMult && s.buffs.some((b) => b.id === t.buff!.id)) return false;
  if (t.healPctMaxHp && !t.damageMult && s.player.hp > stats.maxHp * 0.6) return false;
  return true;
}

/** A second-path art cast: paid in qi, its blows, mending, strengthening and hold at part strength. */
function castSecond(g: GameContext, t: TechniqueDef, stats: CombatStats, m: MonsterDef): void {
  const s = g.state;
  const c = s.combat!;
  const tier = masteryTier(s, t.id);
  // Off Hand (Imprint Tree): damage, mending and buffs at OFF_HAND_CAST_SHARE; a hold stays at the plain share.
  const share = masteryEffectMult(tier) * (owns(s, 'offHand') ? OFF_HAND_CAST_SHARE : SECOND_PATH_SHARE);
  drawVoid(g, techniqueQiCost(s, t));
  s.player.qi -= techniqueQiCost(s, t);
  c.cooldowns[secondKey(t.id)] = t.cooldownSec * masteryCooldownMult(tier);
  s.techniqueMastery[baseArtId(t.id)] = masteryUses(s, t.id) + masteryStep(s, t.id);
  const newTier = masteryTier(s, t.id);
  if (newTier > tier) g.log(`${t.name} reaches ${MASTERY_TIERS[newTier].name}!`, 'success');
  if (t.healPctMaxHp) s.player.hp = mendTo(s, stats.maxHp, s.player.hp + (stats.maxHp * t.healPctMaxHp * share) / 100);
  if (t.buff) {
    s.buffs = s.buffs.filter((b) => b.id !== t.buff!.id);
    s.buffs.push({ id: t.buff.id, name: t.buff.name, kind: 'technique', modifiers: masteredBuff(t.buff.modifiers, share), remainingSec: t.buff.durationSec });
    g.invalidate();
  }
  let landed = !t.damageMult;
  if (t.damageMult) {
    const me = playerCombatant(s, stats);
    const target = monsterCombatant(m, c.effects);
    for (let i = 0; i < (t.hits ?? 1) && c.enemyHp > 0; i++) {
      const r = roll(g, me, target, t.damageMult * share, t.damageType ?? PATHS[t.path].damageType, t.cannotMiss, t.element ?? me.element, t.nature);
      if (r.hit) {
        applyPlayerHit(g, r.amount, stats);
        landed = true;
        g.blow?.({ kind: 'strike', by: 'you', amount: r.amount, crit: r.crit, technique: t.name, element: t.element ?? me.element });
      } else g.blow?.({ kind: 'miss', by: 'you', technique: t.name });
    }
  }
  if (landed && t.stunSec) c.enemyStunSec = Math.max(c.enemyStunSec, t.stunSec * SECOND_PATH_SHARE);
  if (landed && t.damageMult && (t.damageType ?? PATHS[t.path].damageType) === 'soul') ghostSoulArtLanded(s);
  addStat(s, 'secondPathCasts');
}

/** A kill teaches the second path a share of what it teaches the first, and opens its arts as it grows. */
function secondPathXp(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  const second = s.player.secondPath;
  if (!second || second === s.player.activePath || s.player.realm < SECOND_PATH_REALM) return;
  const cap = REALMS[s.player.realm].skillCap;
  const before = levelFromXp(s.paths[second].xp, cap);
  // Off Hand (Imprint Tree): a second path of the life before learns faster until half its old level.
  const off = carries(s, 'offHand') ? s.legacy.carry?.active.offHand : undefined;
  const remembered = off && off.path === second && before < Math.floor(off.level * OFF_HAND_SHARE) ? OFF_HAND_MULT : 1;
  s.paths[second].xp += m.pathXp * SECOND_PATH_XP_SHARE * (1 + g.mods().pathXpPct / 100) * remembered;
  if (levelFromXp(s.paths[second].xp, cap) > before) {
    for (const t of learnReachedArts(s, second)) g.log(`Your second path opens ${t.name}.`, 'realm');
    g.invalidate();
  }
}
