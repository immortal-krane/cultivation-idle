// Genders and pronouns for cultivators. See docs/SPEC.md ("Dao Companions") §8.

export type Gender = 'male' | 'female';

export interface Pronouns {
  they: string;
  them: string;
  their: string;
  theirs: string;
  themself: string;
}

const TABLE: Record<Gender | 'unknown', Pronouns> = {
  male: { they: 'he', them: 'him', their: 'his', theirs: 'his', themself: 'himself' },
  female: { they: 'she', them: 'her', their: 'her', theirs: 'hers', themself: 'herself' },
  unknown: { they: 'they', them: 'them', their: 'their', theirs: 'theirs', themself: 'themself' },
};

export function pronouns(gender: Gender | null | undefined): Pronouns {
  return TABLE[gender ?? 'unknown'];
}

export const GENDER_INFO: Record<Gender, { name: string; icon: string }> = {
  male: { name: 'Male', icon: '♂' },
  female: { name: 'Female', icon: '♀' },
};

/**
 * Replaces pronoun placeholders for one person, e.g. `{c:they}` / `{c:They}` / `{c:their}` with prefix `c`.
 * Write sentences so the verb agrees for he, she and they alike (modals or past tense: "will", "lowered").
 */
export function fillPronouns(text: string, prefix: string, gender: Gender | null | undefined): string {
  const p = pronouns(gender);
  return text.replace(new RegExp(`\\{${prefix}:(they|them|their|theirs|themself)\\}`, 'gi'), (_, word: string) => {
    const value = p[word.toLowerCase() as keyof Pronouns];
    return word[0] === word[0].toUpperCase() ? value[0].toUpperCase() + value.slice(1) : value;
  });
}
