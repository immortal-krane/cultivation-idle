import { catchFish } from './fishing';
import { almanacGather } from './carryRecords';
import { ALMANAC_PUPPET_CHANCE, APPRENTICE_SPEED } from '../../data/imprints';
import { combatPuppetSlotFor, workerSlotsFor, workshopSpeedBonus } from '../../data/abode';
import { abilityValue, atUnity } from './daoAbilities';
import { gradedItemId, isGraded, ITEMS } from '../../data/items';
import { PUPPET_BY_ITEM, PUPPET_XP_MULT, PUPPET_XP_MULT_FULL, SENSE_WORKER_MARKS, SENSE_WORKERS_WORKSHOP, type PuppetDef } from '../../data/puppets';
import { SKILL_ACTIONS } from '../../data/skills';
import type { Modifier, SkillActionDef, SkillId } from '../../data/types';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState, type PuppetLayout } from '../state';
import { roomLevel } from './abode';
import { addItem, consumePill, haveForCost, itemCount, payCost, removeItem } from './inventory';
import { TREATISE_ITEM } from '../../data/dungeons';
import { spiritualSense } from './sense';
import { canPerform, effectiveInterval, gainSkillXp, rareOutputChance, skillLevel } from './skills';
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

/** Every worker puppet back to the ring, as removing them one at a time. The number recalled. */
export function recallWorkers(g: GameContext): number {
  let n = 0;
  g.state.puppets.workers.forEach((w, i) => {
    if (!w.puppet) return;
    removeWorker(g, i);
    n++;
  });
  if (n) g.log(`You recall ${n} worker ${n === 1 ? 'puppet' : 'puppets'}.`, 'info');
  return n;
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
  // A cast spends only its bait, so a gathering puppet may fish (player reports 2026-12-03), and
  // make the bait too, from what you hold, in a slot of its own (2026-12-14).
  if (def.inputs.length && !puppet.crafts && def.skill !== 'fishing') return { ok: false, reason: 'This puppet only gathers' };
  const check = canPerform(state, def);
  if (!check.ok && check.reason?.startsWith('Missing')) return { ok: true };
  return check;
}

/**
 * The tasks a worker puppet is offered in one of its professions: every action of that skill a crafting
 * puppet, and for a gathering one the actions that take nothing, and all of fishing: the casts and the bait.
 * The casts were left out, and a Wooden Gatherer set to Fishing offered only Idle (ssuprema8888, 2026-12-05).
 */
export function workerTasks(puppet: PuppetDef, skill: SkillId): SkillActionDef[] {
  return Object.values(SKILL_ACTIONS).filter((a) => a.skill === skill && (puppet.crafts || a.inputs.length === 0 || skill === 'fishing'));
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

// ── Worker layouts (Ava, Legion: "saved puppet setups like formations", "less clicking") ──────────

/** How many worker layouts a save keeps. */
export const PUPPET_LAYOUTS_MAX = 5;

/** Your worker layouts, oldest first. */
export function puppetLayouts(state: GameState): PuppetLayout[] {
  return state.puppets.layouts ?? [];
}

/** Keep the worker slots as they are now as layout `index` (a new one past the end). */
export function savePuppetLayout(state: GameState, index: number, name: string): boolean {
  const layouts = (state.puppets.layouts ??= []);
  if (index < 0 || index > layouts.length || index >= PUPPET_LAYOUTS_MAX) return false;
  layouts[index] = {
    name: name.trim().slice(0, 24) || layouts[index]?.name || `Layout ${index + 1}`,
    workers: state.puppets.workers.slice(0, workerSlotCount(state)).map((w) => ({ puppet: w.puppet, actionId: w.actionId })),
  };
  return true;
}

export function deletePuppetLayout(state: GameState, index: number): void {
  const layouts = state.puppets.layouts;
  if (layouts && index >= 0 && index < layouts.length) layouts.splice(index, 1);
}

/** Whether the worker slots are laid out as this layout now: every open slot it names matches. */
export function puppetLayoutInUse(state: GameState, layout: PuppetLayout): boolean {
  const open = workerSlotCount(state);
  for (let i = 0; i < open; i++) {
    const want = layout.workers[i] ?? { puppet: null, actionId: null };
    const w = state.puppets.workers[i];
    if ((w.puppet ?? null) !== want.puppet || (want.puppet && (w.actionId ?? null) !== want.actionId)) return false;
  }
  return true;
}

/**
 * What loading a layout would leave out, in words: puppets you hold too few of, tasks a puppet cannot
 * take up yet, and slots not open to you. Counted against the puppets in the slots now and the ring.
 */
export function puppetLayoutMissing(state: GameState, layout: PuppetLayout): string[] {
  const open = workerSlotCount(state);
  const have: Record<string, number> = {};
  for (const w of state.puppets.workers.slice(0, open)) if (w.puppet) have[w.puppet] = (have[w.puppet] ?? 0) + 1;
  const need: Record<string, number> = {};
  const out: string[] = [];
  layout.workers.forEach((want, i) => {
    if (!want.puppet) return;
    const name = PUPPET_BY_ITEM[want.puppet]?.name ?? ITEMS[want.puppet]?.name ?? want.puppet;
    if (i >= open) {
      out.push(`${name} (slot ${i + 1} is not open)`);
      return;
    }
    need[want.puppet] = (need[want.puppet] ?? 0) + 1;
  });
  for (const [id, n] of Object.entries(need)) {
    const short = n - (have[id] ?? 0) - itemCount(state, id);
    if (short > 0) out.push(`${short} ${PUPPET_BY_ITEM[id]?.name ?? id}`);
  }
  return out;
}

/**
 * Lay the worker slots out as a saved layout. Puppets that do not belong go back to the ring first,
 * then each slot takes its puppet from the ring and its task. A puppet you are short of leaves its
 * slot empty, and a task it cannot take yet leaves it idle; both are said in the log, not failed.
 */
export function loadPuppetLayout(g: GameContext, index: number): string[] {
  const s = g.state;
  const layout = s.puppets.layouts?.[index];
  if (!layout) return [];
  const missing = puppetLayoutMissing(s, layout);
  const open = workerSlotCount(s);
  const wantAt = (i: number) => layout.workers[i] ?? { puppet: null, actionId: null };
  // Back to the ring first, so a puppet moving from one slot to another is there to be taken.
  for (let i = 0; i < open; i++) {
    const w = s.puppets.workers[i];
    if (w.puppet && w.puppet !== wantAt(i).puppet) {
      addItem(s, w.puppet, 1);
      w.puppet = null;
      w.actionId = null;
      w.progressSec = 0;
    }
  }
  const idle: string[] = [];
  for (let i = 0; i < open; i++) {
    const want = wantAt(i);
    const w = s.puppets.workers[i];
    if (!want.puppet) continue;
    if (w.puppet !== want.puppet) {
      if (itemCount(s, want.puppet) <= 0) continue;
      removeItem(s, want.puppet, 1);
      w.puppet = want.puppet;
      w.actionId = null;
      w.progressSec = 0;
    }
    if (w.actionId !== want.actionId) {
      if (want.actionId && !workerCanTake(s, i, want.actionId).ok) {
        idle.push(`${SKILL_ACTIONS[want.actionId]?.name ?? want.actionId} (slot ${i + 1})`);
        w.actionId = null;
      } else w.actionId = want.actionId;
      w.progressSec = 0;
    }
  }
  const left = [...missing, ...idle.map((t) => `the task ${t}`)];
  g.log(`Your workers take up the layout "${layout.name}".${left.length ? ` Left out: ${left.join(', ')}.` : ''}`, left.length ? 'warning' : 'success');
  g.invalidate();
  return left;
}

/**
 * Fill every open, empty worker slot with the same puppet as slot `from`, set to the same task (Legion:
 * "the same puppet in all slots, with no task or with the same task"). As many as you hold go in.
 * Returns how many went in and how many slots stayed empty for want of puppets.
 */
export function fillEmptyWorkers(g: GameContext, from: number): { filled: number; short: number } {
  const s = g.state;
  const src = s.puppets.workers[from];
  if (!src?.puppet || from >= workerSlotCount(s)) return { filled: 0, short: 0 };
  let filled = 0;
  let short = 0;
  for (let i = 0; i < workerSlotCount(s); i++) {
    const w = s.puppets.workers[i];
    if (w.puppet) continue;
    if (itemCount(s, src.puppet) <= 0) {
      short++;
      continue;
    }
    removeItem(s, src.puppet, 1);
    w.puppet = src.puppet;
    w.actionId = src.actionId && workerCanTake(s, i, src.actionId).ok ? src.actionId : null;
    w.progressSec = 0;
    filled++;
  }
  const name = PUPPET_BY_ITEM[src.puppet]?.name ?? src.puppet;
  if (filled) g.log(`${filled} more ${name}${filled > 1 ? 's' : ''} clatter to life in your workshop.${short ? ` ${short} slot${short > 1 ? 's stay' : ' stays'} empty: you hold no more.` : ''}`, 'success');
  g.invalidate();
  return { filled, short };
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
    const interval = effectiveInterval(g, def, true);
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
      // A cast rolls its own catch, as it does by hand (systems/fishing.ts), never the cast's listed outputs.
      if (def.fishing) catchFish(g, def, false);
      for (const out of def.fishing ? [] : def.outputs) {
        if (out.chance !== undefined && !chance(s.rng, rareOutputChance(g, def, out, false))) continue;
        // What a puppet makes is always plain: the lowest grade, never better.
        const madeId = out.chance === undefined && isGraded(out.itemId) ? gradedItemId(out.itemId, 0) : out.itemId;
        addItem(s, madeId, out.qty);
        // Sect missions to make an item count what a puppet makes, as they count your own hands.
        addStat(s, `made_${madeId}`, out.qty);
        // Said only when it is truly rare: a find that comes one time in ten or more (Starlight
        // Essence at the higher star readings) filled the chronicle when it was said every time.
        // In the Chronicle only: as a popup with a chime it rang every few seconds (Fish).
        if (out.chance !== undefined && out.chance < RARE_FIND) g.log(`Your ${puppet.name} turns up ${ITEMS[out.itemId].name}!`, 'find');
      }
      // Traveling Almanac (Imprint Tree): a puppet's gathering now and then brings one more.
      if (!def.inputs.length && !def.fishing) almanacGather(g, def, ALMANAC_PUPPET_CHANCE, 'puppet');
      addStat(s, 'puppetActions');
      gainSkillXp(g, def.skill, def.xp * puppetXpMult(s) * (1 + g.mods().skillXpPct / 100));
    }
  }
  tickApprentice(g, dt);
}

// ── Master and Apprentice (Imprint Tree) ────────────────────────────────────────────────────────

/** Why the apprentice cannot work at this now, or null. */
export function apprenticeBlocker(state: GameState, actionId: string): string | null {
  if ((state.legacy.perks.masterApprentice ?? 0) <= 0) return 'Engrave Master and Apprentice first.';
  const def = SKILL_ACTIONS[actionId];
  if (!def) return 'Not a craft.';
  if (roomLevel(state, 'puppetWorkshop') < 1) return 'Build the Puppet Workshop first.';
  if (def.fishing) return 'Fishing wants your own hands.';
  return canPerform(state, def).ok || !def.inputs.length ? null : skillLevel(state, def.skill) < def.level ? 'You do not know this well enough to teach it.' : null;
}

/** Set the apprentice to a gathering or a recipe, or stand them down (null). It stays set from life to life. */
export function setApprentice(g: GameContext, actionId: string | null): boolean {
  const s = g.state;
  if (actionId && apprenticeBlocker(s, actionId)) return false;
  const prefs = ((s.legacy.marks ??= {}).prefs ??= {});
  if (actionId) prefs.apprentice = actionId;
  else delete prefs.apprentice;
  g.invalidate();
  return true;
}

/**
 * The apprentice works as one more worker of the Puppet Workshop, at APPRENTICE_SPEED (the workshop's
 * bonus does not reach them): the action set, paying each batch's inputs, waiting when they run out,
 * making the plainest grade as a puppet does.
 */
export function tickApprentice(g: GameContext, dt: number): void {
  const s = g.state;
  const imp = s.legacy.carry?.life.imp;
  // An apprentice of the old way, mid-way through five paid batches, finishes them at once.
  const old = imp?.apprentice;
  if (old && old.left > 0 && SKILL_ACTIONS[old.recipe]) {
    for (let i = 0; i < old.left; i++) for (const o of SKILL_ACTIONS[old.recipe].outputs) if (o.chance === undefined) addItem(s, gradedItemId(o.itemId, 0), o.qty);
    old.left = 0;
  }
  const id = s.legacy.marks?.prefs?.apprentice;
  const def = id ? SKILL_ACTIONS[id] : undefined;
  if (!id || !def || apprenticeBlocker(s, id) || skillLevel(s, def.skill) < def.level) return;
  const life = ((s.legacy.carry ??= { life: {}, picks: {}, active: {} }).life.imp ??= {});
  const ap = (life.apprentice = life.apprentice?.recipe === id ? life.apprentice : { recipe: id, left: 0, progress: 0 });
  ap.progress += dt * APPRENTICE_SPEED;
  const interval = effectiveInterval(g, def, true);
  while (ap.progress >= interval) {
    if (def.inputs.some((input) => haveForCost(s, input.itemId) < input.qty)) {
      ap.progress = 0;
      return;
    }
    ap.progress -= interval;
    for (const input of def.inputs) payCost(s, input.itemId, input.qty);
    for (const out of def.outputs) {
      if (out.chance !== undefined && !chance(s.rng, rareOutputChance(g, def, out, false))) continue;
      const madeId = out.chance === undefined && isGraded(out.itemId) ? gradedItemId(out.itemId, 0) : out.itemId;
      addItem(s, madeId, out.qty);
      addStat(s, `made_${madeId}`, out.qty);
    }
    addStat(s, 'puppetActions');
    gainSkillXp(g, def.skill, def.xp * puppetXpMult(s) * (1 + g.mods().skillXpPct / 100));
  }
}
