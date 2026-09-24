// Closed-Door Seclusion (闭关). See docs/M11_SPEC.md §1.
//
// You seal the cave and commit to a stretch of time. Cultivation runs far faster and your qi
// settles, but you cannot act, and the world does not wait: auctions open and close, missions
// expire, rivals advance, your sect is raided and you hear about it afterwards.
//
// The point is that waiting becomes a decision with a price, rather than an absence.

export interface SeclusionTermDef {
  id: string;
  name: string;
  /** In-game days sealed in. */
  days: number;
  /** Cultivation multiplier for the whole term. */
  cultivationMult: number;
  /** Turbulence drains this many extra points per day. */
  calmPerDay: number;
  /** Dao insight granted on completion, scaled by realm. */
  insight: number;
  description: string;
}

export const SECLUSION_TERMS: SeclusionTermDef[] = [
  {
    id: 'short',
    name: 'A short retreat',
    days: 7,
    cultivationMult: 1.6,
    calmPerDay: 3,
    insight: 30,
    description: 'A week behind a sealed door. Long enough to settle a turbulent core, short enough that little changes outside.',
  },
  {
    id: 'season',
    name: 'A season sealed',
    days: 30,
    cultivationMult: 2.1,
    calmPerDay: 5,
    insight: 140,
    description: 'A month. You will come out to missions expired and at least one auction missed.',
  },
  {
    id: 'year',
    name: 'A year and a day',
    days: 365,
    cultivationMult: 2.8,
    calmPerDay: 8,
    insight: 900,
    description: 'The classical term. Rivals will have moved. Somebody will have assumed you were dead.',
  },
  {
    id: 'decade',
    name: 'Ten years of silence',
    days: 3650,
    cultivationMult: 3.4,
    calmPerDay: 12,
    insight: 6000,
    description: 'For those with lifespan to spend and nothing left outside worth attending to.',
  },
];

export const SECLUSION_BY_ID: Record<string, SeclusionTermDef> = Object.fromEntries(
  SECLUSION_TERMS.map((t) => [t.id, t]),
);

/** Breaking seclusion early keeps only this share of the term's reward. */
export const EARLY_EXIT_KEEP = 0.25;
/** And it costs this much Dao Heart: you promised yourself something and did not do it. */
export const EARLY_EXIT_DAO_HEART = 8;

/** Seclusion is only available once your foundation can survive being left alone. */
export const SECLUSION_REALM_REQ = 1;

/**
 * A term longer than the years you have left will kill you in the cave. The game refuses rather
 * than letting a player sleepwalk into it.
 */
export function yearsOf(days: number): number {
  return days / 365;
}
