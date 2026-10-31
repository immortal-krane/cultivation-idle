import { CORE_GRADES, DAO_ANCESTOR, FOUNDATION_GRADES, SOUL_STRENGTHS } from './realms';

/**
 * What the cultivator's dantian looks like, realm by realm.
 *
 * The body map shows it at the navel of the meridian body, so opening the Cultivation page shows
 * how far you have come, not only a number: a spark, then a turning mist, a pool of liquid qi, a
 * golden core, the small seated self of a Nascent Soul, and on through the soul's light spreading
 * over the whole body to an immortal's halo and, at the very top, the Dao itself turning. The
 * grade you earned at each threshold shows too: a cracked foundation is cracked, a flawless core
 * wears a ring, a frail soul glows dimmer than a divine one.
 */

export type DantianStage = 'warmth' | 'mist' | 'pool' | 'core' | 'soul' | 'severed' | 'unified' | 'immortal' | 'ancestor';

export const DANTIAN_ORDER: DantianStage[] = ['warmth', 'mist', 'pool', 'core', 'soul', 'severed', 'unified', 'immortal', 'ancestor'];

export interface DantianLook {
  stage: DantianStage;
  /** A short name for what is there: the grade's own name when there is one. */
  title: string;
  /** One sentence saying what it is. */
  line: string;
  /** 0-1: how brightly it shines, from the grade earned for it. */
  radiance: number;
  /** A cracked foundation shows its crack. */
  cracked: boolean;
  /** Immortal realms: how many rings the halo has (1-3). */
  rings: number;
}

export interface DantianGrades {
  foundationGrade: string | null;
  coreGrade: string | null;
  soulStrength: string | null;
}

/** The realm each stage begins at (REALMS index). */
const STAGE_AT: [number, DantianStage][] = [
  [0, 'warmth'],
  [1, 'mist'],
  [2, 'pool'],
  [3, 'core'],
  [4, 'soul'],
  [5, 'severed'],
  [6, 'unified'],
  [9, 'immortal'],
  [DAO_ANCESTOR, 'ancestor'],
];

export function dantianStage(realm: number): DantianStage {
  let stage: DantianStage = 'warmth';
  for (const [at, s] of STAGE_AT) if (realm >= at) stage = s;
  return stage;
}

/** 1 for the best grade in a list, falling evenly to 0.3 for the worst; 0.7 when there is none. */
function radianceOf(list: readonly { id: string }[], id: string | null, bestFirst: boolean): number {
  const i = list.findIndex((g) => g.id === id);
  if (i < 0) return 0.7;
  const rank = bestFirst ? i : list.length - 1 - i;
  return 1 - (0.7 * rank) / Math.max(1, list.length - 1);
}

export function dantianLook(realm: number, g: DantianGrades): DantianLook {
  const stage = dantianStage(realm);
  const foundation = FOUNDATION_GRADES.find((f) => f.id === g.foundationGrade);
  const core = CORE_GRADES.find((c) => c.id === g.coreGrade);
  const soul = SOUL_STRENGTHS.find((s) => s.id === g.soulStrength);
  const base = { stage, cracked: false, rings: 0 };

  switch (stage) {
    case 'warmth':
      return { ...base, title: 'A spark of warmth', line: 'Temper the body, and qi will begin to gather here.', radiance: 0.5 };
    case 'mist':
      return { ...base, title: 'Turning qi mist', line: 'Qi gathers in your dantian as a slow, turning mist.', radiance: 0.7 };
    case 'pool':
      return {
        ...base,
        title: foundation?.name ?? 'A pool of liquid qi',
        line: 'The mist has condensed into a pool of liquid qi.',
        radiance: radianceOf(FOUNDATION_GRADES, g.foundationGrade, false),
        cracked: g.foundationGrade === 'cracked',
      };
    case 'core':
      return {
        ...base,
        title: core?.name ?? 'A golden core',
        line: 'Your qi has pressed itself into a golden core.',
        radiance: radianceOf(CORE_GRADES, g.coreGrade, true),
      };
    case 'soul':
      return {
        ...base,
        title: soul?.name ?? 'A Nascent Soul',
        line: 'A small self of pure qi sits within your core.',
        radiance: radianceOf(SOUL_STRENGTHS, g.soulStrength, true),
      };
    case 'severed':
      return {
        ...base,
        title: 'A severed spirit',
        line: 'Your soul has cut its mortal ties, and a second self stirs beside it.',
        radiance: radianceOf(SOUL_STRENGTHS, g.soulStrength, true),
      };
    case 'unified':
      return {
        ...base,
        title: 'Soul and body as one',
        line: 'Your soul’s light no longer stays in the dantian: it fills the whole body.',
        radiance: 0.6 + 0.2 * (realm - 6),
      };
    case 'immortal':
      return {
        ...base,
        title: 'Immortal light',
        line: 'An immortal’s radiance crowns you, and the five elements turn about your core.',
        radiance: 1,
        rings: Math.min(3, 1 + Math.floor((realm - 9) / 3)),
      };
    case 'ancestor':
      return { ...base, title: 'The Dao within', line: 'The Dao itself turns in your dantian.', radiance: 1, rings: 3 };
  }
}
