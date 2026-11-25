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
} from '../../data/beasts';
import { ITEMS } from '../../data/items';
import type { Modifier, MonsterDef } from '../../data/types';
import { addStat, type BeastInstance, type GameContext, type GameState } from '../state';
import { roomLevel } from './abode';
import { addItem, itemCount, removeItem } from './inventory';
import { MAX_DAO_LEVEL } from '../../data/daos';
import { gainSkillXp, skillLevel } from './skills';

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
 * lower) or only with a heavenly root (the Yin-Yang Koi) bonds with its master instead. Being born
 * divine, and the Chaos Sovereign's beasts, are not set aside: those are what the beast is.
 */
export const DAO_WAIVES_BOND: ReadonlySet<string> = new Set(['demonic', 'heavenly']);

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
  addItem(g.state, inc.eggItem, 1);
  g.state.beasts.incubators[slot] = null;
}

function hatch(g: GameContext, slot: number): void {
  const s = g.state;
  const inc = s.beasts.incubators[slot]!;
  const species = SPECIES_BY_EGG[inc.eggItem];
  s.beasts.incubators[slot] = null;
  const beast: BeastInstance = { uid: s.beasts.nextUid++, species: species.id, xp: 0, bound: 0 };
  s.beasts.owned.push(beast);
  s.codex.beasts[species.id] = (s.codex.beasts[species.id] ?? 0) + 1;
  addStat(s, 'beastsHatched');
  if (species.bindableBy === 'chaos') addStat(s, 'chaosBeastsHatched');
  gainSkillXp(g, 'beastTaming', HATCH_TAMING_XP_PER_LEVEL * (species.tamingLevel + 1));
  g.log(`The egg cracks open, a ${species.name} ${species.icon} blinks up at you!`, 'loot');
  // Your first beast joins you automatically.
  const free = s.beasts.companions.findIndex((c, i) => c === null && i < companionSlotCount(s));
  const hasCompanion = s.beasts.companions.filter((c) => c !== null).length > 0;
  if (free >= 0 && !hasCompanion) {
    s.beasts.companions[free] = beast.uid;
    g.invalidate();
  }
}

export function tickBeasts(g: GameContext, dt: number): void {
  const s = g.state;
  const count = incubatorCount(s);
  for (let i = 0; i < count; i++) {
    const inc = s.beasts.incubators[i];
    if (!inc) continue;
    const species = SPECIES_BY_EGG[inc.eggItem];
    if (!species) {
      s.beasts.incubators[i] = null;
      continue;
    }
    inc.progressSec += dt * waitSpeed(s) * tideBeastMult(s);
    if (inc.progressSec >= species.hatchSec) hatch(g, i);
  }
}

/** Beast xp an item grants when fed (0 if inedible). */
export function feedValue(itemId: string): number {
  if (FEED_XP[itemId]) return FEED_XP[itemId];
  const food = ITEMS[itemId]?.food;
  return food ? Math.round(food.heal / 10) : 0;
}

/** How much experience one of this food gives a beast now, with Beast Taming's ability and the tide. */
export function feedEach(state: GameState, itemId: string): number {
  return feedValue(itemId) * (1 + abilityValue(state, 'beastTaming') / 100) * tideBeastMult(state);
}

/** How many of a food bring a beast to `level` (at most your taming limit): what "to the next level" feeds. */
export function foodsToLevel(state: GameState, uid: number, itemId: string, level: number): number {
  const beast = findBeast(state, uid);
  const each = feedEach(state, itemId);
  if (!beast || each <= 0) return 0;
  const target = beastXpForLevel(Math.min(level, beastLevelCap(state)));
  return Math.max(0, Math.ceil((target - beast.xp) / each));
}

export function feedBeast(g: GameContext, uid: number, itemId: string, qty = 1): number {
  const s = g.state;
  const beast = findBeast(s, uid);
  const value = feedValue(itemId);
  if (!beast || value <= 0) return 0;
  const cap = beastLevelCap(s);
  let fed = 0;
  const before = beastLevel(s, beast);
  // Feed one at a time so nothing is wasted once the beast reaches its tamer's cap.
  while (fed < qty && itemCount(s, itemId) > 0 && beastLevelFromXp(beast.xp) < cap) {
    removeItem(s, itemId, 1);
    beast.xp += feedEach(s, itemId);
    fed++;
  }
  if (fed === 0) {
    g.log(`${BEAST_BY_ID[beast.species].name} is too full to grow further. Raise your Beast Taming level.`, 'warning');
    return 0;
  }
  gainSkillXp(g, 'beastTaming', value * fed * FEED_TAMING_XP_MULT);
  addStat(s, 'beastsFed', fed);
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
    if (!findBeast(s, uid)) return;
    s.beasts.companions = s.beasts.companions.map((c) => (c === uid ? null : c));
  }
  s.beasts.companions[slot] = uid;
  g.invalidate();
}

export function releaseBeast(g: GameContext, uid: number): void {
  const s = g.state;
  const beast = findBeast(s, uid);
  if (!beast) return;
  const level = beastLevel(s, beast);
  s.beasts.owned = s.beasts.owned.filter((b) => b.uid !== uid);
  s.beasts.companions = s.beasts.companions.map((c) => (c === uid ? null : c));
  gainSkillXp(g, 'beastTaming', level * 20);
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
  const boost = boundBoost(beast);
  return BEAST_BY_ID[beast.species].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * level * boost * 100) / 100 }));
}

/** What the spares bound into a beast are worth: so much more of everything it gives and strikes. */
export function boundBoost(beast: BeastInstance): number {
  return 1 + BIND_BONUS * Math.min(MAX_BOUND, beast.bound ?? 0);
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
  gainSkillXp(g, 'beastTaming', level * 10);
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
  return BEAST_BY_ID[beast.species].combatPower * (0.5 + Math.min(level, 50) / 50 + Math.max(0, level - 50) / 100) * boundBoost(beast);
}

export function onCompanionKill(g: GameContext, m: MonsterDef): void {
  const companions = activeCompanions(g.state);
  if (!companions.length) return;
  for (const b of companions) b.xp += m.pathXp * KILL_BEAST_XP_MULT;
  gainSkillXp(g, 'beastTaming', m.pathXp * KILL_TAMING_XP_MULT * companions.length);
}
