import { describe, expect, it } from 'vitest';
import { TECHNIQUE_LIST } from './combat';
import { GRADE_ORDER, gradeForRealm, realmForGrade } from './grades';
import { MANUAL_LIST } from './manuals';
import { REALMS } from './realms';

// Release 2 of the technique overhaul (2026-11-11): fifteen grade bands that follow the realms.

describe('grade bands', () => {
  it('every realm has a band, they climb with the realms, and every band is used', () => {
    const bands = REALMS.map((_, i) => gradeForRealm(i));
    for (let i = 1; i < bands.length; i++) expect(GRADE_ORDER.indexOf(bands[i])).toBeGreaterThanOrEqual(GRADE_ORDER.indexOf(bands[i - 1]));
    expect(new Set(bands)).toEqual(new Set(GRADE_ORDER));
    for (const g of GRADE_ORDER) expect(gradeForRealm(realmForGrade(g))).toBe(g);
  });

  it('the bands are the owner’s: Earth is Core Formation and Nascent Soul, Ancestral starts at Dao Ancestor', () => {
    expect([3, 4].map(gradeForRealm)).toEqual(['earth', 'earth']);
    expect(gradeForRealm(17)).toBe('ancestral');
    expect(gradeForRealm(REALMS.length - 1)).toBe('eternal');
  });

  it('every technique and manual is graded by its realm', () => {
    for (const t of TECHNIQUE_LIST) expect(t.grade, t.id).toBe(gradeForRealm(t.realm ?? 0));
    for (const m of MANUAL_LIST) expect(m.grade, m.id).toBe(gradeForRealm(m.realm));
  });
});
