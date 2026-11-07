// Runs after `npm run build:itch`. The itch build has the opposite requirements to the web build,
// so it needs the opposite guard: relative paths, no service worker, and cloud accounts genuinely
// off. Every failure listed here produces the same symptom on itch — a black rectangle where the
// game should be — which tells you nothing about the cause, so check it before uploading.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIST = process.argv[2] ?? 'dist-itch';
const problems = [];

const html = (() => {
  try {
    return readFileSync(join(DIST, 'index.html'), 'utf8');
  } catch {
    problems.push(`index.html is missing from ${DIST}/ — did the build run?`);
    return '';
  }
})();

// The whole reason this build exists. itch serves from a subdirectory, so "/assets/x.js" is wrong.
for (const [, path] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
  problems.push(`index.html points at "${path}", an absolute path. itch serves from a subdirectory, so it will 404.`);
}

// A service worker scoped to "/" cannot control a page served from a subdirectory.
for (const file of ['sw.js', 'registerSW.js', 'manifest.webmanifest']) {
  if (existsSync(join(DIST, file))) problems.push(`${file} should not be in the itch build (the service worker is off).`);
}
if (/serviceWorker|registerSW/.test(html)) problems.push('index.html still registers a service worker.');

// Cloud accounts must be off: auth redirects into a third-party iframe do not work, and the
// browser may partition or evict the storage the session would live in.
const env = (() => {
  try {
    return readFileSync('.env.local', 'utf8');
  } catch {
    return '';
  }
})();
const url = env.match(/^VITE_SUPABASE_URL\s*=\s*(\S+)/m)?.[1];
if (url && existsSync(join(DIST, 'assets'))) {
  const ref = url.replace(/^https?:\/\//, '').split('.')[0];
  const leaked = readdirSync(join(DIST, 'assets'))
    .filter((f) => f.endsWith('.js'))
    .some((f) => readFileSync(join(DIST, 'assets', f), 'utf8').includes(ref));
  if (leaked) {
    problems.push(
      `a bundle mentions the Supabase project "${ref}", so this build still has cloud accounts on. ` +
        'It was built without --mode itch. Run `npm run build:itch`.',
    );
  }
}

// An asset's address worked out from document.currentScript is only right while the script first runs.
// Anything opened later (every 3D model in the walk) lands in the wrong folder and quietly draws a stand-in.
if (existsSync(join(DIST, 'assets'))) {
  for (const file of readdirSync(join(DIST, 'assets')).filter((f) => f.endsWith('.js'))) {
    const late = readFileSync(join(DIST, 'assets', file), 'utf8').match(/new URL\([`'"][^`'"]+[`'"],\s*document\.currentScript/g);
    if (late) problems.push(`${file} works out ${late.length} asset addresses from document.currentScript, which is gone by the time they are needed.`);
  }
}

if (problems.length) {
  console.error('\ncheck-itch FAILED. This build is not ready to upload:\n');
  for (const p of problems) console.error(`  - ${p}`);
  console.error('');
  process.exit(1);
}

console.log(`check-itch: ${DIST} is ready to upload (relative paths, no service worker, local saves only).`);
console.log('check-itch: this build has no cloud accounts. Never deploy it to Cloudflare — that is what dist/ is for.');
