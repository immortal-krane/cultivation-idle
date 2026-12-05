// Copy the approved model masters (art/models, the same files scripts/build-art.mjs compresses for
// the web) into the Unity project, where glTFast imports them. One source, two outputs: the web gets
// meshopt + WebP copies from build-art, Unity imports the masters as they are. Nothing is converted
// by hand and nothing is generated. The copies are ignored by git (unity/.gitignore).
//
// Each master is written as .gltf + .bin with its pictures as separate files (the same bytes, not
// re-encoded): glTFast then hands those pictures to Unity's own texture importer, which compresses
// them (BC7/DXT) in the build. Kept inside the .glb, they ship as plain RGB (the first build: 968 MB).
//
//   node unity/tools/sync-models.mjs            (from the repository root)
//
// ART_MODELS points at another checkout's art/models when the newest masters live there.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(process.env.ART_MODELS ?? join(here, '../../art/models'));
const DEST = join(here, '../AscendantDaoSteam/Assets/Models');
const layout = JSON.parse(readFileSync(join(here, '../../shared/layout/cloudrest.json'), 'utf8'));

// What the first route needs: every building the exported layout names, and the rest by hand.
const want = new Set(['player-male', 'player-female', 'gear/jian', 'gear/scabbard']);
for (const p of layout.pieces) if (p.model) want.add(`buildings/${p.model}`);
for (const p of layout.planted ?? []) if (p.model) want.add(`trees/${p.model}`);
for (const m of [
  // The route beyond Cloudrest (PROPOSAL buildings: the waystation, the Red Dust gate).
  'buildings/inn', 'buildings/hut', 'buildings/gatehouse', 'buildings/memorialArch', 'buildings/marketStack', 'buildings/stiltHut',
  'buildings/boat', 'buildings/waystone', 'buildings/bambooHouse', 'buildings/wineShop', 'buildings/villageWell',
  // Trees of the Azure Foothills grove, and the marsh's.
  'trees/greenPine', 'trees/greenPineTall', 'trees/tallPine', 'trees/huangshanPine', 'trees/plumBlossom', 'trees/deadTree', 'trees/willow', 'trees/bamboo',
  // Ground cover.
  'nature/bush', 'nature/fern', 'nature/plant', 'nature/flowers', 'nature/rock1', 'nature/rock2', 'nature/pebbles',
  // Companions: the winged tiger (the visual benchmark's stripes) and the cloud fox.
  'beasts/chaosQiongqi', 'beasts/cloudFox',
  // People of the route.
  'townsfolk/host', 'townsfolk/teaMaster', 'townsfolk/oldMan', 'townsfolk/townsman', 'townsfolk/townswoman', 'townsfolk/stallholder',
  // Inside the restaurant and the teahouse.
  'furniture/lowTable', 'furniture/cushion', 'furniture/screen', 'furniture/lantern', 'furniture/stove', 'furniture/shelf', 'furniture/plant',
  // The marsh benchmark's foe.
  'monsters/marshToad',
]) want.add(m);

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
let copied = 0;
let kept = 0;
const missing = [];
for (const name of [...want].sort()) {
  const from = join(SRC, `${name}.glb`);
  if (!existsSync(from)) {
    missing.push(name);
    continue;
  }
  const to = join(DEST, `${name}.gltf`);
  mkdirSync(dirname(to), { recursive: true });
  // An older copy as one .glb goes: two imports of one model would both load.
  rmSync(join(DEST, `${name}.glb`), { force: true });
  rmSync(join(DEST, `${name}.glb.meta`), { force: true });
  if (existsSync(to) && statSync(to).mtimeMs >= statSync(from).mtimeMs) {
    kept++;
    continue;
  }
  const doc = await io.read(from);
  const base = name.split('/').pop();
  doc.getRoot().listTextures().forEach((t, i) => {
    const ext = t.getMimeType() === 'image/jpeg' ? 'jpg' : t.getMimeType() === 'image/webp' ? 'webp' : 'png';
    t.setURI(`${base}-tex${i}.${ext}`);
  });
  for (const b of doc.getRoot().listBuffers()) b.setURI(`${base}.bin`);
  await io.write(to, doc);
  copied++;
}
// The licence of the third-party models travels with them.
if (existsSync(join(SRC, 'nature/LICENSE.txt'))) copyFileSync(join(SRC, 'nature/LICENSE.txt'), join(DEST, 'nature/LICENSE.txt'));
console.log(`sync-models: ${copied} copied, ${kept} already there, from ${SRC}`);
if (missing.length) console.log(`sync-models: not found: ${missing.join(', ')}`);
const extra = existsSync(DEST) ? readdirSync(DEST) : [];
void extra;
