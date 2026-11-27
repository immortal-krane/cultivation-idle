// Serves a built folder with Cloudflare's own local Pages server and checks how it answers.
//
//   npm run notfound            (checks dist/, after `npm run build`)
//   node scripts/check-not-found.mjs <folder>
//
// `vite preview` knows nothing of _headers, _redirects or 404.html, so only this server shows what
// the live site will do with them. It checks that:
//   - a file under /assets/ that does not exist is answered 404, and that answer cannot be kept;
//   - an address that is no page at all is answered 404, with the security headers still on it;
//   - every file the offline worker and the page ask for is answered 200 as the file itself;
//   - no stylesheet or script may be kept without asking (they are what breaks the game when wrong);
//   - the home page, the wiki and the Discord link still answer.
//
// Wrangler is not a dependency here: npx fetches it, as `npm run deploy` does. No login is needed.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { checkListed, checkMissing, keepsWithoutAsking, pageFiles, precacheList } from './asset-answers.mjs';
import { checkoutPort } from './e2e-port.mjs';

const DIR = process.argv[2] ?? 'dist';
const PORT = checkoutPort(4187);
const BASE = `http://127.0.0.1:${PORT}/`;
const START_MS = 180_000;

if (!existsSync(join(DIR, 'index.html'))) {
  console.error(`notfound: ${DIR}/index.html is missing. Run \`npm run build\` first.`);
  process.exit(1);
}

// Wrangler leaves a .wrangler folder where it is started, so it is started in a folder of its own.
const scratch = mkdtempSync(join(tmpdir(), 'ascendant-notfound-'));
const server = spawn(`npx wrangler pages dev "${resolve(DIR)}" --port ${PORT} --ip 127.0.0.1`, { shell: true, cwd: scratch, stdio: ['ignore', 'pipe', 'pipe'] });
let log = '';
server.stdout.on('data', (d) => (log += d));
server.stderr.on('data', (d) => (log += d));

function stop() {
  // The server is a grandchild of the shell, and on Windows killing the shell alone leaves it holding the port.
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  else server.kill('SIGTERM');
  try {
    rmSync(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  } catch {
    // Still held by the server for a moment: the system's temp folder is cleared in its own time.
  }
}

async function up() {
  const until = Date.now() + START_MS;
  while (Date.now() < until) {
    if (server.exitCode !== null) throw new Error(`the local server stopped by itself:\n${log.slice(-1500)}`);
    try {
      await fetch(BASE, { signal: AbortSignal.timeout(3000) });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  throw new Error(`the local server did not start within ${START_MS / 1000} seconds:\n${log.slice(-1500)}`);
}

const problems = [];
const ok = (line) => console.log(`  ok   ${line}`);

try {
  await up();

  const missing = await checkMissing(BASE);
  problems.push(...missing.problems);
  if (!missing.problems.length) ok('a missing file under /assets/ is answered 404, and the answer cannot be kept');
  for (const line of missing.seen) console.log(`         ${line}`);

  const noPage = await fetch(new URL('no-such-page', BASE), { redirect: 'manual' });
  if (noPage.status !== 404) problems.push(`/no-such-page answered ${noPage.status}, not 404`);
  else ok('an address that is no page is answered 404');
  for (const h of ['content-security-policy', 'x-content-type-options', 'x-frame-options']) {
    if (!noPage.headers.has(h)) problems.push(`the 404 answer is missing ${h}`);
  }

  const home = await fetch(BASE);
  if (home.status !== 200 || !/^text\/html/.test(home.headers.get('content-type') ?? '')) problems.push(`the home page answered ${home.status} ${home.headers.get('content-type')}`);
  else ok('the home page answers');

  const sw = existsSync(join(DIR, 'sw.js')) ? readFileSync(join(DIR, 'sw.js'), 'utf8') : '';
  const listed = [...new Set([...precacheList(sw), ...pageFiles(readFileSync(join(DIR, 'index.html'), 'utf8')).map((f) => f.replace(/^\//, ''))])];
  const wrong = await checkListed(BASE, listed);
  problems.push(...wrong);
  if (!wrong.length) ok(`all ${listed.length} files the page and the offline worker ask for are answered as themselves`);

  // A wrong answer for one of these stops the game or strips its styling, so none may be kept
  // without asking. Returning players get them from the offline worker's own store anyway.
  const code = listed.filter((f) => /^assets\/.*\.(css|js)$/.test(f));
  const kept = [];
  for (const f of code) {
    const res = await fetch(new URL(f, BASE));
    await res.body?.cancel();
    if (keepsWithoutAsking(res.headers.get('cache-control'))) kept.push(`${f} may be kept without asking (Cache-Control: ${res.headers.get('cache-control')})`);
  }
  problems.push(...kept);
  if (code.length && !kept.length) ok(`none of the ${code.length} stylesheets and scripts may be kept without asking`);

  if (existsSync(join(DIR, 'wiki', 'index.html'))) {
    const wiki = await fetch(new URL('wiki/', BASE));
    if (wiki.status !== 200) problems.push(`/wiki/ answered ${wiki.status}`);
    else ok('the wiki answers');
  }
  if (/^\/discord\s/m.test(existsSync(join(DIR, '_redirects')) ? readFileSync(join(DIR, '_redirects'), 'utf8') : '')) {
    const discord = await fetch(new URL('discord', BASE), { redirect: 'manual' });
    if (discord.status !== 302) problems.push(`/discord answered ${discord.status}, not a redirect`);
    else ok('/discord still redirects');
  }
} catch (error) {
  problems.push(error.message);
} finally {
  stop();
}

if (problems.length) {
  console.error(`\nnotfound FAILED for ${DIR}/:\n`);
  for (const p of problems) console.error(`  - ${p}`);
  console.error('');
  process.exit(1);
}
console.log(`\nnotfound: ${DIR}/ answers a missing file as missing, and nothing keeps a wrong answer.`);
process.exit(0);
