import { afterEach, describe, expect, it, vi } from 'vitest';
import { localClockFetch } from './localClockFetch';

// rockinroll39 (2026-12-04): signed out again and again. A clock running fast made every new token
// look spent, so the game refreshed every 30 seconds until the server refused it and signed them out.

const TOKEN_URL = 'https://example.supabase.co/auth/v1/token?grant_type=refresh_token';
const serverNow = Math.round(Date.now() / 1000);
const answer = (body: object, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('a sign-in token on a device whose clock runs fast', () => {
  it('lasts its full hour by this device’s clock', async () => {
    // The device's clock is two hours ahead of the server's.
    vi.useFakeTimers({ now: (serverNow + 2 * 3600) * 1000, toFake: ['Date'] });
    vi.stubGlobal('fetch', vi.fn(async () => answer({ access_token: 'a', refresh_token: 'r', expires_in: 3600, expires_at: serverNow + 3600 })));
    const body = await (await localClockFetch(TOKEN_URL, { method: 'POST' })).json();
    // By the server's own expiry it was spent an hour ago here; counted from this clock it has an hour.
    expect(body.expires_at - Math.round(Date.now() / 1000)).toBe(3600);
    expect(body.access_token).toBe('a');
  });

  it('leaves every other answer as it came', async () => {
    const original = answer({ expires_in: 3600, expires_at: 1 });
    vi.stubGlobal('fetch', vi.fn(async () => original));
    expect(await localClockFetch('https://example.supabase.co/rest/v1/saves')).toBe(original);
    const refused = answer({ error: 'rate limited' }, 429);
    vi.stubGlobal('fetch', vi.fn(async () => refused));
    expect(await localClockFetch(TOKEN_URL)).toBe(refused);
  });
});
