// Spiritual Sense (神识). See docs/SPEC.md (M11) §2.
//
// The genre's word for perception: the reach of your mind outside your body. It is what lets a
// cultivator hold several treasures at once, notice the ambush before it lands, read a pill that is
// about to fail, and fight with the soul rather than the fist.
//
// It exists here because every slot in the game was previously gated on realm alone, which is a
// wall rather than a choice. Sense is an axis you can build along.

export interface SenseTierDef {
  min: number;
  name: string;
  description: string;
}

/** Named bands, so a number on a page means something. */
export const SENSE_TIERS: SenseTierDef[] = [
  { min: 0, name: 'Dull', description: 'Your mind ends at your skin.' },
  { min: 40, name: 'Waking', description: 'You feel a room without looking at it.' },
  { min: 120, name: 'Reaching', description: 'A held treasure no longer fights you for attention.' },
  { min: 300, name: 'Far-Seeing', description: 'You read intent a heartbeat before it becomes movement.' },
  { min: 700, name: 'Boundless', description: 'Distance has stopped being the relevant question.' },
];

export function senseTier(sense: number): SenseTierDef {
  let out = SENSE_TIERS[0];
  for (const t of SENSE_TIERS) if (sense >= t.min) out = t;
  return out;
}

/** Sense gained per realm reached. The bulk of it. */
export const SENSE_PER_REALM = 45;
/** And a little for each stage inside a realm. */
export const SENSE_PER_STAGE = 4;

/**
 * Tempering the sense directly: a meditation that costs spirit stones and gives a permanent point.
 * The cost climbs so it never replaces cultivating, only supplements it.
 */
export function temperCost(currentTempered: number): number {
  return Math.round(600 * Math.pow(1.14, currentTempered));
}

export const TEMPER_GAIN = 3;
/** You cannot temper past what your realm can support. */
export function temperCap(realmIndex: number): number {
  return (realmIndex + 1) * 12;
}

/** An extra treasure slot for every this many points of sense, on top of the realm's own. */
export const SENSE_PER_TREASURE_SLOT = 250;
/** Opportunities come more often as your reach grows, up to a ceiling. */
export const MAX_OPPORTUNITY_BONUS_PCT = 40;

export function opportunityBonusPct(sense: number): number {
  return Math.min(MAX_OPPORTUNITY_BONUS_PCT, Math.round(sense / 12));
}

/** The chance you notice an ambush coming and take no damage from the opening blow. */
export function ambushAwareness(sense: number): number {
  return Math.min(0.75, sense / 900);
}

/** Sense hardens the soul against what attacks it directly. */
export function soulDefenceFromSense(sense: number): number {
  return Math.round(sense * 0.55);
}
