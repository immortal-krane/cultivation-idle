// Stages the itch bundle the way itch.io actually serves it, for playwright.itch.config.ts.
//
// itch puts an HTML5 game in a numbered folder on html-classic.itch.zone and embeds it in an
// iframe on the project page. A build that assumes it sits at the root of a domain works perfectly
// on a dev server and shows a black rectangle there, so the only honest test is to reproduce both
// conditions: the nesting and the frame.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ITCH_PORT } from './e2e-port.mjs';
import { readZip } from './zip.mjs';

const ROOT = 'dist-itch-nest';
const GAME = join(ROOT, 'html-classic', '2847361');

rmSync(ROOT, { recursive: true, force: true });
mkdirSync(GAME, { recursive: true });
// Stage the ZIP, not the dist-itch folder: the zip is what gets uploaded, and it once differed from
// the folder in a way that broke the game on itch and nowhere else (every path had a backslash).
// A name is taken exactly as itch's Linux unpacker would take it, so a backslash here fails the run.
for (const { name, data } of readZip('ascendant-dao-itch.zip')) {
  if (name.includes('\\')) throw new Error(`nest-itch: "${name}" has a backslash; itch would unpack it as a flat file name.`);
  const target = join(GAME, ...name.split('/'));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, data);
}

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
//
//   - NOT SCROLLING (scrolling="no"), which is what itch's "Enable scrollbars" left unticked gives:
//     on a phone the game could not be scrolled past character creation's first screen.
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

const GAME_ORIGIN = process.env.ITCH_GAME_ORIGIN ?? `http://127.0.0.1:${ITCH_PORT}`;

writeFileSync(
  join(ROOT, 'index.html'),
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>itch frame harness</title>
<style>html,body{margin:0;background:#242424}iframe{display:block;width:1280px;height:800px;border:0}</style></head>
<body><iframe id="game" scrolling="no" sandbox="${SANDBOX}" src="${GAME_ORIGIN}/html-classic/2847361/index.html"></iframe></body></html>
`,
);

console.log(`nest-itch: ${GAME} staged and framed at ${ROOT}/index.html`);
