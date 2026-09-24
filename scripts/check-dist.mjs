// Runs after `npm run build`. It exists because the accessibility suite also produces a build,
// one with cloud accounts switched off, and shipping that by mistake would quietly delete
// every player's cloud save. Better to fail here than to find out from the players.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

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
if (!read('_redirects').includes('/index.html')) problems.push('_redirects is missing the single-page-app fallback');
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
console.log('check-dist: dist is deployable (accounts wired, headers and routing present).');
