// Deploys dist/ to Cloudflare Pages with wrangler.
//
//   npm run deploy
//
// The alternative is dragging the dist folder into the dashboard, which works and which
// docs/SPEC.md ("Deploying") still documents. This exists because drag-and-drop is where the site once lost
// every one of its security headers: the upload silently omitted _headers and _redirects, nothing
// said so, and the game ran for an unknown stretch with no Content-Security-Policy and nothing
// stopping another site from framing it. Wrangler names both files as it uploads them.
//
// Setup, once, by hand: `npx wrangler login`. It opens a browser and stores its own credential.
// This script never sees, asks for or stores a token, and there is no API key in this repository.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const PROJECT = process.env.CF_PAGES_PROJECT ?? 'ascendant-dao';
// The live site takes only deployments on `main`. Without a branch named, wrangler takes the
// current git branch, so a deploy from a worktree (claude/…) went to a preview address and the
// live site did not change (2026-12-01). Set CF_PAGES_BRANCH to deploy a preview on purpose.
const BRANCH = process.env.CF_PAGES_BRANCH ?? 'main';

// wrangler is not a dependency here — npx fetches it — so it has to be invoked through a shell,
// and on Node 24 a .cmd shim cannot be spawned any other way. A shell means the command is a
// STRING, so the one value that is not a constant gets checked rather than trusted. Cloudflare
// project names are lowercase alphanumerics and hyphens; anything else is refused rather than
// concatenated into a command line.
if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(PROJECT)) {
  console.error(`deploy: refusing to use CF_PAGES_PROJECT="${PROJECT}".`);
  console.error('A Cloudflare Pages project name is lowercase letters, digits and hyphens.');
  process.exit(1);
}
// The same care for the branch, which also goes into the command line.
if (!/^[A-Za-z0-9][A-Za-z0-9._/-]{0,99}$/.test(BRANCH)) {
  console.error(`deploy: refusing to use CF_PAGES_BRANCH="${BRANCH}".`);
  console.error('A branch name is letters, digits, dots, slashes, underscores and hyphens.');
  process.exit(1);
}

for (const required of ['dist/index.html', 'dist/_headers', 'dist/_redirects', 'dist/404.html']) {
  if (!existsSync(required)) {
    console.error(`deploy: ${required} is missing. Run \`npm run verify\` first — it builds dist/ and`);
    console.error('checks it. Deploying without _headers is how the live site ends up with no CSP, and');
    console.error('without 404.html a missing stylesheet is answered with the home page.');
    process.exit(1);
  }
}

// The live site has accounts. A build made where there is no .env.local (a fresh worktree, a new
// machine) has none, and check-dist treats that as a choice, so it passes. On 2026-12-01 such a
// build went live and every player lost sign-in until it was rebuilt. Never again to `main`: the
// bundle has to name a Supabase project. CF_ALLOW_NO_ACCOUNTS=1 overrides it for a preview test.
if (BRANCH === 'main' && process.env.CF_ALLOW_NO_ACCOUNTS !== '1') {
  const bundles = readdirSync('dist/assets').filter((f) => f.endsWith('.js'));
  const wired = bundles.some((f) => /https:\/\/[a-z0-9]+\.supabase\.co/.test(readFileSync(`dist/assets/${f}`, 'utf8')));
  if (!wired) {
    console.error('deploy: this build has no Supabase project in it, so the live game would have no sign-in.');
    console.error('It was built without .env.local. Copy .env.local from the main checkout, run');
    console.error('`npm run build` (it should say "accounts wired"), then deploy again.');
    process.exit(1);
  }
}

// `wrangler whoami` exits 0 whether or not anyone is logged in, so its exit code says nothing and
// the answer has to be read out of what it printed.
let who = '';
try {
  who = execSync('npx wrangler whoami', { stdio: 'pipe' }).toString();
} catch {
  who = '';
}
if (!who || /not authenticated/i.test(who)) {
  console.error('deploy: wrangler is not logged in. Run this once, by hand:');
  console.error('');
  console.error('    npx wrangler login');
  console.error('');
  console.error('It opens a browser and stores its own credential. Or deploy by hand instead:');
  console.error('drag the dist FOLDER (not its contents) onto the Cloudflare Pages dashboard.');
  console.error('Either way, run `npm run headers` afterwards to prove the headers arrived.');
  process.exit(1);
}

console.log(`deploy: uploading dist/ to Cloudflare Pages project "${PROJECT}", branch "${BRANCH}"${BRANCH === 'main' ? ' (the live site)' : ' (a preview, not the live site)'}`);
execSync(`npx wrangler pages deploy dist --project-name=${PROJECT} --branch=${BRANCH}`, { stdio: 'inherit' });
console.log('');
console.log('deploy: uploaded. Now run `npm run headers` — a deploy that drops _headers looks');
console.log('completely normal in a browser, and that check is the only thing that notices. It also asks');
console.log('the live site for every file the game needs, and says if Cloudflare holds a wrong copy.');
