import { describe, expect, it } from 'vitest';
import { BOND_WORDS, bondWord } from './bondWords';

describe('bond words', () => {
  it('bond words pick a band and fill pronouns', () => {
    expect(bondWord(0, false, 'female')).toContain('She kept an eye');
    expect(bondWord(45, false, 'male')).toContain('with him');
    expect(bondWord(100, false, 'male')).not.toBe(bondWord(79, false, 'male'));
    expect(bondWord(30, true, 'female')).toContain('Heart won wholly');
    for (const b of BOND_WORDS) expect(bondWord(b.from, false, null)).not.toContain('{c:');
  });
});
