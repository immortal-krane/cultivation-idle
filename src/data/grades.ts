import { rank } from './palette';
import type { TechniqueGrade } from './types';

// One grade ladder for every technique and manual (the owner's, docs/TECHNIQUES.md): a grade is a
// technique's potential and complexity; mastery and realm decide what its user can do with it.
// Yellow became Mortal and Profound became Spiritual when the ladder arrived (2026-10-16).

export const GRADE_ORDER: TechniqueGrade[] = ['mortal', 'spiritual', 'earth', 'heaven', 'king', 'emperor', 'saint', 'immortal', 'divine', 'primordial', 'chaos', 'transcendent'];

const NAMES: Record<TechniqueGrade, string> = {
  mortal: 'Mortal',
  spiritual: 'Spiritual',
  earth: 'Earth',
  heaven: 'Heaven',
  king: 'King',
  emperor: 'Emperor',
  saint: 'Saint',
  immortal: 'Immortal',
  divine: 'Divine',
  primordial: 'Primordial',
  chaos: 'Chaos',
  transcendent: 'Transcendent',
};

/** Each grade's name and colour: the palette's rank colours, in order, two grades to a colour. */
export const GRADE_INFO = Object.fromEntries(GRADE_ORDER.map((g, i) => [g, { name: NAMES[g], color: rank(i, GRADE_ORDER.length) }])) as Record<TechniqueGrade, { name: string; color: string }>;

/** Where a grade sits on the ladder, 0 the lowest. */
export function gradeIndex(g: TechniqueGrade): number {
  return GRADE_ORDER.indexOf(g);
}

/** The grade the realms' own arts are, by the rank they belong to. */
const BY_REALM: TechniqueGrade[] = ['mortal', 'spiritual', 'spiritual', 'earth', 'heaven', 'heaven', 'king', 'king', 'emperor', 'saint', 'saint', 'immortal', 'immortal', 'divine', 'divine', 'primordial', 'primordial', 'chaos'];

export function gradeForRealm(realm: number): TechniqueGrade {
  return BY_REALM[Math.max(0, Math.min(BY_REALM.length - 1, realm))];
}

/** The first realm whose arts are of this grade: where an art of the grade belongs. */
export function realmForGrade(g: TechniqueGrade): number {
  const i = BY_REALM.indexOf(g);
  return i >= 0 ? i : g === 'transcendent' ? BY_REALM.length - 1 : 0;
}
