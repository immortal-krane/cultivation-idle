// Pack the website's engine, and copy the shared content, fixtures and layout (shared/, written by `npm run shared`), into the Unity
// project's StreamingAssets, where the built game reads them. Ignored by git there: shared/ is the source.
//
//   node tools/sync-shared.mjs           copy shared/ as it is (refused when it is stale)
//   node tools/sync-shared.mjs --fresh   write shared/ again from the website's engine first (every packaged build)
//
// Refused when the export's save version is not the engine's own: a client built from a stale export
// opens every current cultivator read only. build.json beside the copy says what the build was made from.
import { execFileSync, execSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const dest = join(root, 'unity/AscendantDaoSteam/Assets/StreamingAssets/shared');
if (process.argv.includes('--fresh')) execSync('npm run shared', { cwd: root, stdio: 'inherit' });

const engine = Number(/export const SAVE_VERSION = (\d+);/.exec(readFileSync(join(root, 'src/engine/state.ts'), 'utf8'))?.[1]);
const shared = JSON.parse(readFileSync(join(root, 'shared/content/ids.json'), 'utf8')).saveVersion;
if (!engine || engine !== shared) {
  console.error(`sync-shared: shared/ is for save version ${shared}, the engine writes ${engine}. Run npm run shared, then this again.`);
  process.exit(1);
}

// The engine itself, packed from the same source (src/steam/engine.ts).
execFileSync(process.execPath, ['scripts/build-steam-engine.mjs'], { cwd: root, stdio: 'inherit' });
cpSync(join(root, 'unity/AscendantDaoSteam/Assets/Plugins/ClearScript/LICENSE.txt'), join(dest, '../engine/ClearScript-LICENSE.txt'));

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const revision = git('rev-parse', '--short=10', 'HEAD') + (git('status', '--porcelain', '--', 'src/engine', 'src/data', 'src/crossplay', 'src/steam', 'shared') ? ' with uncommitted changes' : '');
rmSync(dest, { recursive: true, force: true });
for (const part of ['content', 'fixtures', 'layout']) cpSync(join(root, 'shared', part), join(dest, part), { recursive: true });
writeFileSync(join(dest, 'build.json'), `${JSON.stringify({ saveVersion: shared, engineRevision: revision }, null, 1)}\n`);
console.log(`sync-shared: save version ${shared}, engine revision ${revision}, copied into ${dest}`);
