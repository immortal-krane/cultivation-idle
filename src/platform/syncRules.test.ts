import { describe, expect, it } from 'vitest';
import { resolveOpening, sameStamp } from './syncRules';

// Which copy of a character survives when a phone and a desktop have both had it (a player lost
// their progress three times to "unsynced device overwrote the cloud one").

const HOUR = 3600;
const T = Date.parse('2026-10-14T10:00:00Z');

describe('the version a device came from', () => {
  it('is the same version however the server spells the time', () => {
    expect(sameStamp('2026-10-14T10:00:00.123456+00:00', '2026-10-14T10:00:00.123456+00:00')).toBe(true);
    expect(sameStamp('2026-10-14T10:00:00.123+00:00', '2026-10-14T10:00:00.123Z')).toBe(true);
    expect(sameStamp('2026-10-14T10:00:00.123+00:00', '2026-10-14T10:00:01.123+00:00')).toBe(false);
    expect(sameStamp(null, null)).toBe(true);
    expect(sameStamp(null, '2026-10-14T10:00:00Z')).toBe(false);
    expect(sameStamp('unknown', '2026-10-14T10:00:00Z')).toBe(false);
  });
});

describe('opening a character held both here and on the account', () => {
  const cloud = { playSec: 10 * HOUR, updatedAt: T, stamp: '2026-10-14T10:00:00+00:00' };

  it('keeps this device’s copy when the account has not moved since it last synced', () => {
    const local = { playSec: 11 * HOUR, lastUpdate: T + HOUR * 1000 };
    expect(resolveOpening(local, { stamp: cloud.stamp, touched: true }, cloud)).toBe('local');
  });

  it('takes the account’s when another device played and this one was only left open, however long it sat', () => {
    // The phone slept for a day: catching that up counts as play time, so it looks the longer-played.
    const stale = { playSec: 30 * HOUR, lastUpdate: T + 20 * HOUR * 1000 };
    expect(resolveOpening(stale, { stamp: '2026-10-13T08:00:00+00:00', touched: false }, cloud)).toBe('cloud');
  });

  it('asks when both were played, rather than writing over either', () => {
    const local = { playSec: 12 * HOUR, lastUpdate: T + HOUR * 1000 };
    expect(resolveOpening(local, { stamp: '2026-10-13T08:00:00+00:00', touched: true }, cloud)).toBe('ask');
  });

  it('for a device that has not synced since this was added, the old guess stands', () => {
    expect(resolveOpening({ playSec: 12 * HOUR, lastUpdate: T + 1000 }, null, cloud)).toBe('local');
    expect(resolveOpening({ playSec: 8 * HOUR, lastUpdate: T - HOUR * 1000 }, null, cloud)).toBe('cloud');
    expect(resolveOpening({ playSec: 12 * HOUR, lastUpdate: T - HOUR * 1000 }, null, cloud)).toBe('ask');
  });
});
