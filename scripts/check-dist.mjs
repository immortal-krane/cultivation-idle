// Runs after `npm run build`. It exists because the accessibility suite also produces a build,
// one with cloud accounts switched off, and shipping that by mistake would quietly delete
// every player's cloud save. Better to fail here than to find out from the players.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { cacheControlFor, keepsWithoutAsking } from './asset-answers.mjs';

const DIST = process.argv[2] ?? 'dist';
const problems = [];

function read(path) {
  try {
    return readFileSync(join(DIST, path), 'utf8');
  } catch {
    problems.push(`${path} is missing from ${DIST}/`);
    return '';
  }
}

const env = (() => {
  try {
    return readFileSync('.env.local', 'utf8');
  } catch {
    return '';
  }
})();
const url = env.match(/^VITE_SUPABASE_URL\s*=\s*(\S+)/m)?.[1];

if (!url) {
  console.log('check-dist: no .env.local, so cloud accounts are off by design. Skipping the account check.');
} else {
  const ref = url.replace(/^https?:\/\//, '').split('.')[0];
  const bundles = readdirSync(join(DIST, 'assets')).filter((f) => f.endsWith('.js'));
  const wired = bundles.some((f) => readFileSync(join(DIST, 'assets', f), 'utf8').includes(ref));
  if (!wired) {
    problems.push(
      `no bundle mentions the Supabase project "${ref}", so this build has cloud accounts switched off. ` +
        'It looks like the accessibility build. Run `npm run build` again before deploying.',
    );
  }
}

// Cloudflare Pages reads these two files out of the uploaded folder, and they are the only routing
// and headers the site gets. If they are missing, the site ships with no security headers at all.
const headers = read('_headers');
for (const h of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'Strict-Transport-Security', 'Cross-Origin-Resource-Policy']) {
  if (!headers.includes(h)) problems.push(`_headers is missing ${h}`);
}
// A missing file must be answered as missing (404), never with the home page: a browser handed a
// web page as a stylesheet runs the game with no styling at all, and that wrong answer was kept for
// a year (2026-11-26; docs/SPEC.md, "The game with no styling"). Three things hold it in place.
// Without a top-level 404.html, Cloudflare Pages answers every missing address with the home page.
if (!read('404.html')) problems.push('404.html did not ship: without it Cloudflare answers a missing stylesheet or script with the home page');
// A catch-all to the home page does the same, whatever 404.html says.
if (/^\s*\/\*\s+\/(index\.html)?\s+200\b/m.test(read('_redirects'))) {
  problems.push('_redirects answers every missing address with the home page ("/*  /index.html  200"). Remove that rule');
}
// And no stylesheet or script may be kept without asking, so a wrong answer for one cannot stay.
for (const sample of ['/assets/main-x.css', '/assets/main-x.js']) {
  const kept = cacheControlFor(headers, sample);
  if (keepsWithoutAsking(kept)) {
    problems.push(`_headers lets .${sample.split('.').pop()} files under /assets/ be kept without asking (Cache-Control: ${kept}). Give the lifetime to pictures, models, sounds and fonts only`);
  }
}
if (!read('index.html')) problems.push('index.html did not build');

// The same policy is written in two files, one per host. They drift silently, so compare them here
// rather than trusting two hand-edits to stay identical.
const csp = (text, re) => text.match(re)?.[1]?.trim();
const shipped = csp(headers, /Content-Security-Policy:\s*(.+)/);
for (const [file, re] of [['vercel.json', /"Content-Security-Policy",\s*"value":\s*"(.+?)"/]]) {
  let mirror;
  try {
    const raw = readFileSync(file, 'utf8');
    mirror = file.endsWith('.json')
      ? JSON.parse(raw).headers.flatMap((g) => g.headers).find((h) => h.key === 'Content-Security-Policy')?.value.trim()
      : csp(raw, re);
  } catch {
    problems.push(`${file} could not be read`);
    continue;
  }
  if (mirror !== shipped) problems.push(`${file} has a different Content-Security-Policy than public/_headers`);
}

if (problems.length) {
  console.error('\ncheck-dist FAILED. This build is not safe to deploy:\n');
  for (const p of problems) console.error(`  - ${p}`);
  console.error('');
  process.exit(1);
}
// Not a fault, only worth knowing: a kind of file under assets/ that no _headers rule gives a
// lifetime is asked for every time it is used.
const unkept = new Set();
try {
  for (const f of readdirSync(join(DIST, 'assets'))) {
    if (!/\.(css|js)$/.test(f) && !keepsWithoutAsking(cacheControlFor(headers, `/assets/${f}`))) unkept.add(f.split('.').pop());
  }
} catch {
  // No assets folder: index.html above has already said the build is not whole.
}
if (unkept.size) console.log(`check-dist: note: no _headers rule keeps assets/*.${[...unkept].join(', *.')}, so those are asked for every time.`);
console.log('check-dist: dist is deployable (accounts wired, headers and routing present).');
