import { describe, expect, it } from 'vitest';
import { readingLasts } from './divination';

describe('readingLasts', () => {
  it('says an hour at the base length', () => {
    expect(readingLasts(3600)).toBe('an hour');
  });
  it('says the real time when Eternity makes it longer', () => {
    expect(readingLasts(3600 * 1.25)).toBe('1 hour 15 minutes');
    expect(readingLasts(7200)).toBe('2 hours');
    expect(readingLasts(3600 * 1.5)).toBe('1 hour 30 minutes');
  });
});
