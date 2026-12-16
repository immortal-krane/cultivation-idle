// Runs after `npm run build`. It exists because the accessibility suite also produces a build,
// one with cloud accounts switched off, and shipping that by mistake would quietly delete
// every player's cloud save. Better to fail here than to find out from the players.
import { createHash } from 'node:crypto';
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

// Every picture the owner has made (art/<folder>/, for each folder the game reads from
// src/assets/art/<folder>/) must be in the build. On 2026-12-07 a build made before `npm run art` had
// copied the day's art in went live: story scenes showed an empty gold frame, the World page had no
// painted map, opportunities lost their band. The game reads only src/assets/art/, so a picture that
// is not there yet is silently not built: count what came out against the masters.
{
  // By content, not name: the build keeps one copy of identical files under the first name, and some
  // "-male" paintings are the shared one.
  const digest = (path) => createHash('sha1').update(readFileSync(path)).digest('hex');
  const built = new Set();
  try {
    for (const f of readdirSync(join(DIST, 'assets'))) if (f.endsWith('.webp')) built.add(digest(join(DIST, 'assets', f)));
  } catch {
    // No assets folder: index.html above has already said the build is not whole.
  }
  // Folders of art/ the game never reads: the logo and promo pictures, the map's working files,
  // fonts, models and references, and the Steam game's region maps.
  const NOT_SHIPPED = ['archive', 'blender', 'fonts', 'logo', 'model-refs', 'models', 'new-map', 'promo', 'steam-world'];
  let masterFolders = [];
  try {
    masterFolders = readdirSync('art', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {
    // No art/ folder in this checkout: there is nothing to compare against.
  }
  // Two ways a picture is lost: `npm run art` never copied it into src/assets/art/ (fewer pictures
  // there than masters; counted, because art may rename one, as meridians.png becomes the cut-out
  // meridians-figure.webp), or it is there but the build was made before it arrived.
  const missing = {};
  const notCopied = [];
  let total = 0;
  for (const folder of masterFolders) {
    if (NOT_SHIPPED.includes(folder)) continue;
    const masters = new Set(readdirSync(join('art', folder)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).map((f) => f.replace(/\.[^.]+$/, '')));
    let shipped = [];
    try {
      shipped = readdirSync(join('src/assets/art', folder)).filter((f) => f.endsWith('.webp'));
    } catch {
      // Never shipped into src/assets by `npm run art`.
    }
    total += masters.size;
    if (shipped.length < masters.size) notCopied.push(`${folder} (${shipped.length} of ${masters.size})`);
    for (const f of shipped) if (!built.has(digest(join('src/assets/art', folder, f)))) (missing[folder] ??= []).push(f.replace(/\.webp$/, ''));
  }
  if (notCopied.length) {
    problems.push(`art/ holds pictures the game has not been given: ${notCopied.join(', ')}. Run \`npm run art\`, then \`npm run build\` again.`);
  }
  const count = Object.values(missing).reduce((n, list) => n + list.length, 0);
  if (count) {
    const where = Object.entries(missing).map(([folder, list]) => `${folder}: ${list.length} (${list.slice(0, 3).join(', ')}${list.length > 3 ? ', …' : ''})`);
    problems.push(
      `${count} of ${total} pictures are not in this build, so the game would show empty frames or stand-ins: ${where.join('; ')}. ` +
        'Run `npm run art`, then `npm run build` again.',
    );
  }
}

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
console.log('check-dist: dist is deployable (accounts wired, headers and routing present, every picture in).');
