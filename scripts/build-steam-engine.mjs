// Pack the website's engine into one plain script for the Steam client (docs/STEAM-UNITY-PLAN.md,
// "Phase 2B"), which runs it in an embedded V8 with no page around it. Built from the same source as the
// website, like the ranked server's (build-ranked-engine.mjs). unity/tools/sync-shared.mjs runs this for
// every packaged build; the result is not committed.
//
//   node scripts/build-steam-engine.mjs [folder]     default unity/AscendantDaoSteam/Assets/StreamingAssets/engine
import { build } from 'vite';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const outDir = process.argv[2] ?? 'unity/AscendantDaoSteam/Assets/StreamingAssets/engine';

await build({
  configFile: false,
  logLevel: 'warn',
  publicDir: false,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  build: {
    outDir,
    emptyOutDir: false,
    minify: false,
    sourcemap: false,
    target: 'es2022',
    lib: { entry: 'src/steam/engine.ts', name: 'AscendantEngine', formats: ['iife'], fileName: () => 'engine.js' },
  },
});
console.log(`Steam engine built from ${pkg.version}: ${(statSync(join(outDir, 'engine.js')).size / 1e6).toFixed(1)} MB`);
