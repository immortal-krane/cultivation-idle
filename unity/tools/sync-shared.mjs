// Copy the shared content, fixtures and layout (shared/, written by `npm run shared`) into the Unity
// project's StreamingAssets, where the built game reads them. Ignored by git there: shared/ is the source.
import { cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dest = join(here, '../AscendantDaoSteam/Assets/StreamingAssets/shared');
rmSync(dest, { recursive: true, force: true });
for (const part of ['content', 'fixtures', 'layout']) cpSync(join(here, '../../shared', part), join(dest, part), { recursive: true });
console.log(`sync-shared: shared/ copied into ${dest}`);
