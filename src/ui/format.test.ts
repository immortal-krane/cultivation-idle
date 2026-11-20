import { describe, expect, it } from 'vitest';
import { signed } from './format';

describe('signed', () => {
  it('rounds float noise from summed effects', () => {
    expect(signed(18.919999999999998)).toBe('+18.9');
    expect(signed(0.1 + 0.2)).toBe('+0.3');
  });
  it('keeps whole numbers whole and shows the sign', () => {
    expect(signed(3)).toBe('+3');
    expect(signed(-1)).toBe('-1');
    expect(signed(0)).toBe('+0');
    expect(signed(-0.04)).toBe('+0');
  });
});
