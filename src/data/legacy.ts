import type { Modifier } from './types';

// Reincarnation: Dao Imprints and perks. See docs/SPEC.md (M7) §2.

/**
 * Imprints for reaching each realm (cumulative), one per realm of the ladder.
 *
 * This stopped at Spirit Severing when the ladder had six realms, and nobody extended it when the
 * ladder grew to eighteen: a life that ended at Void Refinement or Dao Ancestor earned exactly what
 * one ending at Spirit Severing did. It keeps climbing now, more slowly past the mortal world, so a
 * long first life buys most of the perks (1,269 imprints for every one at full rank) without one
 * life buying all of them.
 */
export const REALM_IMPRINTS = [0, 3, 12, 40, 110, 280, 400, 540, 700, 880, 1080, 1280, 1480, 1680, 1880, 2080, 2280, 2480];
export const VOLUNTARY_REALM_REQ = 2;
export const OLD_AGE_IMPRINT_MULT = 0.8;
/** A life ends at lifespan × this. */
export const DEATH_AGE_MULT = 1.1;
export const LONGEVITY_DIMINISH = 0.5;

export type PerkKind = 'birth' | 'passive';

export interface PerkDef {
  id: string;
  name: string;
  icon: string;
  kind: PerkKind;
  maxRank: number;
  baseCost: number;
  growth: number;
  /** Passive perks: modifiers per rank. */
  perRank?: Modifier[];
  description: string;
}

export const PERKS: PerkDef[] = [
  { id: 'rootRerolls', name: 'Tested Again', icon: '🔄', kind: 'birth', maxRank: 5, baseCost: 3, growth: 1.6, description: '+1 spirit root reroll at birth per rank.' },
  { id: 'rootPurity', name: 'Purified Roots', icon: '💧', kind: 'birth', maxRank: 5, baseCost: 5, growth: 1.6, description: 'Spirit roots are born at least 5 purity higher per rank.' },
  { id: 'innateLuck', name: 'Fated', icon: '🍀', kind: 'birth', maxRank: 5, baseCost: 4, growth: 1.5, description: '+3 innate luck at birth per rank.' },
  { id: 'physiqueChance', name: 'Blood of the Ancients', icon: '🩸', kind: 'birth', maxRank: 4, baseCost: 8, growth: 1.7, description: '+5% chance of a special physique at birth per rank.' },
  { id: 'inheritedWealth', name: 'Hidden Inheritance', icon: '💠', kind: 'birth', maxRank: 5, baseCost: 3, growth: 1.5, description: 'A cache from your past life: +500 spirit stones at birth per rank.' },
  { id: 'skillRetention', name: 'Muscle Memory', icon: '🛠️', kind: 'birth', maxRank: 6, baseCost: 10, growth: 1.5, description: 'Keep 5% of every skill’s XP per rank when you are reborn.' },
  { id: 'rememberedManuals', name: 'Remembered Scriptures', icon: '📖', kind: 'birth', maxRank: 1, baseCost: 30, growth: 1, description: 'Every cultivation manual you learned stays in your memory.' },
  { id: 'rememberedTechniques', name: 'Remembered Arts', icon: '📜', kind: 'birth', maxRank: 1, baseCost: 40, growth: 1, description: 'Every technique you learned stays in your memory.' },
  { id: 'soulBoundAbode', name: 'Soul-Bound Abode', icon: '🏡', kind: 'birth', maxRank: 1, baseCost: 60, growth: 1, description: 'Your cave abode, location and rooms, waits for you in the next life.' },
  { id: 'cultivationMemory', name: 'Echoes of Cultivation', icon: '🧘', kind: 'passive', maxRank: 10, baseCost: 6, growth: 1.35, perRank: [{ key: 'cultivationPct', value: 5 }], description: 'Your soul remembers the way qi flows.' },
  { id: 'craftMemory', name: 'Craftsman’s Soul', icon: '⚒️', kind: 'passive', maxRank: 5, baseCost: 5, growth: 1.4, perRank: [{ key: 'skillXpPct', value: 4 }], description: 'Hands that have worked for a thousand years learn quickly.' },
  { id: 'daoMemory', name: 'Dao Memory', icon: '☯️', kind: 'passive', maxRank: 5, baseCost: 6, growth: 1.4, perRank: [{ key: 'insightPct', value: 5 }], description: 'Truths once grasped are easier to grasp again.' },
  { id: 'longLife', name: 'Long Life', icon: '🐢', kind: 'passive', maxRank: 5, baseCost: 8, growth: 1.5, perRank: [{ key: 'lifespanFlat', value: 15 }], description: 'A vigorous soul lingers longer in its body.' },
  { id: 'heavensFavor', name: 'Heaven’s Favour', icon: '🌟', kind: 'passive', maxRank: 3, baseCost: 12, growth: 1.8, perRank: [{ key: 'opportunityChancePct', value: 10 }], description: 'Fortune finds those it has found before.' },
];

export const PERK_BY_ID: Record<string, PerkDef> = Object.fromEntries(PERKS.map((p) => [p.id, p]));

/** Imprint cost of buying the next rank when you already own `rank`. */
export function perkCost(perk: PerkDef, rank: number): number {
  return Math.round(perk.baseCost * Math.pow(perk.growth, rank));
}
