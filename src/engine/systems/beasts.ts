import { companionSlotsFor } from '../../data/abode';
import {
  BEAST_BY_ID,
  BEAST_MAX_LEVEL,
  beastLevelFromXp,
  FEED_TAMING_XP_MULT,
  FEED_XP,
  HATCH_TAMING_XP_PER_LEVEL,
  KILL_BEAST_XP_MULT,
  KILL_TAMING_XP_MULT,
  SPECIES_BY_EGG,
} from '../../data/beasts';
import { ITEMS } from '../../data/items';
import type { Modifier, MonsterDef } from '../../data/types';
import { addStat, type BeastInstance, type GameContext, type GameState } from '../state';
import { roomLevel } from './abode';
import { addItem, itemCount, removeItem } from './inventory';
import { gainSkillXp, skillLevel } from './skills';

// Beast Taming. See docs/SPEC.md (M6) §2.

export function incubatorCount(state: GameState): number {
  return Math.min(state.beasts.incubators.length, roomLevel(state, 'beastPen'));
}

export function companionSlotCount(state: GameState): number {
  return Math.min(state.beasts.companions.length, companionSlotsFor(roomLevel(state, 'beastPen')));
}

/** A beast cannot grow beyond its tamer's Beast Taming level. */
export function beastLevelCap(state: GameState): number {
  return Math.min(BEAST_MAX_LEVEL, skillLevel(state, 'beastTaming'));
}

export function beastLevel(state: GameState, beast: BeastInstance): number {
  return beastLevelFromXp(beast.xp, beastLevelCap(state));
}

export function findBeast(state: GameState, uid: number): BeastInstance | undefined {
  return state.beasts.owned.find((b) => b.uid === uid);
}

export function eggCheck(state: GameState, eggItem: string): { ok: boolean; reason?: string } {
  const species = SPECIES_BY_EGG[eggItem];
  if (!species) return { ok: false, reason: 'Not an egg' };
  if (itemCount(state, eggItem) <= 0) return { ok: false, reason: 'You have no such egg' };
  if (skillLevel(state, 'beastTaming') < species.tamingLevel) return { ok: false, reason: `Requires Beast Taming ${species.tamingLevel}` };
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
  const beast: BeastInstance = { uid: s.beasts.nextUid++, species: species.id, xp: 0 };
  s.beasts.owned.push(beast);
  s.codex.beasts[species.id] = (s.codex.beasts[species.id] ?? 0) + 1;
  addStat(s, 'beastsHatched');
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
    inc.progressSec += dt;
    if (inc.progressSec >= species.hatchSec) hatch(g, i);
  }
}

/** Beast xp an item grants when fed (0 if inedible). */
export function feedValue(itemId: string): number {
  if (FEED_XP[itemId]) return FEED_XP[itemId];
  const food = ITEMS[itemId]?.food;
  return food ? Math.round(food.heal / 10) : 0;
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
    beast.xp += value;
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
  return BEAST_BY_ID[beast.species].perLevel.map((m) => ({ key: m.key, value: m.value * level }));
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
  return BEAST_BY_ID[beast.species].combatPower * (0.5 + Math.min(level, 50) / 50 + Math.max(0, level - 50) / 100);
}

export function onCompanionKill(g: GameContext, m: MonsterDef): void {
  const companions = activeCompanions(g.state);
  if (!companions.length) return;
  for (const b of companions) b.xp += m.pathXp * KILL_BEAST_XP_MULT;
  gainSkillXp(g, 'beastTaming', m.pathXp * KILL_TAMING_XP_MULT * companions.length);
}
