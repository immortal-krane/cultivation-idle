// Zips the itch build for upload. itch.io requires index.html at the ROOT of the zip, not inside a
// folder, or it will not recognise it as a playable HTML5 game.
import { rmSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readZip, writeZip } from './zip.mjs';

const DIST = 'dist-itch';
const OUT = 'ascendant-dao-itch.zip';

if (!existsSync(join(DIST, 'index.html'))) {
  console.error(`pack-itch: ${DIST}/index.html is missing. Run \`npm run build:itch\` first.`);
  process.exit(1);
}

// _headers, _redirects and 404.html are host configuration for Cloudflare. itch ignores them, and
// shipping them would only confuse anyone who opened the zip.
for (const file of ['_headers', '_redirects', '404.html']) rmSync(join(DIST, file), { force: true });

rmSync(OUT, { force: true });

// Written by scripts/zip.mjs, never by the shell: PowerShell's Compress-Archive wrote every path
// with a backslash, which itch (on Linux) unpacked as files named "assets\index.js" in one flat
// folder, and the game showed an empty grey frame. See the note at the top of zip.mjs.
let entries = 0;
try {
  entries = writeZip(DIST, OUT);
} catch (e) {
  console.error(`pack-itch: could not create the zip (${e.message}). Zip ${DIST}/ yourself, with index.html at the top level.`);
  process.exit(1);
}

// What itch will see. Refuse the zip rather than let a bad one reach the upload page.
const names = readZip(OUT).map((e) => e.name);
const bad = names.filter((n) => n.includes('\\'));
if (bad.length) {
  console.error(`pack-itch: ${bad.length} paths in the zip use a backslash (${bad[0]}). itch would unpack them as flat file names.`);
  process.exit(1);
}
if (!names.includes('index.html')) {
  console.error('pack-itch: index.html is not at the root of the zip, so itch would not find the game.');
  process.exit(1);
}
// itch takes at most 1,000 files in a game played in the browser (the owner hit it, 2026-11-19, at
// 1,038). The monster portraits are capped for this build (vite.config.ts, itchArtCap); if the rest of
// the art grows past the limit too, this says so before the upload page does.
const ITCH_MAX_FILES = 1000;
const files = names.filter((n) => !n.endsWith('/')).length;
if (files > ITCH_MAX_FILES) {
  console.error(`pack-itch: the zip holds ${files} files, and itch takes at most ${ITCH_MAX_FILES}. Leave more art out of the itch build (vite.config.ts, itchArtCap).`);
  process.exit(1);
}

const mb = (statSync(OUT).size / 1024 / 1024).toFixed(1);
console.log(`pack-itch: ${OUT} written (${mb} MB, ${entries} files, every path with a forward slash). Upload it to itch and tick "This file will be played in the browser".`);
