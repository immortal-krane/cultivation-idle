// Dao Laws (the progression rework, batch 3; docs/PROGRESSION_REWORK.md). Once every Dao open to your
// realm stands at Unity and your own Dao can hold no more, the insight you go on earning used to fall
// away unseen. It now gathers as surplus, and surplus inscribes a Law: learned once, kept for every life
// after, one worn at a time. A worn Law turns more surplus into one deed, over and over.
//
// Prices are in hours of surplus. Measured 2026-12-07 (docs/PROGRESSION_REWORK.md, "Dao Law prices"):
// the balance bot's Dao Ancestor saves, every open Dao set to Unity and their own Dao full, meditating,
// gather 778-780 surplus an hour (insight bonus +136%). The edited max save gathers far more (its
// insight bonus is +1,074%), so a strong veteran pays the same price in fewer hours: insight bonuses
// keep paying after mastery.

/** Surplus insight an ordinary mastered cultivator gathers in about an hour (measured; see above). */
export const LAW_HOUR = 800;

export type DaoLawId = 'wood' | 'fire' | 'space';

export interface DaoLawDef {
  id: DaoLawId;
  name: string;
  icon: string;
  /** What learning it takes, in hours of surplus. */
  learnHours: number;
  /** What its deed takes each time, in hours of surplus. */
  useHours: number;
  /** The deed, in a few words, for its button. */
  deed: string;
  /** What the deed does, in a sentence. */
  says: string;
}

export const DAO_LAWS: readonly DaoLawDef[] = [
  {
    id: 'wood',
    name: 'Law of Wood',
    icon: '🌳',
    learnHours: 12,
    useHours: 2,
    deed: 'Ripen a harvest',
    says: 'The next field you bring in bears twice its harvest.',
  },
  {
    id: 'fire',
    name: 'Law of Fire',
    icon: '🔥',
    learnHours: 12,
    useHours: 3,
    deed: 'Temper the next brew',
    says: 'Your next alchemy batch comes out a grade finer, if a finer grade is there to reach. Kept until it can be.',
  },
  {
    id: 'space',
    name: 'Law of Space',
    icon: '🌌',
    learnHours: 12,
    useHours: 3,
    deed: 'Fold the road',
    says: 'A ship out on a road your ships have sailed before has half its voyage left behind it.',
  },
];

export const DAO_LAW_BY_ID: Record<DaoLawId, DaoLawDef> = Object.fromEntries(DAO_LAWS.map((l) => [l.id, l])) as Record<DaoLawId, DaoLawDef>;

/** How many deeds of one Law can wait ready at once. */
export const LAW_CHARGES_MAX = 5;
/** The Law of Wood's harvest, as a multiple of what the field bears. */
export const WOOD_LAW_MULT = 2;
/** How much of a ship's voyage still ahead the Law of Space folds away. */
export const SPACE_LAW_SHARE = 0.5;

export function lawLearnCost(def: DaoLawDef): number {
  return def.learnHours * LAW_HOUR;
}

export function lawUseCost(def: DaoLawDef): number {
  return def.useHours * LAW_HOUR;
}
