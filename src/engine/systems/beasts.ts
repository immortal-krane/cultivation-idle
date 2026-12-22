import { an } from '../numText';
import { BLOODLINE_OVER } from '../../data/imprints';
import { LINE_CORE_FEED_XP, LINE_CORE_PURITY, lineCoreId, lineCoreSpecies } from '../../data/lineCores';
import { raceOf } from '../../data/races';
import { abilityValue, atUnity, waitSpeed } from './daoAbilities';
import { tideBeastMult } from './heavensWill';
import { unboundCompanionSlots } from './beyondPath';
import { bindableReason } from '../../data/worldBelow';
import { companionSlotsFor } from '../../data/abode';
import {
  BEAST_BY_ID,
  BEAST_MAX_LEVEL,
  beastLevelFromXp,
  beastXpForLevel,
  FEED_TAMING_XP_MULT,
  FEED_XP,
  HATCH_TAMING_XP_PER_LEVEL,
  KILL_BEAST_XP_MULT,
  KILL_TAMING_XP_MULT,
  SPECIES_BY_EGG,
  BIND_BONUS,
  BIND_XP_SHARE,
  MAX_BOUND,
  BEAST_GIFT_BY_ID,
  BEAST_GIFTS,
  BRED_PURITY_SWING,
  GIFT_INHERIT_CHANCE,
  MIGRATED_PURITY,
  NEW_GIFT_CHANCE,
  BEAST_SPECIES,
  HUNT_KILL_SEC,
  HUNT_MAX,
  HUNT_MAX_KILLS_PER_TICK,
  HUNT_RECENT,
  HUNT_REPORT_SEC,
  huntRealm,
  PAIR_EGG_SEC,
  BRED_HATCH_MULT,
  PAIR_MIN_LEVEL,
  PAIR_TAMING_XP_PER_LEVEL,
  CROSS_PURITY_COST,
  CROSS_SHARE,
  CROSS_TAKE,
  CROSS_TAKE_PURITY,
  CROSS_TAMING_LEVEL,
  PURITY_BONUS,
  PURITY_MAX,
  WILD_PURITY,
  CORE_PURITY,
  EVOLUTIONS,
  EVOLVE_CORES,
  EVOLVE_LEVEL,
  EVOLVE_PURITY,
  EVOLVED_BONUS,
  EVOLVED_STRIKE,
  evolveCore,
  evolveRealm,
  FEED_PURITY_CAP,
  FEELINGS,
  FEELING_AT_SIDE_PER_HOUR,
  FEELING_FEED_MAX,
  FEELING_PEN_PER_HOUR,
  FEELING_PER_FEED,
  FEELING_PER_KILL,
  FEELING_PER_LOSS,
  FEELING_START,
  FEELING_STARVE_PER_HOUR,
  LOSS_MEMORY_SEC,
  PEN_FEELING_FLOOR,
  STARVE_SEC,
  FEELING_PER_LIKED,
  LIKED_DISH,
  LIKED_FEED_MULT, beastKillsKey } from '../../data/beasts';
import { gatherToolBonus } from './enchanting';
import { bloodAwake, bloodHeld, BLOODLINE_NUMBERS } from '../../data/bodyRoad';
import { REALMS } from '../../data/realms';
import { chance, randInt } from '../rng';
import { ITEMS } from '../../data/items';
import { MONSTERS } from '../../data/combat';
import type { Modifier, MonsterDef } from '../../data/types';
import { addStat, type BeastBlood, type BeastInstance, type BeastLayout, type GameContext, type GameState } from '../state';
import { roomLevel } from './abode';
import { addItem, itemCount, removeItem, returnToRing } from './inventory';
import { MAX_DAO_LEVEL } from '../../data/daos';
import { gainSkillXp, skillLevel } from './skills';
import { ledgerWaiting, notePairing } from './carryRecords';

// Beast Taming. See docs/SPEC.md (M6) §2.

export function incubatorCount(state: GameState): number {
  return Math.min(state.beasts.incubators.length, roomLevel(state, 'beastPen'));
}

export function companionSlotCount(state: GameState): number {
  return Math.min(state.beasts.companions.length, companionSlotsFor(roomLevel(state, 'beastPen')) + unboundCompanionSlots(state));
}

/** A beast cannot grow beyond its tamer's Beast Taming level. */
export function beastLevelCap(state: GameState): number {
  return Math.min(BEAST_MAX_LEVEL, skillLevel(state, 'beastTaming') + (atUnity(state, 'beastTaming') ? 10 : 0));
}

export function beastLevel(state: GameState, beast: BeastInstance): number {
  return beastLevelFromXp(beast.xp, beastLevelCap(state));
}

export function findBeast(state: GameState, uid: number): BeastInstance | undefined {
  return state.beasts.owned.find((b) => b.uid === uid);
}

/**
 * The bonding conditions the Dao of Beast Taming may set aside, once mastered and slotted (players,
 * 2026-11-21): a beast that would bond only with a demonic cultivator (the Blood Jiao, karma -50 or
 * lower) or only with a heavenly root (the Yin-Yang Koi) bonds with its master instead. The Moonlit
 * Bai Ze's "only one born divine" too (hentaiko, asked 2026-11-23 and again 2026-12-04): with more
 * races coming, a bond only one birth can meet shut most players out of it for good. The Chaos
 * Sovereign's beasts are not set aside: a realm is climbed, not waived.
 */
export const DAO_WAIVES_BOND: ReadonlySet<string> = new Set(['demonic', 'heavenly', 'divine']);

/** Whether the Dao of Beast Taming sets aside a waivable bond now: at its highest level, and slotted. */
export function beastDaoWaives(state: GameState): boolean {
  return atUnity(state, 'beastTaming');
}

export interface EggRequirement {
  label: string;
  /** Met by you as you are, set aside by the Dao, or still to meet. */
  status: 'met' | 'waived' | 'outstanding';
  note?: string;
}

/** Every condition on hatching this egg, and where each stands. */
export function eggRequirements(state: GameState, eggItem: string): EggRequirement[] {
  const species = SPECIES_BY_EGG[eggItem];
  if (!species) return [];
  const out: EggRequirement[] = [];
  const level = skillLevel(state, 'beastTaming');
  out.push({ label: `Beast Taming ${species.tamingLevel}`, status: level >= species.tamingLevel ? 'met' : 'outstanding', note: level < species.tamingLevel ? `you are ${level}` : undefined });
  if (species.bindableBy) {
    const why = bindableReason(species, { race: raceOf(state).id, karma: state.player.karma, rootGrade: state.player.root.grade, realm: state.player.realm });
    const label = BOND_LABEL[species.bindableBy] ?? species.bindableBy;
    if (!why) out.push({ label, status: 'met' });
    else if (DAO_WAIVES_BOND.has(species.bindableBy) && beastDaoWaives(state)) out.push({ label, status: 'waived', note: 'set aside by your mastered Dao of Beast Taming' });
    else {
      const daoLevel = state.daos.beastTaming?.level ?? 0;
      const hint = !DAO_WAIVES_BOND.has(species.bindableBy)
        ? 'nothing sets this aside'
        : daoLevel < MAX_DAO_LEVEL
          ? `the Dao of Beast Taming at its highest level, slotted, would set it aside (now level ${daoLevel} of ${MAX_DAO_LEVEL})`
          : 'your Dao of Beast Taming is mastered: slot its ability to set this aside';
      out.push({ label, status: 'outstanding', note: `${why}; ${hint}` });
    }
  }
  return out;
}

const BOND_LABEL: Record<string, string> = {
  demonic: 'A demonic cultivator (born a demon, or karma -50 or lower)',
  heavenly: 'A heavenly root',
  divine: 'One born divine',
  chaos: 'A Chaos Sovereign',
};

export function eggCheck(state: GameState, eggItem: string): { ok: boolean; reason?: string } {
  const species = SPECIES_BY_EGG[eggItem];
  if (!species) return { ok: false, reason: 'Not an egg' };
  if (itemCount(state, eggItem) <= 0) return { ok: false, reason: 'You have no such egg' };
  const short = eggRequirements(state, eggItem).find((r) => r.status === 'outstanding');
  if (short) return { ok: false, reason: short.label.startsWith('Beast Taming') ? `Requires ${short.label}` : short.note?.split(';')[0] ?? short.label };
  return { ok: true };
}

export function placeEgg(g: GameContext, slot: number, eggItem: string): boolean {
  const s = g.state;
  const check = eggCheck(s, eggItem);
  if (slot < 0 || slot >= incubatorCount(s) || s.beasts.incubators[slot]) return false;
  if (!check.ok) {
    g.log(`Cannot incubate: ${check.reason}.`, 'warning');
    return false;
  }
  removeItem(s, eggItem, 1);
  s.beasts.incubators[slot] = { eggItem, progressSec: 0 };
  g.log(`You settle the ${ITEMS[eggItem].name} into a warm nest.`, 'info');
  return true;
}

/** Taking an egg out of the incubator loses its warmth (progress). */
export function removeEgg(g: GameContext, slot: number): void {
  const inc = g.state.beasts.incubators[slot];
  if (!inc) return;
  returnToRing(g.state, inc.eggItem);
  g.state.beasts.incubators[slot] = null;
}

function hatch(g: GameContext, slot: number): void {
  const s = g.state;
  const inc = s.beasts.incubators[slot]!;
  const species = SPECIES_BY_EGG[inc.eggItem];
  s.beasts.incubators[slot] = null;
  const blood = inc.blood ?? { purity: randInt(s.rng, WILD_PURITY[0], WILD_PURITY[1]) };
  const beast: BeastInstance = { uid: s.beasts.nextUid++, species: species.id, xp: 0, bound: 0, purity: blood.purity };
  if (blood.gift) beast.gift = blood.gift;
  if (blood.cross && BEAST_BY_ID[blood.cross]) beast.cross = blood.cross;
  welcomeBeast(g, species, beast);
  const gift = blood.gift ? BEAST_GIFT_BY_ID[blood.gift] : undefined;
  g.log(`The egg cracks open, ${an(species.name)} ${species.icon} blinks up at you! Blood purity ${blood.purity}${gift ? `, and a gift of its own: ${gift.name}` : ''}.`, 'loot');
}

/** A beast new to the pen, hatched or come back: counted, and at your side if it is your first. */
function welcomeBeast(g: GameContext, species: (typeof BEAST_SPECIES)[number], beast: BeastInstance): void {
  const s = g.state;
  s.beasts.owned.push(beast);
  s.codex.beasts[species.id] = (s.codex.beasts[species.id] ?? 0) + 1;
  addStat(s, 'beastsHatched');
  if (species.bindableBy === 'chaos') addStat(s, 'chaosBeastsHatched');
  if (beast.cross) addStat(s, 'crossesHatched');
  tamingXp(g, HATCH_TAMING_XP_PER_LEVEL * (species.tamingLevel + 1));
  // Your first beast joins you automatically.
  const free = s.beasts.companions.findIndex((c, i) => c === null && i < companionSlotCount(s));
  const hasCompanion = s.beasts.companions.filter((c) => c !== null).length > 0;
  if (free >= 0 && !hasCompanion) {
    s.beasts.companions[free] = beast.uid;
    g.invalidate();
  }
}

/** The Beast That Waits: the perk in the imprint tree (data/legacy.ts). */
export const BEAST_WAITS_PERK = 'beastThatWaits';
/** The blood an egg that waited hatches with: the middle of the wild, whatever its last life bred it to. */
export const WAITED_PURITY = Math.round((WILD_PURITY[0] + WILD_PURITY[1]) / 2);

/** The beast chosen to return in the next life, if it is still yours. */
export function keptBeast(state: GameState): BeastInstance | undefined {
  const uid = state.legacy.keptBeast;
  return uid == null ? undefined : findBeast(state, uid);
}

/** Choose the beast that comes home next life (null: none). Needs the perk, and a beast you own. */
export function chooseKeptBeast(g: GameContext, uid: number | null): boolean {
  const s = g.state;
  if (!(s.legacy.perks[BEAST_WAITS_PERK] > 0)) return false;
  if (uid !== null && !findBeast(s, uid)) return false;
  s.legacy.keptBeast = uid;
  g.invalidate();
  return true;
}

/** At rebirth: the chosen beast becomes what waits. One beast; a new choice replaces one that never hatched. */
export function carryKeptBeast(old: GameState, next: GameState): void {
  next.legacy.keptBeast = null;
  if (!(old.legacy.perks[BEAST_WAITS_PERK] > 0)) return;
  const beast = keptBeast(old);
  if (beast) {
    const w: NonNullable<GameState['legacy']['waitingBeast']> = { species: beast.species };
    if (beast.gift) w.gift = beast.gift;
    if (beast.nick) w.nick = beast.nick;
    if (beast.cross && BEAST_BY_ID[beast.cross]) w.cross = beast.cross;
    next.legacy.waitingBeast = w;
  } else next.legacy.waitingBeast = old.legacy.waitingBeast ?? null;
}

/**
 * The egg that waits, said where a player looks (idle audit, Phase 3 row 5): it waited unseen for a pen
 * in the new life, and the perk looked as though it had done nothing. Null when none waits.
 */
export function waitingEggLine(state: GameState): string | null {
  const w = state.legacy.waitingBeast;
  const species = w ? BEAST_SPECIES.find((b) => b.id === w.species) : undefined;
  if (!species) return null;
  // A pen takes it on the next tick, with its own line.
  if (roomLevel(state, 'beastPen') > 0) return null;
  return `${w!.nick ?? `Your ${species.name}`} from your last life waits for a Beast Pen in your Cave Abode, and comes home on its own once there is one.`;
}

/**
 * The beast that waited comes home as soon as there is a pen, already hatched, asking nothing: it
 * knows you (the rework of 2026-12-06; it used to wait as an egg for a free incubator).
 */
function settleWaiting(g: GameContext): void {
  const s = g.state;
  const w = s.legacy.waitingBeast;
  if (!w) return;
  const species = BEAST_SPECIES.find((b) => b.id === w.species);
  if (!species) {
    s.legacy.waitingBeast = null;
    return;
  }
  if (roomLevel(s, 'beastPen') <= 0) return;
  const beast: BeastInstance = { uid: s.beasts.nextUid++, species: species.id, xp: 0, bound: 0, purity: WAITED_PURITY };
  if (w.gift && BEAST_GIFT_BY_ID[w.gift]) beast.gift = w.gift;
  if (w.cross && BEAST_BY_ID[w.cross]) beast.cross = w.cross;
  if (w.nick) beast.nick = w.nick;
  s.legacy.waitingBeast = null;
  welcomeBeast(g, species, beast);
  addStat(s, 'beastsReturned');
  g.log(`🐾 ${w.nick ?? `Your ${species.name}`} ${species.icon} is in your beast pen, though you never hatched it: the one that waited for you, come home.`, 'loot');
  g.invalidate();
}

export function tickBeasts(g: GameContext, dt: number): void {
  const s = g.state;
  if (s.legacy.waitingBeast) settleWaiting(g);
  const count = incubatorCount(s);
  let warmth = -1;
  for (let i = 0; i < count; i++) {
    const inc = s.beasts.incubators[i];
    if (!inc) continue;
    const species = SPECIES_BY_EGG[inc.eggItem];
    if (!species) {
      s.beasts.incubators[i] = null;
      continue;
    }
    // The Southern Wilds Beastcaller's Shared Breath: eggs hatch a quarter faster.
    // A bred egg hatches faster (hentaiko, 2026-12-05).
    if (warmth < 0) warmth = dt * waitSpeed(s) * tideBeastMult(s) * (bloodHeld(s, 'southernBeastcaller') ? BLOODLINE_NUMBERS.beastcallerHatch : 1);
    inc.progressSec += warmth * (inc.blood?.bred ? BRED_HATCH_MULT : 1);
    if (inc.progressSec >= species.hatchSec) hatch(g, i);
  }
  tickPair(g, dt);
  tickFeeling(s, dt);
  tickHunts(g, dt);
}

/** Beast xp an item grants when fed (0 if inedible). */
export function feedValue(itemId: string): number {
  if (FEED_XP[itemId]) return FEED_XP[itemId];
  if (lineCoreSpecies(itemId)) return LINE_CORE_FEED_XP;
  const food = ITEMS[itemId]?.food;
  return food ? Math.round(food.heal / 10) : 0;
}

/** Whether this is the dish a beast's kind likes best (data/beasts.ts, LIKED_DISH). */
export function likesDish(species: string, itemId: string): boolean {
  return LIKED_DISH[species] === itemId;
}

/** What the leash and its glyphs add: more Beast Taming (its speed) and more growth from food (its haul). */
export function leashBonus(state: GameState): { tamingPct: number; growthPct: number } {
  const b = gatherToolBonus(state, 'beastTaming');
  return { tamingPct: b.speedPct, growthPct: b.yieldPct };
}

/** Beast Taming experience, with the leash's share. */
function tamingXp(g: GameContext, amount: number): void {
  gainSkillXp(g, 'beastTaming', amount * (1 + leashBonus(g.state).tamingPct / 100));
}

/** How much experience one of this food gives a beast now, with Beast Taming's ability, the tide, the leash, and half again for its favourite. */
export function feedEach(state: GameState, itemId: string, species?: string): number {
  return feedEachWith(feedGrowth(state), itemId, species);
}

/** What multiplies every food's worth just now, whatever the food and whichever beast: worked out once for a list of them. */
export function feedGrowth(state: GameState): { ability: number; tide: number; leash: number } {
  return { ability: 1 + abilityValue(state, 'beastTaming') / 100, tide: tideBeastMult(state), leash: 1 + leashBonus(state).growthPct / 100 };
}

/** feedEach with the growth already in hand (feedGrowth), multiplied in the same order so the two never differ. */
export function feedEachWith(growth: ReturnType<typeof feedGrowth>, itemId: string, species?: string): number {
  const liked = species && likesDish(species, itemId) ? LIKED_FEED_MULT : 1;
  return feedValue(itemId) * growth.ability * growth.tide * growth.leash * liked;
}

/** How many of a food bring a beast to `level` (at most your taming limit): what "to the next level" feeds. */
export function foodsToLevel(state: GameState, uid: number, itemId: string, level: number): number {
  const beast = findBeast(state, uid);
  if (!beast) return 0;
  const each = feedEach(state, itemId, beast.species);
  if (each <= 0) return 0;
  const target = beastXpForLevel(Math.min(level, beastLevelCap(state)));
  return Math.max(0, Math.ceil((target - beast.xp) / each));
}

/**
 * Feed a beast up to `qty` of a food, one at a time so nothing is wasted. Past its tamer's cap it no
 * longer grows, but a beast core still raises its blood purity (to FEED_PURITY_CAP) and one meal still
 * warms it (JOLicorice, 2026-11-30: a beast at its limit could not be fed at all, so its purity was stuck).
 */
export function feedBeast(g: GameContext, uid: number, itemId: string, qty = 1): number {
  const s = g.state;
  const beast = findBeast(s, uid);
  const value = feedValue(itemId);
  if (!beast || value <= 0) return 0;
  const cap = beastLevelCap(s);
  // A core of the beast's own line purifies three times as fast; another kind's line is only a meal.
  const line = lineCoreSpecies(itemId);
  const purityEach = line ? (line === beast.species ? LINE_CORE_PURITY : 0) : (CORE_PURITY[itemId] ?? 0);
  let fed = 0;
  let grew = 0;
  const before = beastLevel(s, beast);
  while (fed < qty && itemCount(s, itemId) > 0) {
    const growing = beastLevelFromXp(beast.xp) < cap;
    const purifying = purityEach > 0 && beastPurity(beast) < FEED_PURITY_CAP;
    const warming = fed === 0 && beastFeeling(beast) < 100;
    if (!growing && !purifying && !warming) break;
    removeItem(s, itemId, 1);
    if (growing) {
      beast.xp += feedEach(s, itemId, beast.species);
      grew++;
    }
    if (purifying) beast.purity = Math.min(FEED_PURITY_CAP, beastPurity(beast) + purityEach);
    fed++;
  }
  if (fed === 0) {
    g.log(`${BEAST_BY_ID[beast.species].name} is too full to grow further, and this gives it nothing more. Raise your Beast Taming level.`, 'warning');
    return 0;
  }
  if (grew > 0) tamingXp(g, value * grew * FEED_TAMING_XP_MULT);
  addStat(s, 'beastsFed', fed);
  beast.fedAt = s.time.worldSec;
  const warmth = likesDish(beast.species, itemId) ? FEELING_PER_LIKED : FEELING_PER_FEED;
  beast.feeling = Math.min(100, beastFeeling(beast) + Math.min(FEELING_FEED_MAX, warmth * fed));
  const after = beastLevel(s, beast);
  if (after > before) {
    g.log(`${BEAST_BY_ID[beast.species].name} grows to level ${after}.`, 'success');
    g.invalidate();
  }
  return fed;
}

export function setCompanion(g: GameContext, slot: number, uid: number | null): void {
  const s = g.state;
  if (slot < 0 || slot >= companionSlotCount(s)) return;
  if (uid !== null) {
    if (!findBeast(s, uid) || inPair(s, uid)) return;
    s.beasts.companions = s.beasts.companions.map((c) => (c === uid ? null : c));
    findBeast(s, uid)!.hunt = null; // called to your side from the hunt
  }
  s.beasts.companions[slot] = uid;
  g.invalidate();
}

export function releaseBeast(g: GameContext, uid: number): void {
  const s = g.state;
  const beast = findBeast(s, uid);
  if (!beast) return;
  const level = beastLevel(s, beast);
  if (inPair(s, uid)) s.beasts.pair = null;
  s.beasts.owned = s.beasts.owned.filter((b) => b.uid !== uid);
  // Gone from you, so no longer a Beastkin's packmate (systems/races.ts): the bond goes with it.
  if (s.raceLife.packmate === uid) {
    s.raceLife.packmate = null;
    s.raceLife.bond = 0;
  }
  s.beasts.companions = s.beasts.companions.map((c) => (c === uid ? null : c));
  tamingXp(g, level * 20);
  g.log(`You release the ${BEAST_BY_ID[beast.species].name} back into the wilds.`, 'info');
  g.invalidate();
}

export function activeCompanions(state: GameState): BeastInstance[] {
  const count = companionSlotCount(state);
  return state.beasts.companions
    .slice(0, count)
    .map((uid) => (uid === null ? undefined : findBeast(state, uid)))
    .filter((b): b is BeastInstance => !!b && !!BEAST_BY_ID[b.species]);
}

export function beastModifiers(state: GameState, beast: BeastInstance): Modifier[] {
  const level = beastLevel(state, beast);
  const boost = boundBoost(beast) * purityBoost(beast) * (isEvolved(beast) ? EVOLVED_BONUS : 1) * feelingOf(beast).mult;
  const out = BEAST_BY_ID[beast.species].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * level * boost * 100) / 100 }));
  // A crossblood gives a share of its other kind's gifts too (roadmap stage 66).
  const other = beast.cross ? BEAST_BY_ID[beast.cross] : undefined;
  if (other) for (const m of other.perLevel) out.push({ key: m.key, value: Math.round(m.value * level * boost * CROSS_SHARE * 100) / 100 });
  const gift = beast.gift ? BEAST_GIFT_BY_ID[beast.gift] : undefined;
  return gift ? [...out, ...gift.modifiers] : out;
}

/** A beast's blood purity, 1 to 100 (a beast from before blood came in reads as 35). */
export function beastPurity(beast: BeastInstance): number {
  return beast.purity ?? MIGRATED_PURITY;
}

/** What its blood adds to everything a beast gives: up to a fifth more at purity 100. */
export function purityBoost(beast: BeastInstance): number {
  return 1 + (PURITY_BONUS * beastPurity(beast)) / PURITY_MAX;
}

/** What the spares bound into a beast are worth: so much more of everything it gives and strikes. */
export function boundBoost(beast: BeastInstance): number {
  return 1 + BIND_BONUS * Math.min(MAX_BOUND, beast.bound ?? 0);
}

/**
 * Move a beast one place earlier (-1) or later (1) among your beasts (Guildhart: "physically arrange
 * them to own preference"). The beast page shows starred beasts first, so a beast moves only past
 * another of its own kind of mark: starred among starred, the rest among the rest. The order is the
 * order of `owned`, so it is kept in the save as it is.
 */
export function moveBeast(state: GameState, uid: number, dir: -1 | 1): boolean {
  const owned = state.beasts.owned;
  const fav = new Set(state.favourites ?? []);
  const starred = (b: BeastInstance) => fav.has(`beast:${b.uid}`);
  const at = owned.findIndex((b) => b.uid === uid);
  if (at < 0) return false;
  const mark = starred(owned[at]);
  let j = at + dir;
  while (j >= 0 && j < owned.length && starred(owned[j]) !== mark) j += dir;
  if (j < 0 || j >= owned.length) return false;
  [owned[at], owned[j]] = [owned[j], owned[at]];
  return true;
}

/** Whether a beast can move earlier (-1) or later (1) on the beast page. */
export function canMoveBeast(state: GameState, uid: number, dir: -1 | 1): boolean {
  const owned = state.beasts.owned;
  const fav = new Set(state.favourites ?? []);
  const at = owned.findIndex((b) => b.uid === uid);
  if (at < 0) return false;
  const mark = fav.has(`beast:${uid}`);
  for (let j = at + dir; j >= 0 && j < owned.length; j += dir) if (fav.has(`beast:${owned[j].uid}`) === mark) return true;
  return false;
}

/**
 * The beast a spare would be bound into: another of its own kind with room left, one at your side
 * before one in the pen, the furthest along first. With no room anywhere, the first of them, so the
 * reason can be given. It used to look only at the first, so a full one blocked every other (Laughterer).
 */
export function bindTarget(state: GameState, uid: number): BeastInstance | null {
  const spare = findBeast(state, uid);
  if (!spare) return null;
  const active = new Set(activeCompanions(state).map((b) => b.uid));
  const kin = state.beasts.owned.filter((b) => b.uid !== uid && b.species === spare.species);
  kin.sort((a, b) => Number(active.has(b.uid)) - Number(active.has(a.uid)) || b.xp - a.xp);
  return kin.find((b) => (b.bound ?? 0) < MAX_BOUND) ?? kin[0] ?? null;
}

/** Why this beast cannot be bound into another now, or null when it can. */
export function bindBlocker(state: GameState, uid: number): string | null {
  const spare = findBeast(state, uid);
  if (!spare) return 'Gone.';
  if (state.beasts.companions.includes(uid)) return 'It is at your side. Dismiss it first.';
  if (inPair(state, uid)) return 'It is breeding in the pen. Part the pair first.';
  const target = bindTarget(state, uid);
  if (!target) return 'No other of its kind to bind it into.';
  if ((target.bound ?? 0) >= MAX_BOUND) return `Its kin has taken in all it can (${MAX_BOUND}).`;
  return null;
}

/** Every beast this spare could be bound into now: its own kind with room left, in bindTarget's order. */
export function bindCandidates(state: GameState, uid: number): BeastInstance[] {
  const spare = findBeast(state, uid);
  if (!spare) return [];
  const active = new Set(activeCompanions(state).map((b) => b.uid));
  return state.beasts.owned
    .filter((b) => b.uid !== uid && b.species === spare.species && (b.bound ?? 0) < MAX_BOUND)
    .sort((a, b) => Number(active.has(b.uid)) - Number(active.has(a.uid)) || b.xp - a.xp);
}

/**
 * Why this spare cannot be bound into that very beast now, or null when it can. The confirmation
 * names both, so it is checked against both again when pressed: a recipient that filled up, left,
 * or was the spare itself leaves both beasts as they were (Atyi: a bind that seemed to land nowhere).
 */
export function bindIntoBlocker(state: GameState, uid: number, intoUid: number): string | null {
  const spare = findBeast(state, uid);
  if (!spare) return 'That spare is no longer in your pen.';
  if (state.beasts.companions.includes(uid)) return 'It is at your side. Dismiss it first.';
  if (inPair(state, uid)) return 'It is breeding in the pen. Part the pair first.';
  const into = findBeast(state, intoUid);
  if (!into || into.uid === uid) return 'The beast it was to be bound into is no longer there.';
  if (into.species !== spare.species) return 'Only one of its own kind can take it in.';
  if ((into.bound ?? 0) >= MAX_BOUND) return `That one has taken in all it can (${MAX_BOUND}).`;
  return null;
}

/** What binding this spare into that beast would do: the counts and experience before and after. */
export interface BindPlan {
  spareUid: number;
  intoUid: number;
  boundBefore: number;
  boundAfter: number;
  xpGain: number;
  levelBefore: number;
  levelAfter: number;
}

export function bindPlan(state: GameState, uid: number, intoUid: number): BindPlan | null {
  if (bindIntoBlocker(state, uid, intoUid)) return null;
  const spare = findBeast(state, uid)!;
  const into = findBeast(state, intoUid)!;
  const xpGain = spare.xp * BIND_XP_SHARE;
  const cap = beastLevelCap(state);
  return {
    spareUid: uid,
    intoUid,
    boundBefore: into.bound ?? 0,
    boundAfter: (into.bound ?? 0) + 1,
    xpGain,
    levelBefore: beastLevelFromXp(into.xp, cap),
    levelAfter: beastLevelFromXp(into.xp + xpGain, cap),
  };
}

/**
 * A spare beast bound into one of its own kind (a player asked what extra beasts were for): the
 * other takes BIND_XP_SHARE of its experience and a little more of everything for good, up to
 * MAX_BOUND of them, and the spare is gone. It pays some Beast Taming for the work. With `intoUid`
 * it binds into exactly that beast (what the confirmation showed) or does nothing; without, into
 * bindTarget's pick.
 */
export function bindBeast(g: GameContext, uid: number, intoUid?: number): boolean {
  const s = g.state;
  const into = intoUid ?? bindTarget(s, uid)?.uid;
  const why = into === undefined ? bindBlocker(s, uid) : bindIntoBlocker(s, uid, into);
  if (why || into === undefined) {
    if (why && intoUid !== undefined) g.log(`Nothing was bound: ${why}`, 'warning');
    return false;
  }
  const spare = findBeast(s, uid)!;
  const target = findBeast(s, into)!;
  const level = beastLevel(s, spare);
  target.xp += spare.xp * BIND_XP_SHARE;
  target.bound = (target.bound ?? 0) + 1;
  s.beasts.owned = s.beasts.owned.filter((b) => b.uid !== uid);
  // Gone from you, so no longer a Beastkin's packmate (systems/races.ts): the bond goes with it.
  if (s.raceLife.packmate === uid) {
    s.raceLife.packmate = null;
    s.raceLife.bond = 0;
  }
  tamingXp(g, level * 10);
  addStat(s, 'beastsBound');
  const name = BEAST_BY_ID[target.species].name;
  g.log(`🐾 You bind a spare ${name} (#${uid}) into your ${name} #${target.uid}. Bound ${target.bound - 1} → ${target.bound} of ${MAX_BOUND}.`, 'success');
  g.invalidate();
  return true;
}

export function beastModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  return activeCompanions(state).map((b) => ({
    source: `${BEAST_BY_ID[b.species].name} Lv ${beastLevel(state, b)}`,
    modifiers: beastModifiers(state, b),
  }));
}

/**
 * Fraction of your attack a companion deals per strike. The first fifty levels are worth what they
 * always were (0.5 to 1.5 times the species' power); the fifty above add half as much again, so a
 * level-99 beast strikes about twice as hard as a hatchling's parent at 50 rather than four times.
 */
export function companionPower(state: GameState, beast: BeastInstance): number {
  const level = beastLevel(state, beast);
  return (
    BEAST_BY_ID[beast.species].combatPower *
    (0.5 + Math.min(level, 50) / 50 + Math.max(0, level - 50) / 100) *
    boundBoost(beast) *
    (isEvolved(beast) ? EVOLVED_STRIKE : 1) *
    feelingOf(beast).mult *
    // The Southern Wilds Beastcaller, awakened: your beasts fight as one with you.
    (bloodAwake(state, 'southernBeastcaller') ? BLOODLINE_NUMBERS.beastcallerPower : 1)
  );
}

export function onCompanionKill(g: GameContext, m: MonsterDef): void {
  const companions = activeCompanions(g.state);
  if (!companions.length) return;
  for (const b of companions) {
    b.xp += m.pathXp * KILL_BEAST_XP_MULT;
    b.feeling = Math.min(100, beastFeeling(b) + FEELING_PER_KILL);
    // Foes brought down with this beast at your side (achievement A Worthy Companion).
    addStat(g.state, beastKillsKey(b.uid));
  }
  tamingXp(g, m.pathXp * KILL_TAMING_XP_MULT * companions.length);
}

// ── Breeding (roadmap stage 56, docs/STAGE-56-BEASTS-PLAN.md) ──────────────────────────────────

/** Whether this beast is one of the breeding pair. */
export function inPair(state: GameState, uid: number): boolean {
  const p = state.beasts.pair;
  return !!p && (p.a === uid || p.b === uid);
}

/** Why these two cannot be paired now, or null when they can. */
export function pairBlocker(state: GameState, a: number, b: number): string | null {
  if (incubatorCount(state) <= 0) return 'Build the Beast Pen in your abode first.';
  if (state.beasts.pair) return 'A pair is already breeding. Part it first.';
  if (a === b) return 'A beast cannot pair with itself.';
  const x = findBeast(state, a);
  const y = findBeast(state, b);
  if (!x || !y) return 'Choose two beasts you own.';
  if (x.species !== y.species && skillLevel(state, 'beastTaming') < CROSS_TAMING_LEVEL) return `Two of different kinds cross only from Beast Taming ${CROSS_TAMING_LEVEL}.`;
  if (beastLevel(state, x) < PAIR_MIN_LEVEL || beastLevel(state, y) < PAIR_MIN_LEVEL) return `Both must be Mature: level ${PAIR_MIN_LEVEL} or more.`;
  return null;
}

/** Put two beasts of one kind in the pen to breed. They leave your side while they do. */
export function setPair(g: GameContext, a: number, b: number): boolean {
  const s = g.state;
  const why = pairBlocker(s, a, b);
  if (why) {
    g.log(`They will not pair: ${why}`, 'warning');
    return false;
  }
  s.beasts.companions = s.beasts.companions.map((c) => (c === a || c === b ? null : c));
  for (const u of [a, b]) findBeast(s, u)!.hunt = null;
  s.beasts.pair = { a, b, progressSec: 0, egg: null, laid: 0 };
  const x = findBeast(s, a)!;
  const y = findBeast(s, b)!;
  // Bloodline Ledger (Imprint Tree): a pairing a life before wrote down lays its first egg at once.
  if (ledgerWaiting(s, x.species, y.species)) {
    s.beasts.pair.progressSec = PAIR_EGG_SEC;
    g.log('📒 You know this pairing from a life before: the first egg will come at once.', 'success');
  }
  const name = BEAST_BY_ID[x.species].name;
  if (x.species === y.species) g.log(`🐾 Two of your ${name} settle into the pen together. An egg comes every 8 hours, and hatches four times faster than a wild one.`, 'info');
  else g.log(`🐾 Your ${name} and ${BEAST_BY_ID[y.species].name} settle into the pen together. A cross: each egg may not quicken (about ${Math.round(crossTake(x, y) * 100)}%).`, 'info');
  g.invalidate();
  return true;
}

/** Part the pair. An egg laid and still waiting for an incubator is lost with the pairing. */
export function partPair(g: GameContext): void {
  if (!g.state.beasts.pair) return;
  g.state.beasts.pair = null;
  g.invalidate();
}

/** Whether a pair is a cross between two kinds. */
export function isCross(a: BeastInstance, b: BeastInstance): boolean {
  return a.species !== b.species;
}

/** The chance a cross's egg quickens in a year: more with purer blood on both sides. */
export function crossTake(a: BeastInstance, b: BeastInstance): number {
  return CROSS_TAKE + (CROSS_TAKE_PURITY * (beastPurity(a) + beastPurity(b))) / (2 * PURITY_MAX);
}

/**
 * What a pair would give, before it is made (stage 66): the young's kind (the first beast's), any
 * blood of the second's kind, its purity, how often a year's egg quickens, the second kind's bonuses
 * it would carry, and the separate roll for a named gift. The pen, the beast card and the hatch read
 * the same rules (youngBlood, tickPair, beastModifiers), so the preview is what hatches.
 */
export interface BreedPreview {
  species: string;
  /** The second kind, for a cross; it does not pass on to a later generation. */
  cross: string | null;
  purity: { mid: number; low: number; high: number };
  /** Purity a cross costs against a pure young. */
  crossCost: number;
  /** Chance a year's egg quickens: 1 for two of one kind. */
  take: number;
  /** For a cross: what the second kind adds, each level of the young, before its purity and bonds. */
  secondaryPerLevel: Modifier[];
  /** A named gift is its own roll: one of the parents' with this chance, else a new one now and then. */
  gift: { fromParents: string[]; inheritChance: number; newChance: number };
}

export function breedPreview(a: BeastInstance, b: BeastInstance): BreedPreview {
  const cross = isCross(a, b) && BEAST_BY_ID[b.species] ? b.species : null;
  const cost = cross ? CROSS_PURITY_COST : 0;
  const mid = Math.round((beastPurity(a) + beastPurity(b)) / 2);
  const clamp = (n: number) => Math.max(1, Math.min(PURITY_MAX, n));
  const parentGifts = [a.gift, b.gift].filter((t): t is string => !!t && !!BEAST_GIFT_BY_ID[t]);
  return {
    species: a.species,
    cross,
    purity: { mid: Math.max(1, clamp(mid) - cost), low: Math.max(1, clamp(mid + BRED_PURITY_SWING[0]) - cost), high: Math.max(1, clamp(mid + BRED_PURITY_SWING[1]) - cost) },
    crossCost: cost,
    take: cross ? crossTake(a, b) : 1,
    secondaryPerLevel: cross ? BEAST_BY_ID[cross].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * CROSS_SHARE * 1000) / 1000 })) : [],
    gift: { fromParents: [...new Set(parentGifts)], inheritChance: parentGifts.length ? GIFT_INHERIT_CHANCE : 0, newChance: parentGifts.length ? (1 - GIFT_INHERIT_CHANCE) * NEW_GIFT_CHANCE : NEW_GIFT_CHANCE },
  };
}

/** Turn the pair round (the young takes the first one's kind), keeping what they have done toward the next egg. */
export function swapPair(g: GameContext): boolean {
  const p = g.state.beasts.pair;
  if (!p) return false;
  g.state.beasts.pair = { ...p, a: p.b, b: p.a };
  g.invalidate();
  return true;
}

/** The blood a young of these two parents hatches with. */
export function youngBlood(state: GameState, a: BeastInstance, b: BeastInstance): BeastBlood {
  const mid = Math.round((beastPurity(a) + beastPurity(b)) / 2);
  const roll = randInt(state.rng, BRED_PURITY_SWING[0], BRED_PURITY_SWING[1]);
  // Bloodline Ledger (Imprint Tree): never weaker than the parents' average and one.
  const floor = (state.legacy.perks.bloodlineLedger ?? 0) > 0 ? BLOODLINE_OVER : -Infinity;
  const purity = Math.max(1, Math.min(PURITY_MAX, mid + Math.max(roll, floor)));
  const parentGifts = [a.gift, b.gift].filter((t): t is string => !!t && !!BEAST_GIFT_BY_ID[t]);
  let gift: string | undefined;
  if (parentGifts.length && chance(state.rng, GIFT_INHERIT_CHANCE)) gift = parentGifts[randInt(state.rng, 0, parentGifts.length - 1)];
  else if (chance(state.rng, NEW_GIFT_CHANCE)) gift = BEAST_GIFTS[randInt(state.rng, 0, BEAST_GIFTS.length - 1)].id;
  return gift ? { purity, gift } : { purity };
}

/** A laid egg goes into the first free incubator; false when none is free. */
function settleLaidEgg(state: GameState, eggItem: string, blood: BeastBlood): boolean {
  const count = incubatorCount(state);
  for (let i = 0; i < count; i++) {
    if (state.beasts.incubators[i]) continue;
    state.beasts.incubators[i] = { eggItem, progressSec: 0, blood };
    return true;
  }
  return false;
}

function tickPair(g: GameContext, dt: number): void {
  const s = g.state;
  const p = s.beasts.pair;
  if (!p) return;
  const a = findBeast(s, p.a);
  const b = findBeast(s, p.b);
  const species = a ? BEAST_BY_ID[a.species] : undefined;
  if (!a || !b || !species) {
    s.beasts.pair = null;
    return;
  }
  // A laid egg waits for a free incubator, and the pair rests until it has one.
  if (p.egg) {
    if (!settleLaidEgg(s, species.eggItem, p.egg)) return;
    p.egg = null;
  }
  p.progressSec += dt * waitSpeed(s);
  if (p.progressSec < PAIR_EGG_SEC) return;
  p.progressSec = 0;
  // A cross's egg does not always quicken (roadmap stage 66): a year that fails still teaches half.
  const ledger = ledgerWaiting(s, a.species, b.species);
  if (ledger) s.legacy.carry!.active.ledger!.used = true;
  if (isCross(a, b) && !ledger && !chance(s.rng, crossTake(a, b))) {
    tamingXp(g, (PAIR_TAMING_XP_PER_LEVEL * (species.tamingLevel + 1)) / 2);
    g.log(`🥚 Your ${species.name} and ${BEAST_BY_ID[b.species]?.name ?? 'its mate'}: this egg did not quicken. A cross takes when it takes.`, 'info');
    return;
  }
  p.laid++;
  notePairing(s, a.species, b.species);
  addStat(s, 'beastEggsLaid');
  tamingXp(g, PAIR_TAMING_XP_PER_LEVEL * (species.tamingLevel + 1));
  const blood: BeastBlood = { ...youngBlood(s, a, b), bred: true };
  if (isCross(a, b)) {
    blood.purity = Math.max(1, blood.purity - CROSS_PURITY_COST);
    blood.cross = b.species;
  }
  const placed = settleLaidEgg(s, species.eggItem, blood);
  if (!placed) p.egg = blood;
  g.log(
    `🥚 Your pair of ${species.name} has laid an egg${placed ? ', and it is warming in an incubator' : '. Every incubator is full: it waits in the pen, and the pair rests until one is free'}.`,
    'loot',
  );
}

// ── Evolution and feeling (roadmap stage 56, Release 2) ────────────────────────────────────────

export function isEvolved(beast: BeastInstance): boolean {
  return (beast.form ?? 0) >= 1;
}

/** The name of a beast's kind: its evolved form's once it has changed. */
export function beastKindName(beast: BeastInstance): string {
  return isEvolved(beast) ? (EVOLUTIONS[beast.species]?.name ?? BEAST_BY_ID[beast.species].name) : BEAST_BY_ID[beast.species].name;
}

/** The name a beast goes by: the one you gave it, or its kind's. */
export function beastName(beast: BeastInstance): string {
  return beast.nick || beastKindName(beast);
}

export const BEAST_NAME_MAX = 24;

/** Give a beast a name of your own (Shinobi, 2026-12-05). An empty name gives it back its kind's. */
export function renameBeast(g: GameContext, uid: number, name: string): boolean {
  const beast = findBeast(g.state, uid);
  if (!beast) return false;
  const clean = [...name].filter((c) => c >= ' ' && c !== '\u007f').join('').trim().replace(/\s+/g, ' ').slice(0, BEAST_NAME_MAX);
  if ((beast.nick ?? '') === clean) return false;
  const was = beastName(beast);
  if (clean) beast.nick = clean;
  else delete beast.nick;
  g.log(clean ? `🐾 Your ${was} answers to ${clean} now.` : `🐾 ${was} goes by its kind’s name again: ${beastKindName(beast)}.`, 'info');
  g.invalidate();
  return true;
}

/** How it feels about you, 0 to 100. */
export function beastFeeling(beast: BeastInstance): number {
  return beast.feeling ?? FEELING_START;
}

/** The step that feeling stands at: Devoted, Fond, Content, Wary or Resentful, and what it does. */
export function feelingOf(beast: BeastInstance): (typeof FEELINGS)[number] {
  const f = beastFeeling(beast);
  return FEELINGS.find((x) => f >= x.min) ?? FEELINGS[FEELINGS.length - 1];
}

function atSide(state: GameState, uid: number): boolean {
  return state.beasts.companions.slice(0, companionSlotCount(state)).includes(uid);
}

function hungry(state: GameState, beast: BeastInstance): boolean {
  return beast.fedAt !== undefined && state.time.worldSec - beast.fedAt > STARVE_SEC;
}

/** Why it feels as it does, in a few words. */
export function feelingWhy(state: GameState, beast: BeastInstance): string {
  const side = atSide(state, beast.uid);
  if (side && hungry(state, beast)) return `Hungry: not fed for ${Math.floor((state.time.worldSec - beast.fedAt!) / 86400)} days.`;
  if (beast.lostAt !== undefined && state.time.worldSec - beast.lostAt < LOSS_MEMORY_SEC) return 'Shaken: you lost a fight together.';
  if (side) return 'Glad of your company, your food and your wins.';
  if (inPair(state, beast.uid)) return 'Settled with its mate in the pen.';
  return beastFeeling(beast) <= PEN_FEELING_FLOOR ? 'Left in the pen: it misses you.' : 'Waiting in the pen for you.';
}

/** Feeling drifts with time: up at your side, down in the pen (never under Wary), down when hungry. */
function tickFeeling(state: GameState, dt: number): void {
  const hours = dt / 3600;
  const { companions, owned } = state.beasts;
  const slots = companionSlotCount(state);
  for (const b of owned) {
    const f = beastFeeling(b);
    let next = f;
    const at = companions.indexOf(b.uid);
    if (at >= 0 && at < slots) {
      next = Math.min(100, f + FEELING_AT_SIDE_PER_HOUR * hours);
      if (hungry(state, b)) next = Math.max(0, f - FEELING_STARVE_PER_HOUR * hours);
    } else if (!inPair(state, b.uid) && f > PEN_FEELING_FLOOR) {
      next = Math.max(PEN_FEELING_FLOOR, f - FEELING_PEN_PER_HOUR * hours);
    }
    if (next !== f) b.feeling = next;
  }
}

/** A fight lost with beasts at your side shakes them. */
export function onCompanionLoss(g: GameContext): void {
  for (const b of activeCompanions(g.state)) {
    b.feeling = Math.max(0, beastFeeling(b) - FEELING_PER_LOSS);
    b.lostAt = g.state.time.worldSec;
  }
}

/** One condition on evolving, and whether it is met. */
export interface EvolveNeed {
  label: string;
  met: boolean;
}

/**
 * What raises a beast's purity to evolve, from where it stands (idle audit, Phase 3 row 5): cores of its
 * own line, or the strongest tier of beast core. Empty when it is already pure enough.
 */
function purityWay(beast: BeastInstance): string {
  const now = beastPurity(beast);
  const short = EVOLVE_PURITY - now;
  if (short <= 0) return '';
  const ways: string[] = [];
  const line = lineCoreId(beast.species);
  if (ITEMS[line]) ways.push(`${Math.ceil(short / LINE_CORE_PURITY)} ${ITEMS[line].name}`);
  const [tier, each] = Object.entries(CORE_PURITY).sort((a, b) => b[1] - a[1])[0];
  ways.push(`${Math.ceil(short / each)} ${ITEMS[tier]?.name ?? tier}`);
  return ` (now ${Math.floor(now * 10) / 10}: feed it ${ways.join(', or ')})`;
}

/** Everything an evolution asks, met or not. Empty for a beast that has evolved or has no form to take. */
export function evolveNeeds(state: GameState, beast: BeastInstance): EvolveNeed[] {
  const species = BEAST_BY_ID[beast.species];
  if (!species || isEvolved(beast) || !EVOLUTIONS[beast.species]) return [];
  const realm = evolveRealm(species.tamingLevel);
  const core = evolveCore(species.tamingLevel);
  return [
    { label: `Level ${EVOLVE_LEVEL} (Sovereign)`, met: beastLevel(state, beast) >= EVOLVE_LEVEL },
    { label: `Blood purity ${EVOLVE_PURITY}${purityWay(beast)}`, met: beastPurity(beast) >= EVOLVE_PURITY },
    { label: `You at ${REALMS[realm]?.name ?? `realm ${realm + 1}`}`, met: state.player.realm >= realm },
    { label: `${EVOLVE_CORES} ${ITEMS[core]?.name ?? core} (you hold ${itemCount(state, core).toLocaleString()})`, met: itemCount(state, core) >= EVOLVE_CORES },
  ];
}

export function canEvolve(state: GameState, beast: BeastInstance): boolean {
  const needs = evolveNeeds(state, beast);
  return needs.length > 0 && needs.every((n) => n.met);
}

/** The beast takes its evolved form, for good. */
export function evolveBeast(g: GameContext, uid: number): boolean {
  const s = g.state;
  const beast = findBeast(s, uid);
  if (!beast || !canEvolve(s, beast)) return false;
  const species = BEAST_BY_ID[beast.species];
  const before = species.name;
  removeItem(s, evolveCore(species.tamingLevel), EVOLVE_CORES);
  beast.form = 1;
  addStat(s, 'beastsEvolved');
  tamingXp(g, HATCH_TAMING_XP_PER_LEVEL * 4 * (species.tamingLevel + 1));
  g.log(`✦ Your ${before} #${uid} sheds its old form and rises as ${an(EVOLUTIONS[beast.species].name)}.`, 'success');
  g.invalidate();
  return true;
}

// Hunting. A beast that is neither at your side nor in the pen can go out and bring home the
// ordinary materials of the game of its own grade or below.

/** Why this beast cannot be sent hunting, or null. */
export function huntBlocker(state: GameState, uid: number): string | null {
  if (!findBeast(state, uid)) return 'No such beast.';
  if (state.beasts.companions.includes(uid)) return 'It is at your side.';
  if (inPair(state, uid)) return 'It is in the pen.';
  const hunting = state.beasts.owned.filter((b) => b.hunt && b.uid !== uid).length;
  if (hunting >= HUNT_MAX) return `${HUNT_MAX} beasts are already out hunting.`;
  return null;
}

/** What a beast of this kind may bring home: materials only (no gear, eggs, cores or Dao seeds), from ordinary monsters of its realm or lower. */
export function huntTable(species: string): { itemId: string; min: number; max: number; chance: number }[] {
  const def = BEAST_BY_ID[species];
  if (!def) return [];
  const realm = huntRealm(def.tamingLevel);
  const out: { itemId: string; min: number; max: number; chance: number }[] = [];
  for (const m of Object.values(MONSTERS)) {
    if (m.boss || m.guardian || m.realm > realm) continue;
    for (const l of m.loot) {
      const it = ITEMS[l.itemId];
      if (!it || it.category !== 'material' || /^(beast_core_|line_core_|dao_seed_)/.test(l.itemId)) continue;
      out.push(l);
    }
  }
  return out;
}

export function setHunting(g: GameContext, uid: number, on: boolean): boolean {
  const beast = findBeast(g.state, uid);
  if (!beast) return false;
  if (!on) {
    beast.hunt = null;
    g.invalidate();
    return true;
  }
  if (huntBlocker(g.state, uid)) return false;
  beast.hunt ??= { killSec: 0, reportSec: 0, bag: {} };
  g.invalidate();
  return true;
}

function huntKill(g: GameContext, beast: BeastInstance, realm: number, pool: MonsterDef[]): void {
  const s = g.state;
  const m = pool[randInt(s.rng, 0, pool.length - 1)];
  if (!m || m.realm > realm) return;
  for (const l of m.loot) {
    const it = ITEMS[l.itemId];
    if (!it || it.category !== 'material' || /^(beast_core_|line_core_|dao_seed_)/.test(l.itemId)) continue;
    if (!chance(s.rng, l.chance)) continue;
    const qty = randInt(s.rng, l.min, l.max);
    if (qty <= 0) continue;
    addItem(s, l.itemId, qty);
    beast.hunt!.bag[l.itemId] = (beast.hunt!.bag[l.itemId] ?? 0) + qty;
    const line = `${it.name} ×${qty}`;
    beast.brought = [...(beast.brought ?? []), line].slice(-HUNT_RECENT);
  }
}

function tickHunts(g: GameContext, dt: number): void {
  const s = g.state;
  for (const beast of s.beasts.owned) {
    const hunt = beast.hunt;
    if (!hunt) continue;
    if (huntBlocker(s, beast.uid)) {
      beast.hunt = null;
      continue;
    }
    const def = BEAST_BY_ID[beast.species];
    if (!def) continue;
    const realm = huntRealm(def.tamingLevel);
    const pool = Object.values(MONSTERS).filter((m) => !m.boss && !m.guardian && m.realm <= realm && m.loot.length > 0);
    hunt.killSec += dt;
    hunt.reportSec += dt;
    const kills = Math.min(HUNT_MAX_KILLS_PER_TICK, Math.floor(hunt.killSec / HUNT_KILL_SEC));
    hunt.killSec = kills >= HUNT_MAX_KILLS_PER_TICK ? 0 : hunt.killSec - kills * HUNT_KILL_SEC;
    for (let i = 0; i < kills; i++) huntKill(g, beast, realm, pool);
    if (hunt.reportSec >= HUNT_REPORT_SEC) {
      hunt.reportSec = 0;
      const parts = Object.entries(hunt.bag).map(([id, n]) => `${ITEMS[id]?.name ?? id} ×${n}`);
      hunt.bag = {};
      if (parts.length) g.log(`🐾 Your ${beastName(beast)} comes home from the hunt with ${parts.slice(0, 6).join(', ')}${parts.length > 6 ? ' and more' : ''}.`, 'loot');
    }
    if (kills > 0) g.invalidate();
  }
}

// ── Beast layouts (Genocidio, 2026-12-05: "same as we have for formations or puppets") ──────────
//
// Who is at your side, slot by slot, and who is out hunting, kept under a name and laid out again
// with one press. A gear set already brings its companions; a layout is the whole pack, hunters too.

/** How many beast layouts a save keeps. */
export const BEAST_LAYOUTS_MAX = 5;

export function beastLayouts(state: GameState): BeastLayout[] {
  return state.beasts.layouts ?? [];
}

/** Keep the pack as it is now as layout `index` (a new one past the end). */
export function saveBeastLayout(state: GameState, index: number, name: string): boolean {
  const layouts = (state.beasts.layouts ??= []);
  if (index < 0 || index > layouts.length || index >= BEAST_LAYOUTS_MAX) return false;
  layouts[index] = {
    name: name.trim().slice(0, 24) || layouts[index]?.name || `Layout ${index + 1}`,
    companions: state.beasts.companions.slice(0, companionSlotCount(state)),
    hunting: state.beasts.owned.filter((b) => b.hunt).map((b) => b.uid),
  };
  return true;
}

export function deleteBeastLayout(state: GameState, index: number): void {
  const layouts = state.beasts.layouts;
  if (layouts && index >= 0 && index < layouts.length) layouts.splice(index, 1);
}

/** Whether the pack stands as this layout now: every open slot as it says, and the same beasts out hunting. */
export function beastLayoutInUse(state: GameState, layout: BeastLayout): boolean {
  const open = companionSlotCount(state);
  for (let i = 0; i < open; i++) if ((state.beasts.companions[i] ?? null) !== (layout.companions[i] ?? null)) return false;
  const hunting = state.beasts.owned.filter((b) => b.hunt).map((b) => b.uid);
  return hunting.length === layout.hunting.length && layout.hunting.every((uid) => hunting.includes(uid));
}

/** What laying a layout out would leave out, in words: beasts gone or breeding, and slots not open to you. */
export function beastLayoutMissing(state: GameState, layout: BeastLayout): string[] {
  const open = companionSlotCount(state);
  const out: string[] = [];
  const named = (uid: number) => {
    const b = findBeast(state, uid);
    return b ? beastName(b) : null;
  };
  layout.companions.forEach((uid, i) => {
    if (uid === null) return;
    const name = named(uid);
    if (!name) out.push(`a beast no longer yours (slot ${i + 1})`);
    else if (i >= open) out.push(`${name} (slot ${i + 1} is not open)`);
    else if (inPair(state, uid)) out.push(`${name} (in the pen)`);
  });
  for (const uid of layout.hunting) {
    const name = named(uid);
    if (!name) out.push('a hunter no longer yours');
    else if (inPair(state, uid)) out.push(`${name} (in the pen)`);
  }
  return out;
}

/**
 * Lay the pack out as a saved layout: every slot as it says (a beast gone or breeding leaves its slot
 * empty), then the hunters out and everyone else home. What could not be done is returned, not failed.
 */
export function loadBeastLayout(g: GameContext, index: number): string[] {
  const s = g.state;
  const layout = s.beasts.layouts?.[index];
  if (!layout) return [];
  const missing = beastLayoutMissing(s, layout);
  const open = companionSlotCount(s);
  // Home first: a hunter wanted at your side, and a companion wanted on the hunt, are free to move.
  for (const b of s.beasts.owned) if (b.hunt && !layout.hunting.includes(b.uid)) b.hunt = null;
  for (let i = 0; i < open; i++) s.beasts.companions[i] = null;
  for (let i = 0; i < open; i++) {
    const uid = layout.companions[i] ?? null;
    if (uid !== null && findBeast(s, uid) && !inPair(s, uid)) setCompanion(g, i, uid);
  }
  for (const uid of layout.hunting) {
    const b = findBeast(s, uid);
    if (b && !b.hunt && !huntBlocker(s, uid)) b.hunt = { killSec: 0, reportSec: 0, bag: {} };
  }
  g.log(missing.length ? `You call your beasts as ${layout.name}, short of: ${missing.join(', ')}.` : `You call your beasts as ${layout.name}.`, missing.length ? 'warning' : 'success');
  g.invalidate();
  return missing;
}
