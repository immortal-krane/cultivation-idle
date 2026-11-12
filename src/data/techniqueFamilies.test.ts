import { describe, expect, it } from 'vitest';
import { TECHNIQUE_LIST, TECHNIQUES } from './combat';
import { carriedFrom, FAMILIES, FAMILY_OF, familyUses } from './techniqueFamilies';

// The technique overhaul, release 4: families, and half the mastery carried forward.

describe('every art has a family', () => {
  it('belongs to exactly one, as one chapter of it', () => {
    for (const t of TECHNIQUE_LIST) expect(FAMILY_OF[t.id], t.id).toBeTruthy();
    for (const f of Object.values(FAMILIES)) {
      f.chapters.forEach((id, i) => expect(FAMILY_OF[id]).toEqual({ family: f.key, chapter: i + 1 }));
      for (const id of f.chapters) expect(TECHNIQUES[id].path).toBe(f.path);
    }
  });

  it('runs oldest first: a later chapter never opens at an earlier realm', () => {
    for (const f of Object.values(FAMILIES)) {
      const realms = f.chapters.map((id) => TECHNIQUES[id].realm ?? 0);
      expect(realms, f.key).toEqual([...realms].sort((a, b) => a - b));
    }
  });
});

describe('mastery carries forward', () => {
  const strikes = FAMILIES['jian:strike'].chapters;
  const [first, second, third] = strikes;

  it('a new chapter starts with half the best earlier one', () => {
    expect(familyUses({ [first]: 1500 }, second)).toBe(750);
    expect(familyUses({ [first]: 1500 }, third)).toBe(750);
    expect(familyUses({ [first]: 1500, [second]: 900 }, third)).toBe(750);
    expect(familyUses({ [first]: 1500, [second]: 1800 }, third)).toBe(900);
  });

  it('its own practice counts when it is more', () => {
    expect(familyUses({ [first]: 100, [second]: 400 }, second)).toBe(400);
  });

  it('an earlier chapter gains nothing from a later one', () => {
    expect(familyUses({ [second]: 1500 }, first)).toBe(0);
  });

  it('another family gives nothing', () => {
    const finisher = FAMILIES['jian:finisher'].chapters[1];
    expect(familyUses({ [first]: 1500 }, finisher)).toBe(0);
  });

  it('the card names where the mastery came from, only while it is still borrowed', () => {
    expect(carriedFrom({ [first]: 1500 }, third)).toEqual({ id: first, uses: 1500 });
    expect(carriedFrom({ [first]: 1500, [third]: 800 }, third)).toBeNull();
    expect(carriedFrom({}, third)).toBeNull();
  });
});
