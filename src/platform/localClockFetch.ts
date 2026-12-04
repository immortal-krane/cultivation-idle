/**
 * The fetch the account client uses: a new sign-in token's expiry is set by this device's own clock.
 *
 * The auth server answers a sign-in or a refresh with `expires_in` (an hour) and `expires_at` (when
 * that is, by the server's clock), and the client keeps `expires_at`, then refreshes once it is under
 * 90 seconds away by the device's clock. On a computer whose clock runs an hour or more fast, every
 * new token already looked spent: the game refreshed every 30 seconds in every tab until the server's
 * rate limit refused it, and a refused refresh signs you out (rockinroll39, 2026-12-04: "keeps logging
 * me out after logging in"; clearing site data only helped until the limit filled again).
 * Counting `expires_in` from now on this device's clock gives the same hour whatever the clock says.
 */
export async function localClockFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, init);
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (!res.ok || !/\/auth\/v1\/token(\?|$)/.test(url)) return res;
  let body: { expires_in?: unknown; expires_at?: unknown } | null;
  try {
    body = await res.clone().json();
  } catch {
    return res;
  }
  if (!body || typeof body.expires_in !== 'number' || body.expires_at === undefined) return res;
  const fixed = { ...body, expires_at: Math.round(Date.now() / 1000) + body.expires_in };
  return new Response(JSON.stringify(fixed), { status: res.status, statusText: res.statusText, headers: res.headers });
}
