import { describe, expect, it } from 'vitest';
import { groupTitles, TITLES, titleTier } from './titles';

// The title picker in groups (hentaiko, flawzz): by rarity, rarest first, or by what each gives.

const effect = (id: string) => (id.length % 2 ? 'Attack' : 'Luck');

describe('grouping titles for the picker', () => {
  it('by rarity: Legendary first, every title once, each group one tier', () => {
    const groups = groupTitles(TITLES, 'rarity', effect);
    expect(groups[0].label).toBe('Legendary');
    expect(groups.flatMap((g) => g.titles)).toHaveLength(TITLES.length);
    for (const g of groups) expect(new Set(g.titles.map((t) => titleTier(t.id))).size).toBe(1);
    // Sorted by what they give inside a tier.
    for (const g of groups) {
      const kinds = g.titles.map((t) => effect(t.id));
      expect(kinds).toEqual([...kinds].sort((a, b) => a.localeCompare(b)));
    }
  });

  it('by effect: one group per kind of bonus, the rarest first in each', () => {
    const groups = groupTitles(TITLES, 'effect', effect);
    expect(groups.map((g) => g.label)).toEqual(['Attack', 'Luck']);
    expect(groups.flatMap((g) => g.titles)).toHaveLength(TITLES.length);
    const order = ['gold', 'violet', 'jade', 'plain'];
    for (const g of groups) {
      const ranks = g.titles.map((t) => order.indexOf(titleTier(t.id)));
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    }
  });
});
