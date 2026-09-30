// Heart Demon Trials (心魔劫). See docs/SPEC.md (M13) §4.
//
// At each realm the mind is asked whether it deserves what the body is about to take. The trial is
// not a fight: it quotes your own history back at you, and you answer it with the Dao Heart and the
// karma you actually built, not with attack power.
//
// This is what makes karma and past choices consequential instead of a number on a sheet.

export type DemonSource =
  | 'karmaDark'
  | 'karmaLight'
  | 'abandonedMaster'
  | 'expelledDisciples'
  | 'brokenVow'
  | 'refusedChallenges'
  | 'bloodDuels'
  | 'seclusionBroken'
  | 'deviations'
  | 'baseline';

export interface DemonDef {
  id: DemonSource;
  name: string;
  /** Said in the trial. `{n}` is replaced by the count that summoned it. */
  accusation: string;
  /** Added to the difficulty of the trial. */
  weight: number;
}

export const DEMONS: Record<DemonSource, DemonDef> = {
  karmaDark: {
    id: 'karmaDark',
    name: 'The Ledger',
    accusation: 'It reads out what you did to get here, in order, without hurrying.',
    weight: 22,
  },
  karmaLight: {
    id: 'karmaLight',
    name: 'The Doubt',
    accusation: 'It asks whether you were good, or only ever watched.',
    weight: 6,
  },
  abandonedMaster: {
    id: 'abandonedMaster',
    name: 'The Empty Seat',
    accusation: 'It wears the face of the master you walked away from, and says nothing at all.',
    weight: 18,
  },
  expelledDisciples: {
    id: 'expelledDisciples',
    name: 'The Struck Names',
    accusation: 'It lists the {n} you sent down the mountain, and asks where they are now.',
    weight: 12,
  },
  brokenVow: {
    id: 'brokenVow',
    name: 'The Unkept Word',
    accusation: 'It speaks in the voice of the one you swore to, and repeats your own vow to you.',
    weight: 20,
  },
  refusedChallenges: {
    id: 'refusedChallenges',
    name: 'The Unanswered',
    accusation: 'It stands where {n} challengers stood, and points out that you did not come.',
    weight: 10,
  },
  bloodDuels: {
    id: 'bloodDuels',
    name: 'The Broken',
    accusation: 'It shows you the {n} you left unable to cultivate, still trying.',
    weight: 14,
  },
  seclusionBroken: {
    id: 'seclusionBroken',
    name: 'The Opened Door',
    accusation: 'It reminds you that you promised yourself a term, and did not keep it.',
    weight: 9,
  },
  deviations: {
    id: 'deviations',
    name: 'The Wrong Turn',
    accusation: 'It replays every time your qi went where you did not send it. {n} times.',
    weight: 8,
  },
  baseline: {
    id: 'baseline',
    name: 'The Mirror',
    accusation: 'It is simply you, at this realm, asking what you intend to do with it.',
    weight: 10,
  },
};

/** Base difficulty at each realm; the demons you brought are added on top. */
export function baseDifficulty(realmIndex: number): number {
  return 30 + realmIndex * 24;
}

/**
 * What you answer with. Dao Heart is most of it, resolve from your Dao levels helps, and the
 * heart-demon resistance you built from pills, treasures and a master counts for the rest.
 */
export function resolveScore(daoHeart: number, highestDaoLevel: number, heartDemonResist: number): number {
  return daoHeart + highestDaoLevel * 6 + heartDemonResist;
}

/** Failing does not stop the breakthrough. It marks you. */
export const FAILURE_DAO_HEART = 12;
export const FAILURE_INJURY_SEC = 7200;
/** Passing cleanly is worth keeping. */
export const SUCCESS_DAO_HEART = 6;
