import { ALL_DAO_ORDER, DAOS, type DaoId } from '../../data/daos';
import type { Modifier } from '../../data/types';
import { FORBIDDEN_SANCTUARY, SANCTUARY, SANCTUARY_LEVELS, SANCTUARY_SLOTS, slotsAt, SMALL_SANCTUARY_LEVELS } from '../../data/worldGrowth';
import { MAIN_DAO_REGION } from '../../data/worlds';
import type { GameContext, GameState } from '../state';
import { seedWorld } from './namedRoots';
import { worldDev, worldName, worldStage } from './worldGrowth';

/**
 * Sanctuaries (roadmap stage 42, release 4; the owner's choice of 2026-11-15): a world grown whole can
 * be made active, and while it is you draw on its Dao now. Only a few at once (three, five at Earth
 * Immortal, seven at Dao Ancestor), changed freely, so which worlds you raise is a build.
 */

export function sanctuarySlots(s: GameState): number {
  // A Worldseed Root's bond takes one place while it holds (systems/namedRoots.ts).
  return Math.max(0, slotsAt(SANCTUARY_SLOTS, s.player.realm) - (seedWorld(s) ? 1 : 0));
}

/** The sanctuaries at work now: grown whole, chosen, and within your slots. */
export function activeSanctuaries(s: GameState): string[] {
  return (s.legacy.sanctuaries ?? []).filter((k) => worldStage(s, k) >= SANCTUARY).slice(0, sanctuarySlots(s));
}

export function setSanctuary(g: GameContext, key: string, active: boolean): boolean {
  const s = g.state;
  s.legacy.sanctuaries ??= [];
  const list = s.legacy.sanctuaries;
  if (!active) {
    if (!list.includes(key)) return false;
    s.legacy.sanctuaries = list.filter((k) => k !== key);
    return true;
  }
  if (list.includes(key) || worldStage(s, key) < SANCTUARY || activeSanctuaries(s).length >= sanctuarySlots(s)) return false;
  // Any chosen beyond what your realm now allows, or no longer whole, make way first.
  s.legacy.sanctuaries = [...activeSanctuaries(s), key];
  return true;
}

const scale = (mods: Modifier[], by: number): Modifier[] => mods.map((m) => ({ key: m.key, value: Math.round(m.value * by * 100) / 100 }));

/** What a sanctuary gives while it is active. */
export function sanctuaryBonus(s: GameState, key: string): Modifier[] {
  if (key in DAOS) return scale(DAOS[key as DaoId].perLevel, SANCTUARY_LEVELS);
  const region = worldDev(s, key)?.region ?? '';
  const great = ALL_DAO_ORDER.find((id) => MAIN_DAO_REGION[id] === region);
  return great ? scale(DAOS[great].perLevel, SMALL_SANCTUARY_LEVELS) : [{ ...FORBIDDEN_SANCTUARY }];
}

export function sanctuaryName(_s: GameState, key: string): string {
  return `${worldName(key)} sanctuary`;
}

export function sanctuarySources(s: GameState): { source: string; modifiers: Modifier[] }[] {
  return activeSanctuaries(s).map((k) => ({ source: sanctuaryName(s, k), modifiers: sanctuaryBonus(s, k) }));
}
