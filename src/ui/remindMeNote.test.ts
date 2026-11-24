import { describe, expect, it } from 'vitest';
import { OPENING_LIMIT } from '../platform/push';
import { pastOpeningLimit } from './remindMeNote';

const now = 1_000_000;
const hour = 3_600_000;
const asked = (n: number) => Array.from({ length: n }, (_, i) => ({ key: `k${i}`, at: now + (i + 1) * 60_000 }));

describe('remind-me limit note', () => {
  it('says nothing while there is room', () => {
    expect(pastOpeningLimit(asked(OPENING_LIMIT - 1), 'new', now + hour, now)).toBe(false);
  });
  it('notes an opening after the soonest OPENING_LIMIT', () => {
    expect(pastOpeningLimit(asked(OPENING_LIMIT), 'new', now + hour, now)).toBe(true);
  });
  it('does not note one that is among the soonest, even when set', () => {
    const list = [...asked(OPENING_LIMIT), { key: 'sooner', at: now + 30_000 }];
    expect(pastOpeningLimit(list, 'sooner', now + 30_000, now)).toBe(false);
  });
  it('notes the one pushed out by sooner ones, and not those beyond a day', () => {
    const list = asked(OPENING_LIMIT + 2);
    expect(pastOpeningLimit(list, list[OPENING_LIMIT].key, list[OPENING_LIMIT].at, now)).toBe(true);
    expect(pastOpeningLimit(asked(20), 'far', now + 25 * hour, now)).toBe(false);
  });
});
