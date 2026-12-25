import { nextWheelArt, sutraRing } from './sixPaths';
import { familiarDose, noteFamiliarDose } from './imprintLife';
import { longevityScale } from '../../data/lifespan';
import { holds, refusedBy } from './disciplines';
import { pillHealShare } from './races';
import { RACE_NUMBERS, raceOf } from '../../data/races';
import { parseSlip, SLIP_HEAD_START } from '../../data/jadeSlips';
import { methodName } from './soul';
import { earnStones } from '../state';
import { sellValue } from './unions';
import { seasonToxicityMult } from './weather';
import { abilityValue, atUnity } from './daoAbilities';
import { TECHNIQUES } from '../../data/combat';
import { doseItemId, gradedItemId, gradesOf, isGraded, ITEMS, splittable } from '../../data/items';
import { PILL_GRADES } from '../../data/crafting';
import { LONGEVITY_DIMINISH } from '../../data/legacy';
import { MANUALS } from '../../data/manuals';
import { ACQUIRED_BY_ID } from '../../data/physiques';
import { realmTitle } from '../../data/realms';
import type { EquipSlot, PathId, PillEffect } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { pillEfficacy, playerStats, toxicityThreshold } from '../stats';
import { addCultivatedQi, addStability, purityCap } from './circulation';
import { tradeBlocker } from './place';
import { natalKeptLine, natalSpares } from './natal';
import { potency, RESISTANCE_CAP, RESISTANCE_PER_DOSE } from '../../data/resistance';
import { amount as amountText } from '../numText';

export function itemCount(state: GameState, itemId: string): number {
  // A name every object answers to ("constructor") is no item (security audit, 2026-12-22).
  const held = state.bank[itemId];
  return typeof held === 'number' ? held : 0;
}

export function addItem(state: GameState, itemId: string, qty: number): void {
  if (qty <= 0) return;
  state.bank[itemId] = (state.bank[itemId] ?? 0) + qty;
  const base = ITEMS[itemId]?.baseId ?? itemId;
  state.codex.items[base] = (state.codex.items[base] ?? 0) + qty;
}

/**
 * Put back in the ring something you already had: a worn piece taken off or set aside for another,
 * a tool or disc replaced, an egg lifted from its nest. It moves; it is not obtained again, so the
 * Codex's "Obtained" count stays as it was (it counted every unequip as a new find).
 */
export function returnToRing(state: GameState, itemId: string, qty = 1): void {
  if (qty <= 0) return;
  state.bank[itemId] = (state.bank[itemId] ?? 0) + qty;
}

// ── Paying a cost in pills ──────────────────────────────────────────────────────────────────────
//
// Alchemy makes a pill at a grade (Low, Mid, High, Peak), and each grade is an item of its own:
// `body_tempering_pill_low`, `body_tempering_pill`, `body_tempering_pill_high`. A recipe, a tempering
// session or an opportunity that asks for a Body Tempering Pill used to count only the Mid-Grade
// one, so a player whose furnace turned out High-Grade pills had none as far as the cost was
// concerned. A cost in pills now takes any grade, and spends the lowest first, so the best are kept
// for eating. Eating a pill, and every other use of a particular item, still uses exactly that item.

/** The items that answer a cost for this one, in the order they are spent: every grade of a pill, lowest first. */
export function costIds(itemId: string): string[] {
  const def = ITEMS[itemId];
  if (!def?.pill || def.baseId || !isGraded(itemId)) return [itemId];
  return PILL_GRADES.map((g) => gradedItemId(itemId, PILL_GRADES.indexOf(g)));
}

/**
 * How many of an item a payment may take: all the ring holds, less the copy a natal bond lives in
 * (systems/natal.ts). Two companions treasure a piece of gear, and a friend's trade or a companion's
 * wish took it in any grade, the bonded copy included (AD-0077). Only gear can be bound.
 */
function spareOf(state: GameState, id: string): number {
  return ITEMS[id]?.equip ? natalSpares(state, id) : itemCount(state, id);
}

/** How many you hold of these items together: all of it, or by `count`, only what may be paid away. */
function haveOf(state: GameState, ids: string[], count: (state: GameState, id: string) => number = itemCount): number {
  return ids.reduce((sum, id) => sum + count(state, id), 0);
}

/**
 * Take this many from these items, in order. Takes nothing unless all of it can be taken, and never
 * the copy a natal bond lives in.
 */
function takeFrom(state: GameState, ids: string[], qty: number): boolean {
  if (haveOf(state, ids, spareOf) < qty) return false;
  let left = qty;
  for (const id of ids) {
    const take = Math.min(left, spareOf(state, id));
    if (take > 0) removeItem(state, id, take);
    left -= take;
    if (left <= 0) break;
  }
  return true;
}

/**
 * How many you hold toward a cost of this item: every grade of it, for a pill. Everything in the
 * ring counts, a natal treasure's bonded copy too: the queue reads this as how many you hold ("until
 * you hold ten"), and it has to agree with what the ring shows. No cost in the game names a piece of
 * gear (natalKept.test.ts keeps that so), so a bonded copy never comes into what payCost takes.
 */
export function haveForCost(state: GameState, itemId: string): number {
  return haveOf(state, costIds(itemId));
}

/**
 * How many of what a recipe makes you hold, in any grade: a Fine talisman, a Heaven-Made array and a
 * forged piece are the thing that was asked for. A queued Make counted only the plain grade, so a
 * good crafter's job never counted and ran until the materials were gone (player reports,
 * 2026-12-10). No recipe takes a graded ingredient except a pill's, so this never calls an
 * ingredient held that a cost could not spend.
 */
export function haveMade(state: GameState, itemId: string): number {
  let total = 0;
  for (const id of Object.keys(state.bank)) {
    const plain = id.split('@')[0];
    if (plain === itemId || ITEMS[plain]?.baseId === itemId) total += state.bank[id];
  }
  return total;
}

/** Pay a cost of this item, lowest grade first. Takes nothing unless all of it can be paid. */
export function payCost(state: GameState, itemId: string, qty: number): boolean {
  return takeFrom(state, costIds(itemId), qty);
}

/**
 * Every grade of an item, plainest first: a dish, talisman or piece of gear as well as a pill. For
 * what someone treasures, where a better make is still the thing they asked for (costs keep to
 * costIds, so a recipe never eats your best gear).
 */
export function anyGradeIds(itemId: string): string[] {
  const def = ITEMS[itemId];
  if (!def || def.baseId || !isGraded(itemId)) return [itemId];
  return gradesOf(itemId).map((_, i) => gradedItemId(itemId, i));
}

/**
 * How many you could hand over of an item in any grade. What someone treasures can be a piece of
 * gear, so this leaves out the copy a natal bond lives in; natalStaysNote (systems/natal.ts) says so
 * where the count comes up one short of what the ring shows.
 */
export function haveAnyGrade(state: GameState, itemId: string): number {
  return haveOf(state, anyGradeIds(itemId), spareOf);
}

/** Hand over this many of an item in any grade, plainest first. Takes nothing unless all can go. */
export function payAnyGrade(state: GameState, itemId: string, qty: number): boolean {
  return takeFrom(state, anyGradeIds(itemId), qty);
}

export function removeItem(state: GameState, itemId: string, qty: number): boolean {
  // Whole things only. A part left part of an item in the ring, and a negative number added to it
  // (fair-play audit F2, docs/LOOPHOLE-AUDIT-2026-12-07.md).
  if (!Number.isInteger(qty) || qty < 0) return false;
  const have = state.bank[itemId] ?? 0;
  if (have < qty) return false;
  if (have === qty) delete state.bank[itemId];
  else state.bank[itemId] = have - qty;
  return true;
}

/**
 * Why you cannot sell what you are carrying, or null when you can.
 *
 * Selling used to work from anywhere, including halfway across a swamp with nobody in it, because
 * the game had no markets to sell to. It has six now. Goods change hands over a counter, so the
 * storage ring is a bag rather than a shopfront, and hauling a load of loot back to a city is a
 * decision rather than a keystroke.
 */
export function sellBlocker(state: GameState): string | null {
  return tradeBlocker(state, 'market');
}

export function sellItem(g: GameContext, itemId: string, qty: number): void {
  // Whole things only: half a sword sold left half of one in the ring (fair-play audit F2).
  if (!Number.isInteger(qty) || qty < 1) return;
  const def = ITEMS[itemId];
  const held = Math.min(qty, itemCount(g.state, itemId));
  if (!def || held <= 0) return;
  if (sellBlocker(g.state)) return;
  // Locked in the ring (systems/settlement.ts, isLocked), by its plain id.
  if ((g.state.locked ?? []).includes(def.baseId ?? itemId)) return;
  // The copy a natal bond lives in is never sold; a spare of it is (systems/natal.ts).
  const amount = Math.min(held, natalSpares(g.state, itemId));
  if (amount <= 0) {
    g.log(natalKeptLine(itemId), 'warning');
    return;
  }
  removeItem(g.state, itemId, amount);
  // A craft union's hallmark adds to what its craft makes (roadmap stage 58, systems/unions.ts).
  const stones = sellValue(g.state, itemId) * amount;
  earnStones(g.state, stones, 'Selling');
  g.log(`Sold ${amount}× ${def.name} for ${amountText(stones)} spirit stones.`, 'info');
}

export function equipItem(g: GameContext, itemId: string): void {
  const s = g.state;
  const def = ITEMS[itemId];
  // A whole one: half a sword (left by an old part-sale) was worn as a whole and taken off as one,
  // a copy each time (fair-play audit F2, docs/LOOPHOLE-AUDIT-2026-12-07.md).
  if (!def?.equip || itemCount(s, itemId) < 1) return;
  if (refusedBy(g, 'bareHands')) return;
  if (s.player.realm < def.equip.realmReq) {
    g.log(`${def.name} requires ${realmTitle(def.equip.realmReq)}.`, 'warning');
    return;
  }
  const slot = def.equip.slot;
  const current = s.equipment[slot];
  if (!removeItem(s, itemId, 1)) return;
  if (current) returnToRing(s, current);
  s.equipment[slot] = itemId;
  g.invalidate();
  clampVitals(g);
}

export function unequipSlot(g: GameContext, slot: EquipSlot): void {
  const current = g.state.equipment[slot];
  if (!current) return;
  returnToRing(g.state, current);
  g.state.equipment[slot] = null;
  g.invalidate();
  clampVitals(g);
}

export function clampVitals(g: GameContext): void {
  const stats = playerStats(g.state, g.mods());
  g.state.player.hp = Math.min(g.state.player.hp, stats.maxHp);
  g.state.player.qi = Math.min(g.state.player.qi, stats.maxQi);
}

/** Pills whose only effect is a breakthrough bonus are consumed during the attempt, not directly. */
/**
 * Whether a pill belongs on the Cultivation page's list: not one kept for a breakthrough, and not one
 * that only heals. One that also cures an injury or a deviation stays (Inirlan: the Blood Jade Rebirth
 * Pill mends meridians and calms the heart, and its healing is the least of what it does).
 */
export function isCultivationPill(pill: PillEffect): boolean {
  return !isBreakthroughOnly(pill) && !(pill.heal && !pill.buff && !pill.purity && !pill.cleanse?.length);
}

export function isBreakthroughOnly(pill: PillEffect): boolean {
  return (!!pill.breakthroughBonus || !!pill.breachBonus) && !pill.heal && !pill.buff && !pill.cultivation && !pill.purity && !pill.stability && !pill.turbulence && !pill.cleanse;
}

/** Pill impurities: every pill muddies qi purity a little, in proportion to its toxicity. */
export const PILL_IMPURITY_PER_TOXICITY = 0.15;

/**
 * One dose of a pill as it would go now, worked once and read by everything that gives one: the
 * ring's preview, a single use, "Use as many as is safe", and a secret realm's supplies. Its strength
 * after toxicity and your body's resistance to it, the toxicity it adds after the Dao of Medicine and
 * the season, and the resistance it leaves behind.
 */
/**
 * Whose resistance a pill builds: its own, or for a dose split by a Moon Hare Spirit, the whole pill's,
 * so splitting a pill never sidesteps what taking it teaches the body (data/races.ts).
 */
export function resistanceKey(itemId: string): string {
  return ITEMS[itemId]?.doseOf ?? itemId;
}

/**
 * Split one whole healing pill into doses (a Moon Hare Spirit, roadmap stage 63). They go to the ring as
 * the pill they were: nothing is newly obtained. Null when it can be done, or why not.
 */
export function splitBlocker(state: GameState, itemId: string): string | null {
  if (raceOf(state).id !== 'hare') return 'Only a Moon Hare Spirit splits pills';
  if (!splittable(ITEMS[itemId])) return 'Only a healing pill splits, and not a dose of one';
  if (itemCount(state, itemId) <= 0) return 'You have none';
  return null;
}

export function splitPill(g: GameContext, itemId: string, qty = 1): number {
  const s = g.state;
  let n = 0;
  while (n < qty && !splitBlocker(s, itemId)) {
    removeItem(s, itemId, 1);
    returnToRing(s, doseItemId(itemId), RACE_NUMBERS.hareDoses);
    n++;
  }
  if (n) g.log(`🐇 You pound ${n === 1 ? 'a' : n} ${ITEMS[itemId].name} into ${n * RACE_NUMBERS.hareDoses} doses.`, 'info');
  return n;
}

export interface PillDose {
  efficacy: number;
  resistanceFrom: number;
  resistanceTo: number;
  toxicityAdded: number;
  toxicityTo: number;
}

export function pillDose(g: GameContext, itemId: string): PillDose | null {
  const s = g.state;
  const pill = ITEMS[itemId]?.pill;
  if (!pill) return null;
  const resistanceFrom = pill.book ? 0 : (s.resistance.byPill[resistanceKey(itemId)] ?? 0);
  const efficacy = pill.book ? 1 : pillEfficacy(s.player.toxicity, g.mods()) * potency(resistanceFrom);
  // Seasoned Meridians (Imprint Tree): the familiar pill's first dose in a realm leaves no toxicity.
  const toxicityAdded = familiarDose(s, itemId) ? 0 : pill.toxicity * (1 - abilityValue(s, 'medicine') / 100) * seasonToxicityMult(s);
  const resistanceTo = pill.book ? 0 : Math.min(RESISTANCE_CAP, resistanceFrom + RESISTANCE_PER_DOSE * (atUnity(s, 'medicine') ? 0.5 : 1));
  return { efficacy, resistanceFrom, resistanceTo, toxicityAdded, toxicityTo: s.player.toxicity + toxicityAdded };
}

/**
 * Pay for one dose: the pill leaves the ring, its toxicity and the resistance it leaves are taken
 * on, once. What it does is the caller's (consumePill for you, useSupplies for an expedition's own
 * vitality). Returns the strength it was taken at.
 */
export function takeDose(g: GameContext, itemId: string, silent = false): number {
  const s = g.state;
  const dose = pillDose(g, itemId)!;
  removeItem(s, itemId, 1);
  noteFamiliarDose(s, itemId);
  s.player.toxicity = dose.toxicityTo;
  if (!ITEMS[itemId].pill!.book) s.resistance.byPill[resistanceKey(itemId)] = dose.resistanceTo;
  if (dose.resistanceFrom < RESISTANCE_CAP && dose.resistanceTo >= RESISTANCE_CAP && !silent) {
    g.log(`Your body has stopped answering ${ITEMS[itemId].name}. Leave it alone a while, or purge.`, 'warning');
  }
  return dose.efficacy;
}

/** What a pill that purifies the roots would add to each of them now: up to its amount, never past 100. */
export function rootGains(state: GameState, pill: PillEffect): { element: string; from: number; gain: number }[] {
  return state.player.root.elements.map((e) => ({ element: e.element, from: e.purity, gain: Math.max(0, Math.min(pill.rootPurity ?? 0, 100 - e.purity)) }));
}

/** Whether a pill does anything at all besides purifying the roots. */
function onlyPurifiesRoots(pill: PillEffect): boolean {
  return !!pill.rootPurity && !pill.heal && !pill.cultivation && !pill.stability && !pill.purity && !pill.turbulence && !pill.cleanse?.length && !pill.buff && !pill.lifespan;
}

/**
 * Why a pill cannot be taken now, or would be wasted, in a few words ("every spirit root is already
 * at 100 purity"); null when it can. Read by a single use, by bulk use and by the ring's preview, so
 * a refused dose leaves the ring, resistance and you exactly as they were.
 */
export function pillRefusal(g: GameContext, itemId: string): string | null {
  const s = g.state;
  const pill = ITEMS[itemId]?.pill;
  if (!pill) return 'it is not a pill';
  if (itemCount(s, itemId) <= 0) return 'you have none left';
  if (isBreakthroughOnly(pill)) return 'it is used when attempting a breakthrough';
  if (pill.stability && s.circulation.phase === 'accumulate' && !pill.heal && !pill.buff && !pill.purity) return 'it can only consolidate a base that is settling or stabilizing';
  if (onlyPurifiesRoots(pill) && rootGains(s, pill).every((r) => r.gain <= 0)) return 'every spirit root is already at 100 purity';
  return null;
}

/**
 * Why "Use as many as is safe" (and Use 5, Use 10) takes no more of a pill: anything that refuses a
 * single dose, a body that has stopped answering it, or a dose whose toxicity would go over your limit.
 * Worked from pillDose, the same toxicity the dose itself adds. Null to take another.
 */
export function bulkStop(g: GameContext, itemId: string): string | null {
  const refused = pillRefusal(g, itemId);
  if (refused) return refused;
  const dose = pillDose(g, itemId)!;
  if (!ITEMS[itemId].pill!.book && dose.resistanceFrom >= RESISTANCE_CAP) return 'resistance reached its limit';
  const limit = toxicityThreshold(g.mods());
  // A dose that lands exactly on the limit is within it (a hair of rounding is not "over").
  if (dose.toxicityTo > limit + 1e-9) return `another would carry your toxicity to ${Math.round(dose.toxicityTo)}, over your limit of ${Math.round(limit)}`;
  return null;
}

const elementName = (e: string) => e.charAt(0).toUpperCase() + e.slice(1);

/**
 * What one of a pill would do for you now, worked the way consumePill works it (the roadmap's stage
 * 52: a pill that says what it will do before you take it): its strength after toxicity and your
 * body's resistance to it, what it gives in your own numbers (only the vitality you are missing, only
 * the purity a root has room for), and toxicity before and after. Also how strong the next one would
 * be, since each dose dulls the one after. `refused`: why it would not be taken now. Null for what is
 * not taken this way (a breakthrough pill).
 */
export interface PillPreview {
  efficacy: number;
  nextEfficacy: number;
  toxicityFrom: number;
  toxicityTo: number;
  gives: string[];
  /** What it takes the place of, when an effect of the same kind is running now (pillReplaces). */
  replaces?: string;
  refused?: string;
}

/**
 * What a pill's effect would take the place of now, and whether that is a step up. Every grade of a
 * pill shares one effect, and so do the Qi-Gathering Pills of all the late realms, so the last one
 * taken is the one that counts, even when it is the weaker.
 */
export function pillReplaces(g: GameContext, itemId: string, efficacy: number): string | null {
  const buff = ITEMS[itemId]?.pill?.buff;
  const running = buff && g.state.buffs.find((b) => b.id === buff.id);
  if (!buff || !running) return null;
  const now = running.modifiers.reduce((n, m) => n + m.value, 0);
  const then = buff.modifiers.reduce((n, m) => n + m.value * efficacy, 0);
  const left = Math.max(1, Math.ceil(running.remainingSec / 60));
  const step = Math.abs(then - now) < 0.05 ? 'the same strength, so only its time starts again' : then > now ? 'this one is stronger' : 'this one is weaker';
  return `Takes the place of ${running.name}, ${left} min left: ${step}`;
}

export function pillPreview(g: GameContext, itemId: string): PillPreview | null {
  const s = g.state;
  const pill = ITEMS[itemId]?.pill;
  if (!pill || isBreakthroughOnly(pill)) return null;
  const dose = pillDose(g, itemId)!;
  const mods = g.mods();
  const { efficacy, toxicityTo } = dose;
  const nextEfficacy = pill.book ? 1 : pillEfficacy(toxicityTo, mods) * potency(dose.resistanceTo);
  const gives: string[] = [];
  if (pill.heal) {
    const missing = Math.max(0, playerStats(s, mods).maxHp - s.player.hp);
    const healed = Math.min(pill.heal * efficacy * pillHealShare(s), missing);
    if (healed <= 0) gives.push('no vitality (you are at full)');
    else gives.push(`${amountText(healed)} vitality${healed < pill.heal * efficacy * pillHealShare(s) - 0.5 ? ' (all you are missing)' : ''}`);
  }
  if (pill.cultivation) gives.push(`${amountText(pill.cultivation * efficacy * (1 + s.player.realm * 4))} qi`);
  if (pill.stability) gives.push(`${amountText(pill.stability * efficacy)} stability`);
  if (pill.purity) gives.push(`${amountText(pill.purity * efficacy)} purity`);
  if (pill.rootPurity) {
    const roots = rootGains(s, pill);
    if (roots.every((r) => r.gain === pill.rootPurity)) gives.push(`+${pill.rootPurity} purity to every spirit root`);
    else gives.push(roots.map((r) => (r.gain > 0 ? `${elementName(r.element)} root +${r.gain} (to ${r.from + r.gain})` : `${elementName(r.element)} root nothing (already 100)`)).join(', '));
  }
  if (pill.cleanse?.length) {
    const cured = s.buffs.filter((b) => pill.cleanse!.includes(b.id));
    if (cured.length) gives.push(`cures ${cured.map((b) => b.name).join(', ')}`);
  }
  if (pill.lifespan) {
    const used = s.player.longevityPills[ITEMS[itemId].baseId ?? itemId] ?? 0;
    // The plain years at this pill's strength now, and the rest of the same share of this realm's longer life.
    gives.push(`${amountText(Math.round(pill.lifespan * Math.pow(LONGEVITY_DIMINISH, used) * (efficacy + longevityScale(s.player.realm) - 1) * 10) / 10)} years of lifespan`);
  }
  if (pill.buff) gives.push(`${pill.buff.name} for ${Math.round((pill.buff.durationSec * (1 + abilityValue(s, 'eternity') / 100)) / 60)} min, at ${Math.round(efficacy * 100)}% strength`);
  const refused = pillRefusal(g, itemId) ?? undefined;
  const replaces = pillReplaces(g, itemId, efficacy) ?? undefined;
  return { efficacy, nextEfficacy, toxicityFrom: s.player.toxicity, toxicityTo, gives, replaces, refused };
}

export function consumePill(g: GameContext, itemId: string, silent = false): boolean {
  const s = g.state;
  const c = s.circulation;
  const def = ITEMS[itemId];
  const pill = def?.pill;
  if (!pill || itemCount(s, itemId) <= 0) return false;
  const refused = pillRefusal(g, itemId);
  if (refused) {
    // Refused before anything is taken: the ring, resistance and you are as they were.
    if (!silent) g.log(`${def.name}: ${refused}.`, 'warning');
    return false;
  }

  // Global toxicity dulls everything; resistance dulls this particular pill (docs/SPEC.md (M13) §1).
  const efficacy = takeDose(g, itemId, silent);

  if (pill.heal) {
    const stats = playerStats(s, g.mods());
    s.player.hp = Math.min(stats.maxHp, s.player.hp + pill.heal * efficacy * pillHealShare(s));
  }
  if (pill.cultivation) {
    addCultivatedQi(g, pill.cultivation * efficacy * (1 + s.player.realm * 4));
  }
  if (pill.rootPurity) {
    for (const e of s.player.root.elements) e.purity = Math.min(100, e.purity + pill.rootPurity);
    if (!silent) g.log('Your spirit roots grow purer.', 'success');
    g.invalidate();
  }
  if (pill.purity) c.purity += pill.purity * efficacy;
  c.purity = Math.max(0, Math.min(purityCap(g), c.purity - pill.toxicity * PILL_IMPURITY_PER_TOXICITY));
  if (pill.turbulence) c.turbulence = Math.max(0, c.turbulence + pill.turbulence * efficacy);
  if (pill.stability) addStability(g, pill.stability * efficacy);
  if (pill.cleanse) {
    const cured = s.buffs.filter((b) => pill.cleanse!.includes(b.id));
    if (cured.length) {
      s.buffs = s.buffs.filter((b) => !pill.cleanse!.includes(b.id));
      g.log(`Cured: ${cured.map((b) => b.name).join(', ')}.`, 'success');
      g.invalidate();
    }
  }
  if (pill.buff) {
    const existing = s.buffs.find((b) => b.id === pill.buff!.id);
    const modifiers = pill.buff.modifiers.map((m) => ({ key: m.key, value: m.value * efficacy }));
    if (existing) {
      existing.remainingSec = pill.buff.durationSec * (1 + abilityValue(s, 'eternity') / 100);
      existing.modifiers = modifiers;
    } else {
      s.buffs.push({ id: pill.buff.id, name: pill.buff.name, kind: 'pill', modifiers, remainingSec: pill.buff.durationSec * (1 + abilityValue(s, 'eternity') / 100), ...(pill.buff.after ? { after: pill.buff.after } : {}) });
    }
    g.invalidate();
  }

  if (pill.lifespan) {
    const base = def.baseId ?? itemId;
    const used = s.player.longevityPills[base] ?? 0;
    const years = pill.lifespan * efficacy * Math.pow(LONGEVITY_DIMINISH, used);
    s.player.longevityPills[base] = used + 1;
    s.player.lifespanBonus += years;
    // Its share of this realm's longer life comes on top, and grows with every realm (legacy.ts, longevityPillYears).
    const scaled = years + pill.lifespan * Math.pow(LONGEVITY_DIMINISH, used) * (longevityScale(s.player.realm) - 1);
    g.log(`Life force floods your body: +${amountText(Math.round(scaled * 10) / 10)} years of lifespan.`, 'success');
    g.invalidate();
  }

  if (!silent) {
    const note = efficacy < 1 ? ` (toxicity: ${Math.round(efficacy * 100)}% efficacy)` : '';
    g.log(`Consumed ${def.name}${note}.`, efficacy < 1 ? 'warning' : 'info');
  }
  return true;
}

export const MEAL_BUFF_ID = 'meal';
/** The share of your health a dish heals on top of its own under The Feast, the Dao of Cooking's unity (data/daoUnity.ts). */
export const FEAST_HEAL_SHARE = 0.1;

export function healAmount(itemId: string | null): number {
  const def = itemId ? ITEMS[itemId] : undefined;
  return def?.pill?.heal ?? def?.food?.heal ?? 0;
}

/** How long a dish's blessing lasts when you eat it: its own time, lengthened by the Dao of Cooking. */
export function mealDuration(state: GameState, durationSec: number): number {
  return durationSec * (1 + abilityValue(state, 'cooking') / 100);
}

/** The meal's blessing now holding, if any: one at a time, from food or tea. */
export function activeMeal(state: GameState) {
  return state.buffs.find((b) => b.id === MEAL_BUFF_ID) ?? null;
}

/**
 * What ordering this would do to the meal you have (a player, 2026-11-21): nothing held yet, the same
 * blessing refreshed to its full time, or another's taken away and replaced.
 */
export function mealOutcome(state: GameState, name: string, durationSec: number): { kind: 'new' | 'refresh' | 'replace'; current: string | null; leftSec: number; newSec: number } {
  const cur = activeMeal(state);
  if (!cur) return { kind: 'new', current: null, leftSec: 0, newSec: durationSec };
  return { kind: cur.name === name ? 'refresh' : 'replace', current: cur.name, leftSec: cur.remainingSec, newSec: durationSec };
}

/** Food heals without toxicity and grants one meal buff at a time. */
export function consumeFood(g: GameContext, itemId: string, silent = false): boolean {
  const s = g.state;
  const def = ITEMS[itemId];
  const food = def?.food;
  if (!food || itemCount(s, itemId) <= 0) return false;
  removeItem(s, itemId, 1);
  const stats = playerStats(s, g.mods());
  // The Feast (Dao of Cooking's unity): a dish heals its own amount and a tenth of your health. It healed
  // to full, which made one Spirit Rice worth any healing pill in any fight; then three times the dish,
  // which was nothing next to a late realm's health (both changed 2026-12-10).
  s.player.hp = Math.min(stats.maxHp, s.player.hp + food.heal + (atUnity(s, 'cooking') ? stats.maxHp * FEAST_HEAL_SHARE : 0));
  // One meal at a time: a second dish's buff takes the place of the first, and says so (cerel had a
  // mooncake and a tea and could not tell why only one held).
  const before = s.buffs.find((b) => b.id === MEAL_BUFF_ID);
  if (food.buff) {
    s.buffs = s.buffs.filter((b) => b.id !== MEAL_BUFF_ID);
    s.buffs.push({ id: MEAL_BUFF_ID, name: food.buff.name, kind: 'pill', modifiers: food.buff.modifiers, remainingSec: mealDuration(s, food.buff.durationSec) });
    g.invalidate();
  }
  const replaced = food.buff && before && before.name !== food.buff.name ? ` ${food.buff.name} takes the place of ${before.name}: one meal's blessing holds at a time.` : '';
  if (!silent) g.log(`You eat the ${def.name}.${replaced}`, 'info');
  return true;
}

export function useTalismanBuff(g: GameContext, itemId: string, silent = false): boolean {
  const s = g.state;
  const def = ITEMS[itemId];
  const buff = def?.talisman?.buff;
  if (!buff || itemCount(s, itemId) <= 0) return false;
  removeItem(s, itemId, 1);
  s.buffs = s.buffs.filter((b) => b.id !== buff.id);
  s.buffs.push({ id: buff.id, name: buff.name, kind: 'pill', modifiers: buff.modifiers, remainingSec: buff.durationSec });
  if (!silent) g.log(`The ${def.name} burns away in a swirl of light.`, 'info');
  g.invalidate();
  return true;
}

/** How often they have swallowed healing since they were opened: a fight by hand has no combat state to wash the venom out of (steam/terror.ts). Not saved. */
export const healings = new WeakMap<GameState, number>();

/**
 * Healing taken in a fight, once it has really been taken (an item with no copies changes nothing).
 * Two rules, kept apart:
 * - Venom tide (data/bossHabits.ts): any healing swallowed, pill or dish, washes the venom out.
 * - The Trial of Thrift (data/daoTrials.ts): "without a healing pill", as written. A dish is not a pill.
 */
export function healedInFight(state: GameState, byPill: boolean): void {
  healings.set(state, (healings.get(state) ?? 0) + 1);
  const c = state.combat;
  if (!c) return;
  if (c.habit) c.habit.stacks = 0;
  if (c.trial && byPill) c.trial.healed = true;
}

/** Use any consumable item: pill, food or buff talisman. */
export function useItem(g: GameContext, itemId: string, silent = false): boolean {
  const def = ITEMS[itemId];
  let used = false;
  if (def?.pill) used = consumePill(g, itemId, silent);
  else if (def?.food) used = consumeFood(g, itemId, silent);
  else if (def?.talisman?.buff) used = useTalismanBuff(g, itemId, silent);
  if (used && (def?.pill?.heal || def?.food?.heal)) healedInFight(g.state, !!def.pill?.heal);
  return used;
}

export function setTalismanSlot(g: GameContext, slot: number, itemId: string | null): void {
  const belt = g.state.talismanBelt;
  if (slot < 0 || slot >= belt.length) return;
  if (itemId && !ITEMS[itemId]?.talisman?.combat) return;
  g.state.talismanBelt = belt.map((id, i) => (i === slot ? itemId : id === itemId ? null : id));
}

/** Whether a scroll teaches something you already know, so the ring can say so before you try. */
export function alreadyKnows(state: GameState, itemId: string): boolean {
  const t = ITEMS[itemId]?.teaches;
  if (!t) return false;
  // A wheel sutra is spent only when it has an art of its ring left to teach (systems/sixPaths.ts).
  const ring = sutraRing(itemId);
  if (ring) return !nextWheelArt(state, ring);
  if (t.kind === 'method') return state.player.foundMethods?.includes(t.id) ?? false;
  const list = t.kind === 'manual' ? state.player.learnedManuals : t.kind === 'technique' ? state.player.learnedTechniques : state.physique.learned;
  return list.includes(t.id);
}

export function readManual(g: GameContext, itemId: string): void {
  const s = g.state;
  const def = ITEMS[itemId];
  if (!def?.teaches || itemCount(s, itemId) <= 0) return;
  // Self-Taught: no art from a scroll, a jade slip or a wheel sutra; manuals and methods are allowed.
  if (def.teaches.kind === 'technique' && refusedBy(g, 'selfTaught')) return;
  const ring = sutraRing(itemId);
  if (ring) {
    const art = nextWheelArt(s, ring);
    if (!art) {
      g.log(`The sutra's words slide past you: your ${ring === 'merit' ? 'Golden Ring of Merit' : 'Crimson Ring of Sin'} has not turned far enough for another of its roads, or you know them all.`, 'warning');
      return;
    }
    removeItem(s, itemId, 1);
    s.player.learnedTechniques.push(art.id);
    s.codex.techniques[art.id] = 1;
    g.log(`You comprehend ${art.name}! Any martial path can belt it.`, 'success');
    return;
  }
  const { kind, id } = def.teaches;
  // A path's own body or soul method (roadmap stage 64): kept apart from the arts.
  if (kind === 'method') s.player.foundMethods ??= [];
  const list = kind === 'manual' ? s.player.learnedManuals : kind === 'technique' ? s.player.learnedTechniques : kind === 'method' ? s.player.foundMethods! : s.physique.learned;
  const name = kind === 'manual' ? MANUALS[id]?.name : kind === 'technique' ? TECHNIQUES[id]?.name : kind === 'method' ? methodName(id) : `the method of the ${ACQUIRED_BY_ID[id]?.name}`;
  if (list.includes(id)) {
    g.log(`You have already comprehended ${name}.`, 'warning');
    return;
  }
  removeItem(s, itemId, 1);
  list.push(id);
  if (kind === 'technique') s.codex.techniques[id] = 1;
  // A jade slip gives a head start on the art's first mastery (roadmap stage 61, data/jadeSlips.ts).
  const slip = parseSlip(itemId);
  if (slip && kind === 'technique') {
    s.techniqueMastery[id] = Math.max(s.techniqueMastery[id] ?? 0, SLIP_HEAD_START);
    g.log(`It was written by ${slip.maker}.`, 'info');
  }
  g.log(`You comprehend ${name}!`, 'success');
}

/**
 * The scrolls in the ring that reading would teach something now: what "Comprehend all" reads. A
 * scroll marked as junk is meant for sale and is left; jade slips come first, so their head start is
 * not lost to a plain scroll of the same art.
 */
export function unreadScrolls(state: GameState): string[] {
  const selfTaught = holds(state, 'selfTaught');
  return Object.keys(state.bank)
    .filter((id) => {
      const t = ITEMS[id]?.teaches;
      return !!t && itemCount(state, id) > 0 && !alreadyKnows(state, id) && !state.junk.includes(id) && !(selfTaught && t.kind === 'technique');
    })
    .sort((a, b) => Number(!!parseSlip(b)) - Number(!!parseSlip(a)));
}

/** Read every unread scroll, each as `readManual` would one at a time. The number read. */
export function comprehendAllScrolls(g: GameContext): number {
  const s = g.state;
  let read = 0;
  for (const id of unreadScrolls(s)) {
    // A wheel sutra teaches one art a copy, while its ring has another to teach.
    while (itemCount(s, id) > 0 && !alreadyKnows(s, id)) {
      const had = itemCount(s, id);
      readManual(g, id);
      if (itemCount(s, id) === had) break;
      read++;
    }
  }
  return read;
}

// ── Gear remembered per path (the Storage Ring pass) ─────────────────────────────────────────────

/** Remember what is worn as the active path's gear. */
export function rememberGear(state: GameState): void {
  state.player.gearByPath ??= {};
  state.player.gearByPath[state.player.activePath] = { ...state.equipment };
}

/**
 * Put on what was last worn on this path, piece by piece, where it is still in the ring and your
 * realm allows it. How many pieces changed.
 */
export function wearPathGear(g: GameContext, path: PathId): number {
  const s = g.state;
  const saved = s.player.gearByPath?.[path];
  if (!saved || holds(s, 'bareHands')) return 0;
  let changed = 0;
  for (const [slot, id] of Object.entries(saved) as [EquipSlot, string | null][]) {
    if (!id || s.equipment[slot] === id) continue;
    const def = ITEMS[id];
    if (!def?.equip || def.equip.slot !== slot || s.player.realm < def.equip.realmReq) continue;
    // A whole one, taken from the ring, or nothing is worn (see equipItem).
    if (!removeItem(s, id, 1)) continue;
    const current = s.equipment[slot];
    if (current) returnToRing(s, current);
    s.equipment[slot] = id;
    changed++;
  }
  if (changed) {
    g.invalidate();
    clampVitals(g);
  }
  return changed;
}

/** Whether using several of this at once adds up, rather than only refreshing the same effect. */
export function usesStack(itemId: string): 'pill' | 'food' | null {
  const def = ITEMS[itemId];
  const p = def?.pill;
  // Healing stops at full and buffs only refresh, so neither is worth taking in a row.
  if (p && !isBreakthroughOnly(p) && (p.cultivation || p.purity || p.stability || p.lifespan || p.rootPurity)) return 'pill';
  if (def?.food?.heal) return 'food';
  return null;
}

/** Eat this food until your vitality is full or it runs out. How many were eaten. */
export function eatUntilFull(g: GameContext, itemId: string): number {
  const def = ITEMS[itemId];
  if (!def?.food?.heal) return 0;
  const s = g.state;
  const maxHp = () => playerStats(s, g.mods()).maxHp;
  const full = () => s.player.hp >= maxHp() - 0.5;
  const hpBefore = s.player.hp;
  let eaten = 0;
  while (itemCount(s, itemId) > 0 && !full()) {
    if (!consumeFood(g, itemId, true)) break;
    eaten++;
  }
  // Each dish swallowed in a fight counts as healing there, as one eaten by hand does.
  if (eaten) healedInFight(s, false);
  const vit = (hp: number) => Math.floor(hp);
  const now = `${vit(s.player.hp)} of ${vit(maxHp())}`;
  if (!eaten && full()) g.log(`You are already at full vitality (${now}).`, 'info');
  else if (!eaten) g.log(`You have no ${def.name} left to eat. Vitality ${now}.`, 'warning');
  else if (full()) g.log(`You eat ${eaten} × ${def.name}: vitality ${vit(hpBefore)} → ${now}, full.`, 'info');
  else g.log(`You eat ${eaten} × ${def.name}, the last you had: vitality ${vit(hpBefore)} → ${now}. Not yet full.`, 'warning');
  return eaten;
}
