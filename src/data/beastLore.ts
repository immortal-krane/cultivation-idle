// Beast lore (a player's ask, Aprix): the more of a kind you bring down, the more you know of its
// weaknesses, as gathering and crafting know their materials. Counted from the kills the game has
// always kept, so a hunter arrives with the lore they already earned. Each step lowers that beast's
// guard and evasion against you a little more.

export interface LoreTier {
  /** Kills of the kind it takes. */
  kills: number;
  name: string;
  /** Its defence against you falls by this share. */
  guardPct: number;
  /** Its evasion against you falls by this share. */
  evasionPct: number;
}

export const LORE_TIERS: LoreTier[] = [
  { kills: 10, name: 'Familiar', guardPct: 4, evasionPct: 2 },
  { kills: 50, name: 'Studied', guardPct: 8, evasionPct: 4 },
  { kills: 200, name: 'Known', guardPct: 12, evasionPct: 6 },
  { kills: 1000, name: 'Mastered', guardPct: 16, evasionPct: 8 },
  { kills: 5000, name: 'Its bane', guardPct: 20, evasionPct: 10 },
];
