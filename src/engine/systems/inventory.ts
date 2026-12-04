import { parseSlip, SLIP_HEAD_START } from '../../data/jadeSlips';
import { methodName } from './soul';
import { earnStones } from '../state';
import { sellValue } from './unions';
import { seasonToxicityMult } from './weather';
import { abilityValue, atUnity } from './daoAbilities';
import { TECHNIQUES } from '../../data/combat';
import { gradedItemId, gradesOf, isGraded, ITEMS } from '../../data/items';
import { PILL_GRADES } from '../../data/crafting';
import { LONGEVITY_DIMINISH } from '../../data/legacy';
import { MANUALS } from '../../data/manuals';
import { ACQUIRED_BY_ID } from '../../data/physiques';
import { realmTitle } from '../../data/realms';
import type { EquipSlot, PathId, PillEffect } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { pillEfficacy, playerStats } from '../stats';
import { addCultivatedQi, addStability, purityCap } from './circulation';
import { tradeBlocker } from './place';
import { natalKeptLine, natalSpares } from './natal';
import { potency, RESISTANCE_CAP, RESISTANCE_PER_DOSE } from '../../data/resistance';
import { amount as amountText } from '../numText';

export function itemCount(state: GameState, itemId: string): number {
  return state.bank[itemId] ?? 0;
}

export function addItem(state: GameState, itemId: string, qty: number): void {
  if (qty <= 0) return;
  state.bank[itemId] = (state.bank[itemId] ?? 0) + qty;
  const base = ITEMS[itemId]?.baseId ?? itemId;
  state.codex.items[base] = (state.codex.items[base] ?? 0) + qty;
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
  if (!def?.equip || itemCount(s, itemId) <= 0) return;
  if (s.player.realm < def.equip.realmReq) {
    g.log(`${def.name} requires ${realmTitle(def.equip.realmReq)}.`, 'warning');
    return;
  }
  const slot = def.equip.slot;
  const current = s.equipment[slot];
  removeItem(s, itemId, 1);
  if (current) addItem(s, current, 1);
  s.equipment[slot] = itemId;
  g.invalidate();
  clampVitals(g);
}

export function unequipSlot(g: GameContext, slot: EquipSlot): void {
  const current = g.state.equipment[slot];
  if (!current) return;
  addItem(g.state, current, 1);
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

/** Consume a pill outside of breakthroughs. Returns false if it could not be used. */
/**
 * What one of a pill would do for you now, worked the way consumePill works it (the roadmap's stage
 * 52: a pill that says what it will do before you take it): its strength after toxicity and your
 * body's resistance to it, what it gives in your own numbers, and toxicity before and after. Also
 * how strong the next one would be, since each dose dulls the one after. Null for what is not taken
 * this way (a breakthrough pill, or nothing held).
 */
export interface PillPreview {
  efficacy: number;
  nextEfficacy: number;
  toxicityFrom: number;
  toxicityTo: number;
  gives: string[];
}

export function pillPreview(g: GameContext, itemId: string): PillPreview | null {
  const s = g.state;
  const pill = ITEMS[itemId]?.pill;
  if (!pill || isBreakthroughOnly(pill)) return null;
  const resistance = pill.book ? 0 : (s.resistance.byPill[itemId] ?? 0);
  const mods = g.mods();
  const efficacy = pill.book ? 1 : pillEfficacy(s.player.toxicity, mods) * potency(resistance);
  const toxicityTo = s.player.toxicity + pill.toxicity * (1 - abilityValue(s, 'medicine') / 100) * seasonToxicityMult(s);
  const nextResistance = pill.book ? 0 : Math.min(RESISTANCE_CAP, resistance + RESISTANCE_PER_DOSE * (atUnity(s, 'medicine') ? 0.5 : 1));
  const nextEfficacy = pill.book ? 1 : pillEfficacy(toxicityTo, mods) * potency(nextResistance);
  const gives: string[] = [];
  if (pill.heal) gives.push(`${amountText(pill.heal * efficacy)} vitality`);
  if (pill.cultivation) gives.push(`${amountText(pill.cultivation * efficacy * (1 + s.player.realm * 4))} qi`);
  if (pill.stability) gives.push(`${amountText(pill.stability * efficacy)} stability`);
  if (pill.purity) gives.push(`${amountText(pill.purity * efficacy)} purity`);
  if (pill.rootPurity) gives.push(`+${pill.rootPurity} purity to every spirit root`);
  if (pill.lifespan) {
    const used = s.player.longevityPills[ITEMS[itemId].baseId ?? itemId] ?? 0;
    gives.push(`${(pill.lifespan * efficacy * Math.pow(LONGEVITY_DIMINISH, used)).toFixed(1)} years of lifespan`);
  }
  if (pill.buff) gives.push(`${pill.buff.name} for ${Math.round((pill.buff.durationSec * (1 + abilityValue(s, 'eternity') / 100)) / 60)} min, at ${Math.round(efficacy * 100)}% strength`);
  return { efficacy, nextEfficacy, toxicityFrom: s.player.toxicity, toxicityTo, gives };
}

export function consumePill(g: GameContext, itemId: string, silent = false): boolean {
  const s = g.state;
  const c = s.circulation;
  const def = ITEMS[itemId];
  const pill = def?.pill;
  if (!pill || itemCount(s, itemId) <= 0) return false;
  if (isBreakthroughOnly(pill)) {
    if (!silent) g.log(`${def.name} is used when attempting a breakthrough.`, 'warning');
    return false;
  }
  if (pill.stability && c.phase === 'accumulate' && !pill.heal && !pill.buff && !pill.purity) {
    if (!silent) g.log(`${def.name} can only consolidate a base that is settling or stabilizing.`, 'warning');
    return false;
  }

  // Global toxicity dulls everything; resistance dulls this particular pill (docs/SPEC.md (M13) §1).
  const resistance = pill.book ? 0 : (s.resistance.byPill[itemId] ?? 0);
  const efficacy = pill.book ? 1 : pillEfficacy(s.player.toxicity, g.mods()) * potency(resistance);
  removeItem(s, itemId, 1);
  s.player.toxicity += pill.toxicity * (1 - abilityValue(s, 'medicine') / 100) * seasonToxicityMult(s);
  if (!pill.book) s.resistance.byPill[itemId] = Math.min(RESISTANCE_CAP, resistance + RESISTANCE_PER_DOSE * (atUnity(s, 'medicine') ? 0.5 : 1));
  if (resistance < RESISTANCE_CAP && s.resistance.byPill[itemId] >= RESISTANCE_CAP && !silent) {
    g.log(`Your body has stopped answering ${def.name}. Leave it alone a while, or purge.`, 'warning');
  }

  if (pill.heal) {
    const stats = playerStats(s, g.mods());
    s.player.hp = Math.min(stats.maxHp, s.player.hp + pill.heal * efficacy);
  }
  if (pill.cultivation) {
    addCultivatedQi(g, pill.cultivation * efficacy * (1 + s.player.realm * 4));
  }
  if (pill.rootPurity) {
    for (const e of s.player.root.elements) e.purity = Math.min(100, e.purity + pill.rootPurity);
    g.log('Your spirit roots grow purer.', 'success');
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
    g.log(`Life force floods your body: +${years.toFixed(1)} years of lifespan.`, 'success');
    g.invalidate();
  }

  if (!silent) {
    const note = efficacy < 1 ? ` (toxicity: ${Math.round(efficacy * 100)}% efficacy)` : '';
    g.log(`Consumed ${def.name}${note}.`, efficacy < 1 ? 'warning' : 'info');
  }
  return true;
}

export const MEAL_BUFF_ID = 'meal';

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
  s.player.hp = atUnity(s, 'cooking') ? stats.maxHp : Math.min(stats.maxHp, s.player.hp + food.heal);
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

/** Use any consumable item: pill, food or buff talisman. */
/** A healing pill in a fight washes out a venom tide, and breaks the Trial of Thrift (data/bossHabits.ts, daoTrials.ts). */
function healedInFight(state: GameState): void {
  const c = state.combat;
  if (!c) return;
  if (c.habit) c.habit.stacks = 0;
  if (c.trial) c.trial.healed = true;
}

export function useItem(g: GameContext, itemId: string, silent = false): boolean {
  const def = ITEMS[itemId];
  if (def?.pill?.heal || def?.food?.heal) healedInFight(g.state);
  if (def?.pill) return consumePill(g, itemId, silent);
  if (def?.food) return consumeFood(g, itemId, silent);
  if (def?.talisman?.buff) return useTalismanBuff(g, itemId, silent);
  return false;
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
  if (t.kind === 'method') return state.player.foundMethods?.includes(t.id) ?? false;
  const list = t.kind === 'manual' ? state.player.learnedManuals : t.kind === 'technique' ? state.player.learnedTechniques : state.physique.learned;
  return list.includes(t.id);
}

export function readManual(g: GameContext, itemId: string): void {
  const s = g.state;
  const def = ITEMS[itemId];
  if (!def?.teaches || itemCount(s, itemId) <= 0) return;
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
  if (!saved) return 0;
  let changed = 0;
  for (const [slot, id] of Object.entries(saved) as [EquipSlot, string | null][]) {
    if (!id || s.equipment[slot] === id) continue;
    const def = ITEMS[id];
    if (!def?.equip || def.equip.slot !== slot || itemCount(s, id) <= 0 || s.player.realm < def.equip.realmReq) continue;
    removeItem(s, id, 1);
    const current = s.equipment[slot];
    if (current) addItem(s, current, 1);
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
  let eaten = 0;
  while (itemCount(g.state, itemId) > 0 && g.state.player.hp < playerStats(g.state, g.mods()).maxHp - 0.5) {
    if (!consumeFood(g, itemId, true)) break;
    eaten++;
  }
  if (eaten) g.log(`You eat ${eaten} × ${def.name} and are full.`, 'info');
  else g.log('You are already at full vitality.', 'info');
  return eaten;
}
