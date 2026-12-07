import { describe, expect, it, vi } from 'vitest';

vi.mock('./supabase', () => ({ supabase: null }));
const { keptFor, SUPPORTER_TRUST_MS } = await import('./supporter');

// The Supporter Pack's room is kept on the device only as long as the server said yes recently
// (fair-play audit F10, docs/LOOPHOLE-AUDIT-2026-12-07.md). A key set by hand used to open it for
// good whenever the server could not be asked.

const ME = '7b0c7a1e-0000-4000-8000-000000000001';
const NOW = 1_800_000_000_000;

describe('what the device keeps of the Supporter Pack', () => {
  it('a yes from the server this month opens the room before the server answers', () => {
    expect(keptFor(`${ME}|${NOW - 1000}`, ME, NOW)).toBe(true);
  });

  it('a yes older than a month, from the future, or for another account opens nothing', () => {
    expect(keptFor(`${ME}|${NOW - SUPPORTER_TRUST_MS}`, ME, NOW)).toBe(false);
    expect(keptFor(`${ME}|${NOW + 60_000}`, ME, NOW)).toBe(false);
    expect(keptFor(`someone-else|${NOW}`, ME, NOW)).toBe(false);
  });

  it('a bare account id, as set by hand or kept by an older build, opens nothing until the server answers', () => {
    expect(keptFor(ME, ME, NOW)).toBe(false);
    expect(keptFor(null, ME, NOW)).toBe(false);
  });
});
