// Checks the Supabase auth settings that are readable without any credentials.
//
// A project's auth configuration lives in a dashboard, which means it can be changed by accident,
// changed by a future you who is in a hurry, or quietly reset — and nothing in this repository
// would notice. `/auth/v1/settings` is a public endpoint (it is what the client library reads to
// know which sign-in buttons to draw), so the subset of that configuration which matters here can
// be checked the same way everything else is: by running a command.
//
//   node scripts/check-auth-settings.mjs
//
// It needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, from .env.local or the environment. The
// anon key is public by design; this script must never be given the service_role key and does not
// need one. What it CANNOT see — leaked-password protection, minimum password length, rate limits
// and the redirect allow-list — is listed at the end, because those still have to be eyeballed.
import { readFileSync, existsSync } from 'node:fs';

function env(name) {
  if (process.env[name]) return process.env[name];
  if (!existsSync('.env.local')) return undefined;
  return readFileSync('.env.local', 'utf8').match(new RegExp(`^${name}=(.*)$`, 'm'))?.[1]?.trim();
}

const url = env('VITE_SUPABASE_URL');
const key = env('VITE_SUPABASE_ANON_KEY');

if (!url || !key) {
  console.log('No Supabase config found (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).');
  console.log('Nothing to check — this build has cloud accounts switched off.');
  process.exit(0);
}

if (/^sb_secret|service_role/.test(key)) {
  console.error('VITE_SUPABASE_ANON_KEY looks like a SECRET key. That key bypasses row-level');
  console.error('security and must never be in the app or in .env.local. Rotate it in the');
  console.error('Supabase dashboard (Project Settings -> API) and put the publishable key here.');
  process.exit(1);
}

const res = await fetch(`${url.replace(/\/$/, '')}/auth/v1/settings`, { headers: { apikey: key } });
if (!res.ok) {
  console.error(`Could not read auth settings: ${res.status} ${res.statusText}`);
  process.exit(1);
}
const s = await res.json();

/** [what it is, actual, expected, why it matters] */
const checks = [
  ['email sign-in enabled', s.external?.email, true, 'players could not sign in at all'],
  [
    'email confirmation required',
    s.mailer_autoconfirm,
    false,
    'anyone could claim an address they do not own, and take the saves attached to it',
  ],
  [
    'anonymous sign-in off',
    s.external?.anonymous_users,
    false,
    'anyone could create unlimited accounts and rows without an email address',
  ],
  ['phone sign-in off', s.external?.phone, false, 'an unused auth path is an unwatched one'],
  ['SAML off', s.saml_enabled, false, 'an unused auth path is an unwatched one'],
];

// Every OAuth provider the game does not use. One left switched on is a sign-in route nobody is
// watching, and its redirect handling is not covered by anything here.
const oauthOn = Object.entries(s.external ?? {})
  .filter(([name, on]) => on && !['email', 'phone', 'anonymous_users'].includes(name))
  .map(([name]) => name);

let failed = 0;
for (const [what, actual, expected, why] of checks) {
  const ok = actual === expected;
  if (!ok) failed++;
  console.log(`  ${ok ? 'ok  ' : 'WRONG'}  ${what}${ok ? '' : `  (is ${actual}, want ${expected}) — ${why}`}`);
}
if (oauthOn.length) {
  failed++;
  console.log(`  WRONG  no unused OAuth providers  (on: ${oauthOn.join(', ')})`);
} else {
  console.log('  ok    no unused OAuth providers');
}

console.log('\nNot visible from outside — check these in the dashboard by hand:');
console.log('  - minimum password length: 8 or more. The sign-up form already refuses shorter,');
console.log('    but that check runs in the browser and the API can be called directly.');
console.log('  - Redirect URLs: no localhost entries once the game is live');
console.log('  - rate limits: defaults are fine');
console.log('  - leaked password protection is Pro-plan only, so it is off. See SECURITY.md.');

if (failed) {
  console.error(`\n${failed} auth setting(s) need attention in the Supabase dashboard.`);
  process.exit(1);
}
console.log('\nAUTH_SETTINGS_OK');
