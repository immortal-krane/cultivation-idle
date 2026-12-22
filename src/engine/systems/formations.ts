import { roomFor } from '../supporter';
import { FULL_GARDEN_UPKEEP } from '../../data/garden';
import { gardenFull } from './garden';
import { plotCount } from './farming';
import { spendStones } from '../state';
import { FORMATION_SLOT_LEVELS, FORMATIONS, type FormationDef } from '../../data/formations';
import { gradeMult, gradeNameOf, ITEMS } from '../../data/items';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { stepStamp } from '../stepMemo';
import { roomLevel } from './abode';
import { addItem, itemCount, removeItem, returnToRing } from './inventory';
import { skillLevel } from './skills';

// Cave abode formations. See docs/SPEC.md (M2) §5.

export function formationSlotCount(state: GameState): number {
  const level = skillLevel(state, 'formations');
  const fromSkill = FORMATION_SLOT_LEVELS.filter((l) => level >= l).length;
  return Math.min(state.formations.slots.length, fromSkill + roomLevel(state, 'formationCore'));
}

/** The array a disc lays out: a better disc's bonuses raised by its grade (Stage 15), and named for it. */
export function formationOf(itemId: string): FormationDef | undefined {
  const def = FORMATIONS[ITEMS[itemId]?.formation ?? ''];
  const m = gradeMult(itemId);
  if (!def || m === 1) return def;
  return { ...def, name: `${gradeNameOf(itemId)} ${def.name}`, modifiers: def.modifiers.map((x) => ({ key: x.key, value: Math.round(x.value * m * 1000) / 1000 })) };
}

export function installedFormations(state: GameState): FormationDef[] {
  const count = formationSlotCount(state);
  return state.formations.slots
    .slice(0, count)
    .map((id) => (id ? formationOf(id) : undefined))
    .filter((f): f is FormationDef => !!f);
}

/** The upkeep of the discs last added up, before the garden's share. */
let laid: { stamp: number; slots: GameState['formations']['slots'] | null; upkeep: number } = { stamp: -1, slots: null, upkeep: 0 };

export function upkeepPerHour(state: GameState): number {
  // Asked every tick (tickFormations), so no lists are built; a disc's grade leaves its upkeep alone.
  // Within a stretch of steps the discs lie where they lay (stepMemo.ts): laying one or lifting one is told to the game.
  const stamp = stepStamp();
  let sum = laid.upkeep;
  if (stamp < 0 || laid.stamp !== stamp || laid.slots !== state.formations.slots) {
    const count = formationSlotCount(state);
    sum = 0;
    for (let i = 0; i < count; i++) {
      const id = state.formations.slots[i];
      const def = id ? FORMATIONS[ITEMS[id]?.formation ?? ''] : undefined;
      if (def) sum += def.upkeepPerHour;
    }
    laid = { stamp, slots: state.formations.slots, upkeep: sum };
  }
  // A full garden feeds the arrays: a fifth off their upkeep (roadmap stage 58, systems/garden.ts).
  return roomLevel(state, 'herbGarden') > 0 && gardenFull(state, plotCount(state)) ? sum * FULL_GARDEN_UPKEEP : sum;
}

export function formationModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  if (!state.formations.powered) return [];
  return installedFormations(state).map((f) => ({ source: f.name, modifiers: f.modifiers }));
}

export function installFormation(g: GameContext, slot: number, itemId: string): boolean {
  const s = g.state;
  const def = ITEMS[itemId]?.formation ? FORMATIONS[ITEMS[itemId].formation!] : undefined;
  if (!def || slot < 0 || slot >= formationSlotCount(s) || itemCount(s, itemId) <= 0) return false;
  const current = s.formations.slots[slot];
  removeItem(s, itemId, 1);
  if (current) returnToRing(s, current);
  s.formations.slots[slot] = itemId;
  g.log(`You lay out the ${def.name}. Qi begins to flow along its flags.`, 'success');
  g.invalidate();
  return true;
}

export function removeFormation(g: GameContext, slot: number): void {
  const s = g.state;
  const current = s.formations.slots[slot];
  if (!current) return;
  returnToRing(s, current);
  s.formations.slots[slot] = null;
  g.invalidate();
}

/** Take every disc up, back to your ring. The number taken up. */
export function clearFormations(g: GameContext): number {
  const s = g.state;
  let n = 0;
  s.formations.slots.forEach((id, i) => {
    if (!id) return;
    returnToRing(s, id);
    s.formations.slots[i] = null;
    n++;
  });
  if (n) {
    g.log(`You take up ${n} formation ${n === 1 ? 'disc' : 'discs'}.`, 'info');
    g.invalidate();
  }
  return n;
}

/**
 * Set up to `count` discs of one formation in the empty open slots, as many as the ring holds: a
 * layout laid by hand was one slot at a time, 36 choices to clear and lay out again (allhailgingging,
 * 2026-12-04). The number laid.
 */
export function fillFormations(g: GameContext, itemId: string, count: number): number {
  const s = g.state;
  const def = formationOf(itemId);
  if (!def || count <= 0) return 0;
  let n = 0;
  for (let i = 0; i < formationSlotCount(s) && n < count; i++) {
    if (s.formations.slots[i] || itemCount(s, itemId) <= 0) continue;
    removeItem(s, itemId, 1);
    s.formations.slots[i] = itemId;
    n++;
  }
  if (n) {
    g.log(`You lay out ${n} ${def.name} ${n === 1 ? 'disc' : 'discs'}.`, 'success');
    g.invalidate();
  }
  return n;
}

export function tickFormations(g: GameContext, dt: number): void {
  const s = g.state;
  const cost = (upkeepPerHour(s) / 3600) * dt;
  if (cost <= 0) return;
  if (s.spiritStones >= cost) {
    spendStones(s, cost, 'Array upkeep');
    if (!s.formations.powered) {
      s.formations.powered = true;
      g.log('Spirit stones flow into your formations once more. They hum back to life.', 'success');
      g.invalidate();
    }
  } else if (s.formations.powered) {
    s.formations.powered = false;
    g.log('Your spirit stones run dry. The formations in your cave abode go dark.', 'warning');
    g.invalidate();
  }
}

// ── Presets (XjoeCZ, Inirlan) ─────────────────────────────

export const FORMATION_PRESETS_MAX = 6;

/** Keep the discs laid out now under a name, in a new place or over one already kept. */
export function saveFormationPreset(state: GameState, index: number, name: string): boolean {
  const presets = state.formations.presets;
  if (index < 0 || index > presets.length || index >= roomFor(FORMATION_PRESETS_MAX)) return false;
  presets[index] = { name: name.trim().slice(0, 24) || `Layout ${index + 1}`, slots: [...state.formations.slots] };
  return true;
}

export function deleteFormationPreset(state: GameState, index: number): void {
  state.formations.presets.splice(index, 1);
}

/** The discs a preset asks for that are neither laid out nor in your ring. */
export function presetMissing(state: GameState, index: number): string[] {
  const preset = state.formations.presets[index];
  if (!preset) return [];
  // Every disc laid out comes back before the preset goes down, so both count.
  const have: Record<string, number> = {};
  for (const id of state.formations.slots) if (id) have[id] = (have[id] ?? itemCount(state, id)) + 1;
  const missing: string[] = [];
  for (const id of preset.slots.slice(0, formationSlotCount(state))) {
    if (!id) continue;
    have[id] ??= itemCount(state, id);
    if (have[id] > 0) have[id]--;
    else missing.push(id);
  }
  return missing;
}

/** Change into a preset: every disc comes back to your ring, and what the preset asks for goes down. */
export function applyFormationPreset(g: GameContext, index: number): boolean {
  const preset = g.state.formations.presets[index];
  if (!preset) return false;
  layOut(g, preset.slots, preset.name);
  return true;
}

/** Lay out these discs (a preset's, or a gear set's): every disc comes back first. */
export function layOut(g: GameContext, slots: (string | null)[], name: string): void {
  const s = g.state;
  s.formations.slots.forEach((id, i) => {
    if (id) {
      addItem(s, id, 1);
      s.formations.slots[i] = null;
    }
  });
  let short = 0;
  slots.slice(0, formationSlotCount(s)).forEach((id, i) => {
    if (!id) return;
    if (itemCount(s, id) > 0) {
      removeItem(s, id, 1);
      s.formations.slots[i] = id;
    } else short++;
  });
  g.log(short ? `You lay out ${name}, short of ${short} ${short === 1 ? 'disc' : 'discs'}.` : `You lay out ${name}.`, short ? 'warning' : 'success');
  g.invalidate();
}
