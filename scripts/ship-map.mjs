#!/usr/bin/env node
// Writes src/steam/mapShipped.ts: where the places lie that the owner has said yes to, and what sort of places they are, for the
// Steam map. Run it after `node scripts/ship-spots.mjs`, and then `npm test -- src/steam/mapMarks.test.ts`, which fails while a place
// that ships has no facts here.
//
//   node scripts/ship-map.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'vite';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/steam/mapShipped.ts';
const json = (f) => JSON.parse(readFileSync(join(ROOT, 'shared/world', f), 'utf8'));

/** All of shared/world that the map asks about. */
export function readMap() {
  const places = ['places.json', 'sect-districts.json', 'town-spots.json'].flatMap((f) => json(f).places);
  // The small orders (order-spots.json) are laid out and not on the map: a mark there wants words, and none are approved.
  const laid = {}, off = new Set(json('order-spots.json').places.map((p) => p.id));
  for (const f of readdirSync(join(ROOT, 'shared/world/spots'))) for (const [k, v] of Object.entries(json(`spots/${f}`).places)) { const id = `${f.slice(0, -5)}:${k}`; if (!off.has(id)) laid[id] = v; }
  return { places, laid };
}
export const text = (facts) => `// Where the places lie that the owner has said yes to: this is all the game's engine knows of where anything new is.
// Written by \`node scripts/ship-map.mjs\` from shared/world and what ships in spots/shipped.ts. Do not edit it.
import type { PlaceFact } from './mapFacts';

export const SHIPPED_FACTS: Record<string, PlaceFact> = {
${Object.entries(facts).map(([id, f]) => `  ${JSON.stringify(id)}: ${JSON.stringify(f)},`).join('\n')}
};
`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const [{ factsOf, namedIn }, { SHIPPED_SPOTS }, { SHIPPED_RUMOURS }, { SCHOOLS }] = await Promise.all(['src/steam/mapFacts.ts', 'src/steam/spots/shipped.ts', 'src/steam/living/shipped.ts', 'src/steam/schools/list.ts'].map((f) => vite.ssrLoadModule(`/${f}`)));
    const ids = [...SHIPPED_SPOTS.map((x) => x.id), ...SHIPPED_RUMOURS.map((r) => r.of), ...SCHOOLS.map((x) => `${x.land}:${x.id}`)];
    const facts = factsOf(readMap(), ids, namedIn(SHIPPED_SPOTS));
    writeFileSync(join(ROOT, OUT), text(facts));
    console.log(`${OUT}: ${Object.keys(facts).length} places`);
  } finally { await vite.close(); }
}
