import type { Modifier } from './types';

// Trouble from a higher realm (El's ask, approved 2026-10-29): somebody above the clouds you crossed
// on the way up lays a curse on you, and it stays until you lift it yourself. Each curse takes
// something: a share of what you do, or a person from your side. Lifting it is a quest in three
// steps (systems/curse.ts): find its signs, gather what draws it out, and face whoever cast it.

export type CurseId = 'witheringMark' | 'cloudedMind' | 'leadenBones' | 'severedFate' | 'stolenPupil';

export interface CurseDef {
  id: CurseId;
  name: string;
  /** Who laid it, for the Chronicle and the duel at the end. */
  caster: string;
  /** What it does to you, in a line. */
  effect: string;
  /** What it takes, as bonuses, if it takes a share of something. */
  modifiers: Modifier[];
  /** It holds your Dao companion away from you (their perks and help stop) until it is lifted. */
  takesPartner?: boolean;
  /** It holds your personal disciples away from you, the same. */
  takesPupils?: boolean;
}

export const CURSES: CurseDef[] = [
  {
    id: 'witheringMark',
    name: 'Withering Mark',
    caster: 'a Jade Court magistrate whose post you made look foolish',
    effect: 'Qi runs out of you as fast as it comes in: a quarter less cultivation.',
    modifiers: [{ key: 'cultivationPct', value: -25 }],
  },
  {
    id: 'cloudedMind',
    name: 'Clouded Mind',
    caster: 'an immortal of the Golden Wastes who did not like the way you looked at him',
    effect: 'Every truth slides off: almost a third less Dao insight.',
    modifiers: [{ key: 'insightPct', value: -30 }],
  },
  {
    id: 'leadenBones',
    name: 'Leaden Bones',
    caster: 'a king’s huntsman who missed you once',
    effect: 'Your body forgets what it is: less attack and less vitality.',
    modifiers: [
      { key: 'attackPct', value: -15 },
      { key: 'maxHpPct', value: -15 },
    ],
  },
  {
    id: 'severedFate',
    name: 'Severed Fate',
    caster: 'a matchmaker of the Heavenly Court who disapproved of the match',
    effect: 'The red thread to your Dao companion is cut: they are held away, and none of what the bond gives you holds.',
    modifiers: [],
    takesPartner: true,
  },
  {
    id: 'stolenPupil',
    name: 'Stolen Pupil',
    caster: 'an elder of a sect above the clouds who wants your disciples for their own',
    effect: 'Your disciples are taken and held: none of what your lineage gives you holds until they come home.',
    modifiers: [],
    takesPupils: true,
  },
];

export const CURSE_BY_ID: Record<CurseId, CurseDef> = Object.fromEntries(CURSES.map((c) => [c.id, c])) as Record<CurseId, CurseDef>;

/** The realm from which somebody above can reach you: Spirit Severing, when the sky first notices. */
export const CURSE_REALM = 5;
/** Its chance in any in-game month, once you are within reach, while none is on you. */
export const CURSE_CHANCE_PER_MONTH = 0.06;
/** The quest's steps: beasts to hunt for its signs, and beast cores to draw it out. */
export const CURSE_HUNT = 40;
export const CURSE_CORES = 6;
/** How far past your own the caster stands when you face them, in realms. */
export const CASTER_EDGE = 0.2;
