// The Ranking Stele and life-and-death duels. See docs/SPEC.md (M13) §2 and §3.
//
// The stele is a slab in the regional square with names cut into it in order of strength. It makes
// the rival system visible: you are not competing against a number on your own character sheet,
// you are somewhere on a list, and so is everyone you know.
//
// A life-and-death duel is how the list changes quickly. You stake something real, they stake
// something real, and only one of you keeps it.

export interface SteleTierDef {
  max: number;
  name: string;
  description: string;
}

/** Bands on the stele, so a rank means something before you read the numbers. */
export const STELE_TIERS: SteleTierDef[] = [
  { max: 1, name: 'First Name', description: 'The top of the slab. People come to look at it.' },
  { max: 3, name: 'Upper Cut', description: 'Named in the same breath as the strongest in the region.' },
  { max: 5, name: 'Middle Cut', description: 'Known, and worth challenging.' },
  { max: 99, name: 'Lower Cut', description: 'On the stele at all, which is more than most manage.' },
];

export function steleTier(rank: number): SteleTierDef {
  return STELE_TIERS.find((t) => rank <= t.max) ?? STELE_TIERS[STELE_TIERS.length - 1];
}

/** Days between one challenge from the stele and the next. */
export const CHALLENGE_INTERVAL_DAYS = 10;

/** Days before you may challenge the same rival again. */
export const DUEL_COOLDOWN_DAYS = 10;
/** Days a rival broken in a life-and-death duel will not fight anyone. */
export const BROKEN_DAYS = 30;
/** A rival's purse refills this share of a full wager a day. */
export const PURSE_REFILL_PER_DAY = 0.1;

/**
 * Standing high draws people who want your place. This is the chance, per challenge window, that
 * somebody below you comes to take it.
 */
export function challengeChance(rank: number, totalNames: number): number {
  if (rank > totalNames) return 0;
  // First place is challenged constantly; the bottom of the slab is left alone.
  return Math.min(0.85, 0.15 + (totalNames - rank) * 0.12);
}

export type StakeKind = 'stones' | 'setback' | 'nothing';

export interface StakeDef {
  id: StakeKind;
  name: string;
  description: string;
  /** Karma for demanding this stake. Blood has a price. */
  karma: number;
}

export const STAKES: StakeDef[] = [
  {
    id: 'nothing',
    name: 'A friendly bout',
    description: 'Nothing on the table. It still counts on the stele, nobody gets hurt badly, and win or lose they respect you a little more for it.',
    karma: 0,
  },
  {
    id: 'stones',
    name: 'Spirit stones',
    description: 'Both purses on the table. The winner walks away with everything staked.',
    karma: -2,
  },
  {
    id: 'setback',
    name: 'Life and death',
    description:
      'No quarter. The loser is broken badly enough that their cultivation is set back, and they do not forget who did it.',
    karma: -12,
  },
];

export const STAKE_BY_ID: Record<StakeKind, StakeDef> = Object.fromEntries(
  STAKES.map((s) => [s.id, s]),
) as Record<StakeKind, StakeDef>;

/** A life-and-death loss costs this fraction of the loser's progress. */
export const SETBACK_FRACTION = 0.12;
/** And leaves this on you for a while. */
export const DUEL_INJURY_SEC = 3600;

/** Stones staked scale with realm, so the wager keeps meaning something. */
export function wagerFor(realm: number): number {
  return Math.round(2_000 * Math.pow(3.6, realm));
}
