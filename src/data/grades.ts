import { rank } from './palette';
import type { SupremeGrade, TechniqueGrade } from './types';

// One grade ladder for every technique and manual (the owner's, docs/TECHNIQUES.md): a grade is a
// technique's potential and complexity; mastery and realm decide what its user can do with it.
// Yellow became Mortal and Profound became Spiritual when the ladder arrived (2026-10-16).
//
// Fifteen bands that follow the whole road (the owner's choice, 2026-11-11). The old ladder had
// twelve steps for eighteen realms, so Dao Ancestor and every realm after it were Chaos, and nothing
// was ever Transcendent. King, Emperor and Saint are no longer grades: they stay in names, sect
// titles and the supreme inheritances' own classes (SUPREME_GRADES).

export const GRADE_ORDER: TechniqueGrade[] = [
  'mortal',
  'spiritual',
  'earth',
  'heaven',
  'immortal',
  'divine',
  'ancestral',
  'transcendent',
  'primordial',
  'chaos',
  'origin',
  'genesis',
  'boundless',
  'unbound',
  'eternal',
];

const NAMES: Record<TechniqueGrade, string> = {
  mortal: 'Mortal',
  spiritual: 'Spiritual',
  earth: 'Earth',
  heaven: 'Heaven',
  immortal: 'Immortal',
  divine: 'Divine',
  ancestral: 'Ancestral',
  transcendent: 'Transcendent',
  primordial: 'Primordial',
  chaos: 'Chaos',
  origin: 'Origin',
  genesis: 'Genesis',
  boundless: 'Boundless',
  unbound: 'Unbound',
  eternal: 'Eternal',
};

/** The realms each band holds, by realm index: Body Tempering alone is Mortal, and so on. */
const BAND_FIRST: Record<TechniqueGrade, number> = {
  mortal: 0,
  spiritual: 1,
  earth: 3,
  heaven: 5,
  immortal: 9,
  divine: 13,
  ancestral: 17,
  transcendent: 21,
  primordial: 24,
  chaos: 26,
  origin: 29,
  genesis: 32,
  boundless: 33,
  unbound: 35,
  eternal: 39,
};

/** Each grade's name and colour: the palette's rank colours, in order. */
export const GRADE_INFO = Object.fromEntries(GRADE_ORDER.map((g, i) => [g, { name: NAMES[g], color: rank(i, GRADE_ORDER.length) }])) as Record<TechniqueGrade, { name: string; color: string }>;

/** The supreme inheritances' classes: Saint below the bands' Immortal, the rest sharing their names. */
export const SUPREME_GRADES: SupremeGrade[] = ['saint', 'immortal', 'divine', 'primordial', 'chaos', 'transcendent'];

/** A grade or an inheritance class, as a badge shows it. */
export function gradeInfo(g: TechniqueGrade | SupremeGrade): { name: string; color: string } {
  return g === 'saint' ? { name: 'Saint', color: rank(GRADE_ORDER.indexOf('heaven') + 0.5, GRADE_ORDER.length) } : GRADE_INFO[g];
}

/** Where a grade sits on the ladder, 0 the lowest. */
export function gradeIndex(g: TechniqueGrade): number {
  return GRADE_ORDER.indexOf(g);
}

/** The grade a realm's arts are: the band it stands in. */
export function gradeForRealm(realm: number): TechniqueGrade {
  let out: TechniqueGrade = 'mortal';
  for (const g of GRADE_ORDER) if (realm >= BAND_FIRST[g]) out = g;
  return out;
}

/** The first realm of a grade's band. */
export function realmForGrade(g: TechniqueGrade): number {
  return BAND_FIRST[g];
}

/**
 * The twelve-step grade a realm's arts had before the bands, by realm (0 to 17, and Chaos beyond).
 * Kept only where a number was built on it and must not move: a soul method's strength
 * (systems/soul.ts) and the Scripture Pavilion's shelves (data/pavilion.ts).
 */
const OLD_BY_REALM = ['mortal', 'spiritual', 'spiritual', 'earth', 'heaven', 'heaven', 'king', 'king', 'emperor', 'saint', 'saint', 'immortal', 'immortal', 'divine', 'divine', 'primordial', 'primordial', 'chaos'] as const;
const OLD_ORDER = ['mortal', 'spiritual', 'earth', 'heaven', 'king', 'emperor', 'saint', 'immortal', 'divine', 'primordial', 'chaos', 'transcendent'] as const;
export type OldGrade = (typeof OLD_ORDER)[number];

/** The old grade of a realm's arts. */
export function oldGradeForRealm(realm: number): OldGrade {
  return OLD_BY_REALM[Math.max(0, Math.min(OLD_BY_REALM.length - 1, realm))];
}

/** The old ladder's step for a realm, 0 to 10: what soul methods were measured by. */
export function oldGradeStep(realm: number): number {
  return OLD_ORDER.indexOf(oldGradeForRealm(realm));
}

/** The first realm an old grade belonged to: where a manual written with one stands. */
export function realmForOldGrade(g: OldGrade): number {
  const i = OLD_BY_REALM.indexOf(g as (typeof OLD_BY_REALM)[number]);
  return i >= 0 ? i : OLD_BY_REALM.length - 1;
}
