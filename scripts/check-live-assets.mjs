// Asks the live site for every file the game needs, and for one that does not exist.
//
//   npm run headers                                   (runs this after the header check)
//   node scripts/check-live-assets.mjs [url] [--dist <folder>]
//
// It fails loudly when:
//   - a file the offline worker lists (dist/sw.js) comes back as anything but "200", or as a web
//     page where a stylesheet, script, picture or font was asked for;
//   - a made-up name under /assets/ comes back as "200", or as a 404 that may be kept.
//
// 2026-11-26: the site answered a missing stylesheet with the home page, Cloudflare and browsers
// kept that answer for a year, and two players had the whole game with no styling. From where a
// deploy is run, this is the only thing that sees Cloudflare holding a wrong copy. It only reads:
// plain requests, no account, nothing sent. Clearing Cloudflare's store needs the owner's account;
// the steps are in docs/SPEC.md, "The game with no styling".
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkListed, checkMissing, precacheList } from './asset-answers.mjs';

const args = process.argv.slice(2);
const distAt = args.indexOf('--dist');
const DIST = distAt >= 0 ? args[distAt + 1] : 'dist';
const given = args.find((a, i) => !a.startsWith('--') && (distAt < 0 || i !== distAt + 1));
// Both addresses serve the same build to players (docs/SPEC.md, "Two live sites share one set of saves").
const HOSTS = given ? [given] : ['https://ascendantdao.com/', 'https://ascendant-dao.pages.dev/'];
/** A deploy takes a little while to reach every part of Cloudflare. */
const WAIT_MS = 90_000;
const STEP_MS = 5_000;

const swPath = join(DIST, 'sw.js');
if (!existsSync(swPath)) {
  console.error(`live files: ${swPath} is missing, so there is no list of files to ask for. Run \`npm run build\` first.`);
  process.exit(1);
}
const built = readFileSync(swPath, 'utf8').trim();

async function liveWorker(host) {
  const res = await fetch(new URL('sw.js', host), { cache: 'no-store' });
  return res.ok ? (await res.text()).trim() : '';
}

const problems = [];
let wrongCopies = 0;
let wrongMissing = 0;
for (const raw of HOSTS) {
  const host = raw.endsWith('/') ? raw : `${raw}/`;
  console.log(`\n${host}`);

  // Asking for the new files before the new build has arrived is how a wrong answer gets made, so
  // wait until this address serves the build in dist/ before asking for anything else.
  let live = '';
  const until = Date.now() + WAIT_MS;
  for (;;) {
    live = await liveWorker(host).catch(() => '');
    if (live === built || Date.now() > until) break;
    await new Promise((r) => setTimeout(r, STEP_MS));
  }
  let list = [...new Set(precacheList(built))];
  if (live !== built) {
    problems.push(`${host} is not serving the build in ${DIST}/ (its sw.js differs). Build and deploy again, or wait and rerun`);
    console.log(`  WRONG  not the build in ${DIST}/, so its own list of files is checked instead`);
    list = [...new Set(precacheList(live))];
  } else {
    console.log(`  ok   serves the build in ${DIST}/`);
  }

  const wrong = (await checkListed(host, list)).map((p) => `${host}${p}`);
  problems.push(...wrong);
  wrongCopies += wrong.length;
  console.log(wrong.length ? `  WRONG  ${wrong.length} of ${list.length} files` : `  ok   all ${list.length} files the offline worker lists are answered as themselves`);

  const missing = await checkMissing(host);
  problems.push(...missing.problems.map((p) => `${host}${p}`));
  wrongMissing += missing.problems.length;
  console.log(missing.problems.length ? '  WRONG  a missing file is not answered as missing' : '  ok   a missing file is answered 404, and the answer cannot be kept');
  for (const line of missing.seen) console.log(`         ${line}`);
}

if (problems.length) {
  console.error(`\nlive files FAILED (${problems.length}):\n`);
  for (const p of problems) console.error(`  - ${p}`);
  if (wrongCopies) {
    console.error('\nA wrong answer for a file that exists means Cloudflare is holding a wrong copy of it:');
    console.error('Cloudflare dashboard -> ascendantdao.com -> Caching -> Configuration -> Purge Everything.');
    console.error('That clears only Cloudflare\'s own copies. It touches no save. Then run `npm run headers` again.');
  }
  if (wrongMissing) {
    console.error('\nA made-up file that is not answered "404, kept by nobody" means the live build has no');
    console.error('404.html, or a catch-all in _redirects, or a lifetime on that answer. `npm run notfound`');
    console.error('checks the build in dist/ for the same thing before it is deployed.');
  }
  console.error('\nThe whole story and the steps: docs/SPEC.md, "The game with no styling".\n');
  process.exit(1);
}
console.log('\nLIVE_FILES_RIGHT');
