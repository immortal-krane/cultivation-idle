// Zips the itch build for upload. itch.io requires index.html at the ROOT of the zip, not inside a
// folder, or it will not recognise it as a playable HTML5 game.
import { execFileSync } from 'node:child_process';
import { rmSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist-itch';
const OUT = 'ascendant-dao-itch.zip';

if (!existsSync(join(DIST, 'index.html'))) {
  console.error(`pack-itch: ${DIST}/index.html is missing. Run \`npm run build:itch\` first.`);
  process.exit(1);
}

// _headers and _redirects are host configuration for Cloudflare. itch ignores them, and shipping
// them would only confuse anyone who opened the zip.
for (const file of ['_headers', '_redirects']) rmSync(join(DIST, file), { force: true });

rmSync(OUT, { force: true });

function zip() {
  if (process.platform === 'win32') {
    // Compress-Archive with a \* path puts the folder's CONTENTS at the zip root, which is what
    // itch needs. Without the wildcard the game ends up one directory down and itch cannot find it.
    execFileSync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', `Compress-Archive -Path '${DIST}\\*' -DestinationPath '${OUT}' -Force`],
      { stdio: 'inherit' },
    );
    return;
  }
  execFileSync('zip', ['-r', '-q', join('..', OUT), '.'], { cwd: DIST, stdio: 'inherit' });
}

try {
  zip();
} catch {
  console.error(`pack-itch: could not create the zip. Zip ${DIST}/ yourself, with index.html at the top level.`);
  process.exit(1);
}

const mb = (statSync(OUT).size / 1024 / 1024).toFixed(1);
console.log(`pack-itch: ${OUT} written (${mb} MB). Upload it to itch and tick "This file will be played in the browser".`);
