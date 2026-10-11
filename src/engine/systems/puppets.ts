import { combatPuppetSlotFor, workerSlotsFor, workshopSpeedBonus } from '../../data/abode';
import { ITEMS } from '../../data/items';
import { PUPPET_BY_ITEM, PUPPET_XP_MULT, type PuppetDef } from '../../data/puppets';
import { SKILL_ACTIONS } from '../../data/skills';
import type { Modifier } from '../../data/types';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { roomLevel } from './abode';
import { addItem, itemCount, removeItem } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { canPerform, effectiveInterval, gainSkillXp } from './skills';

// Puppetry. See docs/SPEC.md (M6) §3.

export function workerSlotCount(state: GameState): number {
  return Math.min(state.puppets.workers.length, workerSlotsFor(roomLevel(state, 'puppetWorkshop')));
}

export function hasCombatPuppetSlot(state: GameState): boolean {
  return combatPuppetSlotFor(roomLevel(state, 'puppetWorkshop'));
}

export function workerSpeed(state: GameState, puppet: PuppetDef): number {
  return (puppet.speed ?? 0) * (1 + workshopSpeedBonus(roomLevel(state, 'puppetWorkshop')));
}

export function installWorker(g: GameContext, slot: number, itemId: string): boolean {
  const s = g.state;
  const def = PUPPET_BY_ITEM[itemId];
  if (!def || def.kind !== 'worker' || slot < 0 || slot >= workerSlotCount(s) || itemCount(s, itemId) <= 0) return false;
  const w = s.puppets.workers[slot];
  removeItem(s, itemId, 1);
  if (w.puppet) addItem(s, w.puppet, 1);
  w.puppet = itemId;
  w.progressSec = 0;
  if (w.actionId && !def.skills?.includes(SKILL_ACTIONS[w.actionId]?.skill)) w.actionId = null;
  g.log(`The ${def.name} clatters to life in your workshop.`, 'success');
  g.invalidate();
  return true;
}

export function removeWorker(g: GameContext, slot: number): void {
  const w = g.state.puppets.workers[slot];
  if (!w?.puppet) return;
  addItem(g.state, w.puppet, 1);
  w.puppet = null;
  w.progressSec = 0;
  g.invalidate();
}

/** Actions a worker puppet may be set to: gathering actions its skills cover. */
export function workerActionCheck(state: GameState, slot: number, actionId: string): { ok: boolean; reason?: string } {
  const w = state.puppets.workers[slot];
  const def = SKILL_ACTIONS[actionId];
  const puppet = w?.puppet ? PUPPET_BY_ITEM[w.puppet] : undefined;
  if (!def || !puppet) return { ok: false, reason: 'No puppet' };
  if (!puppet.skills?.includes(def.skill)) return { ok: false, reason: `${puppet.name} cannot do that` };
  if (def.inputs.length) return { ok: false, reason: 'Puppets only gather' };
  return canPerform(state, def);
}

export function setWorkerAction(g: GameContext, slot: number, actionId: string | null): void {
  const w = g.state.puppets.workers[slot];
  if (!w) return;
  if (actionId !== null && !workerActionCheck(g.state, slot, actionId).ok) return;
  w.actionId = actionId;
  w.progressSec = 0;
}

export function setCombatPuppet(g: GameContext, itemId: string | null): void {
  const s = g.state;
  if (itemId !== null) {
    const def = PUPPET_BY_ITEM[itemId];
    if (!def || def.kind !== 'combat' || !hasCombatPuppetSlot(s) || itemCount(s, itemId) <= 0) return;
    removeItem(s, itemId, 1);
  }
  if (s.puppets.combat) addItem(s, s.puppets.combat, 1);
  s.puppets.combat = itemId;
  if (itemId) g.log(`The ${ITEMS[itemId].name} takes up its post beside you.`, 'success');
  g.invalidate();
}

export function activeCombatPuppet(state: GameState): PuppetDef | null {
  if (!state.puppets.combat || !hasCombatPuppetSlot(state)) return null;
  return PUPPET_BY_ITEM[state.puppets.combat] ?? null;
}

export function puppetModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const p = activeCombatPuppet(state);
  const out = p?.modifiers ? [{ source: p.name, modifiers: p.modifiers }] : [];
  // A worker that tends the fields does so from its slot, whatever it has been set to gather.
  for (let i = 0; i < workerSlotCount(state); i++) {
    const w = PUPPET_BY_ITEM[state.puppets.workers[i]?.puppet ?? ''];
    if (w?.kind === 'worker' && w.modifiers) out.push({ source: w.name, modifiers: w.modifiers });
  }
  return out;
}

/** A puppet's find is announced only when it comes less often than this. */
const RARE_FIND = 0.05;

export function tickPuppets(g: GameContext, dt: number): void {
  const s = g.state;
  const count = workerSlotCount(s);
  for (let i = 0; i < count; i++) {
    const w = s.puppets.workers[i];
    if (!w.puppet || !w.actionId) continue;
    const puppet = PUPPET_BY_ITEM[w.puppet];
    const def = SKILL_ACTIONS[w.actionId];
    if (!puppet || !def || !workerActionCheck(s, i, w.actionId).ok) continue;
    w.progressSec += dt * workerSpeed(s, puppet);
    const interval = effectiveInterval(g, def);
    while (w.progressSec >= interval) {
      w.progressSec -= interval;
      const luckMult = luckChanceMult(effectiveLuck(s, g.mods()));
      for (const out of def.outputs) {
        if (out.chance !== undefined && !chance(s.rng, out.chance * luckMult)) continue;
        addItem(s, out.itemId, out.qty);
        // Said only when it is truly rare: a find that comes one time in ten or more (Starlight
        // Essence at the higher star readings) filled the chronicle when it was said every time.
        if (out.chance !== undefined && out.chance < RARE_FIND) g.log(`Your ${puppet.name} turns up ${ITEMS[out.itemId].name}!`, 'loot');
      }
      addStat(s, 'puppetActions');
      gainSkillXp(g, def.skill, def.xp * PUPPET_XP_MULT * (1 + g.mods().skillXpPct / 100));
    }
  }
}
