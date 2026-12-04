import { describe, expect, it } from 'vitest';
import { byGradeThenName } from './techniqueOrder';

describe('technique picker order', () => {
  it('orders arts by grade, highest first, then by name', () => {
    const arts = [
      { name: 'Zeta', grade: 'mortal' },
      { name: 'Beta', grade: 'heaven' },
      { name: 'Alpha', grade: 'heaven' },
      { name: 'Mid', grade: 'earth' },
    ] as const;
    expect(byGradeThenName(arts).map((a) => a.name)).toEqual(['Alpha', 'Beta', 'Mid', 'Zeta']);
  });
});
