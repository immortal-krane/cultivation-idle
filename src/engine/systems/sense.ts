import { spendStones } from '../state';
import { SOUL_STRENGTHS } from '../../data/realms';
import { SENSE_PER_SOUL_RANK, SENSE_PER_SOUL_STAGE } from '../../data/soul';
import { feedDaos } from './dao';
import {
  ambushAwareness,
  opportunityBonusPct,
  SENSE_PER_REALM,
  SENSE_PER_STAGE,
  SENSE_PER_TREASURE_SLOT,
  senseTier,
  soulDefenceFromSense,
  TEMPER_GAIN,
  temperCap,
  temperCost,
} from '../../data/sense';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { amount } from '../numText';

// Spiritual Sense. See docs/SPEC.md (M11) §2.

/**
 * Your total reach. Realm is most of it, your soul's strength adds to it, and tempering is the
 * part you choose to buy.
 */
export function spiritualSense(state: GameState): number {
  const fromRealm = state.player.realm * SENSE_PER_REALM + state.player.stage * SENSE_PER_STAGE;
  return Math.round(fromRealm + strengthSense(state) + soulRankSense(state) + state.sense.tempered);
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
  const s = state.soul;
  return s && s.rank > 0 ? s.rank * SENSE_PER_SOUL_RANK + s.stage * SENSE_PER_SOUL_STAGE : 0;
}

export function senseBreakdown(state: GameState): { label: string; value: number }[] {
  const soulIndex = SOUL_STRENGTHS.findIndex((g) => g.id === state.player.soulStrength);
  const out = [
    { label: 'Realm and stage', value: state.player.realm * SENSE_PER_REALM + state.player.stage * SENSE_PER_STAGE },
  ];
  if (soulIndex >= 0) out.push({ label: SOUL_STRENGTHS[soulIndex].name, value: strengthSense(state) });
  if (soulRankSense(state) > 0) out.push({ label: 'Soul cultivation', value: soulRankSense(state) });
  if (state.sense.tempered > 0) out.push({ label: 'Tempered by hand', value: state.sense.tempered });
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

export function temperBlocker(state: GameState): string | null {
  const cap = temperCap(state.player.realm);
  if (state.sense.tempered >= cap) {
    return `Your realm will not hold more than ${cap} points of tempered sense. Advance first.`;
  }
  if (state.spiritStones < temperCost(state.sense.tempered)) {
    return `Needs ${amount(temperCost(state.sense.tempered))} spirit stones.`;
  }
  return null;
}

/** Buy a permanent point of reach. Deliberately expensive, so it supplements rather than replaces. */
export function temperSense(ctx: GameContext): boolean {
  const s = ctx.state;
  if (temperBlocker(s)) return false;
  const cost = temperCost(s.sense.tempered);
  spendStones(s, cost, 'Spiritual sense');
  s.sense.tempered += TEMPER_GAIN;
  s.sense.temperCount++;
  feedDaos(ctx, ['soul'], 40 * (1 + s.player.realm));
  ctx.log(`🧠 Your spiritual sense reaches a little further. (+${TEMPER_GAIN})`, 'success');
  ctx.invalidate();
  return true;
}

export { temperCost, temperCap };
