import { SPECIES_BY_EGG } from '../../data/beasts';
import { ABILITY_LEVEL, ABILITY_SLOT_REALMS, DAO_ABILITY_BY_DAO, MOON_HOURS, ORIGIN_UNTIL_REALM, SAMSARA_KEEP_PER_LIFE, STORM_ATTACK_MAX_PCT, SUN_HOURS, type DaoAbilitySlot, type DaoAbilityDef } from '../../data/daoAbilities';
import { CONTEMPLATION_BASE_PER_SEC, DAO_LEVEL_NAMES, DAOS, MAX_DAO_LEVEL, UNIQUE_DAO_BY_ID, type DaoId } from '../../data/daos';
import { CROP_BY_ID } from '../../data/farming';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import type { Modifier, ModifierKey, SkillActionDef } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { stepStamp } from '../stepMemo';
import { bondLevel } from './companions';
import { focusDao, gainInsightSpilling, grantEpiphany, highestOpenDaoPick } from './dao';
import { addItem } from './inventory';
import { addSoulForce, sitForce } from './soul';
import { chance } from '../rng';
import { enlightenedDao } from './imprintDao';
import { growthTarget } from './farming';
import { isTravelling } from './place';
import { inSeclusion } from './seclusion';
import { canPerform, completeAction, effectiveInterval } from './skills';
import { localDateKey } from './time';
import { UNIVERSE_REALM } from '../../data/universe';
import { realmTitle } from '../../data/realms';
import { hourAt, wallClock } from '../clock';
import { PATHS } from '../../data/combat';
import { equippedWeaponType } from './weaponStyle';

// Dao abilities (data/daoAbilities.ts): which are awake, and how strong. What each one does in a fight
// is at the moment it happens, in systems/combat.ts.

/** 0 at Dao Seed, 1 at Dao Intent, 2 at Dao Domain and past it. Null below Dao Seed. */
export function abilityTier(state: GameState, id: DaoId): 0 | 1 | 2 | null {
  // Enlightened Soul's ability stands at the tier a past life reached until this one climbs past it.
  // Enlightened Soul is asked only when a past life went further than this one: it cannot change the answer otherwise.
  const own = state.daos[id]?.level ?? 0;
  const past = state.legacy.remembered?.daos[id] ?? 0;
  const level = past > own && enlightenedDao(state) === id ? past : own;
  if (level < ABILITY_LEVEL) return null;
  return level === ABILITY_LEVEL ? 0 : level === ABILITY_LEVEL + 1 ? 1 : 2;
}

/** How many slots of each kind your realm holds. */
export function abilitySlotCount(state: GameState): number {
  // Counted without building a list: this is asked many times a tick (abilityAwake).
  let n = 0;
  for (const r of ABILITY_SLOT_REALMS) if (state.player.realm >= r) n++;
  return n;
}

/** Which abilities were found awake in this step, or this stretch of catching up (stepMemo.ts). */
let awake: { stamp: number; state: GameState | null; of: Partial<Record<DaoId, boolean>> } = { stamp: -1, state: null, of: {} };

/** Whether this Dao's ability is working now: at Dao Seed, and in a slot your realm holds or on the Dao Throne. */
export function abilityAwake(state: GameState, id: DaoId): boolean {
  // Combat and the clock ask this dozens of times a step, and only a change the game is told of can alter it.
  const stamp = stepStamp();
  if (stamp < 0) return awakeNow(state, id);
  if (awake.stamp !== stamp || awake.state !== state) awake = { stamp, state, of: {} };
  return (awake.of[id] ??= awakeNow(state, id));
}

function awakeNow(state: GameState, id: DaoId): boolean {
  const def = DAO_ABILITY_BY_DAO[id];
  if (!def || abilityTier(state, id) === null) return false;
  if (state.beyond?.throne?.includes(id)) return true;
  // Enlightened Soul holds one earned ability from birth, outside the slots: only one a past life brought to Dao Seed.
  if ((state.legacy.remembered?.daos[id] ?? 0) >= ABILITY_LEVEL && enlightenedDao(state) === id) return true;
  // Your own Dao holds both its parents' abilities, with no slot of its own.
  if (state.uniqueDao?.id && UNIQUE_DAO_BY_ID[state.uniqueDao.id]?.parents.includes(id)) return true;
  const at = state.legacy.daoBuild[def.slot].indexOf(id);
  return at >= 0 && at < abilitySlotCount(state);
}

/** Whether an awake ability has gone on to its Unity effect (data/daoUnity.ts). */
export function atUnity(state: GameState, id: DaoId): boolean {
  return (state.daos[id]?.level ?? 0) >= MAX_DAO_LEVEL && abilityAwake(state, id);
}

/** Whether your own Dao is this one, and so what it adds of its own is working. */
export function fusedIs(state: GameState, id: string): boolean {
  return state.uniqueDao?.id === id;
}

/** An awake ability's number at its tier, or 0: every ability's number is above zero. */
export function abilityValue(state: GameState, id: DaoId): number {
  if (!abilityAwake(state, id)) return 0;
  return DAO_ABILITY_BY_DAO[id]!.values[abilityTier(state, id)!];
}

export function abilityExtra(state: GameState, id: DaoId): number {
  if (!abilityAwake(state, id)) return 0;
  return DAO_ABILITY_BY_DAO[id]!.extra?.[abilityTier(state, id)!] ?? 0;
}

/** What an ability says at a Dao's tier, or at Dao Seed for one not reached yet. */
export function abilityText(state: GameState, def: DaoAbilityDef): string {
  const tier = abilityTier(state, def.dao) ?? 0;
  return def.says(def.values[tier], def.extra?.[tier] ?? 0);
}

/** The abilities you could put in a slot of this kind: every Dao of it at Dao Seed or past it. */
export function abilitiesOpen(state: GameState, slot: DaoAbilitySlot): DaoAbilityDef[] {
  return (Object.values(DAO_ABILITY_BY_DAO) as DaoAbilityDef[]).filter((a) => a.slot === slot && abilityTier(state, a.dao) !== null);
}

/** Why this slot cannot take this Dao now, or null. A null Dao empties the slot. */
export function abilitySlotBlocker(state: GameState, slot: DaoAbilitySlot, index: number, id: DaoId | null): string | null {
  if (state.combat) return 'Step out of the fight first.';
  if (index < 0 || index >= abilitySlotCount(state)) return 'Your realm does not hold that slot yet.';
  if (!id) return null;
  const def = DAO_ABILITY_BY_DAO[id];
  if (!def || def.slot !== slot) return `The ${DAOS[id]?.name ?? 'Dao'} has no ability for that slot.`;
  if (abilityTier(state, id) === null) return `The ${DAOS[id].name} needs ${DAO_LEVEL_NAMES[ABILITY_LEVEL]}.`;
  if (enlightenedDao(state) === id) return 'Enlightened Soul already holds it, outside the slots.';
  return null;
}

/**
 * Where a Dao's ability stands, in words a player can act on (a player, 2026-11-21): working and how
 * much, or why not, and what the next level brings. The numbers are the ones gameplay reads
 * (abilityValue, DAO_ABILITY_BY_DAO), so the page cannot disagree with the game.
 */
export function abilityStatus(state: GameState, id: DaoId): { active: boolean; value: number; why: string | null; next: string | null; note: string | null } {
  const def = DAO_ABILITY_BY_DAO[id];
  if (!def) return { active: false, value: 0, why: 'This Dao has no ability of its own.', next: null, note: null };
  const tier = abilityTier(state, id);
  const level = state.daos[id]?.level ?? 0;
  const next =
    // Asleep, the ability's own line already says what Dao Seed brings.
    tier === null
      ? null
      : tier < 2
        ? `At ${DAO_LEVEL_NAMES[ABILITY_LEVEL + tier + 1]}: ${def.says(def.values[tier + 1], def.extra?.[tier + 1] ?? 0)}`
        : level < MAX_DAO_LEVEL
          ? `At ${DAO_LEVEL_NAMES[MAX_DAO_LEVEL]}, its Unity effect.`
          : null;
  // Abilities that wait on a realm even when slotted.
  const note = id === 'world' && state.player.realm < UNIVERSE_REALM ? `Its universe half waits for ${realmTitle(UNIVERSE_REALM)}; the worlds half works now.` : null;
  if (abilityAwake(state, id)) return { active: true, value: abilityValue(state, id), why: null, next, note };
  let why: string;
  if (tier === null) why = `Asleep: the ${DAOS[id].name} needs ${DAO_LEVEL_NAMES[ABILITY_LEVEL]} (now ${DAO_LEVEL_NAMES[level] ?? 'not begun'}).`;
  else {
    const at = state.legacy.daoBuild[def.slot].indexOf(id);
    const slots = abilitySlotCount(state);
    why =
      at >= slots
        ? `In ${def.slot} slot ${at + 1}, which your realm does not hold yet (${realmTitle(ABILITY_SLOT_REALMS[at] ?? 0)} opens it).`
        : slots === 0
          ? 'No ability slots yet.'
          : `Not in a ${def.slot} slot: put it in one of your ${slots} on the Dao page to wake it.`;
  }
  return { active: false, value: 0, why, next, note };
}

/** Put an ability in a slot. Already in another of them, the two change places. */
export function setAbilitySlot(ctx: GameContext, slot: DaoAbilitySlot, index: number, id: DaoId | null): boolean {
  const s = ctx.state;
  if (abilitySlotBlocker(s, slot, index, id)) return false;
  const old = s.legacy.daoBuild[slot];
  const build = Array.from({ length: Math.max(old.length, index + 1) }, (_, i) => old[i] ?? null);
  const elsewhere = id ? build.indexOf(id) : -1;
  if (elsewhere >= 0 && elsewhere !== index) build[elsewhere] = build[index];
  build[index] = id;
  s.legacy.daoBuild[slot] = build;
  ctx.invalidate();
  return true;
}

/**
 * An ability that works from birth: The Wheel and Where Roads Begin belong to a new life, whose realm
 * cannot yet hold the Dao they come from. In a slot, held by Enlightened Soul or on the Dao Throne, and at
 * Dao Seed in this life or any other.
 */
export function abilityFromBirth(state: GameState, id: DaoId): number {
  const def = DAO_ABILITY_BY_DAO[id];
  if (!def) return 0;
  const level = Math.max(state.daos[id]?.level ?? 0, state.legacy.remembered?.daos[id] ?? 0);
  if (level < ABILITY_LEVEL) return 0;
  const held = enlightenedDao(state) === id || !!state.beyond?.throne?.includes(id) || state.legacy.daoBuild[def.slot].slice(0, abilitySlotCount(state)).includes(id);
  if (!held) return 0;
  return def.values[level === ABILITY_LEVEL ? 0 : level === ABILITY_LEVEL + 1 ? 1 : 2];
}

/** A share of a wait: how much faster the game's waits run with The River's Bank. */
export function waitSpeed(state: GameState): number {
  return 1 + abilityValue(state, 'time') / 100;
}

/** The band of the player's own day an ability is watching, so the bonuses change when it turns. */
export function clockBand(now = wallClock()): string {
  const hour = hourAt(now);
  return `${hour >= SUN_HOURS[0] && hour < SUN_HOURS[1]}:${hour >= HIGH_NOON_UNTIL}:${hour >= MOON_HOURS[0] && hour < MOON_HOURS[1]}:${isFullMoon(now)}`;
}

/** A new moon, and the length of the moon's month: near enough for a night's bonus. */
const NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14);
const LUNAR_MONTH_DAYS = 29.53059;
const HIGH_NOON_UNTIL = 18;

/** Whether tonight is one of the nights around a real full moon. */
export function isFullMoon(now = wallClock()): boolean {
  const days = (now - NEW_MOON_MS) / 86_400_000;
  const age = ((days % LUNAR_MONTH_DAYS) + LUNAR_MONTH_DAYS) % LUNAR_MONTH_DAYS;
  return Math.abs(age - LUNAR_MONTH_DAYS / 2) <= 1;
}

/** The abilities that run by themselves as time passes. */
export function tickDaoUtility(ctx: GameContext, dt: number, offline: boolean, now = wallClock()): void {
  const s = ctx.state;
  const powers = s.daoPowers;
  // The sun and moon: bonuses are worked out once, so they have to be told when the hour turns.
  if ((abilityValue(s, 'sun') || abilityValue(s, 'moon')) && powers.clock !== clockBand(now)) {
    powers.clock = clockBand(now);
    ctx.invalidate();
  }
  // The Other Life: what is learned while away, wherever it can still be learned.
  const dream = abilityValue(s, 'dream');
  if (dream && offline) {
    gainInsightSpilling(ctx, focusDao(s), dt * CONTEMPLATION_BASE_PER_SEC * (dream / 100));
    // Lucid: about once in six hours away.
    if (atUnity(s, 'dream') && chance(s.rng, dt / LUCID_EVERY_SEC)) grantEpiphany(ctx, highestOpenDaoPick(s));
  }
  // The Falling Star.
  if (atUnity(s, 'star') && powers.starDay !== localDateKey(now)) {
    powers.starDay = localDateKey(now);
    addItem(s, 'star_fragment', 1);
    ctx.log('🌠 A Star Fragment falls, and you are standing where it lands.', 'loot');
  }
  // Beyond the Body: not while you are doing it already.
  if (atUnity(s, 'astral') && s.soul?.rank > 0 && s.action?.type !== 'nurtureSoul') addSoulForce(ctx, sitForce(ctx, dt * ASTRAL_SHARE));
  // No Master: the job beside whatever you are doing. The road and a sealed door stop it.
  const freedom = abilityValue(s, 'freedom');
  const side = powers.side ? SKILL_ACTIONS[powers.side] : null;
  if (freedom && side && (atUnity(s, 'freedom') || (!isTravelling(s) && !inSeclusion(s)))) {
    powers.sideSec += dt * (freedom / 100);
    const interval = effectiveInterval(ctx, side);
    while (powers.sideSec >= interval && powers.side) {
      powers.sideSec -= interval;
      if (!completeAction(ctx, side)) powers.side = null;
    }
  }
}

const LUCID_EVERY_SEC = 6 * 3600;
const ASTRAL_SHARE = 0.25;

/** The gathering jobs No Master can run beside what you are doing: what your skills are high enough for. */
export function sideJobs(state: GameState): SkillActionDef[] {
  return Object.values(SKILL_ACTIONS).filter((a) => SKILLS[a.skill].kind === 'gathering' && canPerform(state, a).ok);
}

/** The side jobs matching a search, grouped by profession in the order the professions are listed. */
export function groupSideJobs(jobs: SkillActionDef[], query: string): { skill: string; name: string; jobs: SkillActionDef[] }[] {
  const q = query.trim().toLowerCase();
  const groups = new Map<string, { skill: string; name: string; jobs: SkillActionDef[] }>();
  for (const a of jobs) {
    const name = SKILLS[a.skill].name;
    if (q && !a.name.toLowerCase().includes(q) && !name.toLowerCase().includes(q)) continue;
    const g = groups.get(a.skill) ?? { skill: a.skill, name, jobs: [] };
    g.jobs.push(a);
    groups.set(a.skill, g);
  }
  return [...groups.values()];
}

export function setSideJob(ctx: GameContext, actionId: string | null): boolean {
  const s = ctx.state;
  const def = actionId ? SKILL_ACTIONS[actionId] : null;
  if (!abilityValue(s, 'freedom') || (actionId && (!def || SKILLS[def.skill].kind !== 'gathering'))) return false;
  s.daoPowers.side = actionId;
  s.daoPowers.sideSec = 0;
  return true;
}

/** The wait River and Banks would step ahead: an egg with the most left, or else a crop with the most left. */
function longestWait(state: GameState): { kind: 'egg' | 'crop'; index: number; left: number } | null {
  let best: { kind: 'egg' | 'crop'; index: number; left: number } | null = null;
  state.beasts.incubators.forEach((inc, index) => {
    const species = inc ? SPECIES_BY_EGG[inc.eggItem] : undefined;
    if (!inc || !species) return;
    const left = species.hatchSec - inc.progressSec;
    if (left > 0 && (!best || left > best.left)) best = { kind: 'egg', index, left };
  });
  if (best) return best;
  state.farming.plots.forEach((plot, index) => {
    const crop = plot.crop ? CROP_BY_ID[plot.crop] : undefined;
    if (!crop) return;
    const left = growthTarget(crop) - plot.growthSec;
    if (left > 0 && (!best || left > best.left)) best = { kind: 'crop', index, left };
  });
  return best;
}

/** Why River and Banks cannot step ahead now, or null. */
export function stepAheadBlocker(state: GameState, now = wallClock()): string | null {
  if (!abilityValue(state, 'spacetime')) return 'River and Banks is not awake.';
  const used = state.daoPowers.stepDay === localDateKey(now) ? state.daoPowers.stepUsed : 0;
  if (used >= (atUnity(state, 'spacetime') ? 2 : 1)) return 'You have stepped ahead today. Tomorrow.';
  if (!longestWait(state)) return 'No egg or crop is waiting.';
  return null;
}

/** Step ahead on the longest wait. Its next tick finishes it, if this was enough. */
export function stepAhead(ctx: GameContext, now = wallClock()): boolean {
  const s = ctx.state;
  if (stepAheadBlocker(s, now)) return false;
  const wait = longestWait(s)!;
  const sec = abilityValue(s, 'spacetime') * 60;
  if (wait.kind === 'egg') s.beasts.incubators[wait.index]!.progressSec += sec;
  else s.farming.plots[wait.index].growthSec += sec;
  s.daoPowers.stepUsed = s.daoPowers.stepDay === localDateKey(now) ? s.daoPowers.stepUsed + 1 : 1;
  s.daoPowers.stepDay = localDateKey(now);
  ctx.log(`⏳ You step ${abilityValue(s, 'spacetime')} minutes along the river, and ${wait.kind === 'egg' ? 'an egg' : 'a crop'} has come that much further.`, 'success');
  return true;
}

/** Whether Knotted Thread can still turn a failed check today, spending it if so. */
export function knottedThread(ctx: GameContext, now = wallClock()): boolean {
  const s = ctx.state;
  const fate = abilityValue(s, 'fate');
  if (!fate) return false;
  const today = localDateKey(now);
  const used = s.daoPowers.fateDay === today ? s.daoPowers.fateUsed : 0;
  if (used >= fate) return false;
  s.daoPowers.fateDay = today;
  s.daoPowers.fateUsed = used + 1;
  ctx.log('🧵 The thread was going to snap. You knot it, and it holds.', 'success');
  return true;
}

/**
 * Whether your hand counts as empty to the Dao of the Fist: nothing in it, or one of the fist path's own
 * weapons. Going truly bare cost far more than Nothing Between gave back (docs/COMBAT-DAO-SIM.md, 2026-12-10).
 */
export function fistHand(state: GameState): boolean {
  const type = equippedWeaponType(state);
  return !type || (PATHS.quan.weapons ?? []).includes(type);
}

/** The abilities that are plain bonuses. The rest happen at their moment. */
export function daoAbilitySources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const add = (id: DaoId, modifiers: Modifier[]) => out.push({ source: DAO_ABILITY_BY_DAO[id]!.name, modifiers });
  const plain: [DaoId, ModifierKey][] = [
    ['cloud', 'lootChancePct'],
    ['rain', 'farmingSpeedPct'],
    ['fortune', 'opportunityChancePct'],
    ['strength', 'temperingPct'],
    ['calligraphy', 'pathXpPct'],
  ];
  for (const [id, key] of plain) {
    const value = abilityValue(state, id);
    if (value) add(id, [{ key, value }]);
  }
  const yin = abilityValue(state, 'yin');
  if (yin) add('yin', [{ key: 'stabilityPct', value: yin }, { key: 'turbulenceDecayPct', value: yin }]);
  const oblivion = abilityExtra(state, 'oblivion');
  if (oblivion) add('oblivion', [{ key: 'heartDemonResist', value: oblivion }]);
  const hour = hourAt(wallClock());
  const sun = abilityValue(state, 'sun');
  if (sun && hour >= SUN_HOURS[0] && hour < (atUnity(state, 'sun') ? HIGH_NOON_UNTIL : SUN_HOURS[1])) add('sun', [{ key: 'cultivationPct', value: sun }, { key: 'attackPct', value: sun }, { key: 'skillSpeedPct', value: sun }]);
  const moon = abilityValue(state, 'moon');
  if (moon && hour >= MOON_HOURS[0] && hour < MOON_HOURS[1]) add('moon', [{ key: 'cultivationPct', value: atUnity(state, 'moon') && isFullMoon() ? moon * 2 : moon }]);
  // Heart to Heart.
  if (atUnity(state, 'emotion') && state.companions.partner) add('emotion', [{ key: 'cultivationPct', value: bondLevel(state) * 0.5 }]);
  if (atUnity(state, 'fist') && fistHand(state)) add('fist', [{ key: 'attackSpeedPct', value: 15 }]);
  // The Wheel: a little more for each life, each less than the last, never past its limit.
  const wheel = abilityFromBirth(state, 'samsara');
  if (wheel && state.legacy.lives > 0) add('samsara', [{ key: 'cultivationPct', value: Math.round(wheel * (1 - Math.pow(SAMSARA_KEEP_PER_LIFE, state.legacy.lives)) * 10) / 10 }]);
  const origin = abilityFromBirth(state, 'origin');
  if (origin && state.player.realm < ORIGIN_UNTIL_REALM) add('origin', [{ key: 'cultivationPct', value: origin }]);
  const forked = abilityExtra(state, 'lightning');
  if (forked) add('lightning', [{ key: 'tribulationResistPct', value: forked }]);
  const fist = abilityValue(state, 'fist');
  if (fist && fistHand(state)) add('fist', [{ key: 'attackPct', value: fist }]);
  // The River Inside brings a little lifesteal of its own, so its heal works on any path (2026-12-10).
  const river = abilityExtra(state, 'blood');
  if (river) add('blood', [{ key: 'lifestealPct', value: river }]);
  const storm = abilityValue(state, 'tribulation');
  if (storm && state.daoPowers.stormBolts > 0) add('tribulation', [{ key: 'attackPct', value: Math.min(STORM_ATTACK_MAX_PCT, storm * state.daoPowers.stormBolts) }]);
  return out;
}
