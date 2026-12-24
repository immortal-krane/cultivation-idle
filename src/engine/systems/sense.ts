import { ghostSense } from './races';
import { SOUL_SCAR_SENSE_PCT } from '../../data/aroundFights';
import { SOUL_STRENGTHS } from '../../data/realms';
import { MARGIN_PER_REALM, soulSense } from '../../data/soul';
import {
  ambushAwareness,
  opportunityBonusPct,
  SENSE_PER_REALM,
  SENSE_PER_STAGE,
  SENSE_PER_TREASURE_SLOT,
  senseTier,
  soulDefenceFromSense,
} from '../../data/sense';
import type { Modifier } from '../../data/types';
import type { GameState } from '../state';

// Spiritual Sense. See docs/SPEC.md (M11) §2.

/**
 * Your total reach. Realm is most of it; your soul's strength and the Soul Road add to it, and Sense
 * trained by hand before the Soul Road is kept.
 */
export function spiritualSense(state: GameState): number {
  const fromRealm = state.player.realm * SENSE_PER_REALM + state.player.stage * SENSE_PER_STAGE;
  // A soul scar from a fight dulls it for a while (roadmap stage 61, Release 2).
  const scar = state.buffs.some((x) => x.id === 'soulScar') ? 1 - SOUL_SCAR_SENSE_PCT / 100 : 1;
  return Math.round((fromRealm + strengthSense(state) + soulRankSense(state) + state.sense.tempered + ghostSense(state)) * scar);
}

/**
 * The Nascent Soul's strength: SOUL_STRENGTHS runs strongest first, so a Divine soul adds the most.
 * It was counted from the front, and a Frail soul added four times what a Divine one did.
 */
function strengthSense(state: GameState): number {
  const soulIndex = SOUL_STRENGTHS.findIndex((g) => g.id === state.player.soulStrength);
  return soulIndex >= 0 ? (SOUL_STRENGTHS.length - soulIndex) * 25 : 0;
}

/** What soul cultivation adds (data/soul.ts): the sense grows with the soul. */
function soulRankSense(state: GameState): number {
  return state.soul ? soulSense(state.soul.rank, state.soul.stage) : 0;
}

/** Whether they feel what is hidden behind this much of it, at a place of the Steam world. */
export const senses = (state: GameState, needed: number): boolean => spiritualSense(state) >= needed;
/** What a realm alone gives, to write such a number by. */
export const senseOfRealm = (realm: number): number => realm * SENSE_PER_REALM;

export function senseBreakdown(state: GameState): { label: string; value: number }[] {
  const soulIndex = SOUL_STRENGTHS.findIndex((g) => g.id === state.player.soulStrength);
  const out = [
    { label: 'Realm and stage', value: state.player.realm * SENSE_PER_REALM + state.player.stage * SENSE_PER_STAGE },
  ];
  if (soulIndex >= 0) out.push({ label: SOUL_STRENGTHS[soulIndex].name, value: strengthSense(state) });
  if (soulRankSense(state) > 0) out.push({ label: 'Soul cultivation', value: soulRankSense(state) });
  if (state.sense.tempered > 0) out.push({ label: 'Trained by hand', value: state.sense.tempered });
  if (ghostSense(state) > 0) out.push({ label: 'Soul arts (Ghost Cultivator)', value: ghostSense(state) });
  return out;
}

export function tier(state: GameState): string {
  return senseTier(spiritualSense(state)).name;
}

/** What sense contributes to the player's totals, shown like any other source. */
export function senseModifiers(state: GameState): Modifier[] {
  const sense = spiritualSense(state);
  const out: Modifier[] = [
    { key: 'soulDefenseFlat', value: soulDefenceFromSense(sense) },
  ];
  const opp = opportunityBonusPct(sense);
  if (opp > 0) out.push({ key: 'opportunityChancePct', value: opp });
  return out;
}

/** Extra treasure slots sense grants on top of the realm's own. */
export function senseTreasureSlots(state: GameState): number {
  return Math.floor(spiritualSense(state) / SENSE_PER_TREASURE_SLOT);
}

/** The chance you see an ambush coming. Read by combat and by the auction's unwanted attention. */
export function awareness(state: GameState): number {
  return ambushAwareness(spiritualSense(state));
}

/**
 * The Sense margin (the Soul Road): your Sense against what a cultivator of the foe's realm has from
 * realm alone. Only the soul builds it.
 */
export function senseMargin(state: GameState, foeRealm: number): number {
  return spiritualSense(state) - MARGIN_PER_REALM * foeRealm;
}
