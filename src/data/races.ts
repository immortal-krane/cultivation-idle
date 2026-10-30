import type { Modifier } from './types';

// The races a cultivator can be born as (roadmap stage 12; Lady_Nix asked for more than one).
// Chosen when a life begins, at creation or rebirth; a cultivator already walking the path stays
// human until the next life. Each has a strength and a cost, so none is simply the best.
//
// The human is the game as it was: every number was tuned for one, and every save before races is
// one. So the human's edge is the others' cost rather than a bonus of its own: they learn the
// professions and the Dao more slowly (OTHERS_LEARN_SLOWER), and the human stays the fastest
// learner without the whole game getting faster.

export type RaceId = 'human' | 'demon' | 'divine' | 'fox';

export interface RaceDef {
  id: RaceId;
  name: string;
  icon: string;
  /** Its character, for the creation card. */
  han: string;
  description: string;
  /** What it is good at and what it pays, in a line each, for the card. */
  strength: string;
  cost: string;
  modifiers: Modifier[];
  /** Karma a life of this race starts with. */
  karma: number;
  /** Extra cultivation speed at night, in percent (systems/time.ts, dayNightCultivation). */
  nightCultivationPct: number;
  /** Affinity gained with companions, times this (systems/companions.ts). */
  charm: number;
}

/** What every race but the human pays: professions and the Dao come slower. */
const OTHERS_LEARN_SLOWER: Modifier[] = [{ key: 'skillXpPct', value: -10 }, { key: 'insightPct', value: -8 }];

export const RACES: RaceDef[] = [
  {
    id: 'human', name: 'Human', icon: '🧑', han: '人',
    description: 'The most numerous and the most stubborn. Nothing comes easily to a human, and so they learn to do everything.',
    strength: 'Learns professions and the Dao faster than any other.',
    cost: 'No edge in a fight but what you earn.',
    modifiers: [],
    karma: 0, nightCultivationPct: 0, charm: 1,
  },
  {
    id: 'demon', name: 'Demon', icon: '😈', han: '魔',
    description: 'Born in the world below with blood that runs hot and a body that mends by morning. The righteous sects watch you from the door.',
    strength: 'A stronger body and blood, and the dark feeds your cultivation.',
    cost: 'Heaven hates you a little: harder tribulations, karma that starts low, and a slower hand at the professions and the Dao.',
    modifiers: [{ key: 'physiquePct', value: 15 }, { key: 'maxHpPct', value: 10 }, { key: 'bloodQiGainPct', value: 25 }, { key: 'tribulationResistPct', value: -10 }, ...OTHERS_LEARN_SLOWER],
    karma: -30, nightCultivationPct: 15, charm: 1,
  },
  {
    id: 'divine', name: 'Divine', icon: '😇', han: '神',
    description: 'A trace of an old god in the blood: the lightning knows your name and the soul is hard to touch. The demonic sects will not have you.',
    strength: 'Tribulations and blows to the soul fall softer.',
    cost: 'A fragile body, karma that starts high and must be kept so, and a slower hand at the professions and the Dao.',
    modifiers: [{ key: 'tribulationResistPct', value: 20 }, { key: 'soulDefensePct', value: 20 }, { key: 'heartDemonResist', value: 10 }, { key: 'physiquePct', value: -15 }, ...OTHERS_LEARN_SLOWER],
    karma: 30, nightCultivationPct: 0, charm: 1,
  },
  {
    id: 'fox', name: 'Fox Spirit', icon: '🦊', han: '狐',
    description: 'A fox who cultivated a human shape and kept the tails. Fortune follows you, and so do people.',
    strength: 'Luck, a step nobody can catch, and a charm companions find hard to resist.',
    cost: 'A slighter body, with less vitality, and a slower hand at the professions and the Dao.',
    modifiers: [{ key: 'luckFlat', value: 5 }, { key: 'evasionPct', value: 15 }, { key: 'maxHpPct', value: -10 }, ...OTHERS_LEARN_SLOWER],
    karma: 0, nightCultivationPct: 0, charm: 1.5,
  },
];

export const RACE_BY_ID = Object.fromEntries(RACES.map((r) => [r.id, r])) as Record<RaceId, RaceDef>;

/** A life's race, human for any save from before races. */
export function raceOf(state: { player: { race?: RaceId } }): RaceDef {
  return RACE_BY_ID[state.player.race ?? 'human'] ?? RACE_BY_ID.human;
}
