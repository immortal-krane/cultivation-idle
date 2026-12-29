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
// Files that load each other are laid end to end here, so a list copied at the top of one may come from a file further down: it is empty then,
// and nothing says so. Buttons without a word came of it (December 2026).
const early = readEarly(readFileSync(join(outDir, 'engine.js'), 'utf8'));
if (early.length) { console.error('Steam engine: read before it is there, so it is empty in the game:\n  ' + early.join('\n  ')); process.exit(1); }
console.log(`Steam engine built from ${pkg.version}: ${(statSync(join(outDir, 'engine.js')).size / 1e6).toFixed(1)} MB`);

/** Every top-level object or list that copies (...NAME) another whose own line comes later. */
function readEarly(code) {
  const lines = code.split('\n'), at = new Map(), tops = []; let file = '';
  lines.forEach((l, i) => {
    file = /^\t\/\/ (src\/.*)$/.exec(l)?.[1] ?? file;
    const name = /^\tvar ([\w$]+) = /.exec(l)?.[1];
    if (name) { at.set(name, i); if (/^\tvar [\w$]+ = [[{]/.test(l)) tops.push([name, i, file]); }
  });
  return tops.flatMap(([name, i, where]) => {
    let body = lines[i];
    for (let j = i + 1; j < lines.length && lines[j].startsWith('\t\t'); j++) body += '\n' + lines[j];
    return [...body.matchAll(/\.\.\.([\w$]+)/g)].filter((m) => at.get(m[1]) > i).map((m) => `${where}: ${name} copies ${m[1]}`);
  });
}
