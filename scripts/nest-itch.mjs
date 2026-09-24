// Stages the itch bundle the way itch.io actually serves it, for playwright.itch.config.ts.
//
// itch puts an HTML5 game in a numbered folder on html-classic.itch.zone and embeds it in an
// iframe on the project page. A build that assumes it sits at the root of a domain works perfectly
// on a dev server and shows a black rectangle there, so the only honest test is to reproduce both
// conditions: the nesting and the frame.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'dist-itch-nest';
const GAME = join(ROOT, 'html-classic', '2847361');

rmSync(ROOT, { recursive: true, force: true });
mkdirSync(GAME, { recursive: true });
cpSync('dist-itch', GAME, { recursive: true });

// The frame is built to match itch's as closely as a local harness can:
//
//   - CROSS-ORIGIN. itch serves the page from kranerr.itch.io and the game from
//     html-classic.itch.zone. "localhost" and "127.0.0.1" are the same machine but different
//     origins to a browser, which is enough to make the browser treat this as third-party content
//     and apply its storage partitioning rules — the ones that can take localStorage away.
//   - SANDBOXED, with the same allow-list itch uses. Dropping allow-same-origin alone is enough to
//     make every storage call throw.
//
// The first harness used a plain same-origin iframe and proved less than it looked like it did.
const SANDBOX = [
  'allow-scripts',
  'allow-same-origin',
  'allow-popups',
  'allow-forms',
  'allow-pointer-lock',
  'allow-top-navigation-by-user-activation',
  'allow-modals',
  'allow-orientation-lock',
  'allow-presentation',
].join(' ');

const GAME_ORIGIN = process.env.ITCH_GAME_ORIGIN ?? 'http://127.0.0.1:4175';

writeFileSync(
  join(ROOT, 'index.html'),
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>itch frame harness</title>
<style>html,body{margin:0;background:#242424}iframe{display:block;width:1280px;height:800px;border:0}</style></head>
<body><iframe id="game" sandbox="${SANDBOX}" src="${GAME_ORIGIN}/html-classic/2847361/index.html"></iframe></body></html>
`,
);

console.log(`nest-itch: ${GAME} staged and framed at ${ROOT}/index.html`);
