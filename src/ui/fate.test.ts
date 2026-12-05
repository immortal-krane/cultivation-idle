import { describe, expect, it } from 'vitest';
import { ROOT_GRADES, ROOT_WORDS } from '../data/roots';
import type { RootGrade } from '../data/types';
import { fateSummary, wandererWords } from './fate';
import { RANKED_BY_ID } from '../data/physiqueRanks';

const root = (grade: RootGrade, purity = 80) => ({ grade, elements: [{ element: 'lightning' as const, purity }] });
const five = { grade: 'pseudo' as const, elements: (['metal', 'wood', 'water', 'fire', 'earth'] as const).map((element) => ({ element, purity: 50 })) };

describe('Heaven’s Gift in words (roadmap stage 55)', () => {
  it('the wanderer has a line for every grade, naming a single root’s element', () => {
    for (const g of Object.keys(ROOT_GRADES) as RootGrade[]) expect(ROOT_WORDS[g].length).toBeGreaterThan(20);
    expect(wandererWords(root('variant'))).toContain('Lightning');
    expect(wandererWords(root('variant'))).not.toContain('{element}');
  });

  it('the Heavenly Root states the odds it really rolls at', () => {
    const total = Object.values(ROOT_GRADES).reduce((sum, g) => sum + g.weight, 0);
    expect(total / ROOT_GRADES.heavenly.weight).toBe(50);
    expect(ROOT_GRADES.heavenly.description).toContain('One roll in fifty.');
  });

  it('one sentence on the start: pace, body, fortune', () => {
    expect(fateSummary({ root: root('heavenly'), physique: 'none', luck: 80 })).toBe('A swift start, an ordinary body, and fortune on your side.');
    expect(fateSummary({ root: five, physique: 'none', luck: 10 })).toBe('A slow start, an ordinary body, and ill fortune, which hardens you.');
    // A weak Heavenly Root is not swift: the words follow the speed shown, not the grade's name.
    expect(fateSummary({ root: root('heavenly', 55), physique: 'none', luck: 50 })).toMatch(/^A good start/);
    const mortal = Object.values(RANKED_BY_ID).find((d) => d.rank === 1 && !d.price);
    if (mortal) expect(fateSummary({ root: root('earth'), physique: mortal.id, luck: 50 })).toContain('an ordinary body');
  });
});
