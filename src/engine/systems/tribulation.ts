import { seasonToxicityMult, weatherTribulationPct } from './weather';
import { defiantBreakthrough } from './jealousy';
import { ILLUSION_RESOLVE_PER_ANSWER } from '../../data/soul';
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
import { addStat, type GameContext, type GameState, type StormState, type TreasureInstance } from '../state';
import { pillEfficacy, playerStats } from '../stats';
import { PERMANENT_SEC } from './circulation';
import { damageReduction } from './combat';
import { onPartnerTribulation, partnerDef, tribulationAbsorb } from './companions';
import { feedDaos, gainInsight } from './dao';
import { healAmount as itemHealAmount, itemCount, removeItem } from './inventory';
import { karmaHeartDemonBonus } from './karma';
import { DEMON_STEP, disfavourDemon, disfavourPowerMult, disfavourSteps, heavenFavour, overcomeDisfavour, stepBolts } from './disfavour';
import { effectiveLuck, luckyRoll } from './luck';
import { favourWaiting, HERMIT_CUT, MONK_SAVE_BELOW, spendFavour } from './favours';
import { attunedTreasures, findTreasure, treasureDef } from './treasures';
import { markStormStood } from './lifeMarks';

export const TALISMAN_ID = 'lightning_warding_talisman';
export const TALISMAN_ABSORB = 0.4;
export const BODY_PATH_ABSORB = 0.15;
export const BOLT_REGEN_PCT = 3;
export const BOLT_GROWTH = 0.22;
export const MAX_RESIST = 0.75;
/**
 * Heaven measures the one who calls it (XjoeCZ: a strong cultivator's storm barely scratched them). A
 * body past what its realm's own gear gives (STORM_REFERENCE_HP × the realm's health) draws a storm
 * that grows with it, more slowly than it: health ×100 makes the bolts ×32 (STORM_GROWTH). A stronger
 * body still helps, but nobody stands in heaven's lightning on health alone; resistance, talismans,
 * healing and company are what get you through.
 */
export const STORM_REFERENCE_HP = 3.5;
export const STORM_GROWTH = 0.75;
/**
 * How much stronger each realm's storm is than its bolts alone say. Measured 2026-11-09 (the balance
 * bot, realm gear, a talisman for every bolt, the realm's warding and resistance supplies): that
 * preparation cleared almost every tribulation every time, and players said so. These put it at
 * about 90% at Void Refinement falling to 70% at the last realm. Core Formation and Nascent Soul keep
 * their old storms and Spirit Severing is only a little harder, so a new player does not meet a wall.
 */
export const STORM_WEIGHT: Record<number, number> = {
  5: 1.5, 6: 1.8, 7: 2.9, 8: 1.7, 9: 1.6, 10: 1.5, 11: 1.2, 12: 1.6,
  13: 1.3, 14: 1.7, 15: 1.4, 16: 2, 17: 1.7, 18: 2.7, 19: 2.4, 20: 3.7, 21: 4.4, 22: 4,
  23: 6.2, 24: 7.4, 25: 6.5, 26: 10, 27: 12, 28: 11, 29: 17, 30: 20, 31: 18, 32: 28,
  33: 34, 34: 30, 35: 48, 36: 54, 37: 49, 38: 76, 39: 95, 40: 85, 41: 130,
};
export const REFINEMENT_HP_PCT = 0.5;
/** Between bolts there is only time to swallow a few pills (M7 balance pass: unlimited heals trivialised tribulations). */
export const TRIBULATION_MAX_HEALS = 3;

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
}

interface Setup {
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
}

/** How much stronger heaven makes this storm for a body of this much health, at the realm it is leaving. */
export function stormMeasure(maxHp: number, fromRealm: number): number {
  const reference = STORM_REFERENCE_HP * REALMS[fromRealm].stats.hp;
  return maxHp > reference ? Math.pow(maxHp / reference, STORM_GROWTH) : 1;
}

function setup(g: GameContext, targetRealm: number): Setup {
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
  const baseBolts = Math.max(1, trib.bolts - abilityValue(s, 'heaven'));
  return {
    maxHp: stats.maxHp,
    hp: Math.max(1, s.player.hp),
    resist: Math.min(MAX_RESIST, (mods.tribulationResistPct + weatherTribulationPct(s)) / 100),
    mitigation: 0.5 * ((drPhys + drQi) / 2),
    rootMult: ROOT_GRADES[s.player.root.grade].tribulationMult,
    bodyAbsorb: s.player.activePath === 'quan' ? BODY_PATH_ABSORB : 0,
    talismans: itemCount(s, TALISMAN_ID),
    healId,
    healAmount: healEach,
    heals: healId ? Math.min(TRIBULATION_MAX_HEALS, itemCount(s, healId)) : 0,
    healThresholdPct: s.autoHeal.thresholdPct,
    luck: effectiveLuck(s, mods),
    power: trib.power * (STORM_WEIGHT[targetRealm] ?? 1) * stormMeasure(stats.maxHp, targetRealm - 1) * disfavourPowerMult(steps, heavenFavour(s)),
    bolts: baseBolts + stepBolts(baseBolts, steps),
    companionAbsorb: tribulationAbsorb(s),
    hermitCut: favourWaiting(s, 'swordHermit') ? HERMIT_CUT : 0,
    monkSave: favourWaiting(s, 'skySealingMonk'),
    gentle: favourWaiting(s, 'theOneWhoReturned'),
    heartCompany: favourWaiting(s, 'wanderingMonk') || favourWaiting(s, 'theOneWhoReturned'),
    defy: defying(s),
    steps,
    forcedDemon: !trib.heartDemon && steps >= DEMON_STEP,
  };
}

/** A bolt's strength once everything you brought to meet it has taken its share, before talismans. */
function boltDamage(st: Setup, i: number, wrath: number): number {
  return (
    st.power * st.rootMult * (1 + BOLT_GROWTH * i) * wrath * (1 - st.resist) * (1 - st.mitigation) * (1 - st.bodyAbsorb) * (1 - st.companionAbsorb) * (1 - st.hermitCut) *
    (st.defy ? defyFactor(i) : 1)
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
function simulateLightning(rng: RngState, st: Setup, wrath?: number) {
  let hp = st.hp;
  let talismans = st.talismans;
  let heals = st.heals;
  const bolts: BoltResult[] = [];
  const fixed = wrath !== undefined;
  const storm = fixed ? wrath : st.gentle ? WRATH_MIN : rollWrath(rng, st.luck);
  let monkUsed = false;
  for (let i = 0; i < st.bolts; i++) {
    const jitter = fixed ? 1 : 1 - BOLT_JITTER + 2 * BOLT_JITTER * nextFloat(rng);
    let damage = boltDamage(st, i, storm * jitter);
    const talisman = talismans > 0;
    if (talisman) {
      damage *= 1 - TALISMAN_ABSORB;
      talismans--;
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
  return { bolts, survived: hp > 0, talismansUsed: st.talismans - talismans, healsUsed: st.heals - heals, monkUsed };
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
      { label: `Flaws in your base (${c.flaws})`, value: c.flaws * 8 },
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
function capacity(st: Setup): number {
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
  /** Tribulation resistance you have now, as a percentage. */
  resistNow: number;
  /**
   * About how much resistance would make the lightning near certain (SURE_ODDS of storms), in
   * steps of five; 0 if you already have enough, null if even the cap would not be enough alone.
   */
  resistForSure: number | null;
}

/**
 * What the breakthrough panel tells a cultivator about the lightning ahead. Damage scales with
 * (1 - resistance), so the resistance that would carry this preparation to a near-certain storm is
 * read straight off how far short it falls. Healing and talismans do not scale that simply, so the
 * answer is "about", which is how the panel words it.
 */
export function tribulationNeeds(g: GameContext, targetRealm: number): TribulationNeeds {
  const st = setup(g, targetRealm);
  const sure = WRATH_MIN + SURE_ODDS * (WRATH_MAX - WRATH_MIN);
  const cap = capacity(st);
  const out = { bolts: st.bolts, talismans: st.talismans, resistNow: Math.round(st.resist * 100) };
  if (cap >= sure) return { ...out, resistForSure: 0 };
  const wanted = 1 - ((1 - st.resist) * cap) / sure;
  if (wanted > MAX_RESIST) return { ...out, resistForSure: null };
  return { ...out, resistForSure: Math.min(MAX_RESIST * 100, Math.ceil((wanted * 100) / 5) * 5) };
}

/** Monte Carlo survival estimate. Uses a private RNG so previews never change the game's rolls. */
/** How many storms the survival estimate plays out. */
export const TRIBULATION_RUNS = 400;

export function estimateTribulation(g: GameContext, targetRealm: number, runs = TRIBULATION_RUNS): { lightning: number; overall: number } {
  const st = setup(g, targetRealm);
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
  const st = setup(g, targetRealm);
  g.log(`Dark clouds gather. The Heavenly Lightning Tribulation of ${target.name} descends, ${st.bolts} bolts!`, 'realm');

  const sim = simulateLightning(s.rng, st);
  removeItem(s, TALISMAN_ID, sim.talismansUsed);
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
function conclude(g: GameContext, targetRealm: number, st: Setup, bolts: BoltResult[], survived: boolean): TribulationReport {
  const s = g.state;
  const p = s.player;
  const target = REALMS[targetRealm];
  const sim = { bolts, survived };
  const survivedBolts = sim.survived ? sim.bolts.length : sim.bolts.length - 1;
  // Taken In (data/daoAbilities.ts): the Dao of Tribulation holds on to this storm until the next.
  s.daoPowers.stormBolts = Math.max(0, survivedBolts);
  g.invalidate();
  if (survivedBolts > 0) {
    p.lightningRefinement += survivedBolts * (atUnity(s, 'heaven') ? 2 : 1);
    gainInsight(g, 'lightning', 40 * survivedBolts * targetRealm);
    feedDaos(g, ['tribulation'], 40 * survivedBolts * targetRealm);
    // Heaven's lightning is the classic moment a body changes into something else.
    tryRootAwakening(g, survivedBolts);
    g.invalidate();
  }
  addStat(s, 'boltsSurvived', survivedBolts);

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

  // The favours this storm was met with are spent, however it ended.
  if (st.hermitCut) spendFavour(g, 'swordHermit', 'his sword met the lightning beside yours.');
  spendFavour(g, 'theOneWhoReturned', 'you walked into heaven’s storm knowing what was in it.');
  if (!sim.survived) {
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
      failHeartDemon(g);
      onPartnerTribulation(g, false);
      return report;
    }
    g.log('You look your heart demon in the eye, and it dissolves.', 'success');
    p.daoHeart = Math.min(100, p.daoHeart + 5);
  }

  report.success = true;
  addStat(s, 'tribulationsSurvived');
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
  const st = setup(g, targetRealm);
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
export function strikeStorm(g: GameContext, graze: boolean, at: { x: number; z: number } | null = null): StormStrike | null {
  const s = g.state;
  const storm = s.storm;
  if (!storm) return null;
  const p = s.player;
  const st = setup(g, storm.target);
  const i = storm.bolt;
  // Whatever happened between the bolts (a beast's claws) counts; the game's own healing does not.
  let hp = Math.min(storm.hp, Math.max(1, p.hp));
  let damage = boltDamage(st, i, storm.wrath * (1 - BOLT_JITTER + 2 * BOLT_JITTER * nextFloat(s.rng)));
  if (graze) damage *= 1 - GRAZE;
  // Inside your planted array.
  const inArray = !!storm.array && !!at && Math.hypot(at.x - storm.array.x, at.z - storm.array.z) <= ARRAY_RADIUS;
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
  const talisman = removeItem(s, TALISMAN_ID, 1);
  if (talisman) damage *= 1 - TALISMAN_ABSORB;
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
  const bolt = { index: i, damage: Math.round(damage), talisman, healed: Math.round(healed), hpAfter: Math.max(0, Math.round(hp)), graze, companion, inArray, treasure };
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

/** The rest of the storm, struck in full: walked away from, or found waiting when the game opens. */
export function stormUnattended(g: GameContext): StormStrike | null {
  let last: StormStrike | null = null;
  for (let guard = 0; g.state.storm && guard < 1000; guard++) {
    last = strikeStorm(g, false);
    if (!last || last.report) break;
  }
  return last;
}

function failTribulation(g: GameContext, reason: string): void {
  const s = g.state;
  const p = s.player;
  noteFailure(s, 'tribulation');
  p.hp = 1;
  p.cultivation *= 0.5;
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
  s.player.cultivation *= 0.7;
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
