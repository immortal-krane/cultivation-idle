// Disciplines (docs/CHALLENGE-RUNS-PLAN.md, from Dreamare's idea 2026-12-04): a rule one life keeps,
// taken at the wheel. Keep it to its goal and its reward is yours in every life after, once. The goals
// were set by measuring each rule over 40 seeds (docs/DISCIPLINE_REPORT.md).

export type DisciplineId = 'noStar' | 'bareHands' | 'selfTaught';

export interface DisciplineDef {
  id: DisciplineId;
  name: string;
  icon: string;
  /** What the life may not do, in one line. */
  rule: string;
  /** What keeps the discipline, in one line. */
  goal: string;
  /** What every life after gains, in one line. */
  reward: string;
  /** Said when the rule refuses something. */
  refusal: string;
}

/** Disciplines are offered from the second life, the first time the wheel is met. */
export const DISCIPLINE_FROM_LIFE = 2;

/** No Star's goal: Spirit Severing (realm 5). Measured 1.22x a life's time without the misfortune bonus. */
export const NO_STAR_GOAL_REALM = 5;
/** Birth luck's ceiling, and the ceiling once No Star is kept. */
export const BIRTH_LUCK_CAP = 100;
export const NO_STAR_LUCK_CAP = 110;

/** Bare Hands' goal: the Fallen Divine General, bare, from Spirit Severing on (only the fist wins bare at Nascent Soul). */
export const BARE_HANDS_FOE = 'fallenGeneral';
export const BARE_HANDS_FROM_REALM = 5;
export const BARE_HANDS_TEMPERING_PCT = 10;

/** Self-Taught's goal: any combat path to this level. Its reward: innate arts gain mastery this much faster. */
export const SELF_TAUGHT_PATH_LEVEL = 50;
export const SELF_TAUGHT_MASTERY_PCT = 15;

export const DISCIPLINES: DisciplineDef[] = [
  {
    id: 'noStar',
    name: 'No Star',
    icon: '🌑',
    rule: 'Born with no luck, and nothing raises it. Hardened by misfortune does not pay.',
    goal: 'Reach Spirit Severing.',
    reward: `Birth luck can reach ${NO_STAR_LUCK_CAP} instead of ${BIRTH_LUCK_CAP}.`,
    refusal: 'Your discipline of No Star: no fortune finds you this life.',
  },
  {
    id: 'bareHands',
    name: 'Bare Hands',
    icon: '✊',
    rule: 'No weapon, robe or treasure may be worn. Puppets, beasts, tools and arts are allowed.',
    goal: 'From Spirit Severing on, defeat the Fallen Divine General.',
    reward: `Body tempering ${BARE_HANDS_TEMPERING_PCT}% faster.`,
    refusal: 'Your discipline of Bare Hands: nothing in them this life.',
  },
  {
    id: 'selfTaught',
    name: 'Self-Taught',
    icon: '🍃',
    rule: 'No technique scroll or jade slip may be read, and no art studied at a sect pavilion. Arts come from walking a path.',
    goal: `Any combat path to level ${SELF_TAUGHT_PATH_LEVEL}.`,
    reward: `The arts a path teaches you gain mastery ${SELF_TAUGHT_MASTERY_PCT}% faster.`,
    refusal: 'Your discipline of Self-Taught: what you know, you work out yourself this life.',
  },
];

export const DISCIPLINE_BY_ID: Record<string, DisciplineDef> = Object.fromEntries(DISCIPLINES.map((d) => [d.id, d]));
