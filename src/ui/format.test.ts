import { describe, expect, it } from 'vitest';
import { pctDown, signed } from './format';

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

describe('pctDown (progress never rounds up into its goal)', () => {
  it('99.6% stays under 100%', () => {
    expect(pctDown(0.996)).toBe('99%');
    expect(pctDown(0.996, 1)).toBe('99.6%');
    expect(pctDown(0.99999, 1)).toBe('99.9%');
  });
  it('reads just below, at and above a 1% threshold', () => {
    expect(pctDown(0.0096, 2)).toBe('0.96%');
    expect(pctDown(0.0099999, 2)).toBe('0.99%');
    expect(pctDown(0.01, 2)).toBe('1.00%');
    expect(pctDown(0.0101, 2)).toBe('1.01%');
  });
  it('survives float noise and never goes negative', () => {
    expect(pctDown(0.29)).toBe('29%');
    expect(pctDown(-0.2)).toBe('0%');
  });
});
