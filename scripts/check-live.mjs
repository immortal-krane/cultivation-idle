// Everything checked on the live site after a deploy, in one command:
//
//   npm run headers                       (ascendantdao.com, and the files on both addresses)
//   npm run headers -- https://elsewhere  (one address)
//
// First the security headers (scripts/check-live-headers.mjs), then the files themselves
// (scripts/check-live-assets.mjs). It stops at the first that fails.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
for (const script of ['check-live-headers.mjs', 'check-live-assets.mjs']) {
  const run = spawnSync(process.execPath, [join(here, script), ...process.argv.slice(2)], { stdio: 'inherit' });
  if (run.status !== 0) process.exit(run.status ?? 1);
}
