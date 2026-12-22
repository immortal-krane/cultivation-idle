import { wallClock } from '../clock';
import { noteWeekRealm } from './weekRealm';
import { incenseMult, incensePlaces } from './legacyPassive';
import { ironAfterBreakthrough, scarSec } from './imprintBody';
import { familiarDose, noteFamiliarDose } from './imprintLife';
import { dawnChance, keepSparePill, spar, spendDawn, wakeKeptBody } from './imprintExtras';
import { carries, carryOf, wallRefund } from './carryRecords';
import { MOUNTAIN_MULT, MOUNTAIN_SEC } from '../../data/carry';
import { OVERFLOW_MIN, SECOND_ATTEMPT } from '../../data/imprints';
import { impNow, impOf, noteGrades, onceIn, owns, prefsNow } from './imprints';
import { amount, an } from '../numText';
import { seasonToxicityMult, weatherCultivation } from './weather';
import { heldText, roadHeld } from './routes';
import { healShare } from './aroundFights';
import { bloodAwake, bloodHeld, BLOODLINE_NUMBERS } from '../../data/bodyRoad';
import { ageCultivation } from './arcs';
import { REGIONS } from '../../data/combat';
import { layersOf } from '../modifiers';
import { abilityValue, atUnity } from './daoAbilities';
import { ownDaoGateMet, unityDaoCount } from './dao';
import { awakenDaos } from './memory';
import { noteFailure } from './beyondPath';
import { epochsToEnter } from '../../data/universe';
import { MAP_LAYER_NAME, mapLayerOf } from '../../data/map';
import { DAOS, type DaoId, ownDaoRequirement, unityInPlaceOfOwn } from '../../data/daos';
import { condensePrimordial, fillWell } from './beyond';
import { feedDaos } from './dao';
import { ITEMS } from '../../data/items';
import { spendFavour } from './favours';
import { MANUALS } from '../../data/manuals';
import { SEASON_HAND } from '../../data/rankedStart';
import { CORE_GRADES, FOUNDATION_GRADES, gradeForScore, REALMS, SOUL_STRENGTHS, stageRequirement, realmTitle } from '../../data/realms';
import { GENERATES, HAIRLINE_INJURY_MULT, HAIRLINE_JADE_ID, HARMONY_KEEP, HARMONY_PER_ELEMENT, MULTI_PER_ELEMENT, OVERCOMES, rootBinding, rootPace, VARIANT_BASE } from '../../data/roots';
import type { BaseElement, Element } from '../../data/types';
import { nextFloat, randRange } from '../rng';
import { stepStamp } from '../stepMemo';
import { addStat, type BreakthroughRecord, type GameContext, type GameState, type ModifierTotals, type SpiritRoot } from '../state';
import { playerStats, toxicityThreshold } from '../stats';
import { currentLocation, qiDensity } from './abode';
import { climbImprints, easeBurnPrice, effectiveLifespan } from './legacy';
import { averagePurity, rootCount } from './character';
import { compatRoot, originElement, paceRoots, rootPaceFor } from './namedRoots';
import { ORIGIN_MATCH_MULT, VOID_MATCH_MULT } from '../../data/namedRoots';
import { addCultivatedQi, isLastStage, lapSeconds, PERMANENT_SEC, routeDef, UNSETTLED_BUFF_ID } from './circulation';
import { BREAKTHROUGH_GRADES, currentDeed, fineness, gradeName, gradeNow, PEAK_DEED_CHANCE, perfectionKind, perfectionReached, plainGraded, PUSH_PCT, pushNow, SCENE_CHANCE, sceneScore } from './peak';
import { SCENE_BEATS } from '../../data/breakthroughScenes';
import { soulKeepsPct } from '../../data/soul';
import { realmBrings } from '../../data/realmBrings';
import { coreSteadyNow, coreSteadyScore } from './quietRealms';
import { FRIEND_GUARD_CHANCE } from '../../data/gifts';
import { GUARD_CHANCE, guardingYou, MASTER_PREPARE_CHANCE, masterPrepared } from './breakthroughCircle';
import { CYCLE_BASE_SEC } from '../../data/cycles';
import { highestDaoLevel } from './dao';
import { itemCount, removeItem } from './inventory';
import { effectiveLuck, luckBreakthroughBonus, luckyMedian, luckyRoll } from './luck';
import { dayNightCultivation, seasonCultivation, eraCultivation } from './time';
import { tideCultivation } from './heavensWill';
import { beginStorm, runTribulation, stormUnattended, strikeStorm, type StormStrike, type TribulationReport } from './tribulation';
import { seclusionMultiplier } from './seclusion';
import { runTrial, startMirrorHour } from './heartDemon';
import { learnAllReachedArts } from './combat';
import { lordBeatenThisLife, lordNod, lordNodMet, lordsAsked } from './lordNod';
import { stirSleepingBody } from './ascent';
import { favourHelper, witness } from './natures';
import { FAVOUR_HELP_CHANCE } from '../../data/natures';

/** Fraction of full cultivation speed gained while not meditating (no cycles, no stability). */
export const PASSIVE_CULTIVATION = 0.1;
export const TOXICITY_DECAY_PER_SEC = 0.02;

/** How fast pill toxicity falls a second, with what speeds it (the Body Cleansing Array). */
export function toxicityDecayPerSec(mods: ModifierTotals): number {
  return TOXICITY_DECAY_PER_SEC * (1 + Math.max(0, mods.toxicityDecayPct) / 100);
}
export const OUT_OF_COMBAT_HP_REGEN_PCT = 2;
export const FLAW_BREAKTHROUGH_PENALTY = 0.04;

function baseOf(e: Element): BaseElement {
  return e === 'lightning' || e === 'ice' || e === 'wind' ? VARIANT_BASE[e] : e;
}

export function elementCompatibility(state: GameState): { mult: number; label: string } {
  // Every step's cultivation asks; within a stretch of steps only a change the game is told of can alter it (stepMemo.ts).
  const stamp = stepStamp();
  const { root, manual } = state.player;
  if (stamp >= 0 && match.stamp === stamp && match.root === root && match.manual === manual) return match.found;
  const found = manualCompatibility(root, manual, compatRoot(state), originElement(state));
  match = { stamp, root, manual, found };
  return found;
}

/** The last answer elementCompatibility gave. */
let match: { stamp: number; root: GameState['player']['root'] | null; manual: string; found: { mult: number; label: string } } = { stamp: -1, root: null, manual: '', found: { mult: 1, label: '' } };

/**
 * A multi-element manual demands every element it names, and runs slower for each one past the
 * first. Balancing two is harder than one; balancing five is most of why nobody does it.
 */
export function multiElementPenalty(count: number, perElement = MULTI_PER_ELEMENT): number {
  return count <= 1 ? 1 : 1 / (1 + (count - 1) * perElement);
}

/** Whether this is a Harmony manual and the root holds every element it names. */
export function harmonyHeld(root: SpiritRoot, manualId: string): boolean {
  return !!MANUALS[manualId]?.harmony && !manualRequirement(root, manualId);
}

/** What a neutral manual (no element of its own) gains for each element held in your spirit root. */
export const NEUTRAL_PER_ELEMENT = 0.05;

export function manualRequirement(root: SpiritRoot, manualId: string): string | null {
  const manual = MANUALS[manualId];
  if (!manual?.elements?.length) return null;
  const roots = new Set(root.elements.map((e) => baseOf(e.element)));
  const missing = manual.elements.filter((e) => !roots.has(e));
  return missing.length ? `Your spirit root lacks ${missing.join(', ')}.` : null;
}

/**
 * `named`: an awake root that changes the match (systems/namedRoots.ts, compatRoot). A Chaos Root balances
 * every element a method asks for without effort; a Void Root holds a matched element loosely (×1.25, not ×1.5).
 */
export function manualCompatibility(root: SpiritRoot, manualId: string, named: 'chaos' | 'void' | null = null, origin: string | null = null): { mult: number; label: string } {
  const match = named === 'void' ? VOID_MATCH_MULT : 1.5;
  const voidNote = named === 'void' ? ', held loosely by your Void Root' : '';
  const manual = MANUALS[manualId];

  if (manual?.elements?.length) {
    const roots = new Set(root.elements.map((e) => baseOf(e.element)));
    const have = manual.elements.filter((e) => roots.has(e)).length;
    const harmony = harmonyHeld(root, manualId);
    if (named === 'chaos' && have === manual.elements.length && have > 1) {
      return { mult: 1.5, label: `All ${have} of its elements held (×1.5), balanced without effort by your Chaos Root` };
    }
    const penalty = multiElementPenalty(manual.elements.length, harmony ? HARMONY_PER_ELEMENT : MULTI_PER_ELEMENT);
    if (have < manual.elements.length) {
      // Circulating an element you do not hold is worse than not trying.
      return { mult: 0.45 * penalty, label: `Missing ${manual.elements.length - have} of its elements` };
    }
    // Said as the one figure it comes to. "×0.53 for the extra ones" read as half speed for every root
    // (flawzz, WNGMN05): it is ×1.5 for holding them all, less the work of balancing so many.
    return {
      mult: match * penalty,
      label: `All ${manual.elements.length} of its elements held (×${match}${voidNote}), less the work of balancing ${manual.elements.length}${harmony ? ', light in a Harmony manual' : ''} (×${penalty.toFixed(2)})`,
    };
  }

  if (!manual?.element) {
    // A neutral manual draws a little on every element your root holds (a player's suggestion,
    // approved 2026-12-10): +0.05 for each. Never near a matched manual's ×1.5.
    const held = new Set(root.elements.map((e) => baseOf(e.element))).size;
    if (!held) return { mult: 1, label: 'Neutral manual' };
    const mult = 1 + NEUTRAL_PER_ELEMENT * held;
    return { mult, label: `Neutral manual: +${NEUTRAL_PER_ELEMENT} for each of your ${held} root ${held === 1 ? 'element' : 'elements'}` };
  }
  const roots = root.elements.map((e) => baseOf(e.element));
  if (roots.includes(manual.element)) return { mult: match, label: `Matches your spirit root${named === 'void' ? ' (×1.25, held loosely by your Void Root)' : ''}` };
  // A Returning Origin Root carries an element back from a former life, for matching only (systems/namedRoots.ts).
  if (origin === manual.element) return { mult: ORIGIN_MATCH_MULT, label: `Matches the element your Returning Origin Root carried back (×${ORIGIN_MATCH_MULT})` };
  if (roots.some((r) => OVERCOMES[manual.element!] === r)) return { mult: 0.7, label: 'Clashes with your spirit root' };
  if (roots.some((r) => GENERATES[r] === manual.element)) return { mult: 1.1, label: 'Nourished by your spirit root' };
  return { mult: 1, label: 'No affinity' };
}

export interface RateBreakdown {
  total: number;
  parts: { label: string; value: string }[];
  /**
   * The same calculation in the order it is worked out, for the "How it adds up" fold. The first step
   * is the realm's base rate; every later step multiplies. `factor` is exact, so the base times every
   * factor is `total` (a step worth ×1 is left out). `sub` lists what is inside the percentage.
   */
  steps: RateStep[];
  /** The one percentage, after layering and after hour, season, era and tide are added. */
  pct: number;
  /** True when the -90% floor held the percentage up. */
  floored: boolean;
}

export interface RateStep {
  label: string;
  factor: number;
  text: string;
  sub?: { label: string; text: string }[];
}

/** What meditation yields: the figures behind the header's qi/s while meditating. */
export interface MeditationRate {
  routeYield: number;
  resonance: number;
  perLap: number;
  lapSec: number;
  perSec: number;
}

export function meditationRate(state: GameState, mods: ModifierTotals): MeditationRate {
  const route = routeDef(state.circulation.route);
  const resonance = state.circulation.resonance;
  const steadyLap = CYCLE_BASE_SEC * Math.sqrt(route.points.length / 8);
  const perLap = cultivationTotal(state, mods) * steadyLap * route.yield * (1 + resonance);
  const lapSec = lapSeconds(state);
  return { routeYield: route.yield, resonance, perLap, lapSec, perSec: perLap / lapSec };
}

const signedPct = (n: number) => `${n >= 0 ? '+' : ''}${+n.toFixed(n % 1 ? 1 : 0)}%`;

/** First Mountain (Imprint Tree): the doubled cultivation of a life's first half hour, while meditating below the furthest any life before climbed. */
export function firstMountainMult(state: GameState): number {
  if (!carries(state, 'firstMountain') || state.action?.type !== 'meditate') return 1;
  if (firstMountainLeft(state) <= 0) return 1;
  return climbImprints(state.player.realm, state.player.stage) < state.legacy.lifetime.bestClimb ? MOUNTAIN_MULT : 1;
}

/**
 * Refined qi (the progression rework): qi purity above 100 runs the faster, 1% for every point. Only
 * the purity cap's rewards let purity pass 100 (the late manuals' +6, each turn of the Nine-Turn
 * Core, the Yuzhen Pass), and their +6 changed almost nothing a late cultivator could see: purity
 * fed the early grades, the gates' odds and a sliver of combat. Now a filled cap is a lasting step.
 */
export const REFINED_QI_PER_POINT = 0.01;
export function refinedQiMult(state: GameState): number {
  return 1 + Math.max(0, state.circulation.purity - 100) * REFINED_QI_PER_POINT;
}

/** Seconds of First Mountain's half hour left in this life. */
export const firstMountainLeft = (state: GameState) => Math.max(0, MOUNTAIN_SEC - (state.legacy.carry?.life.mountainSec ?? 0));

/** Every factor of the cultivation rate and their product: shared by the total and the page's breakdown, so they cannot differ. */
function rateFactors(state: GameState, mods: ModifierTotals) {
  const p = state.player;
  const realm = REALMS[p.realm];
  const root = rootPaceFor(state);
  const manual = MANUALS[p.manual];
  const compat = elementCompatibility(state);
  const hour = dayNightCultivation(state);
  const season = seasonCultivation(state);
  const era = eraCultivation(state);
  // The age over the eras (roadmap stage 57, systems/arcs.ts).
  const age = ageCultivation(state);
  const tide = tideCultivation(state);
  const weather = weatherCultivation(state);
  const pct = Math.max(-90, mods.cultivationPct + hour.pct + season.pct + era.pct + age.pct + tide.pct + weather.pct);
  const withering = p.ageYears > effectiveLifespan(state, mods) ? 0.5 : 1;
  const density = qiDensity(state);
  // A sealed door is worth more than any bonus in the game, and costs you everything outside it.
  const seclusion = seclusionMultiplier(state);
  // Life Fire (data/lifespan.ts) multiplies on its own. Added to the bonuses, a late cultivator's
  // +800% only became +900%, and the years bought almost nothing (a player's report).
  const more = 1 + Math.max(0, mods.cultivationMorePct) / 100;
  const mountain = firstMountainMult(state);
  // Incense Across Lifetimes (Imprint Tree): every place you have ever found, its own multiplier.
  const incense = incenseMult(state);
  const refined = refinedQiMult(state);
  const total =
    realm.baseRate * root * manual.cultivationMult * compat.mult * density * (1 + pct / 100) * withering * seclusion * more * mountain * incense * refined;
  return { p, realm, manual, compat, hour, season, era, age, tide, weather, pct, withering, density, seclusion, more, mountain, incense, refined, total };
}

/**
 * The cultivation rate alone, without the breakdown a page shows: what each game step asks for. Building
 * the breakdown's words every step was a large part of a long catch-up (2026-12-14).
 */
export function cultivationTotal(state: GameState, mods: ModifierTotals): number {
  return rateFactors(state, mods).total;
}

export function cultivationRate(state: GameState, mods: ModifierTotals): RateBreakdown {
  const { p, realm, manual, compat, hour, season, era, age, tide, weather, pct, withering, density, seclusion, more, mountain, incense, refined, total } = rateFactors(state, mods);

  const parts = [
    { label: `${realm.name} base`, value: `${realm.baseRate}/s` },
    // The root in its two parts, which multiply: how many elements it holds (fewer is faster), and
    // how pure they are (0.5 + purity / 100, so 50 is even and 100 is half again). A player asked
    // whether these were separate; now the breakdown says so.
    { label: `Spirit root: ${rootCount(p.root)} ${rootCount(p.root) === 1 ? 'element' : 'elements'}`, value: `×${rootPace(rootCount(p.root)).toFixed(2)}` },
    { label: `Root purity ${Math.round(averagePurity(p.root))}`, value: `×${(0.5 + averagePurity(p.root) / 100).toFixed(2)}` },
    { label: manual.name, value: `×${manual.cultivationMult}` },
    { label: compat.label, value: `×${+compat.mult.toFixed(2)}` },
    { label: `Abode: ${currentLocation(state).name}`, value: `×${density}` },
  ];
  // The era (data/eras.ts), in with the bonuses: said on its own so a change of era is seen.
  if (era.pct) parts.push({ label: era.label, value: `${era.pct > 0 ? '+' : ''}${era.pct}%` });
  if (age.pct) parts.push({ label: age.label, value: `${age.pct > 0 ? '+' : ''}${age.pct}%` });
  // Heaven's Will (systems/heavensWill.ts), said on its own for the same reason.
  if (tide.pct) parts.push({ label: tide.label, value: `${tide.pct > 0 ? '+' : ''}${tide.pct}%` });
  // The pile of bonuses, then each layer that multiplies it (modifiers.ts, LAYERED).
  const { pile, layers } = layersOf(mods, 'cultivationPct');
  parts.push({ label: 'Bonuses & effects', value: `${pile >= 0 ? '+' : ''}${Math.round(pile)}%` });
  for (const l of layers) parts.push({ label: l.name, value: `×${(1 + l.pct / 100).toFixed(2)}` });
  if (hour.pct) parts.push({ label: hour.label, value: `${hour.pct > 0 ? '+' : ''}${hour.pct}%` });
  if (season.pct) parts.push({ label: season.label, value: `+${season.pct}%` });
  if (weather.pct) parts.push({ label: weather.label, value: `+${weather.pct}%` });
  if (withering < 1) parts.push({ label: 'Lifespan exhausted', value: '×0.5' });
  if (seclusion > 1) parts.push({ label: 'Closed-door seclusion', value: `×${seclusion}` });
  if (more > 1) parts.push({ label: 'Life Fire', value: `×${Math.round(more * 100) / 100}` });
  if (incense > 1) parts.push({ label: `Incense Across Lifetimes (${incensePlaces(state)} places)`, value: `×${incense.toFixed(3)}` });
  if (mountain > 1) parts.push({ label: `First Mountain (${Math.ceil(firstMountainLeft(state) / 60)} min left)`, value: `×${mountain}` });
  if (refined > 1) parts.push({ label: `Refined qi (purity ${Math.floor(state.circulation.purity)})`, value: `×${refined.toFixed(2)}` });

  // The same numbers, in the order they are used.
  const raw = mods.cultivationPct + hour.pct + season.pct + era.pct + age.pct + tide.pct + weather.pct;
  const floored = raw < -90;
  const sub: { label: string; text: string }[] = [
    { label: 'Bonuses & effects', text: signedPct(pile) },
    ...layers.map((l) => ({ label: `${l.name}, multiplies the bonuses`, text: `×${(1 + l.pct / 100).toFixed(2)}` })),
    ...(layers.length ? [{ label: 'Bonuses and layers together', text: signedPct(mods.cultivationPct) }] : []),
  ];
  if (hour.pct) sub.push({ label: hour.label, text: signedPct(hour.pct) });
  if (season.pct) sub.push({ label: season.label, text: signedPct(season.pct) });
  if (weather.pct) sub.push({ label: weather.label, text: signedPct(weather.pct) });
  if (era.pct) sub.push({ label: era.label, text: signedPct(era.pct) });
  if (age.pct) sub.push({ label: age.label, text: signedPct(age.pct) });
  if (tide.pct) sub.push({ label: tide.label, text: signedPct(tide.pct) });
  if (floored) sub.push({ label: 'Lowest it can fall to (the floor)', text: '-90%' });
  const pace = rootPace(rootCount(p.root));
  const purity = 0.5 + averagePurity(p.root) / 100;
  const steps: RateStep[] = [
    { label: `${realm.name} base`, factor: realm.baseRate, text: `${realm.baseRate}/s` },
    { label: `Spirit root: ${rootCount(p.root)} ${rootCount(p.root) === 1 ? 'element' : 'elements'}`, factor: pace, text: `×${pace.toFixed(2)}` },
    { label: `Root purity ${Math.round(averagePurity(p.root))}`, factor: purity, text: `×${purity.toFixed(2)}` },
    { label: manual.name, factor: manual.cultivationMult, text: `×${manual.cultivationMult}` },
    { label: compat.label, factor: compat.mult, text: `×${+compat.mult.toFixed(2)}` },
    { label: `Abode: ${currentLocation(state).name}`, factor: density, text: `×${density}` },
    { label: 'All percentages, added once', factor: 1 + pct / 100, text: `×${(1 + pct / 100).toFixed(2)}`, sub },
  ];
  if (withering < 1) steps.push({ label: 'Lifespan exhausted', factor: withering, text: '×0.5' });
  if (seclusion > 1) steps.push({ label: 'Closed-door seclusion', factor: seclusion, text: `×${seclusion}` });
  if (more > 1) steps.push({ label: 'Life Fire', factor: more, text: `×${Math.round(more * 100) / 100}` });
  if (mountain > 1) steps.push({ label: `First Mountain, below the furthest a life before climbed (${Math.ceil(firstMountainLeft(state) / 60)} min left)`, factor: mountain, text: `×${mountain}` });
  if (refined > 1) steps.push({ label: `Refined qi: purity ${Math.floor(state.circulation.purity)}, 1% for each point past 100`, factor: refined, text: `×${refined.toFixed(2)}` });
  return { total, parts, steps, pct, floored };
}

export function currentRequirement(state: GameState): number {
  return stageRequirement(state.player.realm, state.player.stage);
}

export function isAtBottleneck(state: GameState): boolean {
  const c = state.circulation;
  return isLastStage(state) && c.phase === 'stabilize' && c.stability >= 100;
}

export function nextRealmAvailable(state: GameState): boolean {
  const next = REALMS[state.player.realm + 1];
  return !!next && !next.locked;
}

/**
 * A shaken Dao Heart mends with time, back toward calm. Without this, repeated failures erode it permanently, turbulence
 * decays slower than a high-realm route builds it, and deviations feed on themselves (M7 balance pass).
 */
export const DAO_HEART_CALM = 50;
export const DAO_HEART_RECOVERY_PER_HOUR = 6;

export function tickCultivation(g: GameContext, dt: number): void {
  const s = g.state;
  const p = s.player;
  const mods = g.mods();
  p.toxicity = Math.max(0, p.toxicity - dt * toxicityDecayPerSec(mods));
  if (p.daoHeart < DAO_HEART_CALM) p.daoHeart = Math.min(DAO_HEART_CALM, p.daoHeart + (DAO_HEART_RECOVERY_PER_HOUR / 3600) * dt);

  const stats = playerStats(s, mods);
  // A body being tempered does not rest, unless tempering has paused for it to (systems/physique.ts).
  const tempering = s.action?.type === 'temper' && !s.action.resting;
  if (s.action?.type !== 'combat' && s.action?.type !== 'dungeon' && s.action?.type !== 'invasion') {
    // Poisoned by a fight, it returns at half the pace (roadmap stage 61, Release 2).
    if (!tempering) p.hp = Math.min(stats.maxHp, p.hp + stats.maxHp * (OUT_OF_COMBAT_HP_REGEN_PCT / 100) * dt * healShare(s));
    p.qi = Math.min(stats.maxQi, p.qi + stats.qiRegen * dt);
  }

  // First Mountain's half hour runs only while it is doubling.
  if (firstMountainMult(s) > 1) {
    const life = carryOf(s).life;
    life.mountainSec = Math.min(MOUNTAIN_SEC, (life.mountainSec ?? 0) + dt);
  }
  bankOverflow(s, mods, dt);
  startMirrorHour(g);
  // Meditation cultivates through cycles (circulation.ts). Anything else yields a trickle.
  condensePrimordial(s, dt);
  fillWell(s, dt);
  if (s.action?.type !== 'meditate') {
    addCultivatedQi(g, cultivationTotal(s, mods) * PASSIVE_CULTIVATION * dt);
  }
}

// ── Overflowing Dantian (Deep Dantian) ───────────────────

/** The most the bank holds: twenty minutes of your meditation as it is now. */
export function overflowCap(state: GameState, mods: ModifierTotals): number {
  return meditationRate(state, mods).perSec * OVERFLOW_MIN * 60;
}

/**
 * A full stage wastes nothing with Deep Dantian: what you would have cultivated goes to a bank, up to
 * twenty minutes of meditation, given back after the next breakthrough. It never pays a breakthrough.
 */
function bankOverflow(s: GameState, mods: ModifierTotals, dt: number): void {
  if (!owns(s, 'deepDantian') || s.player.cultivation < currentRequirement(s)) return;
  const cap = overflowCap(s, mods);
  const imp = impOf(s);
  imp.bankCap = cap;
  const had = imp.bank ?? 0;
  if (had >= cap) return;
  const rate = s.action?.type === 'meditate' ? meditationRate(s, mods).perSec : cultivationTotal(s, mods) * PASSIVE_CULTIVATION;
  imp.bank = Math.min(cap, had + rate * dt);
}

/** Whether the bank is full, for Heart of the Furnace's second roll. */
export const bankFull = (state: GameState) => {
  const i = impNow(state);
  return (i.bank ?? 0) > 0 && (i.bank ?? 0) >= (i.bankCap ?? Infinity) * 0.999;
};

// ── Breakthroughs ────────────────────────────────────────

export function breakthroughPills(state: GameState): string[] {
  const target = state.player.realm + 1;
  return Object.keys(state.bank).filter((id) => {
    const pill = ITEMS[id]?.pill;
    return pill?.breakthroughBonus && (pill.breakthroughRealm === undefined || pill.breakthroughRealm === target) && itemCount(state, id) > 0;
  });
}

/**
 * The pills an attempt takes in: those it may take, and of each pill only its finest grade. Every
 * grade of one pill used to stack (seven High-Grade and three Peak-Grade Clear Mind, and three grades
 * of Soul Condensation, in one try), and a player begged for it to stop (2026-11-16).
 */
export function pillsTaken(state: GameState, pillIds: string[]): string[] {
  const allowed = new Set(breakthroughPills(state));
  const best = new Map<string, string>();
  for (const id of new Set(pillIds)) {
    if (!allowed.has(id)) continue;
    const base = ITEMS[id].baseId ?? id;
    const had = best.get(base);
    if (!had || (ITEMS[id].pill!.breakthroughBonus ?? 0) > (ITEMS[had].pill!.breakthroughBonus ?? 0)) best.set(base, id);
  }
  return [...best.values()];
}

export interface BreakthroughPreview {
  chance: number;
  /** The sum of every part before the floor and the realm's cap are applied. */
  raw: number;
  /** The highest chance this realm allows (95%, or 100% where the base is already certain). */
  cap: number;
  /** What earlier failed tries add to `chance`. They steady the attempt, not what it builds. */
  steadied: number;
  parts: { label: string; value: number }[];
  /** `go`: where it is met (a page key, `combat:<region>`); `focus`: the card there (ui/focus.ts). */
  requirements: { label: string; met: boolean; go?: string; focus?: string }[];
}

/**
 * Each failed try at a breakthrough steadies the next, to a ceiling; passing it starts the count again.
 * A realm may set its own (RealmDef.retry): the Foundation wall does.
 */
export const BREAKTHROUGH_PER_TRY = 0.05;
export const BREAKTHROUGH_TRY_CAP = 0.25;
/**
 * How long a failed breakthrough's Meridian Injury (−50% cultivation) lasts. Ten minutes was nearly
 * the whole rebuild at the Foundation wall, doubling what each failure cost there, and it outlasted
 * the rebuild often enough that the next try lost 10% for injuries while the failure added 5%.
 */
export const BREAKTHROUGH_INJURY_SEC = 300;

/** Failed tries at reaching this realm since you last broke through (the attempt record, newest last). */
export function failedTries(state: GameState, targetRealm: number): number {
  const log = state.player.breakthroughLog ?? [];
  let n = 0;
  for (let i = log.length - 1; i >= 0 && log[i].realm === targetRealm && log[i].outcome !== 'success'; i--) n++;
  return n;
}

export function breakthroughChance(g: GameContext, pillIds: string[]): BreakthroughPreview {
  const s = g.state;
  const p = s.player;
  const mods = g.mods();
  const target = REALMS[p.realm + 1];
  const parts: { label: string; value: number }[] = [{ label: `Base (${target.name})`, value: target.breakthroughChance }];

  for (const id of pillsTaken(s, pillIds)) parts.push({ label: ITEMS[id].name, value: ITEMS[id].pill!.breakthroughBonus! });
  if (mods.breakthroughChance) parts.push({ label: 'Bonuses', value: mods.breakthroughChance / 100 });
  parts.push({ label: `Dao Heart (${Math.round(p.daoHeart)})`, value: (p.daoHeart - 50) * 0.002 });
  const luck = effectiveLuck(s, mods);
  parts.push({ label: `Luck (${Math.round(luck)})`, value: luckBreakthroughBonus(luck) });
  // Every root beyond the first is one more stream to bind into the new realm (data/roots.ts).
  const roots = rootCount(p.root);
  // An awake Chaos Root binds its five as three (systems/namedRoots.ts).
  const binds = paceRoots(s);
  if (roots > 1) parts.push({ label: binds < roots ? `Binding ${roots} roots into one, as ${binds} (Chaos Root)` : `Binding ${roots} roots into one`, value: -rootBinding(binds) });
  if (s.circulation.flaws) parts.push({ label: `Foundation Flaws (${s.circulation.flaws})`, value: -s.circulation.flaws * FLAW_BREAKTHROUGH_PENALTY });

  const overTox = Math.max(0, p.toxicity - toxicityThreshold(mods));
  if (overTox > 0) parts.push({ label: 'Pill toxicity', value: -overTox * 0.005 });
  if (s.buffs.some((b) => b.kind === 'injury')) parts.push({ label: 'Injuries', value: -0.1 });
  // A wall you have already broken yourself on is better known the next time (MJ58, at 28% with
  // nothing to show for each try; the pacing bot spent 77 minutes at the Foundation threshold).
  const tries = failedTries(s, p.realm + 1);
  const retry = target.retry ?? { perTry: BREAKTHROUGH_PER_TRY, cap: BREAKTHROUGH_TRY_CAP };
  const steadied = Math.min(retry.cap, tries * retry.perTry);
  if (tries > 0) parts.push({ label: `Earlier attempts (${tries})`, value: steadied });
  // The Second Attempt (Steady Base): the try after a failure at this same wall.
  const second = tries > 0 && owns(s, 'steadyBase') ? SECOND_ATTEMPT : 0;
  if (second) parts.push({ label: 'The Second Attempt (Steady Base)', value: second });
  // Borrowed Dawn: half an hour of Qi away set aside for this.
  const dawn = dawnChance(s);
  if (dawn) parts.push({ label: 'Borrowed Dawn', value: dawn });
  // The deed asked at the peak (systems/peak.ts, roadmap stage 59), once done.
  const deed = currentDeed(s);
  if (deed?.done) parts.push({ label: `Deed at the peak: ${deed.name}`, value: PEAK_DEED_CHANCE });
  // The breakthrough scene, played (release 2): its share of the beats met.
  const scene = sceneScore(s);
  if (scene > 0) parts.push({ label: `Breakthrough scene (${Math.round(scene * SCENE_BEATS)} of ${SCENE_BEATS})`, value: scene * SCENE_CHANCE });
  // Others at your breakthrough (release 4): your master's preparation, a friend standing guard.
  if (masterPrepared(s)) parts.push({ label: 'Prepared by your master', value: MASTER_PREPARE_CHANCE });
  const guard = guardingYou(s);
  if (guard) parts.push({ label: `${guard} stands guard`, value: GUARD_CHANCE });
  if (s.player.friendGuard) parts.push({ label: `${s.player.friendGuard} keeps watch, a friend online`, value: FRIEND_GUARD_CHANCE });
  // A friend's favour called in for this breakthrough (roadmap stage 60, systems/natures.ts).
  const helper = favourHelper(s);
  if (helper) parts.push({ label: `${helper} came to help`, value: FAVOUR_HELP_CHANCE });

  const requirements: BreakthroughPreview['requirements'] = [{ label: 'Base fully stabilized at the peak', met: isAtBottleneck(s) }];
  if (target.daoRequirement) {
    // The Dao nearest the level asked for is the one to take there.
    const nearest = (Object.keys(s.daos) as DaoId[]).filter((id) => DAOS[id]).sort((a, b) => s.daos[b].level - s.daos[a].level)[0];
    requirements.push({ label: `Any Dao at insight level ${target.daoRequirement}`, met: highestDaoLevel(s) >= target.daoRequirement, go: 'dao', focus: nearest ? `dao:${nearest}` : undefined });
  }
  // The immortal realms ask for your own Dao as well (the owner's design), a level more each realm.
  const own = ownDaoRequirement(target.index);
  if (own > 0) {
    const u = s.uniqueDao;
    requirements.push({
      label: `${u.id ? `Your own Dao at level ${own} (yours: ${u.level})` : `Your own Dao at level ${own} (make it on the Dao page from two Daos at Unity)`}, or ${unityInPlaceOfOwn(own)} Daos at Unity (yours: ${unityDaoCount(s)})`,
      met: ownDaoGateMet(s, own),
      go: 'dao',
    });
  }

  // An immortal's breakthrough asks for a fight as well as a full base (O_foR_LiL_olD: immortals only
  // waited for bars): one of your own realm's lords beaten, in this life.
  const lords = lordsAsked(s);
  if (lords.length) {
    // Past lives' kills do not count (kill counts are kept for life; this record is not).
    const beaten = lordBeatenThisLife(s);
    const named = lords.map((m) => m.name);
    // Or acknowledged without a blow, by a gift of your crafts or a word on your behalf (roadmap
    // stage 46, systems/lordNod.ts). The fight stays the quickest way.
    const nod = lordNod(s);
    const how = nod?.by === 'gift' ? ' (acknowledged for your gift)' : nod?.by === 'word' ? (nod.daysLeft > 0 ? ` (a word on your behalf, answered in ${nod.daysLeft} days)` : ' (acknowledged on a word for you)') : '';
    requirements.push({
      label: `Defeat a lord of your realm: ${named.length > 1 ? `${named.slice(0, -1).join(', ')} or ${named[named.length - 1]}` : named[0]}, or win one's acknowledgement${how}`,
      met: beaten || lordNodMet(s),
      ...(() => {
        const region = REGIONS.find((r) => r.monsters.includes(lords[0].id));
        return region ? { go: `combat:${region.id}`, focus: `beast:${lords[0].id}` } : {};
      })(),
    });
  }

  // A core you chose to steady before forming it (roadmap stage 59, systems/quietRealms.ts) holds the try until it is done.
  const steady = coreSteadyNow(s);
  if (steady) requirements.push({ label: `Core steadied for ${steady.hours} ${steady.hours === 1 ? 'hour' : 'hours'} (${Math.floor(steady.sec / 60)} of ${steady.need / 60} minutes)`, met: steady.done });

  // A route under way on the Qi road holds its next breakthrough (roadmap stage 64, systems/routes.ts).
  const route = roadHeld(s, 'qi');
  if (route) requirements.push({ label: heldText(route), met: false, go: 'legacy' });

  // Past Dao Ancestor, the road runs through the universe you forge there (data/universe.ts).
  const epochs = epochsToEnter(target.index);
  if (epochs > 0) {
    const have = s.legacy.universe.epoch;
    requirements.push({ label: `${epochs} ${epochs === 1 ? 'epoch' : 'epochs'} of your universe forged (yours: ${have})`, met: have >= epochs, go: 'universe' });
  }

  const raw = parts.reduce((sum, x) => sum + x.value, 0);
  const cap = target.breakthroughChance >= 1 ? 1 : 0.95;
  const chance = Math.max(0.01, Math.min(cap, raw));
  // Measured against the chance without them, so a try held at the ceiling is not over-counted.
  return { chance, raw, cap, steadied: chance - Math.max(0.01, Math.min(cap, raw - steadied - second)), parts, requirements };
}

/** What the deed at the peak adds to the three graded breakthroughs (roadmap stage 59): to the foundation's quality, and to a core's or a soul's score. */
export const DEED_FOUNDATION_Q = 0.1;
export const DEED_GRADE_SCORE = 8;

/** `fine`: the deed and the scene, in deeds (systems/peak.ts, fineness). */
export function foundationGradeFor(chanceValue: number, luck: number, purity: number, flaws: number, fine = 0): string {
  const q = chanceValue * 0.5 + luck * 0.25 + (purity / 100) * 0.25 - flaws * 0.05 + fine * DEED_FOUNDATION_Q;
  if (q < 0.3) return 'cracked';
  if (q < 0.45) return 'flawed';
  if (q < 0.65) return 'standard';
  if (q < 0.85) return 'perfect';
  return 'heavenly';
}

export function coreScore(state: GameState, chanceValue: number, luck: number): number {
  const foundation = FOUNDATION_GRADES.find((f) => f.id === state.player.foundationGrade)?.score ?? 5;
  const c = state.circulation;
  return c.purity * 0.5 + foundation + luck * 15 + (chanceValue - 0.2) * 20 - c.flaws * 6 + fineness(state) * DEED_GRADE_SCORE + coreSteadyScore(state);
}

export function soulScore(state: GameState, luck: number): number {
  const coreIndex = CORE_GRADES.findIndex((g) => g.id === state.player.coreGrade);
  const coreScoreValue = coreIndex < 0 ? 10 : (CORE_GRADES.length - 1 - coreIndex) * 4.4;
  const c = state.circulation;
  return coreScoreValue + state.player.daoHeart * 0.3 + c.purity * 0.2 + luck * 10 - c.flaws * 5 + fineness(state) * DEED_GRADE_SCORE;
}

/**
 * The grade the coming breakthrough would give, with an ordinary roll of luck and with the best
 * one, and what it stands on now: for the three graded breakthroughs (Foundation, Golden Core,
 * Nascent Soul). Players asked how to get a Divine Nascent Soul; the grade was decided in the
 * moment with nothing on the page saying what it would be or what moves it.
 */
export function gradeOutlook(state: GameState, chance: number, steadied = 0, luckStat = 50): { what: string; worst: string; likely: string; best: string; standsOn: string[] } | null {
  const target = REALMS[state.player.realm + 1];
  if (!target) return null;
  // The roll the grade turns on is your luck's own (systems/luck.ts, luckyRoll): its middle is what
  // is likely, nothing at all the worst it can be, everything the best. Showing only the likely and
  // the best read as a promise (DavidWWolf, at 90 luck, was shown a Heavenly Foundation as likely
  // and best alike, and rolled under it): the worst is shown too, so the page never promises.
  const mid = luckyMedian(luckStat);
  const three = (name: (roll: number) => string) => ({ worst: name(0), likely: name(mid), best: name(1) });
  const c = state.circulation;
  const purity = `Qi purity ${Math.round(c.purity)}`;
  const flaws = c.flaws ? `${c.flaws} ${c.flaws === 1 ? 'flaw' : 'flaws'} in your base` : 'no flaws in your base';
  const deed = currentDeed(state);
  const deedLine = deed ? [deed.done ? `the deed at the peak done (${deed.name})` : `the deed at the peak not yet done (${deed.name})`] : [];
  if (target.id === 'foundation') {
    // As at the breakthrough itself (enterRealm): earlier failed tries do not build a better foundation.
    const own = chance - steadied;
    const name = (luck: number) => FOUNDATION_GRADES.find((g) => g.id === foundationGradeFor(own, luck, c.purity, c.flaws, fineness(state)))?.name ?? 'Foundation';
    const odds = steadied > 0 ? `breakthrough chance ${Math.round(own * 100)}% before your earlier attempts` : `breakthrough chance ${Math.round(own * 100)}%`;
    return { what: 'Foundation', ...three(name), standsOn: [odds, purity, flaws, ...deedLine] };
  }
  if (target.id === 'coreFormation') {
    const name = (luck: number) => gradeForScore(CORE_GRADES, coreScore(state, chance, luck)).name;
    const foundation = FOUNDATION_GRADES.find((f) => f.id === state.player.foundationGrade)?.name ?? 'your Foundation';
    return { what: 'Golden Core', ...three(name), standsOn: [purity, foundation, `breakthrough chance ${Math.round(chance * 100)}%`, flaws, ...deedLine] };
  }
  if (target.id === 'nascentSoul') {
    const name = (luck: number) => gradeForScore(SOUL_STRENGTHS, soulScore(state, luck)).name;
    const core = CORE_GRADES.find((g) => g.id === state.player.coreGrade)?.name ?? 'your Golden Core';
    return { what: 'Nascent Soul', ...three(name), standsOn: [core, `Dao Heart ${Math.round(state.player.daoHeart)}`, purity, flaws, ...deedLine] };
  }
  return null;
}

export interface BreakthroughOutcome {
  /** Qi given back by The Wall Remembers on a failure. */
  refunded?: number;
  success: boolean;
  chance: number;
  tribulation: TribulationReport | null;
  /** The tribulation is to be faced in person: the storm has gathered and waits in the walk. */
  storm?: boolean;
}

/** How many attempts the Cultivation page's record keeps. */
export const BREAKTHROUGH_LOG_KEEP = 12;

function recordAttempt(s: GameState, outcome: BreakthroughRecord['outcome'], chance: number, grade?: string): void {
  const p = s.player;
  // The scene was played for this try, whatever came of it (release 2), and those at your side were there for it (release 4).
  p.scene = null;
  p.masterPrepared = null;
  p.guardOwed = null;
  p.friendGuard = null;
  // A friend's help called in by a favour (roadmap stage 60) is spent on this try, too.
  if (s.natures) s.natures.armed = null;
  p.breakthroughLog = [...(p.breakthroughLog ?? []), { realm: p.realm + 1, chance, outcome, age: Math.floor(p.ageYears), ...(grade ? { grade } : {}) }].slice(
    -BREAKTHROUGH_LOG_KEEP,
  );
}

/** `steadied` is what earlier failed tries added to the chance (BreakthroughPreview.steadied). */
function enterRealm(g: GameContext, successChance: number, steadied = 0): void {
  const s = g.state;
  const p = s.player;
  const c = s.circulation;
  const target = REALMS[p.realm + 1];
  // A failure got past is behind you: struck out later, it gave the old realm's full bar to the new one.
  s.beyond.lastFailure = null;
  const luck = luckyRoll(s.rng, effectiveLuck(s, g.mods()));
  const before = headlineFigures(s, g.mods());

  if (target.id === 'foundation') {
    // Failing at the wall steadies the next try; it does not build a better foundation.
    p.foundationGrade = foundationGradeFor(successChance - steadied, luck, c.purity, c.flaws, fineness(s));
    const grade = FOUNDATION_GRADES.find((x) => x.id === p.foundationGrade)!;
    g.log(`You have established ${an(grade.name)}.`, grade.cultivationPct < 0 ? 'warning' : 'success');
  } else if (target.id === 'coreFormation') {
    const grade = gradeForScore(CORE_GRADES, coreScore(s, successChance, luck));
    p.coreGrade = grade.id;
    g.log(`Your foundation condenses into ${an(grade.name)}.`, grade.minScore >= 49 ? 'success' : 'warning');
  } else if (target.id === 'nascentSoul') {
    const grade = gradeForScore(SOUL_STRENGTHS, soulScore(s, luck));
    p.soulStrength = grade.id;
    g.log(`A ${grade.name} opens its eyes within your dantian.`, grade.minScore >= 40 ? 'success' : 'warning');
  }

  // Every later breakthrough is graded by the short list the panel shows (systems/peak.ts, roadmap stage 59).
  const plain = plainGraded(target.index) ? gradeNow(s) : null;
  p.realmGrade = plain;
  // Pushed past the goal at this peak (release 2): each push a little more of the new realm's base stats.
  const pushed = pushNow(s).level;
  p.realmPush = pushed;
  p.push = null;
  // Reached the step past the peak (release 3): the tenth level or Great Perfection, carried in.
  p.realmPerfect = perfectionReached(s) ? perfectionKind(p.realm) : null;
  p.perfection = null;
  if (pushed > 0) g.log(`Pressed ${pushed} ${pushed === 1 ? 'step' : 'steps'} past the goal: ${target.name}'s base stats are ${pushed * PUSH_PCT}% higher for you.`, 'success');
  if (plain) {
    const grade = BREAKTHROUGH_GRADES.find((x) => x.id === plain)!;
    g.log(
      grade.statPct > 0 ? `A ${grade.name} breakthrough: ${target.name}'s base stats are ${grade.statPct}% higher for you.` : `An ${grade.name} breakthrough. The panel lists what a finer one asks.`,
      grade.id === 'heavenly' ? 'realm' : grade.statPct > 0 ? 'success' : 'info',
    );
    if (plain === 'heavenly') addStat(s, 'heavenlyBreakthroughs');
  }

  // The mind is asked whether it deserves what the body is about to take (docs/SPEC.md (M13) §4).
  runTrial(g, p.realm + 1);
  recordAttempt(
    s,
    'success',
    successChance,
    target.id === 'foundation'
      ? FOUNDATION_GRADES.find((x) => x.id === p.foundationGrade)?.name
      : target.id === 'coreFormation'
        ? CORE_GRADES.find((x) => x.id === p.coreGrade)?.name
        : target.id === 'nascentSoul'
          ? SOUL_STRENGTHS.find((x) => x.id === p.soulStrength)?.name
          : (gradeName(plain) ?? undefined),
  );

  noteGrades(s);
  ironAfterBreakthrough(s);
  // Through with the deed the peak asked done (achievement A Worthy Deed).
  if (currentDeed(s)?.done) addStat(s, 'deedBreakthroughs');
  p.realm++;
  noteWeekRealm(s, p.realm, p.realm - 1, wallClock());
  p.stage = 0;
  // A new realm eases the price of burning life by half (hentaiko, 2026-12-05); the years burned stay gone.
  easeBurnPrice(s);
  // A body asleep in the blood may wake at a tribulation survived or a major breakthrough (stage 54).
  if (target.tribulation) stirSleepingBody(g, 'tribulation');
  else if (target.id === 'foundation' || target.id === 'coreFormation' || target.id === 'nascentSoul') stirSleepingBody(g, 'breakthrough');
  const woke = awakenDaos(s);
  wakeKeptBody(g);
  if (woke > 0) g.log(`What past lives understood wakes in you: ${woke} ${woke === 1 ? 'Dao rises' : 'Daos rise'}.`, 'success');
  p.cultivation = 0;
  // Overflowing Dantian: the bank comes back into the new realm, short of filling its first stage.
  const banked = impNow(s).bank ?? 0;
  if (banked > 0) {
    p.cultivation = Math.min(banked, stageRequirement(p.realm, 0) * 0.99);
    impOf(s).bank = 0;
    g.log(`🌊 Overflowing Dantian: the Qi your full dantian held back flows into ${target.name} (${amount(p.cultivation)}).`, 'success');
  }
  p.daoHeart = Math.min(100, p.daoHeart + 3);
  c.phase = 'settle';
  c.stability = 0;
  c.flaws = 0;
  c.purity = 50;
  c.turbulence = 0;
  s.buffs = s.buffs.filter((b) => b.id !== UNSETTLED_BUFF_ID);
  s.buffs.push({
    id: UNSETTLED_BUFF_ID, name: 'Unsettled Realm', kind: 'state', remainingSec: PERMANENT_SEC,
    modifiers: [{ key: 'cultivationPct', value: -40 }, { key: 'attackPct', value: -15 }, { key: 'maxHpPct', value: -15 }],
  });
  g.log(`Heaven and earth tremble, you break through to ${realmTitle(target.index)}! Settle your new realm through meditation.`, 'realm');
  // Say what the realm brings that is not a new page, so it is not taken for an empty one.
  const brings = realmBrings(target.index);
  if (brings) g.log(`${target.name} opens to you: ${brings}.`, 'realm');
  witness(g, 'ambition', `Broke through to ${target.name}`);
  // A new rank opens the arts that belong to it, on every path you have walked.
  learnAllReachedArts(g);
  // A new realm is heaven's law met once more: the Dao of Heaven, once it is open to you.
  feedDaos(g, ['heaven'], 500 * (1 + p.realm));
  g.invalidate();
  const stats = playerStats(s, g.mods());
  p.hp = stats.maxHp;
  p.qi = stats.maxQi;
  addStat(s, 'breakthroughs');
  p.lastRealmChange = { realm: p.realm, age: Math.floor(p.ageYears), before, after: headlineFigures(s, g.mods()) };
}

/** Attack, vitality and the qi a second brings, for the "what your last breakthrough changed" line. */
export interface HeadlineFigures {
  attack: number;
  maxHp: number;
  qiPerSec: number;
}

function headlineFigures(s: GameState, mods: ModifierTotals): HeadlineFigures {
  const stats = playerStats(s, mods);
  return { attack: stats.attack, maxHp: stats.maxHp, qiPerSec: cultivationTotal(s, mods) };
}

/** The last realm breakthrough, saved with the cultivator (player.lastRealmChange): both sides are worked out at the moment it happens, so later gear or buffs do not move them. */

export function lastBreakthroughChange(state: GameState): { realm: number; before: HeadlineFigures; after: HeadlineFigures } | null {
  const last = state.player.lastRealmChange;
  if (!last || last.realm !== state.player.realm) return null;
  const rec = (state.player.breakthroughLog ?? []).findLast((r) => r.outcome === 'success');
  if (!rec || rec.realm !== last.realm || rec.age !== last.age) return null;
  return last;
}

/**
 * Tear a flawed path down (roadmap stage 54): once a life, back to the start of your realm with every
 * foundation flaw gone, and the injuries of the last failure with them. The cultivation of the realm is
 * lost; the record of your tries, which steadies the next, is kept.
 */
export function tearDownBlocker(state: GameState): string | null {
  if (state.player.toreDown) return 'Your path has been torn down once this life';
  if (state.circulation.flaws <= 0) return 'Your base has no flaws to tear out';
  return null;
}

export function tearDownPath(g: GameContext): boolean {
  const s = g.state;
  if (tearDownBlocker(s)) return false;
  const p = s.player;
  const c = s.circulation;
  const flaws = c.flaws;
  p.toreDown = true;
  p.stage = 0;
  p.cultivation = 0;
  c.flaws = 0;
  c.stability = 0;
  c.turbulence = 0;
  c.phase = 'accumulate';
  s.buffs = s.buffs.filter((b) => b.id !== 'meridianInjury' && b.id !== 'qiDeviation');
  addStat(s, 'pathsTornDown');
  g.log(`You tear your path down to its first stage and rebuild it clean: ${flaws === 1 ? 'the flaw is' : `all ${flaws} flaws are`} gone.`, 'warning');
  g.invalidate();
  return true;
}

/**
 * The most a failed breakthrough takes, in hours of your own meditation (the December 2026 audit).
 * It took 20 to 50% of the Qi held with no ceiling: half an hour early on, but 32 hours at Spirit
 * Severing and weeks later, for the commonest failure in the game. A little under a lost storm's
 * ceiling (systems/tribulation.ts, setbackCapHours), so the storm stays the worse of the two.
 */
export const BREAK_SETBACK_BASE_HOURS = 6;
export const BREAK_SETBACK_HOURS_PER_REALM = 0.4;
export function breakSetbackCapHours(targetRealm: number): number {
  return Math.round((BREAK_SETBACK_BASE_HOURS + BREAK_SETBACK_HOURS_PER_REALM * targetRealm) * 10) / 10;
}

/** Returns the Qi The Wall Remembers gave back (systems/carryRecords.ts), usually none. */
export function failBreakthrough(g: GameContext): number {
  const s = g.state;
  const p = s.player;
  const c = s.circulation;
  noteFailure(s, 'breakthrough');
  // A steady soul keeps hold of more (data/soul.ts, soulKeepsPct).
  const perSec = meditationRate(s, g.mods()).perSec;
  const ceiling = perSec > 0 ? perSec * breakSetbackCapHours(p.realm + 1) * 3600 : Infinity;
  // The Dream Butterfly: a failed breakthrough is half a dream (data/bodyRoad.ts).
  const dream = (bloodHeld(s, 'dreamButterfly') ? BLOODLINE_NUMBERS.dreamKeep : 0) + (bloodAwake(s, 'dreamButterfly') ? BLOODLINE_NUMBERS.dreamKeepAwake : 0);
  const lost = Math.min(p.cultivation * randRange(s.rng, 0.2, 0.5), ceiling) * (1 - soulKeepsPct(s.soul.rank, s.soul.stage) / 100) * (1 - dream);
  // A Harmony manual held whole keeps its elements turning through the collapse.
  const harmony = harmonyHeld(p.root, p.manual);
  const taken = harmony ? lost * (1 - HARMONY_KEEP) : lost;
  // The Wall Remembers gives back from what is actually taken.
  const refunded = wallRefund(s, p.realm + 1, taken);
  p.cultivation -= taken - refunded;
  c.phase = 'accumulate';
  c.stability = 0;
  s.buffs = s.buffs.filter((b) => b.id !== 'meridianInjury');
  s.buffs.push({ id: 'meridianInjury', name: 'Meridian Injury', kind: 'injury', modifiers: [{ key: 'cultivationPct', value: -50 }], remainingSec: scarSec(s, 'meridianInjury', BREAKTHROUGH_INJURY_SEC * (p.physique === HAIRLINE_JADE_ID ? HAIRLINE_INJURY_MULT : 1)) });
  g.log('The breakthrough fails! Your meridians tear and your base collapses, rebuild and stabilize it.', 'danger');
  if (harmony && lost > 0) g.log(`The elements of the ${MANUALS[p.manual].name} keep turning: ${Math.round(HARMONY_KEEP * 100)}% less of your Qi is lost.`, 'success');
  if (refunded > 0) g.log(`🧱 The Wall Remembers: you have stood against it before, and ${amount(refunded)} of the Qi lost comes back to you.`, 'success');

  // Still Water.
  const deviation = (0.1 * (1 - p.daoHeart / 100) + p.toxicity / 200 + c.turbulence / 400) * (atUnity(s, 'yin') ? 0.5 : 1);
  if (nextFloat(s.rng) < deviation) {
    s.buffs = s.buffs.filter((b) => b.id !== 'qiDeviation');
    s.buffs.push({
      id: 'qiDeviation', name: 'Qi Deviation', kind: 'injury', remainingSec: scarSec(s, 'qiDeviation', 1800),
      modifiers: [{ key: 'cultivationPct', value: -30 }, { key: 'attackPct', value: -20 }],
    });
    p.daoHeart = Math.max(0, p.daoHeart - 3);
    p.deviations++;
    g.log('Your qi runs wild. Qi Deviation! Your Dao Heart wavers.', 'danger');
  }
  g.invalidate();
  addStat(s, 'breakthroughFailures');
  return refunded;
}

/** Why the next tribulation cannot be faced in person right now, or null if it can. */
export function inPersonBlocker(state: GameState): string | null {
  if (state.storm) return 'A storm is already overhead.';
  if (!REALMS[state.player.realm + 1]?.tribulation) return 'There is no tribulation at this breakthrough.';
  if (state.map.travellingTo) return 'You are on the road. Heaven can wait until you arrive somewhere.';
  const layer = mapLayerOf(state.map.regionId);
  if (layer !== 'mortal') return `Nobody walks ${MAP_LAYER_NAME[layer]} yet, so the storm cannot be met in person here.`;
  return null;
}

/**
 * `inPerson`: true to meet the tribulation in the walk, 'hand' to meet it by hand on the Cultivation
 * page (the roadmap's tribulation by hand, for anyone who does not walk), which any place allows.
 */
export function attemptBreakthrough(g: GameContext, pillIds: string[], inPerson: boolean | 'hand' = false): BreakthroughOutcome | null {
  const s = g.state;
  // One storm at a time: a second breakthrough under the first entered two realms for one
  // realm's cultivation (security audit, 2026-12-22). The page hides the button; this is the rule.
  if (s.storm || !nextRealmAvailable(s)) return null;
  const preview = breakthroughChance(g, pillIds);
  if (preview.requirements.some((r) => !r.met)) return null;
  // The Spare Pill: what the roll would have needed without any pill.
  const taken = pillsTaken(s, pillIds);
  const unassisted = taken.length ? breakthroughChance(g, []).chance : 0;
  spendDawn(s);

  for (const id of taken) {
    const free = familiarDose(s, id);
    if (removeItem(s, id, 1)) {
      if (free) noteFamiliarDose(s, id);
      else s.player.toxicity += (ITEMS[id].pill?.toxicity ?? 0) * (1 - abilityValue(s, 'medicine') / 100) * seasonToxicityMult(s);
    }
  }
  addStat(s, 'breakthroughAttempts');

  // The Mistress of the Falling Star names the hour: this attempt cannot fail (systems/favours.ts).
  const certain = spendFavour(g, 'fallingStarMistress', 'the hour was named, and it held.');
  const roll = certain ? 1 : nextFloat(s.rng);
  if (!certain && roll >= preview.chance && !furnaceSecondRoll(g, preview.chance)) {
    recordAttempt(s, 'failed', preview.chance);
    const refunded = failBreakthrough(g);
    return { success: false, chance: preview.chance, tribulation: null, ...(refunded > 0 && { refunded }) };
  }
  if (!certain) keepSparePill(g, roll, unassisted, taken);
  // A Rival Worth Keeping: the realm's first breakthrough brings your rival round to spar.
  spar(g);

  const target = REALMS[s.player.realm + 1];
  if (target.tribulation && ((inPerson === true && !inPersonBlocker(s)) || (inPerson === 'hand' && !s.storm))) {
    beginStorm(g, s.player.realm + 1, preview.chance, inPerson === 'hand');
    return { success: true, chance: preview.chance, tribulation: null, storm: true };
  }
  if (target.tribulation) {
    const report = runTribulation(g, s.player.realm + 1);
    if (!report.success) {
      recordAttempt(s, 'tribulation', preview.chance);
      return { success: false, chance: preview.chance, tribulation: report };
    }
    enterRealm(g, preview.chance, preview.steadied);
    return { success: true, chance: preview.chance, tribulation: report };
  }

  enterRealm(g, preview.chance, preview.steadied);
  return { success: true, chance: preview.chance, tribulation: null };
}

/** Heart of the Furnace's second roll: armed, once a realm, with a full Overflowing Dantian bank to burn. */
export function furnaceBlocker(state: GameState): string | null {
  if (!owns(state, 'heartOfFurnace')) return 'Engrave Heart of the Furnace on the Imprint Tree.';
  if (impNow(state).furnace?.includes(state.player.realm)) return 'The furnace has burned once in this realm.';
  if (!owns(state, 'deepDantian')) return 'It burns an Overflowing Dantian bank: engrave Deep Dantian.';
  if (!bankFull(state)) return 'Your Overflowing Dantian bank is not yet full.';
  return null;
}

/** Keep the Overflowing Dantian bank rather than let Heart of the Furnace burn it (kept from life to life). */
export function keepBank(g: GameContext, keep: boolean): boolean {
  if (!owns(g.state, 'heartOfFurnace')) return false;
  const p = ((g.state.legacy.marks ??= {}).prefs ??= {});
  if (keep) p.keepBank = true;
  else delete p.keepBank;
  g.invalidate();
  return true;
}

/** A failed roll, armed: the bank burns for a second roll; true when the second roll holds. */
function furnaceSecondRoll(g: GameContext, chance: number): boolean {
  const s = g.state;
  // Heart of the Furnace (Imprint Tree): by itself, unless you keep the bank (Cultivation page).
  if (prefsNow(s).keepBank || furnaceBlocker(s)) return false;
  const imp = impOf(s);
  delete imp.furnaceArmed;
  imp.furnace = onceIn(imp.furnace, s.player.realm);
  imp.bank = 0;
  const held = nextFloat(s.rng) < chance;
  g.log(held ? '🔆 Heart of the Furnace: the banked Qi burns, and the second roll holds.' : '🔆 Heart of the Furnace: the banked Qi burns for a second roll, and it fails too.', held ? 'success' : 'warning');
  return held;
}

/** Closes a storm once it has a report: into the new realm if you came through it. */
function settleStorm(g: GameContext, strike: StormStrike | null): StormStrike | null {
  const s = g.state;
  if (!strike?.report || !s.storm) return strike;
  const chance = s.storm.chance;
  s.storm = null;
  if (strike.report.success) enterRealm(g, chance);
  else recordAttempt(s, 'tribulation', chance);
  return strike;
}

/** The next bolt of a storm faced in person (Roadmap stage 2): a graze if you stepped out from under it. */
export function stormBolt(g: GameContext, graze: boolean, at: { x: number; z: number } | null = null): StormStrike | null {
  const strike = strikeStorm(g, graze, at, g.state.legacy.seasonal ? SEASON_HAND : undefined);
  if (strike?.report) strike.report.inPersonBolts = strike.report.bolts.length;
  return settleStorm(g, strike);
}

/** The rest of a storm, struck in full: walked away from, or waiting when the game opens. */
export function finishStorm(g: GameContext): StormStrike | null {
  const seen = g.state.storm?.bolt ?? 0;
  const strike = stormUnattended(g);
  if (strike?.report) strike.report.inPersonBolts = seen;
  return settleStorm(g, strike);
}
