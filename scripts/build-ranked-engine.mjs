// Pack the game's engine for the Ranked Ascent Edge Function (docs/VERIFIED-RANKING-PLAN.md, step 2).
//
// The server replays a season's play with the very engine the game ships, so it is built from the same
// source into one plain ES module beside the function: supabase/functions/ranked-ascent/engine.js.
// Run it before deploying the function, from the release the season pins (ranked_seasons.engine_version).
//
//   node scripts/build-ranked-engine.mjs
//   supabase functions deploy ranked-ascent

import { build } from 'vite';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

await build({
  configFile: false,
  logLevel: 'warn',
  publicDir: false,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  build: {
    outDir: 'supabase/functions/ranked-ascent',
    emptyOutDir: false,
    minify: false,
    sourcemap: false,
    target: 'es2022',
    lib: { entry: 'src/engine/rankedAscent.ts', formats: ['es'], fileName: () => 'engine.js' },
  },
});
console.log(`ranked-ascent engine built from ${pkg.version}`);
