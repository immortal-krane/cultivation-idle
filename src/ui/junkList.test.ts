import { describe, expect, it } from 'vitest';
import { sameJunk, sellOnlyListed } from './junkList';

// Selling all junk asks first with a list; confirming must sell exactly that list (2026-11-25).
describe('junk sold as it was described', () => {
  const listed = [
    { itemId: 'rabbit_fur', qty: 10, paid: 50 },
    { itemId: 'clear_mind_pill_low', qty: 3, paid: 162 },
  ];

  it('knows when the junk is still what was listed', () => {
    expect(sameJunk(listed, [{ itemId: 'clear_mind_pill_low', qty: 3 }, { itemId: 'rabbit_fur', qty: 10 }])).toBe(true);
    expect(sameJunk(listed, [{ itemId: 'rabbit_fur', qty: 11 }, { itemId: 'clear_mind_pill_low', qty: 3 }])).toBe(false);
    expect(sameJunk(listed, [...listed, { itemId: 'clear_mind_pill_heaven', qty: 1 }])).toBe(false);
    expect(sameJunk(listed, [{ itemId: 'rabbit_fur', qty: 10 }])).toBe(false);
  });

  it('never sells more than was listed, nor anything not listed', () => {
    // A hunt dropped one more fur and something new was marked while the question was open.
    const now = [
      { itemId: 'rabbit_fur', qty: 11 },
      { itemId: 'clear_mind_pill_low', qty: 3 },
      { itemId: 'clear_mind_pill_heaven', qty: 2 },
    ];
    expect(sellOnlyListed(listed, now)).toEqual([
      { itemId: 'rabbit_fur', qty: 10 },
      { itemId: 'clear_mind_pill_low', qty: 3 },
    ]);
  });

  it('sells less when some is now kept back, and nothing that is no longer junk', () => {
    expect(sellOnlyListed(listed, [{ itemId: 'rabbit_fur', qty: 4 }])).toEqual([{ itemId: 'rabbit_fur', qty: 4 }]);
    expect(sellOnlyListed(listed, [])).toEqual([]);
  });
});
