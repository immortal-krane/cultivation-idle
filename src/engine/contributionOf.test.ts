import { describe, expect, it } from 'vitest';
import { contributionOf } from './modifiers';

const mine = (s: string) => s === 'Jade';

describe('contributionOf (what treasures add to the final stat)', () => {
  it('a +100% pile with a separate +50% layer is +200% overall, and the layer treasure adds +100', () => {
    const rows = [
      { source: 'Body', value: 100 },
      { source: 'Jade', value: 50, layer: 'pastLives' as const },
    ];
    const r = contributionOf(rows, 'cultivationPct', mine);
    expect(r.total).toBeCloseTo(200);
    expect(r.from).toBeCloseTo(100);
  });
  it('a pile treasure on a layered stat adds less than its number once a layer multiplies it', () => {
    const rows = [
      { source: 'Body', value: 100 },
      { source: 'Jade', value: 100 },
      { source: 'Past', value: 50, layer: 'pastLives' as const },
    ];
    const r = contributionOf(rows, 'cultivationPct', mine);
    expect(r.total).toBeCloseTo(350);
    expect(r.from).toBeCloseTo(150);
  });
  it('plain keys just add, and a penalty reads negative', () => {
    const rows = [
      { source: 'Body', value: 10 },
      { source: 'Jade', value: -4 },
    ];
    const r = contributionOf(rows, 'critChancePct', mine);
    expect(r.total).toBe(6);
    expect(r.from).toBe(-4);
  });
});
