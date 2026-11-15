import { combatPuppetSlotFor, workerSlotsFor, workshopSpeedBonus } from '../../data/abode';
import { abilityValue, atUnity } from './daoAbilities';
import { gradedItemId, isGraded, ITEMS } from '../../data/items';
import { PUPPET_BY_ITEM, PUPPET_XP_MULT, PUPPET_XP_MULT_FULL, SENSE_WORKER_MARKS, SENSE_WORKERS_WORKSHOP, type PuppetDef } from '../../data/puppets';
import { SKILL_ACTIONS } from '../../data/skills';
import type { Modifier } from '../../data/types';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { roomLevel } from './abode';
import { addItem, consumePill, haveForCost, itemCount, payCost, removeItem } from './inventory';
import { TREATISE_ITEM } from '../../data/dungeons';
import { effectiveLuck, luckChanceMult } from './luck';
import { spiritualSense } from './sense';
import { canPerform, effectiveInterval, gainSkillXp, skillLevel } from './skills';
import { pathLevel } from '../modifiers';

// Puppetry. See docs/SPEC.md (M6) §3.

export function workerSlotCount(state: GameState): number {
  return Math.min(state.puppets.workers.length, workerSlotsFor(roomLevel(state, 'puppetWorkshop')) + senseWorkerSlots(state) + abilityValue(state, 'puppet'));
}

/** The worker slots spiritual sense opens, once the workshop is fully built. */
export function senseWorkerSlots(state: GameState): number {
  if (roomLevel(state, 'puppetWorkshop') < SENSE_WORKERS_WORKSHOP) return 0;
  const sense = spiritualSense(state);
  return SENSE_WORKER_MARKS.filter((m) => sense >= m).length;
}

/** The share of hand xp a puppet's work earns: a tenth, a fifth from a fully built workshop. */
export function puppetXpMult(state: GameState): number {
  return roomLevel(state, 'puppetWorkshop') >= SENSE_WORKERS_WORKSHOP ? PUPPET_XP_MULT_FULL : PUPPET_XP_MULT;
}

export function hasCombatPuppetSlot(state: GameState): boolean {
  // A puppeteer always has the first: the path is fighting beside puppets (roadmap stage 41).
  return combatPuppetSlotFor(roomLevel(state, 'puppetWorkshop')) || atUnity(state, 'puppet') || state.player.activePath === 'kuilei';
}

/** The path levels at which a puppeteer fields one more combat puppet (roadmap stage 41): four in all. */
export const PUPPETEER_SLOT_LEVELS = [25, 50, 80];

/** How many combat puppets fight beside you: one with the slot, and a puppeteer's further ones. */
export function combatPuppetSlots(state: GameState): number {
  if (!hasCombatPuppetSlot(state)) return 0;
  if (state.player.activePath !== 'kuilei') return 1;
  const level = pathLevel(state, 'kuilei');
  return 1 + PUPPETEER_SLOT_LEVELS.filter((l) => level >= l).length;
}

/**
 * How much harder a puppeteer's puppets strike (roadmap stage 41): PUPPET_PATH_STEP more for every
 * level of the path, and PUPPET_PUPPETRY_STEP for every level of Puppetry. 1 for every other path.
 */
export function puppetPowerMult(state: GameState): number {
  if (state.player.activePath !== 'kuilei') return 1;
  return 1 + pathLevel(state, 'kuilei') * PUPPET_PATH_STEP + skillLevel(state, 'puppetry') * PUPPET_PUPPETRY_STEP;
}

/**
 * What each level of the path, and of Puppetry, adds to a puppeteer's puppets, and the share of its
 * power each puppet after the first strikes with (stage 41 balance pass). At a hundredth a level and
 * four puppets at full power, a puppeteer with its realm's puppets dealt two to five times any other
 * path from Nascent Soul on; measured against paths that field the one puppet a workshop gives, these
 * put it beside the best of them.
 */
export const PUPPET_PATH_STEP = 0.004;
export const PUPPET_PUPPETRY_STEP = 0.002;
export const EXTRA_PUPPET_SHARE = 0.3;

/** The combat puppet in slot `i`: 0 is the one everybody has, 1 to 3 a puppeteer's further ones. */
export function combatPuppetIn(state: GameState, i: number): string | null {
  return i === 0 ? state.puppets.combat : (state.puppets.extraCombat?.[i - 1] ?? null);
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

/**
 * Whether a worker puppet can be set to this: an action its skills cover that you could do yourself.
 * A crafting puppet may take a recipe whose materials you are out of; it waits until they come.
 */
export function workerCanTake(state: GameState, slot: number, actionId: string): { ok: boolean; reason?: string } {
  const w = state.puppets.workers[slot];
  const def = SKILL_ACTIONS[actionId];
  const puppet = w?.puppet ? PUPPET_BY_ITEM[w.puppet] : undefined;
  if (!def || !puppet) return { ok: false, reason: 'No puppet' };
  if (!puppet.skills?.includes(def.skill)) return { ok: false, reason: `${puppet.name} cannot do that` };
  if (def.inputs.length && !puppet.crafts) return { ok: false, reason: 'This puppet only gathers' };
  const check = canPerform(state, def);
  if (!check.ok && check.reason?.startsWith('Missing')) return { ok: true };
  return check;
}

/** Whether a worker puppet can do its action right now: as above, and the materials to hand. */
export function workerActionCheck(state: GameState, slot: number, actionId: string): { ok: boolean; reason?: string } {
  const take = workerCanTake(state, slot, actionId);
  if (!take.ok) return take;
  const def = SKILL_ACTIONS[actionId];
  const missing = def.inputs.find((i) => haveForCost(state, i.itemId) < i.qty);
  return missing ? { ok: false, reason: `Waiting for ${ITEMS[missing.itemId].name}` } : { ok: true };
}

export function setWorkerAction(g: GameContext, slot: number, actionId: string | null): void {
  const w = g.state.puppets.workers[slot];
  if (!w) return;
  if (actionId !== null && !workerCanTake(g.state, slot, actionId).ok) return;
  w.actionId = actionId;
  w.progressSec = 0;
}

export function setCombatPuppet(g: GameContext, itemId: string | null, slot = 0): void {
  const s = g.state;
  if (slot < 0 || slot >= Math.max(1, combatPuppetSlots(s))) return;
  if (itemId !== null) {
    const def = PUPPET_BY_ITEM[itemId];
    if (!def || def.kind !== 'combat' || !hasCombatPuppetSlot(s) || itemCount(s, itemId) <= 0) return;
    removeItem(s, itemId, 1);
  }
  const was = combatPuppetIn(s, slot);
  if (was) addItem(s, was, 1);
  if (slot === 0) s.puppets.combat = itemId;
  else {
    s.puppets.extraCombat ??= [null, null, null];
    s.puppets.extraCombat[slot - 1] = itemId;
  }
  if (itemId) g.log(`The ${ITEMS[itemId].name} takes up its post beside you.`, 'success');
  g.invalidate();
}

export function activeCombatPuppet(state: GameState): PuppetDef | null {
  if (!state.puppets.combat || !hasCombatPuppetSlot(state)) return null;
  return PUPPET_BY_ITEM[state.puppets.combat] ?? null;
}

/**
 * Every combat puppet fighting beside you, slot by slot. Only the first gives its bonuses
 * (puppetModifierSources); the puppeteer's further ones fight.
 */
export function activeCombatPuppets(state: GameState): PuppetDef[] {
  const out: PuppetDef[] = [];
  for (let i = 0; i < combatPuppetSlots(state); i++) {
    const id = combatPuppetIn(state, i);
    const def = id ? PUPPET_BY_ITEM[id] : undefined;
    if (def) out.push(def);
  }
  return out;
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

/** Whether any profession is being worked right now: by your own hands, or by a working puppet. */
export function professionWorked(state: GameState): boolean {
  if (state.action?.type === 'skill') return true;
  for (let i = 0; i < workerSlotCount(state); i++) {
    const w = state.puppets.workers[i];
    if (w?.puppet && w.actionId && SKILL_ACTIONS[w.actionId] && workerActionCheck(state, i, w.actionId).ok) return true;
  }
  return false;
}

/**
 * Keep a Treatise on the Crafts open (roadmap stage 40, flawzz: "a slot where you can add things
 * like treatise on the craft to auto use"): when its time has run out, a profession is being worked
 * and you hold one, the next is read. Never while nothing is worked, so none is wasted on an idle
 * hour.
 */
export function tickTreatise(g: GameContext): void {
  const s = g.state;
  if (!s.puppets.readTreatise || itemCount(s, TREATISE_ITEM) <= 0) return;
  const buffId = ITEMS[TREATISE_ITEM]?.pill?.buff?.id;
  if (!buffId || s.buffs.some((b) => b.id === buffId && b.remainingSec > 0)) return;
  if (!professionWorked(s)) return;
  if (consumePill(g, TREATISE_ITEM, true)) g.log(`📜 You open another ${ITEMS[TREATISE_ITEM].name}: double experience in every profession for half an hour.`, 'info');
}

export function tickPuppets(g: GameContext, dt: number): void {
  const s = g.state;
  tickTreatise(g);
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
      // A crafting puppet spends the recipe's materials, and stops at the end of what you have.
      if (def.inputs.length) {
        if (def.inputs.some((input) => haveForCost(s, input.itemId) < input.qty)) {
          w.progressSec = 0;
          break;
        }
        for (const input of def.inputs) payCost(s, input.itemId, input.qty);
      }
      const luckMult = luckChanceMult(effectiveLuck(s, g.mods()));
      for (const out of def.outputs) {
        if (out.chance !== undefined && !chance(s.rng, out.chance * luckMult)) continue;
        // What a puppet makes is always plain: the lowest grade, never better.
        addItem(s, out.chance === undefined && isGraded(out.itemId) ? gradedItemId(out.itemId, 0) : out.itemId, out.qty);
        // Said only when it is truly rare: a find that comes one time in ten or more (Starlight
        // Essence at the higher star readings) filled the chronicle when it was said every time.
        // In the Chronicle only: as a popup with a chime it rang every few seconds (Fish).
        if (out.chance !== undefined && out.chance < RARE_FIND) g.log(`Your ${puppet.name} turns up ${ITEMS[out.itemId].name}!`, 'info');
      }
      addStat(s, 'puppetActions');
      gainSkillXp(g, def.skill, def.xp * puppetXpMult(s) * (1 + g.mods().skillXpPct / 100));
    }
  }
}
