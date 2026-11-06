import { ABILITY_LEVEL, ABILITY_SLOT_REALMS, DAO_ABILITY_BY_DAO, STORM_ATTACK_MAX_PCT, type DaoAbilitySlot, type DaoAbilityDef } from '../../data/daoAbilities';
import { DAO_LEVEL_NAMES, DAOS, type DaoId } from '../../data/daos';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';

// Dao abilities (data/daoAbilities.ts): which are awake, and how strong. What each one does in a fight
// is at the moment it happens, in systems/combat.ts.

/** 0 at Dao Seed, 1 at Dao Intent, 2 at Dao Domain and past it. Null below Dao Seed. */
export function abilityTier(state: GameState, id: DaoId): 0 | 1 | 2 | null {
  const level = state.daos[id]?.level ?? 0;
  if (level < ABILITY_LEVEL) return null;
  return level === ABILITY_LEVEL ? 0 : level === ABILITY_LEVEL + 1 ? 1 : 2;
}

/** How many slots of each kind your realm holds. */
export function abilitySlotCount(state: GameState): number {
  return ABILITY_SLOT_REALMS.filter((r) => state.player.realm >= r).length;
}

/** Whether this Dao's ability is working now: at Dao Seed, and in a slot your realm holds or on the Dao Throne. */
export function abilityAwake(state: GameState, id: DaoId): boolean {
  const def = DAO_ABILITY_BY_DAO[id];
  if (!def || abilityTier(state, id) === null) return false;
  if (state.beyond?.throne?.includes(id)) return true;
  return state.legacy.daoBuild[def.slot].slice(0, abilitySlotCount(state)).includes(id);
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
  return null;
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

/** The abilities that are plain bonuses. The rest happen at their moment in a fight. */
export function daoAbilitySources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const add = (id: DaoId, modifiers: Modifier[]) => out.push({ source: DAO_ABILITY_BY_DAO[id]!.name, modifiers });
  const forked = abilityExtra(state, 'lightning');
  if (forked) add('lightning', [{ key: 'tribulationResistPct', value: forked }]);
  const fist = abilityValue(state, 'fist');
  if (fist && !state.equipment.weapon) add('fist', [{ key: 'attackPct', value: fist }]);
  const storm = abilityValue(state, 'tribulation');
  if (storm && state.daoPowers.stormBolts > 0) add('tribulation', [{ key: 'attackPct', value: Math.min(STORM_ATTACK_MAX_PCT, storm * state.daoPowers.stormBolts) }]);
  return out;
}
