import { describe, expect, it } from 'vitest';
import { gradeIndex } from '../data/grades';
import { MANUAL_LIST } from '../data/manuals';
import { manualsShown } from './manualOrder';

describe('the Cultivation Manuals list', () => {
  it('runs from the lowest grade to the highest', () => {
    const shown = manualsShown(MANUAL_LIST, () => true, 'all');
    expect(shown).toHaveLength(MANUAL_LIST.length);
    for (let i = 1; i < shown.length; i++) expect(gradeIndex(shown[i].grade)).toBeGreaterThanOrEqual(gradeIndex(shown[i - 1].grade));
  });

  it('keeps one element, or the manuals of several, and never gives an unread scroll’s element away', () => {
    const fire = manualsShown(MANUAL_LIST, () => true, 'fire');
    expect(fire.length).toBeGreaterThan(0);
    expect(fire.every((m) => m.element === 'fire' || m.elements?.includes('fire'))).toBe(true);
    const several = manualsShown(MANUAL_LIST, () => true, 'several');
    expect(several.every((m) => (m.elements?.length ?? 0) > 1)).toBe(true);
    expect(manualsShown(MANUAL_LIST, () => false, 'fire')).toEqual([]);
  });
});
