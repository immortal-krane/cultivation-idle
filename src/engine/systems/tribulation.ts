import { chaosActive, onStormStood } from './namedRoots';
import { CHAOS_STORM_MULT } from '../../data/namedRoots';
import { meditationRate } from './cultivation';
import { seasonToxicityMult, weatherTribulationPct } from './weather';
import { defiantBreakthrough } from './jealousy';
import { ILLUSION_RESOLVE_PER_ANSWER, soulKeepsPct } from '../../data/soul';
import { focusHeld } from './soul';
import { defyFactor, defying, heavenDefied } from './beyond';
import { abilityValue, atUnity } from './daoAbilities';
import { noteFailure } from './beyondPath';
import { awakenInnate, currentRank } from './ascent';
import { HEAVEN_RANK } from '../../data/physiqueRanks';
import { ITEMS } from '../../data/items';
import { awakeningChance, ROOT_AWAKENINGS } from '../../data/physiques';
import { PHYSIQUES } from '../../data/roots';
import { REALMS } from '../../data/realms';
import { ROOT_GRADES } from '../../data/roots';
import { masteredElements } from './character';
import { chance, nextFloat, type RngState } from '../rng';
import { addStat, type GameContext, type GameState, type ModifierTotals, type StormState, type TreasureInstance } from '../state';
import { pillEfficacy, playerStats } from '../stats';
import { PERMANENT_SEC } from './circulation';
import { damageReduction } from './combat';
import { onPartnerTribulation, partnerDef, tribulationAbsorb } from './companions';
import { feedDaos, gainInsight } from './dao';
import { impNow, impOf, owns } from './imprints';
import { ASHES_MULT, ROD_MORE } from '../../data/imprints';
import { healAmount as itemHealAmount, itemCount, removeItem } from './inventory';
import { karmaHeartDemonBonus } from './karma';
import { spendPearl, stormInscribed, stormPearlReady, takeInscription } from './races';
import { RACE_NUMBERS } from '../../data/races';
import { DEMON_STEP, disfavourDemon, disfavourPowerMult, disfavourSteps, heavenFavour, overcomeDisfavour, stepBolts } from './disfavour';
import { effectiveLuck, luckyRoll } from './luck';
import { favourWaiting, HERMIT_CUT, MONK_SAVE_BELOW, spendFavour } from './favours';
import { attunedTreasures, findTreasure, treasureDef } from './treasures';
import { COURT_STEPS, courtStep } from './peak';
import { sinHardening } from './karmaRings';
import { markStormStood } from './lifeMarks';

export const TALISMAN_ID = 'lightning_warding_talisman';
export const TALISMAN_ABSORB = 0.4;
export const BODY_PATH_ABSORB = 0.15;
export const BOLT_REGEN_PCT = 3;
export const BOLT_GROWTH = 0.22;
export const MAX_RESIST = 0.75;
/**
 * Resistance is counted in two parts (the December 2026 audit: a cultivator with enough of it built in
 * never had to prepare again, and two pills alone reached the cap for anyone). What you are (gear,
 * Daos, bodies, the abode, a past life) counts up to MAX_LASTING_RESIST. What you bring for this storm
 * (pills, talismans, a life burned, the hour, the weather: anything that wears off) counts up to
 * MAX_WARD_RESIST. Together they reach MAX_RESIST, and neither reaches it alone.
 */
export const MAX_WARD_RESIST = 0.45;
/**
 * Lasting resistance counts whole up to LASTING_FULL, then a further LASTING_PER_DOUBLING each time
 * what you hold doubles, toward MAX_LASTING_RESIST that nobody quite reaches (hentaiko, 2026-12-03:
 * with a hard ceiling at 30%, every point past it was worth nothing, and gear and Daos hand out far
 * more than that without trying). 60% held counts 35%, 120% counts 40%, 240% counts 45%, 480% 50%.
 * Wards still close the rest: lasting alone never reaches MAX_RESIST.
 */
export const LASTING_FULL = 0.3;
export const LASTING_PER_DOUBLING = 0.05;
export const MAX_LASTING_RESIST = 0.55;

/** What a share of lasting resistance held counts for under heaven's eye. */
export function lastingCounts(held: number): number {
  if (held <= LASTING_FULL) return Math.max(0, held);
  return Math.min(MAX_LASTING_RESIST, LASTING_FULL + LASTING_PER_DOUBLING * Math.log2(held / LASTING_FULL));
}

export interface StormResist {
  /** Held from what you are, and from what you have brought, as shares before their ceilings. */
  lastingHeld: number;
  wardsHeld: number;
  /** What each counts for. */
  lasting: number;
  wards: number;
  total: number;
}

/** Tribulation resistance as heaven counts it: lasting and brought, each to its own ceiling. */
export function stormResist(state: GameState, mods: ModifierTotals): StormResist {
  let brought = weatherTribulationPct(state);
  // A lasting state that happens to be kept as an effect is not something brought for the storm.
  for (const b of state.buffs) if (b.remainingSec < PERMANENT_SEC) for (const m of b.modifiers) if (m.key === 'tribulationResistPct') brought += m.value;
  const wardsHeld = brought / 100;
  const lastingHeld = (mods.tribulationResistPct + weatherTribulationPct(state)) / 100 - wardsHeld;
  const lasting = lastingCounts(lastingHeld);
  const wards = Math.min(MAX_WARD_RESIST, wardsHeld);
  return { lastingHeld, wardsHeld, lasting, wards, total: Math.min(MAX_RESIST, lasting + wards) };
}
/**
 * Heaven measures the one who calls it (XjoeCZ: a strong cultivator's storm barely scratched them). A
 * body past what its realm's own gear gives (STORM_REFERENCE_HP × the realm's health) draws a storm
 * that grows with it, a little more slowly than it: health ×100 makes the bolts ×69 (STORM_GROWTH). A
 * stronger body still helps, but nobody stands in heaven's lightning on health alone; resistance,
 * talismans, healing and company are what get you through.
 *
 * It was 0.75 until December 2026. Each bolt also gives back 3% of your health, so at 0.75 a body
 * twenty-five times its realm's (a second life has that) sat through every storm in the game with
 * nothing brought (docs/audit/TRIBULATION_BEFORE.md). At 0.92 that body takes a quarter less than
 * realm gear does: worth about a ward, and no more.
 */
export const STORM_REFERENCE_HP = 3.5;
export const STORM_GROWTH = 0.92;
/**
 * How much stronger each realm's storm is than its bolts alone say. Measured 2026-11-09 (the balance
 * bot, realm gear, a talisman for every bolt, the realm's warding and resistance supplies): that
 * preparation cleared almost every tribulation every time, and players said so. These put it at
 * about 90% at Void Refinement falling to 70% at the last realm. Core Formation and Nascent Soul keep
 * their old storms and Spirit Severing is only a little harder, so a new player does not meet a wall.
 *
 * Set again 2026-12-03 with the two ceilings on resistance, the healing floor and the steeper measure
 * of a body (docs/TRIBULATION_REPORT.md; `TRIBULATION_SOLVE=1 npm run tribulations` works them out).
 * Each is placed so the realm-gear cultivator, sitting through it, clears:
 * - Core Formation and Nascent Soul: four times in ten on realm gear alone with no healing, as they
 *   were (the owner's answer, held in tribulation.test.ts). Healing pills or wards make them safe.
 * - Spirit Severing: 95% with a talisman a bolt and a Thunder-Warding Pill, never with no wards. This
 *   is the first storm that must be prepared for.
 * - Void Refinement to Great Ascension: nine in ten with every ward the realm can make.
 * - The immortal ranks: 85% with every ward. Past Dao Ancestor: 80%.
 * What closes the rest is what a cultivator builds or does: lasting resistance, a Dao companion, the
 * abode's array, or standing in the storm and stepping out from under the bolts.
 */
export const STORM_WEIGHT: Record<number, number> = {
  3: 1.08, 4: 1.07, 5: 3.0, 6: 1.78, 7: 1.43, 8: 0.84, 9: 0.95, 10: 1.07, 11: 0.82, 12: 1.13,
  13: 0.89, 14: 1.41, 15: 1.13, 16: 1.86, 17: 1.51, 18: 2.44, 19: 2.17, 20: 3.4, 21: 4.0, 22: 3.6,
  23: 7.6, 24: 6.7, 25: 5.9, 26: 9.3, 27: 15, 28: 13, 29: 15, 30: 18, 31: 16, 32: 25,
  33: 41, 34: 36, 35: 42, 36: 49, 37: 44, 38: 69, 39: 82, 40: 72, 41: 114,
};
export const REFINEMENT_HP_PCT = 0.5;
/** Between bolts there is only time to swallow a few pills (M7 balance pass: unlimited heals trivialised tribulations). */
export const TRIBULATION_MAX_HEALS = 3;
/**
 * Under heaven's eye a healing pill gives back at least this share of your vitality. Pills heal a set
 * amount, written for the body their realm's gear gives: past Great Ascension, and for any body built
 * beyond its realm, three of them gave back nothing worth counting (the December 2026 audit), so
 * healing was a line on the panel that did nothing.
 */
export const STORM_HEAL_FLOOR = 0.2;

/**
 * How angry heaven is, rolled once for the whole storm: every bolt is multiplied by it. Luck tilts it
 * toward the gentle end. It is what gives a tribulation odds at all: with only a small swing on each
 * bolt, thirty-odd bolts averaged it away and every tribulation was either certain or hopeless,
 * decided entirely by preparation a few points either side of a cliff (docs/SPEC.md, "Tribulations
 * with odds"). Now clearing the storm's expected strength is roughly a coin toss, clearing it by a
 * fifth or so is near certain, and falling a third short is near hopeless.
 */
export const WRATH_MIN = 0.6;
export const WRATH_MAX = 1.3;
/** What is left of the old per-bolt swing: flavour, not fate. */
export const BOLT_JITTER = 0.05;
/** The share of storms a "near certain" preparation clears (the breakthrough panel's advice). */
export const SURE_ODDS = 0.9;
/**
 * In person (Roadmap stage 2): stepping out of a bolt's mark makes it a graze, this much weaker.
 * Heaven's lightning finds you anyway; a storm dodged throughout is worth about a warding talisman
 * on every bolt, so skill helps and preparation still decides it.
 */
export const GRAZE = 0.4;
/** Once a storm, your Dao companion takes whole a bolt that would leave you below this share of your vitality. */
export const COMPANION_SAVE_BELOW = 0.25;
/**
 * Your Tribulation Warding Array, planted where you stand once a storm: bolts that find you inside it
 * are this much weaker. Dodging out of a mark can carry you out of it, so it asks you to dodge within it.
 */
export const ARRAY_CUT = 0.3;
export const ARRAY_RADIUS = 6;
export const ARRAY_DISC = 'disc_tribulationWarding';
/** A treasure raised against the sky takes this share of the next bolt; one of lightning takes it whole. */
export const TREASURE_TAKES = 0.5;

export interface BoltResult {
  index: number;
  damage: number;
  talisman: boolean;
  healed: number;
  hpAfter: number;
}

export interface TribulationReport {
  realmName: string;
  maxHp: number;
  startHp: number;
  bolts: BoltResult[];
  totalBolts: number;
  survivedLightning: boolean;
  heartDemon: { resolve: number; demon: number; passed: boolean } | null;
  success: boolean;
  /** Your Dao companion, if one stood beside you. */
  companion: { name: string; absorbPct: number } | null;
  /** Faced in person in the walk, not sat through. */
  inPerson?: boolean;
  /** How many of the bolts were met in person; any after that struck in full once you had gone. */
  inPersonBolts?: number;
  /** A lost storm: what ended it, and the one preparation that would most change the next (stormLesson). */
  lesson?: StormLesson;
}

/** What a lost storm teaches: what ended it, and one thing to change that the player can act on. */
export interface StormLesson {
  cause: string;
  change: string;
}

/** Everything a storm is worked out from: what you bring, and what heaven sends. */
export interface StormSetup {
  maxHp: number;
  hp: number;
  resist: number;
  mitigation: number;
  rootMult: number;
  bodyAbsorb: number;
  talismans: number;
  healId: string | null;
  healAmount: number;
  heals: number;
  healThresholdPct: number;
  luck: number;
  power: number;
  bolts: number;
  /** Share of each bolt your Dao companion takes. */
  companionAbsorb: number;
  /** A master's favour waiting for this storm (systems/favours.ts): the Hermit's sword on every bolt,
   * the Sky-Sealing Monk's one bolt, the One Who Came Back's gentlest storm, and company at the heart demon. */
  hermitCut: number;
  monkSave: boolean;
  gentle: boolean;
  heartCompany: boolean;
  /** Struck back at, by a Heavenly Transcendent (systems/beyond.ts). */
  defy: boolean;
  /** Steps of the heavens' disfavour (systems/disfavour.ts), and whether they call a heart demon here. */
  steps: number;
  forcedDemon: boolean;
  /** A Jiaoren's pearl (systems/races.ts): once the last warding talisman is spent, it takes half a talisman's share of one more bolt. */
  pearl?: boolean;
  /** A Paper Spirit's inscribed warding talisman: it takes a talisman's share of the first bolt, on top of any other. */
  paper?: boolean;
  /** Lightning Rod (Lightning Remembered): the storm's first warding talisman turns half as much again. */
  rod?: boolean;
  /** Ashes of the Storm: the retry after a storm lost to the lightning strikes softer. */
  ashes?: boolean;
}

/** A warding talisman's share of a bolt: the first of a storm turns more under Lightning Rod. */
export const talismanAbsorb = (first: boolean, rod: boolean | undefined) => TALISMAN_ABSORB * (first && rod ? 1 + ROD_MORE : 1);

/** How much stronger heaven makes this storm for a body of this much health, at the realm it is leaving. */
export function stormMeasure(maxHp: number, fromRealm: number): number {
  const reference = STORM_REFERENCE_HP * REALMS[fromRealm].stats.hp;
  return maxHp > reference ? Math.pow(maxHp / reference, STORM_GROWTH) : 1;
}

/**
 * The storm into `targetRealm` as heaven would send it unasked: the realm's own bolts, less what the
 * Dao of Heaven takes, and what heaven's disfavour adds. Not the courted extra, which only a storm won
 * refines you by (fair-play audit F1).
 */
export function plainStormBolts(g: GameContext, targetRealm: number): number {
  const s = g.state;
  const base = Math.round(Math.max(1, REALMS[targetRealm].tribulation!.bolts - abilityValue(s, 'heaven')));
  return base + stepBolts(base, disfavourSteps(s).length);
}

/**
 * Record a storm's bolts against this life's refinement toward `targetRealm`, and say how many are new
 * (fair-play audit F1, docs/LOOPHOLE-AUDIT-2026-12-07.md). A lost storm, to the lightning or to the
 * heart demon, refines only as far as the plain storm (`plain`); a won one, every bolt stood through,
 * a courted storm's extra bolts with them. Either way only bolts past the furthest already refined
 * count, so lost storms 8, 8 and 11 bolts deep refine 8, 0 and 3, and the win after them the rest.
 */
export function refineStorm(state: GameState, targetRealm: number, plain: number, survived: number, won: boolean): number {
  const reach = Math.max(0, won ? survived : Math.min(survived, plain));
  const before = stormRefined(state, targetRealm);
  if (reach <= before) return 0;
  state.player.stormCredit = { ...(state.player.stormCredit ?? {}), [targetRealm]: reach };
  return reach - before;
}

/** The bolts this life has already been refined by toward `targetRealm`. */
export function stormRefined(state: GameState, targetRealm: number): number {
  return state.player.stormCredit?.[targetRealm] ?? 0;
}

export function stormSetup(g: GameContext, targetRealm: number): StormSetup {
  const s = g.state;
  const mods = g.mods();
  const stats = playerStats(s, mods);
  const trib = REALMS[targetRealm].tribulation!;
  const realm = s.player.realm;
  const drPhys = damageReduction(stats.defense.physical, realm);
  const drQi = damageReduction(stats.defense.qi, realm);
  const healId = itemHealAmount(s.autoHeal.itemId) > 0 ? s.autoHeal.itemId : null;
  const healEach = healId ? itemHealAmount(healId) * (ITEMS[healId].pill ? pillEfficacy(s.player.toxicity, mods) : 1) : 0;
  const steps = disfavourSteps(s).length;
  const court = COURT_STEPS[s.player.realm + 1 === targetRealm ? courtStep(s) : 0];
  const baseBolts = Math.round(Math.max(1, trib.bolts - abilityValue(s, 'heaven')) * (1 + court.bolts));
  return {
    maxHp: stats.maxHp,
    // Never more than the body holds: vitality left over a ceiling that has since dropped would be
    // lost to rounding at the first bolt, and the storm would kill a cultivator it had not touched.
    hp: Math.min(stats.maxHp, Math.max(1, s.player.hp)),
    resist: stormResist(s, mods).total,
    mitigation: 0.5 * ((drPhys + drQi) / 2),
    // An awake Chaos Root is struck as any root is, not as a Pseudo Root (data/namedRoots.ts).
    rootMult: chaosActive(s) ? CHAOS_STORM_MULT : ROOT_GRADES[s.player.root.grade].tribulationMult,
    bodyAbsorb: s.player.activePath === 'quan' ? BODY_PATH_ABSORB : 0,
    talismans: itemCount(s, TALISMAN_ID),
    healId,
    healAmount: healId ? Math.max(healEach, stats.maxHp * STORM_HEAL_FLOOR) : 0,
    heals: healId ? Math.min(TRIBULATION_MAX_HEALS, itemCount(s, healId)) : 0,
    healThresholdPct: s.autoHeal.thresholdPct,
    luck: effectiveLuck(s, mods),
    power: trib.power * (STORM_WEIGHT[targetRealm] ?? 1) * stormMeasure(stats.maxHp, targetRealm - 1) * disfavourPowerMult(steps, heavenFavour(s), sinHardening(s)) * court.power,
    bolts: baseBolts + stepBolts(baseBolts, steps),
    companionAbsorb: tribulationAbsorb(s),
    hermitCut: favourWaiting(s, 'swordHermit') ? HERMIT_CUT : 0,
    monkSave: favourWaiting(s, 'skySealingMonk'),
    gentle: favourWaiting(s, 'theOneWhoReturned') || !!s.player.heavenAway,
    heartCompany: favourWaiting(s, 'wanderingMonk') || favourWaiting(s, 'theOneWhoReturned'),
    defy: defying(s),
    steps,
    forcedDemon: !trib.heartDemon && steps >= DEMON_STEP,
    pearl: stormPearlReady(s),
    paper: stormInscribed(s),
    rod: owns(s, 'tribulationMemory'),
    ashes: owns(s, 'ashesOfStorm') && impNow(s).ashesFor === targetRealm,
  };
}

/** A bolt's strength once everything you brought to meet it has taken its share, before talismans. */
function boltDamage(st: StormSetup, i: number, wrath: number): number {
  return (
    st.power * st.rootMult * (1 + BOLT_GROWTH * i) * wrath * (1 - st.resist) * (1 - st.mitigation) * (1 - st.bodyAbsorb) * (1 - st.companionAbsorb) * (1 - st.hermitCut) *
    (st.defy ? defyFactor(i) : 1) * (st.ashes ? ASHES_MULT : 1)
  );
}

/** Heaven's wrath for one storm, between WRATH_MIN and WRATH_MAX, lower with better luck. */
function rollWrath(rng: RngState, luck: number): number {
  return WRATH_MIN + (WRATH_MAX - WRATH_MIN) * (1 - luckyRoll(rng, luck));
}

/**
 * Pure lightning simulation. Returns the bolt log and how many consumables were used. With `wrath`
 * given, nothing is random: that is how `capacity` measures a preparation.
 */
export function simulateLightning(rng: RngState, st: StormSetup, wrath?: number) {
  let hp = st.hp;
  let talismans = st.talismans;
  let heals = st.heals;
  const bolts: BoltResult[] = [];
  const fixed = wrath !== undefined;
  const storm = fixed ? wrath : st.gentle ? WRATH_MIN : rollWrath(rng, st.luck);
  let monkUsed = false;
  let pearlUsed = false;
  for (let i = 0; i < st.bolts; i++) {
    const jitter = fixed ? 1 : 1 - BOLT_JITTER + 2 * BOLT_JITTER * nextFloat(rng);
    let damage = boltDamage(st, i, storm * jitter);
    const talisman = talismans > 0;
    if (talisman) {
      damage *= 1 - talismanAbsorb(talismans === st.talismans, st.rod);
      talismans--;
    }
    if (i === 0 && st.paper) damage *= 1 - TALISMAN_ABSORB;
    if (!talisman && st.pearl && !pearlUsed && st.talismans > 0) {
      // The pearl woven into the last talisman: once a storm, half its ward.
      damage *= 1 - TALISMAN_ABSORB * RACE_NUMBERS.pearlWard;
      pearlUsed = true;
    }
    // The Sky-Sealing Monk stands in the one bolt that would break you.
    if (st.monkSave && !monkUsed && hp - damage < st.maxHp * MONK_SAVE_BELOW) {
      damage = 0;
      monkUsed = true;
    }
    hp -= damage;
    let healed = 0;
    if (hp > 0 && i < st.bolts - 1) {
      healed += (st.maxHp * BOLT_REGEN_PCT) / 100;
      if (heals > 0 && hp + healed < (st.maxHp * st.healThresholdPct) / 100) {
        healed += st.healAmount;
        heals--;
      }
      healed = Math.min(healed, st.maxHp - hp);
      hp += healed;
    }
    bolts.push({ index: i, damage: Math.round(damage), talisman, healed: Math.round(healed), hpAfter: Math.max(0, Math.round(hp)) });
    if (hp <= 0) break;
  }
  return { bolts, survived: hp > 0, talismansUsed: st.talismans - talismans, healsUsed: st.heals - heals, monkUsed, pearlUsed, paperUsed: !!st.paper && bolts.length > 0 };
}

/**
 * The most qi deviations a heart demon feeds on. Every deviation in a life counted, four apiece and
 * never fading, so a long life met a demon nothing could answer: Rjeiv, at Dao Heart 100 with a
 * bond of 10, a ward and a Heaven-Grade pill, stood at 189 against 348. The last ten still count.
 */
export const DEVIATIONS_COUNTED = 10;
/** What luck can add to your resolve, and chance to the demon, at most. */
export const RESOLVE_LUCK = 20;
export const DEMON_CHANCE = 25;

/** How much each flaw in your base feeds a heart demon. */
export const FLAW_DEMON = 8;

/** What a heart demon is weighed on, before the dice: your resolve and its hunger, each in parts. */
export function heartDemonParts(state: GameState, resistMod: number): { resolve: { label: string; value: number }[]; demon: { label: string; value: number }[] } {
  const c = state.circulation;
  const p = state.player;
  const deviations = Math.min(DEVIATIONS_COUNTED, p.deviations);
  return {
    resolve: [
      { label: `Dao Heart ${Math.round(p.daoHeart)}`, value: p.daoHeart * 0.6 },
      { label: `Qi purity ${Math.round(c.purity)}`, value: c.purity * 0.2 },
      { label: 'Heart demon resistance', value: resistMod },
      // Recognize the Illusion (a Dao Soul Manual, the Soul Road): each trial of the self answered this life.
      { label: 'Recognize the Illusion', value: focusHeld(state, 'dao') ? Object.keys(state.soul?.answers ?? {}).length * ILLUSION_RESOLVE_PER_ANSWER : 0 },
    ].filter((x) => x.value > 0),
    demon: [
      { label: 'Its own hunger', value: 35 },
      { label: `Flaws in your base (${c.flaws})`, value: c.flaws * FLAW_DEMON },
      { label: `Qi deviations (${p.deviations}${p.deviations > DEVIATIONS_COUNTED ? `, the last ${DEVIATIONS_COUNTED} count` : ''})`, value: deviations * 4 },
      { label: 'Dark karma', value: karmaHeartDemonBonus(p.karma) },
      { label: 'The heavens’ disfavour', value: disfavourDemon(disfavourSteps(state).length) },
    ].filter((x) => x.value > 0),
  };
}

function heartDemonCheck(rng: RngState, state: GameState, luck: number, resistMod: number, company = false) {
  const parts = heartDemonParts(state, resistMod);
  const sum = (xs: { value: number }[]) => xs.reduce((n, x) => n + x.value, 0);
  const resolve = sum(parts.resolve) + luckyRoll(rng, luck) * RESOLVE_LUCK;
  const demon = sum(parts.demon) + nextFloat(rng) * DEMON_CHANCE;
  // Faced with a master beside you (a favour), it is answered whatever it says.
  return { resolve: Math.round(resolve), demon: Math.round(demon), passed: company || resolve >= demon };
}

/** The strongest storm (as a wrath multiplier) this preparation lives through, found by halving. */
function capacity(st: StormSetup): number {
  const rng = { seed: 1 };
  let lo = 0;
  let hi = 4;
  if (simulateLightning(rng, st, hi).survived) return hi;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (simulateLightning(rng, st, mid).survived) lo = mid;
    else hi = mid;
  }
  return lo;
}

export interface TribulationNeeds {
  bolts: number;
  talismans: number;
  /** Tribulation resistance that counts now, as a percentage: lasting and brought together. */
  resistNow: number;
  /** Its two parts as they count, and what you hold of each before its ceiling (stormResist). */
  lastingNow: number;
  wardsNow: number;
  lastingHeld: number;
  wardsHeld: number;
  /** True when the resistance still wanted can be made up by wards alone (pills, talismans, a life burned). */
  wardsCanReach: boolean;
  /**
   * About how much resistance would make the lightning near certain (SURE_ODDS of storms), in
   * steps of five; 0 if you already have enough, null if even the cap would not be enough alone.
   */
  resistForSure: number | null;
  /** The plain storm's bolts (no courted extra), and how many this life has already been refined by toward this realm. */
  plain: number;
  refined: number;
}

/**
 * What the breakthrough panel tells a cultivator about the lightning ahead. Damage scales with
 * (1 - resistance), so the resistance that would carry this preparation to a near-certain storm is
 * read straight off how far short it falls. Healing and talismans do not scale that simply, so the
 * answer is "about", which is how the panel words it.
 */
export function tribulationNeeds(g: GameContext, targetRealm: number): TribulationNeeds {
  const st = stormSetup(g, targetRealm);
  const sure = WRATH_MIN + SURE_ODDS * (WRATH_MAX - WRATH_MIN);
  const cap = capacity(st);
  const r = stormResist(g.state, g.mods());
  const pct = (n: number) => Math.round(n * 100);
  const out = { bolts: st.bolts, talismans: st.talismans, resistNow: pct(st.resist), lastingNow: pct(r.lasting), wardsNow: pct(r.wards), lastingHeld: pct(r.lastingHeld), wardsHeld: pct(r.wardsHeld), wardsCanReach: true, plain: plainStormBolts(g, targetRealm), refined: stormRefined(g.state, targetRealm) };
  if (cap >= sure) return { ...out, resistForSure: 0 };
  const wanted = 1 - ((1 - st.resist) * cap) / sure;
  if (wanted > MAX_RESIST) return { ...out, resistForSure: null };
  const wardsCanReach = wanted <= Math.min(MAX_RESIST, r.lasting + MAX_WARD_RESIST) + 1e-9;
  return { ...out, wardsCanReach, resistForSure: Math.min(MAX_RESIST * 100, Math.ceil((wanted * 100) / 5) * 5) };
}

/** Monte Carlo survival estimate. Uses a private RNG so previews never change the game's rolls. */
/** How many storms the survival estimate plays out. */
export const TRIBULATION_RUNS = 400;

export function estimateTribulation(g: GameContext, targetRealm: number, runs = TRIBULATION_RUNS): { lightning: number; overall: number } {
  const st = stormSetup(g, targetRealm);
  const rng = { seed: 0x5eed ^ (g.state.player.realm * 7919) };
  const trib = REALMS[targetRealm].tribulation!;
  let lightning = 0;
  let overall = 0;
  for (let i = 0; i < runs; i++) {
    const sim = simulateLightning(rng, st);
    if (!sim.survived) continue;
    lightning++;
    if ((!trib.heartDemon && !st.forcedDemon) || heartDemonCheck(rng, g.state, st.luck, g.mods().heartDemonResist, st.heartCompany).passed) overall++;
  }
  return { lightning: lightning / runs, overall: overall / runs };
}

export function runTribulation(g: GameContext, targetRealm: number): TribulationReport {
  const s = g.state;
  const p = s.player;
  const target = REALMS[targetRealm];
  const st = stormSetup(g, targetRealm);
  g.log(`Dark clouds gather. The Heavenly Lightning Tribulation of ${target.name} descends, ${st.bolts} bolts!`, 'realm');

  const sim = simulateLightning(s.rng, st);
  removeItem(s, TALISMAN_ID, sim.talismansUsed);
  if (sim.paperUsed && takeInscription(s, 'storm')) g.log('📜 The warding talisman inscribed on you meets the first bolt, and burns away.', 'info');
  if (sim.pearlUsed && spendPearl(s)) g.log('🫧 The pearl woven into your last warding talisman takes its share of one more bolt.', 'info');
  if (st.healId && sim.healsUsed > 0) {
    removeItem(s, st.healId, sim.healsUsed);
    p.toxicity += (ITEMS[st.healId].pill?.toxicity ?? 0) * sim.healsUsed * seasonToxicityMult(s);
  }
  if (sim.monkUsed) spendFavour(g, 'skySealingMonk', 'he stood in the bolt that would have broken you, and took it.');
  return conclude(g, targetRealm, st, sim.bolts, sim.survived);
}

/**
 * What a storm leaves behind, however it was met: the lightning refinement and insight of every bolt
 * stood through, a chance at an awakening, and then either the fall or the heart demon.
 */
function conclude(g: GameContext, targetRealm: number, st: StormSetup, bolts: BoltResult[], survived: boolean): TribulationReport {
  const s = g.state;
  const p = s.player;
  const target = REALMS[targetRealm];
  const sim = { bolts, survived };
  const survivedBolts = sim.survived ? sim.bolts.length : sim.bolts.length - 1;
  // Taken In (data/daoAbilities.ts): the Dao of Tribulation holds on to this storm until the next.
  s.daoPowers.stormBolts = Math.max(0, survivedBolts);
  g.invalidate();
  // What the bolts refine is settled once the storm's end is known: a trial won, or one lost to the
  // lightning or the heart demon (refineStorm).
  const refine = (won: boolean) => {
    const fresh = refineStorm(s, targetRealm, plainStormBolts(g, targetRealm), survivedBolts, won);
    if (fresh <= 0) return;
    p.lightningRefinement += fresh * (atUnity(s, 'heaven') ? 2 : 1);
    gainInsight(g, 'lightning', 40 * fresh * targetRealm);
    feedDaos(g, ['tribulation'], 40 * fresh * targetRealm);
    // Heaven's lightning is the classic moment a body changes into something else.
    tryRootAwakening(g, fresh);
    g.invalidate();
  };
  // Every bolt stood through counts toward the record over every life, refined by or not.
  addStat(s, 'boltsSurvived', survivedBolts);
  // A storm lived through with the wards brought to their full share (achievement Heaven Came Prepared).
  if (sim.survived && stormResist(s, g.mods()).wards >= MAX_WARD_RESIST) addStat(s, 'wardedStorms');

  const report: TribulationReport = {
    realmName: target.name,
    maxHp: st.maxHp,
    startHp: Math.round(st.hp),
    bolts: sim.bolts,
    totalBolts: st.bolts,
    survivedLightning: sim.survived,
    heartDemon: null,
    success: false,
    companion: st.companionAbsorb > 0 ? { name: partnerDef(s)!.name, absorbPct: st.companionAbsorb } : null,
  };

  // A softer retry waiting for this realm is spent by this storm, however it ended.
  if (impNow(s).ashesFor === targetRealm) delete impOf(s).ashesFor;
  // A fiercer storm asked for is spent by this one, however it ended.
  const courted = s.player.courting ?? 0;
  s.player.courting = 0;
  if (courted > 0 && sim.survived) g.log(`You called down more than heaven meant to send, and stood in it: ${COURT_STEPS[courted].name}.`, 'realm');
  if (courted > 0) addStat(s, 'heavensCourted');
  // Heaven looked away for this one storm (a Secret of the Heavens); it looks back now.
  s.player.heavenAway = false;
  // The favours this storm was met with are spent, however it ended.
  if (st.hermitCut) spendFavour(g, 'swordHermit', 'his sword met the lightning beside yours.');
  spendFavour(g, 'theOneWhoReturned', 'you walked into heaven’s storm knowing what was in it.');
  if (!sim.survived) {
    report.lesson = lightningLesson(g, targetRealm, st, sim.bolts);
    refine(false);
    ashesOfStorm(g, targetRealm, st, sim.bolts);
    failTribulation(g, `Bolt ${sim.bolts.length} of ${st.bolts} strikes you down.`);
    onPartnerTribulation(g, false);
    return report;
  }
  p.hp = Math.max(1, sim.bolts[sim.bolts.length - 1]?.hpAfter ?? p.hp);

  if (target.tribulation?.heartDemon || st.forcedDemon) {
    g.log('The lightning fades, and your heart demon steps out of the silence.', 'warning');
    report.heartDemon = heartDemonCheck(s.rng, s, st.luck, g.mods().heartDemonResist, st.heartCompany);
    spendFavour(g, 'wanderingMonk', 'he sat beside you while your heart demon spoke, and it had nothing to say.');
    if (!report.heartDemon.passed) {
      report.lesson = heartDemonLesson(s, g.mods().heartDemonResist, report.heartDemon);
      refine(false);
      failHeartDemon(g);
      onPartnerTribulation(g, false);
      return report;
    }
    g.log('You look your heart demon in the eye, and it dissolves.', 'success');
    p.daoHeart = Math.min(100, p.daoHeart + 5);
  }

  report.success = true;
  refine(true);
  addStat(s, 'tribulationsSurvived');
  // The Thunderwood Root: found in a storm stood with a field planted, and charging fields once awake.
  onStormStood(g, targetRealm);
  overcomeDisfavour(g, targetRealm, st.steps);
  defiantBreakthrough(g, targetRealm, st.steps, st.defy);
  // The storm is part of this life's record, and of the weapon in hand's (systems/lifeMarks.ts).
  markStormStood(g, target.name, p.hp / Math.max(1, st.maxHp));
  if (st.defy) heavenDefied(g);
  onPartnerTribulation(g, true);
  return report;
}

// ── In person (Roadmap stage 2) ─────────────────────────────────────────────────────────────
//
// The same storm, struck one bolt at a time in the walk: the same damage, talismans, healing and
// companion as the idle way, and a graze for every bolt you step out from under. The storm is in the
// save (StormState), so it cannot be escaped by closing the game: one found on load strikes out in
// full (stormUnattended), and so does one you walk away from.

/** Heaven's lightning gathers over you: the storm is set up and its wrath rolled, nothing struck yet. */
export function beginStorm(g: GameContext, targetRealm: number, breakthroughChance: number, byHand = false): void {
  const s = g.state;
  const st = stormSetup(g, targetRealm);
  s.storm = { target: targetRealm, chance: breakthroughChance, wrath: st.gentle ? WRATH_MIN : rollWrath(s.rng, st.luck), bolt: 0, hp: st.hp, healsUsed: 0, companionSaved: false, bolts: [], array: null, treasuresUsed: [], raised: null, ...(byHand ? { byHand } : {}) };
  g.log(`Dark clouds gather over you. The Heavenly Lightning Tribulation of ${REALMS[targetRealm].name} descends, ${st.bolts} bolts! Step out from under each mark.`, 'realm');
}

export interface StormStrike {
  bolt: StormState['bolts'][number];
  /** How many bolts the storm has in all. */
  of: number;
  /** Set when the storm is over: what it came to. */
  report: TribulationReport | null;
}

/** Whether you have a Tribulation Warding Array to plant: carried, or set in your abode. */
export function hasWardingArray(state: GameState): boolean {
  return itemCount(state, ARRAY_DISC) > 0 || state.formations.slots.includes(ARRAY_DISC);
}

/** Why the array cannot be planted now, or null. */
export function plantBlocker(state: GameState): string | null {
  if (!state.storm) return 'There is no storm overhead.';
  if (state.storm.array) return 'Your array is already planted.';
  if (!hasWardingArray(state)) return 'You have no Tribulation Warding Array to plant.';
  return null;
}

/** Plant your Tribulation Warding Array where you stand. */
export function plantArray(g: GameContext, at: { x: number; z: number }): boolean {
  const s = g.state;
  if (plantBlocker(s)) return false;
  s.storm!.array = { x: at.x, z: at.z };
  g.log('You drive the array flags into the ground around you. Stay inside it.', 'success');
  return true;
}

/** The attuned treasures not yet raised this storm. */
export function treasuresToRaise(state: GameState): TreasureInstance[] {
  const used = new Set(state.storm?.treasuresUsed ?? []);
  return attunedTreasures(state).filter((t) => !used.has(t.uid) && t.uid !== state.storm?.raised);
}

/** Hold an attuned treasure up against the sky: it takes the next bolt. Returns its name. */
export function raiseTreasure(g: GameContext): string | null {
  const s = g.state;
  const storm = s.storm;
  if (!storm || storm.raised !== null) return null;
  const t = treasuresToRaise(s)[0];
  if (!t) return null;
  storm.raised = t.uid;
  const def = treasureDef(t);
  g.log(`You raise the ${def.name} against the sky.`, 'success');
  return def.name;
}

/** The next bolt lands: a graze if you stepped out from under its mark. Null when there is no storm. */
export function strikeStorm(g: GameContext, graze: boolean, at: { x: number; z: number } | null = null, seasonHand?: number): StormStrike | null {
  const s = g.state;
  const storm = s.storm;
  if (!storm) return null;
  const p = s.player;
  const st = stormSetup(g, storm.target);
  const i = storm.bolt;
  // Whatever happened between the bolts (a beast's claws) counts; the game's own healing does not.
  let hp = Math.min(storm.hp, Math.max(1, p.hp));
  let damage = boltDamage(st, i, storm.wrath * (1 - BOLT_JITTER + 2 * BOLT_JITTER * nextFloat(s.rng)));
  // In a season every bolt faced by hand is turned by the same share, and a planted array always counts:
  // where you stood is only what the page says (data/rankedStart.ts, SEASON_HAND).
  const met = seasonHand !== undefined;
  if (met) damage *= 1 - GRAZE * seasonHand;
  else if (graze) damage *= 1 - GRAZE;
  // Inside your planted array.
  const inArray = !!storm.array && (met || (!!at && Math.hypot(at.x - storm.array.x, at.z - storm.array.z) <= ARRAY_RADIUS));
  if (inArray) damage *= 1 - ARRAY_CUT;
  // A treasure held up against the sky takes its share, and is spent for this storm.
  let treasure: string | null = null;
  if (storm.raised !== null) {
    const inst = findTreasure(s, storm.raised);
    if (inst) {
      const def = treasureDef(inst);
      treasure = def.name;
      damage *= def.element === 'lightning' ? 0 : 1 - TREASURE_TAKES;
    }
    storm.treasuresUsed.push(storm.raised);
    storm.raised = null;
  }
  const firstWard = !storm.pearl;
  const talisman = removeItem(s, TALISMAN_ID, 1);
  if (talisman) damage *= 1 - talismanAbsorb(firstWard, owns(s, 'tribulationMemory'));
  // A Paper Spirit's inscribed warding talisman meets the first bolt as well.
  if (i === 0 && !storm.paperFired && takeInscription(s, 'storm')) {
    storm.paperFired = true;
    damage *= 1 - TALISMAN_ABSORB;
    g.log('📜 The warding talisman inscribed on you meets the first bolt, and burns away.', 'info');
  }
  // A Jiaoren's pearl, woven into the warding talismans: once the last is spent, half a ward for one bolt more.
  if (talisman && !storm.pearl) storm.pearl = 'ready';
  else if (!talisman && storm.pearl === 'ready' && spendPearl(s)) {
    storm.pearl = 'spent';
    damage *= 1 - TALISMAN_ABSORB * RACE_NUMBERS.pearlWard;
    g.log('🫧 The pearl woven into your last warding talisman takes its share of this bolt.', 'info');
  }
  // Once, your Dao companion throws themself in front of the bolt that would break you.
  let companion = false;
  if (!storm.companionSaved && partnerDef(s) && hp - damage < st.maxHp * COMPANION_SAVE_BELOW) {
    companion = true;
    storm.companionSaved = true;
    damage = 0;
    g.log(`${partnerDef(s)!.name} steps in front of you and takes the bolt.`, 'success');
  } else if (st.monkSave && hp - damage < st.maxHp * MONK_SAVE_BELOW) {
    damage = 0;
    spendFavour(g, 'skySealingMonk', 'he stood in the bolt that would have broken you, and took it.');
  }
  hp -= damage;
  let healed = 0;
  if (hp > 0 && i < st.bolts - 1) {
    healed += (st.maxHp * BOLT_REGEN_PCT) / 100;
    if (st.healId && storm.healsUsed < TRIBULATION_MAX_HEALS && hp + healed < (st.maxHp * st.healThresholdPct) / 100 && removeItem(s, st.healId, 1)) {
      healed += st.healAmount;
      storm.healsUsed++;
      p.toxicity += (ITEMS[st.healId].pill?.toxicity ?? 0) * seasonToxicityMult(s);
    }
    healed = Math.min(healed, st.maxHp - hp);
    hp += healed;
  }
  const bolt = { index: i, damage: Math.round(damage), talisman, healed: Math.round(healed), hpAfter: Math.max(0, Math.round(hp)), graze: graze || met, companion, inArray, treasure };
  storm.bolts.push(bolt);
  storm.bolt++;
  storm.hp = hp;
  p.hp = Math.max(1, hp);
  g.invalidate();
  const over = hp <= 0 || storm.bolt >= st.bolts;
  if (!over) return { bolt, of: st.bolts, report: null };
  const report = conclude(g, storm.target, st, storm.bolts, hp > 0);
  report.inPerson = true;
  return { bolt, of: st.bolts, report };
}

/**
 * How many bolts the storm overhead brings in all: the realm's own, with what a courted storm, heaven's
 * disfavour and the Dao of Heaven add or take. The storm faced by hand or on the walk counts these, not
 * the realm's bare number, or the marks stopped at that and the rest struck unseen (Chaim, 2026-12-04).
 */
export function stormBoltTotal(g: GameContext): number {
  const storm = g.state.storm;
  return storm ? stormSetup(g, storm.target).bolts : 0;
}

/** The rest of the storm, struck in full: walked away from, or found waiting when the game opens. */
export function stormUnattended(g: GameContext): StormStrike | null {
  let last: StormStrike | null = null;
  for (let guard = 0; g.state.storm && guard < 1000; guard++) {
    last = strikeStorm(g, false);
    if (!last || last.report) break;
  }
  return last;
}

// ── What a lost storm costs ──────────────────────────────
//
// A storm that broke you took half your cultivation, and a heart demon three tenths. At Core
// Formation that is an evening. But a stage grows with every realm and the share did not shrink:
// two days at Spirit Severing, fifteen at Earth Immortal, over a year at the end (the December 2026
// audit), and since that audit a storm met unprepared really is lost. So the share stands, up to a
// ceiling counted in hours of your own meditation, a little higher each realm. Early storms cost what
// they did; a late one costs a day or two, not a season. The injury, the Dao heart and the talismans
// and pills the storm used up are lost as before.

/** The most a lost storm takes, in hours of your own meditation: eight, and half an hour more each realm. */
export const SETBACK_BASE_HOURS = 8;
export const SETBACK_HOURS_PER_REALM = 0.5;
/** The share of your cultivation a storm that breaks you takes, and a heart demon. */
export const STORM_SETBACK = 0.5;
export const DEMON_SETBACK = 0.3;

export function setbackCapHours(targetRealm: number): number {
  return SETBACK_BASE_HOURS + SETBACK_HOURS_PER_REALM * targetRealm;
}

/**
 * The cultivation a lost storm into `targetRealm` takes: its share of what you hold, or the ceiling,
 * whichever is less. `perSec` is your meditation's pace before the injury (meditationRate).
 */
export function stormSetback(cultivation: number, share: number, perSec: number, targetRealm: number): number {
  const ceiling = perSec > 0 ? perSec * setbackCapHours(targetRealm) * 3600 : Infinity;
  return Math.min(cultivation * share, ceiling);
}

/** Take a lost storm's toll from the cultivation held, and say in the chronicle when the ceiling spared some. */
function takeSetback(g: GameContext, share: number): void {
  const s = g.state;
  const p = s.player;
  const capped = stormSetback(p.cultivation, share, meditationRate(s, g.mods()).perSec, p.realm + 1);
  // A steady soul keeps hold of more (data/soul.ts, soulKeepsPct).
  const keeps = soulKeepsPct(s.soul.rank, s.soul.stage);
  const lost = capped * (1 - keeps / 100);
  if (keeps > 0) g.log(`Your soul holds: ${keeps}% of what heaven would have taken stays with you.`, 'info');
  if (capped < p.cultivation * share - 1e-9) g.log(`Heaven takes ${setbackCapHours(p.realm + 1)} hours of your cultivation, not the ${Math.round(share * 100)}% it once did.`, 'info');
  p.cultivation -= lost;
}

/**
 * Ashes of the Storm (Imprint Tree): a storm lost to the lightning leaves its ashes, and the next storm
 * into the same realm strikes at ASHES_MULT. Every lost retry leaves new ashes; the softening never
 * stacks. The chronicle says what broke you and what would change the rematch.
 */
function ashesOfStorm(g: GameContext, targetRealm: number, st: StormSetup, bolts: BoltResult[]): void {
  const s = g.state;
  if (!owns(s, 'ashesOfStorm')) return;
  impOf(s).ashesFor = targetRealm;
  const last = bolts[bolts.length - 1];
  const advice = lightningLesson(g, targetRealm, st, bolts).change;
  g.log(`⚱️ Ashes of the Storm: bolt ${last?.index !== undefined ? last.index + 1 : bolts.length} of ${st.bolts} broke you for ${last?.damage ?? 0}. Your next storm into ${REALMS[targetRealm].name} will strike at ${Math.round(ASHES_MULT * 100)}%. ${advice}`, 'info');
}

/**
 * Why the lightning won, and the one preparation to change (the Foundations audit, 8 Dec 2026: a
 * bolt that broke the body and a heart demon that broke the resolve ask for different answers).
 * Read before the loss is taken, from the storm that was actually struck.
 */
export function lightningLesson(g: GameContext, targetRealm: number, st: StormSetup, bolts: BoltResult[]): StormLesson {
  const last = bolts[bolts.length - 1];
  const before = bolts.length > 1 ? bolts[bolts.length - 2].hpAfter : st.hp;
  const burned = bolts.filter((b) => b.talisman).length;
  const needs = tribulationNeeds(g, targetRealm);
  const cause = `Bolt ${bolts.length} of ${st.bolts} struck for ${Math.round(last?.damage ?? 0)} with ${Math.round(before)} vitality left.`;
  const change =
    burned < st.bolts
      ? `Bring a warding talisman for every bolt (${st.bolts}; you burned ${burned}).`
      : needs.resistForSure
        ? `Raise your tribulation resistance toward ${needs.resistForSure}% (you stood at ${needs.resistNow}%).`
        : 'Bring healing pills for the later bolts, which strike hardest.';
  return { cause, change };
}

/** What a storm puts at stake, said before it (the Foundations audit, 8 Dec 2026). */
export interface StormStakes {
  /** Warding talismans and healing it may spend: at most one talisman a bolt, at most TRIBULATION_MAX_HEALS heals. */
  talismans: number;
  healId: string | null;
  heals: number;
  /** Seconds of your own meditation a lost storm takes: to the lightning, and to the heart demon (null with none). */
  lightningLossSec: number;
  demonLossSec: number | null;
  /** What is likely to end it: the lightning, the heart demon, or neither (both carried at 90% or better). */
  danger: 'lightning' | 'heart' | null;
  /** The heart demon alone, given the lightning is stood through (1 with no demon). */
  heartOdds: number;
}

/** What a storm spends, what losing it costs, and which half of it is the danger, from the estimate shown. */
export function stormStakes(g: GameContext, targetRealm: number, odds: { lightning: number; overall: number }): StormStakes {
  const s = g.state;
  const st = stormSetup(g, targetRealm);
  const demon = !!REALMS[targetRealm].tribulation?.heartDemon || st.forcedDemon;
  const perSec = meditationRate(s, g.mods()).perSec;
  const keep = 1 - soulKeepsPct(s.soul.rank, s.soul.stage) / 100;
  // The same toll takeSetback takes, read as time at your own pace.
  const loss = (share: number) => (perSec > 0 ? (stormSetback(s.player.cultivation, share, perSec, targetRealm) * keep) / perSec : 0);
  const heartOdds = demon && odds.lightning > 0 ? Math.min(1, odds.overall / odds.lightning) : 1;
  const danger = odds.lightning < 0.9 && odds.lightning <= heartOdds ? 'lightning' : heartOdds < 0.9 ? 'heart' : null;
  return {
    talismans: Math.min(st.talismans, st.bolts),
    healId: st.healId,
    heals: st.heals,
    lightningLossSec: loss(STORM_SETBACK),
    demonLossSec: demon ? loss(DEMON_SETBACK) : null,
    danger,
    heartOdds,
  };
}

/** Why the heart demon won: the gap, what fed it most, and the change that answers that. */
export function heartDemonLesson(state: GameState, resistMod: number, check: { resolve: number; demon: number }): StormLesson {
  const parts = heartDemonParts(state, resistMod);
  const fed = parts.demon.filter((x) => x.label !== 'Its own hunger').sort((a, b) => b.value - a.value)[0];
  const cause = `Your resolve ${check.resolve} fell short of its hunger ${check.demon}${fed ? `; ${fed.label.charAt(0).toLowerCase()}${fed.label.slice(1)} fed it most` : ''}.`;
  const flaws = state.circulation.flaws;
  const change =
    fed && fed.label.startsWith('Flaws') && flaws > 0
      ? `Each forced stage left a flaw that feeds it ${FLAW_DEMON}. Settle each stage fully rather than forcing it, or tear down your base to clear the ${flaws} you hold.`
      : `Take a Heart-Calming Pill before the attempt (+15 heart demon resistance for half an hour), or raise your Dao Heart (now ${Math.round(state.player.daoHeart)}).`;
  return { cause, change };
}

function failTribulation(g: GameContext, reason: string): void {
  const s = g.state;
  const p = s.player;
  noteFailure(s, 'tribulation');
  p.hp = 1;
  takeSetback(g, STORM_SETBACK);
  p.daoHeart = Math.max(0, p.daoHeart - 5);
  s.circulation.phase = 'accumulate';
  s.circulation.stability = 0;
  s.buffs = s.buffs.filter((b) => b.id !== 'grievousInjury');
  s.buffs.push({
    id: 'grievousInjury', name: 'Grievous Injury', kind: 'injury', remainingSec: 7200,
    modifiers: [{ key: 'cultivationPct', value: -60 }, { key: 'attackPct', value: -30 }],
  });
  addStat(s, 'tribulationsFailed');
  g.log(`${reason} You survive, barely, your base shattered and your body scorched.`, 'danger');
  g.invalidate();
}

function failHeartDemon(g: GameContext): void {
  const s = g.state;
  noteFailure(s, 'heartDemon');
  takeSetback(g, DEMON_SETBACK);
  s.circulation.phase = 'accumulate';
  s.circulation.stability = 0;
  s.buffs = s.buffs.filter((b) => b.id !== 'heartDemon');
  s.buffs.push({ id: 'heartDemon', name: 'Heart Demon', kind: 'state', remainingSec: PERMANENT_SEC, modifiers: [{ key: 'cultivationPct', value: -25 }] });
  addStat(s, 'tribulationsFailed');
  g.log('Your heart demon overwhelms you. It will haunt your cultivation until cleansed (Heart-Calming Pill).', 'danger');
  g.invalidate();
}



/**
 * A rare, root-gated awakening. Surviving heaven's lightning is the one moment a body is open
 * enough to become something it was not born as. It is deliberately unlikely: the point is that it
 * happens to somebody once, not that it is a plan.
 */
export function tryRootAwakening(g: GameContext, bolts: number): string | null {
  const s = g.state;
  // A body already of the Heaven rank or above has nothing to gain from heaven's gift.
  if (currentRank(s) >= HEAVEN_RANK) return null;
  // By base element: a Lightning root awakens as Metal does, an Ice root as Water.
  const roots = new Set<string>(masteredElements(s.player.root));

  for (const a of ROOT_AWAKENINGS) {
    if (!a.requires.every((el) => roots.has(el))) continue;
    const per = awakeningChance(a.chance, effectiveLuck(s, g.mods()));
    // Each bolt you stood through is another chance.
    if (!chance(s.rng, 1 - Math.pow(1 - per, bolts))) continue;

    if (!awakenInnate(g, a.physiqueId)) return null;
    const def = PHYSIQUES.find((x) => x.id === a.physiqueId);
    g.log(`✨ ${a.omen} You have awakened the ${def?.name ?? 'an innate physique'}.`, 'realm');
    g.invalidate();
    return a.physiqueId;
  }
  return null;
}
