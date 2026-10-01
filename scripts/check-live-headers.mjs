// Checks that the deployed site actually serves its security headers.
// Cloudflare Pages reads public/_headers from inside the uploaded folder, so a deploy that
// missed that file looks completely normal in a browser and silently drops every header.
//   node scripts/check-live-headers.mjs [url]
// The game's own domain since 2026-10-01. ascendant-dao.pages.dev still serves the same build.
const URL_ = process.argv[2] ?? 'https://ascendantdao.com/';

const REQUIRED = [
  'content-security-policy',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy',
  'cross-origin-resource-policy',
  'strict-transport-security',
];

const res = await fetch(URL_, { method: 'HEAD', redirect: 'follow' });
const missing = REQUIRED.filter((h) => !res.headers.has(h));

for (const h of REQUIRED) {
  const v = res.headers.get(h);
  console.log(v ? `  ok   ${h}` : `  MISSING  ${h}`);
}

if (missing.length) {
  console.error(`\n${URL_} is missing ${missing.length} header(s): ${missing.join(', ')}`);
  console.error('The upload probably did not include _headers. Rebuild and redeploy the whole dist folder.');
  process.exit(1);
}

// Plain HTTP must not serve the game. Strict-Transport-Security only protects a browser that has
// already been here once; the redirect is what covers the very first visit, before anything the
// site says about itself has been believed.
const plain = URL_.replace(/^https:/, 'http:');
const first = await fetch(plain, { method: 'HEAD', redirect: 'manual' });
const location = first.headers.get('location') ?? '';
const redirected = first.status >= 300 && first.status < 400 && location.startsWith('https:');
console.log(redirected ? '  ok   http redirects to https' : `  MISSING  http -> https redirect (got ${first.status})`);
if (!redirected) {
  console.error('\nPlain HTTP is being served. A first-time visitor is reachable before HSTS applies.');
  process.exit(1);
}

console.log(`\nALL_HEADERS_PRESENT (${URL_})`);
