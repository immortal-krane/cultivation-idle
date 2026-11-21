import { describe, expect, it } from 'vitest';
import { strongestTitles, titleBonus, TITLES } from './titles';

// hentaiko, 2026-11-20: grouped by effect, show only the strongest of each.

const effect = (id: string) => titleBonus(id)?.key ?? 'none';

describe('the strongest titles of each effect', () => {
  it('keeps only those giving the most of their effect, and the one worn', () => {
    const all = TITLES.filter((t) => titleBonus(t.id));
    const kept = strongestTitles(all, effect);
    expect(kept.length).toBeLessThan(all.length);
    for (const t of kept) {
      const rivals = all.filter((x) => effect(x.id) === effect(t.id));
      expect(titleBonus(t.id)!.value).toBe(Math.max(...rivals.map((x) => titleBonus(x.id)!.value)));
    }
    const weak = all.find((t) => !kept.includes(t))!;
    expect(strongestTitles(all, effect, weak.id)).toContain(weak);
  });
});
