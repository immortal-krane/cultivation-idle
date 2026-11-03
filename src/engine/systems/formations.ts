import { spendStones } from '../state';
import { FORMATION_SLOT_LEVELS, FORMATIONS, type FormationDef } from '../../data/formations';
import { gradeMult, gradeNameOf, ITEMS } from '../../data/items';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { roomLevel } from './abode';
import { addItem, itemCount, removeItem } from './inventory';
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

export function upkeepPerHour(state: GameState): number {
  return installedFormations(state).reduce((sum, f) => sum + f.upkeepPerHour, 0);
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
  if (current) addItem(s, current, 1);
  s.formations.slots[slot] = itemId;
  g.log(`You lay out the ${def.name}. Qi begins to flow along its flags.`, 'success');
  g.invalidate();
  return true;
}

export function removeFormation(g: GameContext, slot: number): void {
  const s = g.state;
  const current = s.formations.slots[slot];
  if (!current) return;
  addItem(s, current, 1);
  s.formations.slots[slot] = null;
  g.invalidate();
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
