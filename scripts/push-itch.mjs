// Pushes the itch build with butler, itch.io's own upload tool.
//
//   npm run itch-push
//
// Why bother, when the zip can be dragged into the browser: dragging creates a NEW upload, and the
// "This file will be played in the browser" tick belongs to the file rather than to the page. A new
// file starts without it, which publishes a zip nobody can play and looks exactly like a successful
// update. butler pushes to a *channel* instead — the same slot every time — so the flag, the embed
// size and everything else on the page stay exactly as they were set.
//
// It also only sends what changed, which for a 0.8 MB build matters less than the above but is
// pleasant.
//
// Setup, once, by hand (this script deliberately does none of it):
//   1. Install butler: https://itch.io/docs/butler/installing.html
//   2. `butler login` — opens a browser and stores the credential itself.
// This script never sees, asks for or stores an API key. If you would rather use one in CI, butler
// reads BUTLER_API_KEY from the environment on its own.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const TARGET = process.env.ITCH_TARGET ?? 'kranerr/ascendant-dao';
const CHANNEL = 'html';
const ZIP = 'ascendant-dao-itch.zip';

if (!existsSync(ZIP)) {
  console.error(`push-itch: ${ZIP} is missing. Run \`npm run itch-check\` first — it builds the zip and`);
  console.error('proves it still works nested inside an iframe, which is the way itch serves it.');
  process.exit(1);
}

function butler(args) {
  return execFileSync('butler', args, { stdio: 'inherit' });
}

try {
  butler(['version']);
} catch {
  console.error('push-itch: butler is not installed, or not on PATH.');
  console.error('  Install: https://itch.io/docs/butler/installing.html');
  console.error('  Then:    butler login');
  console.error('');
  console.error(`Until then, upload ${ZIP} by hand — and re-tick "This file will be played in the`);
  console.error('browser" on the new file, because that setting belongs to the file and not the page.');
  process.exit(1);
}

console.log(`push-itch: pushing ${ZIP} to ${TARGET}:${CHANNEL}`);
butler(['push', ZIP, `${TARGET}:${CHANNEL}`]);
console.log('');
console.log('push-itch: pushed. Open the project page and play it once — butler keeps the page');
console.log('settings, but only the real page proves the real page.');
