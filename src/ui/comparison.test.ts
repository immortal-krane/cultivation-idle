import { describe, expect, it } from 'vitest';
import { isGear } from '../engine/systems/gearCompare';

describe('shop comparison', () => {
  it('offers a comparison for worn gear only', () => {
    expect(isGear('wooden_sword')).toBe(true);
    expect(isGear('')).toBe(false);
    expect(isGear('no_such_item')).toBe(false);
  });
});
