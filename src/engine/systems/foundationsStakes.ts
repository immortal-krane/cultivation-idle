// What a pill, a meal, a talisman or a formation disc costs and gives, said where it is used
// (the Foundations audit, 8 Dec 2026). Read only: nothing here changes the game.
//
// - doseStakes: a dose's gain now, and the cost of taking another, with the body's overall toxicity
//   kept apart from its resistance to this one pill.
// - stockStakes: how long a held stack lasts at the keep-up rate, and what else spends the same stack.
// - useBasis: whether a gain is one use, per blow or bolt, or held per hour of upkeep.

import { ITEMS } from '../../data/items';
import { FORMATIONS } from '../../data/formations';
import { SKILL_ACTIONS } from '../../data/skills';
import { RESISTANCE_CAP, RESISTANCE_DECAY_PER_DAY } from '../../data/resistance';
import { DAY_REAL_SEC } from '../../data/time';
import type { GameContext, GameState } from '../state';
import { toxicityThreshold } from '../stats';
import { abilityValue } from './daoAbilities';
import { mealDuration, pillDose, pillPreview } from './inventory';
import { toxicityDecayPerSec } from './cultivation';
import { autoBuffOf, autoBuffWhen, isIncense, keptUp, type AutoBuffWhen } from './autoBuffs';
import { dailyUpkeep } from './gu';

// ── Doses ────────────────────────────────────────────────

/** One dose now, and what another would cost. Null for what is not taken as a dose. */
export interface DoseStakes {
  /** What one gives now, in your own numbers (pillPreview). */
  gives: string[];
  /** Strength of this dose and of the one after it, 0..1. */
  efficacy: number;
  nextEfficacy: number;
  /** The body's overall toxicity, from every pill: before, the dose's share, after, and the limit. */
  toxicityFrom: number;
  toxicityAdded: number;
  toxicityTo: number;
  toxicityLimit: number;
  /** Real seconds for the body to clear this dose's toxicity again. */
  toxicityClearSec: number;
  /** Resistance to this one pill only, in percent: before, after, and whether it hits the cap. */
  resistanceFrom: number;
  resistanceTo: number;
  resistanceAtCap: boolean;
  /** Real seconds for that resistance to fade to nothing if the pill is left alone. */
  resistanceFadeSec: number;
  /** A book pill builds no resistance. */
  noResistance: boolean;
  refused?: string;
}

export function doseStakes(g: GameContext, itemId: string): DoseStakes | null {
  const pill = ITEMS[itemId]?.pill;
  if (!pill) return null;
  const preview = pillPreview(g, itemId);
  const dose = pillDose(g, itemId);
  if (!preview || !dose) return null;
  const mods = g.mods();
  const decay = toxicityDecayPerSec(mods);
  return {
    gives: preview.gives,
    efficacy: preview.efficacy,
    nextEfficacy: preview.nextEfficacy,
    toxicityFrom: preview.toxicityFrom,
    toxicityAdded: dose.toxicityAdded,
    toxicityTo: dose.toxicityTo,
    toxicityLimit: toxicityThreshold(mods),
    toxicityClearSec: decay > 0 ? dose.toxicityAdded / decay : 0,
    resistanceFrom: dose.resistanceFrom,
    resistanceTo: dose.resistanceTo,
    resistanceAtCap: !pill.book && dose.resistanceTo >= RESISTANCE_CAP,
    resistanceFadeSec: (dose.resistanceTo / RESISTANCE_DECAY_PER_DAY) * DAY_REAL_SEC,
    noResistance: !!pill.book,
    ...(preview.refused ? { refused: preview.refused } : {}),
  };
}

// ── Stock ────────────────────────────────────────────────

/** Another use that spends the same stack, in a few words ("your Gu eat 3 a day"). */
export interface OtherSpend {
  kind: 'keepUp' | 'gu' | 'autoHeal' | 'autoEat' | 'belt' | 'routine' | 'queue';
  words: string;
  /** For Gu: real seconds of food the stack holds at their daily bill. */
  lastsSec?: number;
}

export interface StockStakes {
  held: number;
  /** How long one use's bonus lasts, in real seconds; null when it is not timed (incense, a plain dish). */
  perUseSec: number | null;
  /** The whole stack, one after another at the keep-up rate; null when not timed. */
  lastsSec: number | null;
  /** While doing what it is taken again (for a kept-up item). */
  when: AutoBuffWhen | null;
  /** Everything else that spends this stack. */
  others: OtherSpend[];
}

/** How long one use of a timed bonus lasts, in real seconds, or null. */
export function perUseSeconds(state: GameState, itemId: string): number | null {
  const def = ITEMS[itemId];
  if (!def || isIncense(itemId)) return null;
  if (def.pill?.buff) return def.pill.buff.durationSec * (1 + abilityValue(state, 'eternity') / 100);
  if (def.talisman?.buff) return def.talisman.buff.durationSec;
  if (def.food?.buff) return mealDuration(state, def.food.buff.durationSec);
  return null;
}

const baseOf = (id: string) => ITEMS[id]?.baseId ?? id;

/**
 * How long the stack lasts and what else draws on it. `except` leaves out the use the caller is
 * already showing (a Keep up row need not say it is kept up).
 */
export function stockStakes(state: GameState, itemId: string, except?: OtherSpend['kind']): StockStakes {
  const held = Math.floor(state.bank[itemId] ?? 0);
  const perUseSec = perUseSeconds(state, itemId);
  const others: OtherSpend[] = [];
  if (keptUp(state, itemId) && autoBuffOf(itemId)) {
    others.push({ kind: 'keepUp', words: 'kept up' });
  }
  const gu = dailyUpkeep(state).find((b) => baseOf(b.itemId) === baseOf(itemId) && b.qty > 0);
  if (gu) {
    others.push({ kind: 'gu', words: `your Gu eat ${gu.qty} a day`, lastsSec: Math.floor(gu.have / gu.qty) * DAY_REAL_SEC });
  }
  if (state.autoHeal.itemId === itemId) others.push({ kind: 'autoHeal', words: `taken to heal in fights below ${state.autoHeal.thresholdPct}% vitality` });
  if (state.physique.autoEat.itemId === itemId) others.push({ kind: 'autoEat', words: `eaten while tempering below ${state.physique.autoEat.thresholdPct}% vitality` });
  if (state.talismanBelt.includes(itemId)) others.push({ kind: 'belt', words: 'on your talisman belt' });
  const usesIt = (actionId: string) => SKILL_ACTIONS[actionId]?.inputs.some((i) => baseOf(i.itemId) === baseOf(itemId)) ?? false;
  for (const r of state.routines) {
    if (r.jobs.some((j) => j.kind === 'craft' && usesIt(j.actionId))) others.push({ kind: 'routine', words: `the routine “${r.name}”` });
  }
  if (state.activityQueue.some((j) => j.kind === 'craft' && usesIt(j.actionId))) others.push({ kind: 'queue', words: 'a craft in your queue' });
  return {
    held,
    perUseSec,
    lastsSec: perUseSec === null ? null : perUseSec * held,
    when: autoBuffOf(itemId) ? autoBuffWhen(itemId) : null,
    others: others.filter((o) => o.kind !== except),
  };
}

// ── One use or per hour ──────────────────────────────────

export type UseBasisKind = 'once' | 'perBlow' | 'perRise' | 'perCoat' | 'perBolt' | 'perHour';

/** On what terms a talisman or a formation disc gives its gain. */
export interface UseBasis {
  kind: UseBasisKind;
  /** One use's bonus time (once), the gap between blows or rises (perBlow, perRise), blows per coat (perCoat). */
  sec?: number;
  blows?: number;
  /** A formation's spirit stones an hour. */
  perHour?: number;
}

export function useBasis(itemId: string): UseBasis | null {
  const def = ITEMS[itemId];
  if (!def) return null;
  if (def.formation && FORMATIONS[def.formation]) return { kind: 'perHour', perHour: FORMATIONS[def.formation].upkeepPerHour };
  if (itemId === 'lightning_warding_talisman') return { kind: 'perBolt' };
  const t = def.talisman;
  if (!t) return null;
  if (t.buff) return { kind: 'once', sec: t.buff.durationSec };
  switch (t.combat?.kind) {
    case 'attack':
      return { kind: 'perBlow', sec: t.combat.cooldownSec };
    case 'shield':
      return { kind: 'perRise', sec: t.combat.cooldownSec };
    case 'coat':
      return { kind: 'perCoat', blows: t.combat.blows };
    case 'escape':
      return { kind: 'once' };
    default:
      return null;
  }
}
