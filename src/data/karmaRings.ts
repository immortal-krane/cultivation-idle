import type { Modifier } from './types';

// The karmic path and the demonic path (Adorian and flawzz, 2026-12-03; docs/KARMIC-PATH-PLAN.md).
//
// Two rings forged in the soul and kept in every life: the Golden Ring of Merit grows from every point
// of karma gained, the Crimson Ring of Sin from every point lost. Each has nine turns. Only the ring of
// the road you walk burns: Righteous lights the golden ring, Demonic the crimson, and a Neutral
// cultivator has both at half. Blood Refining is the demonic practice: what you slay feeds your qi.

export type RingId = 'merit' | 'sin';

export interface RingDef {
  id: RingId;
  name: string;
  han: string;
  /** What it grows from, in a few words. */
  grows: string;
  /** What each turn gives while lit, as modifiers. */
  perTurn: Modifier[];
  /** Each turn's share against heaven: bolts weaker (merit) or heaven's disfavour weaker (sin). */
  heavenPerTurn: number;
  /** The line for that share. */
  heavenText: string;
}

export const RINGS: Record<RingId, RingDef> = {
  merit: {
    id: 'merit',
    name: 'Golden Ring of Merit',
    han: '功德金轮',
    grows: 'every point of karma gained',
    perTurn: [
      { key: 'heartDemonResist', value: 2 },
      { key: 'luckFlat', value: 1 },
    ],
    heavenPerTurn: 0.015,
    heavenText: 'heaven’s bolts weaker',
  },
  sin: {
    id: 'sin',
    name: 'Crimson Ring of Sin',
    han: '罪业血轮',
    grows: 'every point of karma lost',
    perTurn: [
      { key: 'attackPct', value: 2 },
      { key: 'cultivationPct', value: 1.5 },
    ],
    heavenPerTurn: 0.04,
    heavenText: 'heaven’s disfavour weaker',
  },
};

export const RING_ORDER: RingId[] = ['merit', 'sin'];

/** Turns of each ring. */
export const RING_TURNS = 9;

/**
 * Karma moved, in all, that the n-th turn asks: 30, 120, 270 … 2,430. The first turn comes within a
 * life; the ninth takes many, for a life moves a few hundred points of karma at most.
 */
export function turnNeed(n: number): number {
  return 30 * n * n;
}

/** How much of each ring burns, by the road you walk: the walked road's whole, a neutral heart both at half. */
export const LIT_SHARE = { walked: 1, neutral: 0.5 } as const;

// ── Blood Refining ──────────────────────────────────────

/**
 * Each slain beast's blood gives qi worth this many seconds of your meditation, never more than the
 * time since the last: fighting with the blood refined cultivates at most as fast as sitting would,
 * while every other gain of the fight comes too. That is the demonic road's speed.
 */
export const BLOOD_SEC = 15;
/** Halved for each realm the beast stands below yours: rabbits' blood is thin. */
export const BLOOD_REALM_FALLOFF = 0.5;
/** Turbulence a full measure of blood stirs (a part measure stirs a part). Settles as all turbulence does. */
export const BLOOD_TURBULENCE = 10;
/** Karma a full measure costs. */
export const BLOOD_KARMA = -0.3;
/** Restrained, the blood is let be while turbulence stands at this or above. */
export const BLOOD_RESTRAINT = 85;

// ── Blood Pearls ────────────────────────────────────────

/**
 * What the demonic road earns that no other does (docs/KARMIC-PATH-PLAN.md, 5): blood refined past what
 * the dantian drinks sets into a pearl. Sixty full measures make one, a quarter of an hour of fighting
 * things of your own realm, and three are all a body can carry, so they are for spending. Each is spent
 * by hand: on a hard fight, or on a wound.
 */
export const PEARL_MEASURES = 60;
export const PEARLS_MAX = 3;
/** A pearl swallowed: this much attack, for this long. A Burning Blood Pill gives more and leaves toxicity. */
export const FURY: Modifier = { key: 'attackPct', value: 15 };
export const FURY_SEC = 300;
/** A pearl pressed into a wound: this much sooner healed. */
export const MEND_SEC = 1800;

export type PearlUse = 'fury' | 'mend';

export type BloodMode = 'off' | 'restrained' | 'unbound';

export const BLOOD_MODES: { id: BloodMode; name: string; text: string }[] = [
  { id: 'off', name: 'Not refined', text: 'The blood of what you slay is left where it falls.' },
  { id: 'restrained', name: 'Restrained', text: `Refined until turbulence reaches ${BLOOD_RESTRAINT}, then let be until it settles. Slower, and your qi never runs wild of it.` },
  { id: 'unbound', name: 'Unbound', text: 'Every kill refined, whatever your meridians say. Past 100 turbulence your qi runs wild: Qi Deviation.' },
];
