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
import { prepareCharacter } from '../../scripts/character-rig.mjs';
import { preparePerson } from './person-far.mjs';
import { fitGaits } from './player-gaits.mjs';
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
  // Cloudrest's streets and gardens (Steam): shade trees, maples, and what grows in courtyards and ponds.
  'trees/roundLeaf', 'trees/roundLeafTall', 'trees/twisted', 'trees/twistedTall', 'trees/redTwisted', 'trees/banyan',
  'nature/bushFlowers', 'nature/flowersTall', 'nature/lotusPatch', 'nature/mossyBoulder', 'nature/reedClump', 'nature/rock3',
  // Ground cover.
  'nature/bush', 'nature/fern', 'nature/plant', 'nature/flowers', 'nature/rock1', 'nature/rock2', 'nature/pebbles',
  // Companions: the winged tiger (the visual benchmark's stripes) and the cloud fox.
  'beasts/chaosQiongqi', 'beasts/cloudFox',
  // People of the route.
  'townsfolk/host', 'townsfolk/teaMaster', 'townsfolk/oldMan', 'townsfolk/townsman', 'townsfolk/townswoman', 'townsfolk/stallholder',
  // Inside the restaurant and the teahouse.
  'furniture/lowTable', 'furniture/cushion', 'furniture/screen', 'furniture/lantern', 'furniture/stove', 'furniture/shelf', 'furniture/plant',
  // The Cloudrest market district (Steam): the drum tower, and goods and carts for the streets.
  'buildings/marketTower', 'buildings/barrels', 'buildings/handCart', 'buildings/firewood', 'buildings/grainSacks', 'buildings/crates',
  'buildings/wineJars', 'buildings/lantern', 'buildings/noticeBoard', 'buildings/incenseBurner', 'buildings/herbRackOutdoor',
  // The marsh benchmark's foe.
  'monsters/marshToad',
]) want.add(m);
// Every piece of the cave abode's furniture (Editor/AbodeHall.cs): the website's own models. The cauldron is the towns' one.
for (const f of readdirSync(join(SRC, 'furniture'))) if (f.endsWith('.glb')) want.add(`furniture/${f.slice(0, -4)}`);
want.add('buildings/cauldron');
// Every monster of the hunting grounds (Editor/Monsters.cs).
for (const f of readdirSync(join(SRC, 'monsters'))) if (f.endsWith('.glb')) want.add(`monsters/${f.slice(0, -4)}`);
// The people with a name (Editor/Cast.cs).
for (const n of 'muChengfeng anQiyue luoQingtian gengWuyou tuobaYe duZhanhun shenYue fengXiao linTian guWenshu xueWuhen yunQingxuan huaLian heiYao baiLuoxue shangYinniang lanRuoxi weiZhaoyan qiaoWanqing meiQingshan qinMuyao yanHongluan'.split(' ')) want.add(`cast/${n}`);
// Steam only: art/models/steam/ holds models the web never uses (scripts/build-art.mjs does not walk that
// folder), such as the world's bridges. The Steam world names what it places in its region files.
if (existsSync(join(SRC, 'steam'))) for (const f of readdirSync(join(SRC, 'steam'))) if (f.endsWith('.glb')) want.add(`steam/${f.slice(0, -4)}`);

// Where a model's master lies when it is not under its own name: the Steam world's own trees go in among the others.
const MASTER = {};
if (existsSync(join(SRC, 'steam/trees'))) for (const f of readdirSync(join(SRC, 'steam/trees'))) if (f.endsWith('.glb')) MASTER[`trees/${f.slice(0, -4)}`] = `steam/trees/${f.slice(0, -4)}`;
for (const n of Object.keys(MASTER)) want.add(n);

// The Steam crowd (people/<name>): the same townsfolk with a lighter second mesh (person-far.mjs).
const PEOPLE = {};
for (const n of ['townsman', 'townswoman', 'oldMan', 'oldWoman', 'porter', 'merchant', 'scholar', 'monk', 'farmer', 'washerwoman', 'stallholder', 'teaMaster',
  'host', 'auctioneer', 'guard', 'discipleMale', 'discipleFemale', 'sectElder', 'fisherman']) PEOPLE[`people/${n}`] = `townsfolk/${n}`;
for (const n of ['childBoy', 'childGirl', 'youthMale', 'youthFemale']) PEOPLE[`people/${n}`] = `children/${n}`;
for (const n of Object.keys(PEOPLE)) want.add(n);

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
// The figure the player's run is taken from (player-gaits.mjs).
const JOG = join(SRC, 'townsfolk/discipleMale.glb');
let copied = 0;
let kept = 0;
const missing = [];
for (const name of [...want].sort()) {
  const player = name === 'player-male' || name === 'player-female';
  if (process.argv.includes('--players-only') && !player) continue;
  const from = join(SRC, `${PEOPLE[name] ?? MASTER[name] ?? name}.glb`);
  if (!existsSync(from)) {
    missing.push(name);
    continue;
  }
  const to = join(DEST, `${name}.gltf`);
  mkdirSync(dirname(to), { recursive: true });
  // An older copy as one .glb goes: two imports of one model would both load.
  rmSync(join(DEST, `${name}.glb`), { force: true });
  rmSync(join(DEST, `${name}.glb.meta`), { force: true });
  const tool = player ? 'player-surface.mjs' : PEOPLE[name] ? 'person-far.mjs' : null;
  const character = player || PEOPLE[name] || /^(townsfolk|cast|monsters|beasts)\//.test(name);
  const changed = Math.max(statSync(from).mtimeMs, character ? statSync(join(here, '../../scripts/character-rig.mjs')).mtimeMs : 0, tool ? statSync(join(here, tool)).mtimeMs : 0,
    ...(player ? [statSync(join(here, 'player-gaits.mjs')).mtimeMs, statSync(JOG).mtimeMs] : []));
  if (existsSync(to) && statSync(to).mtimeMs >= changed) {
    kept++;
    continue;
  }
  const doc = await io.read(from);
  // Before the posture, which is set right on the walk and the run as they will be.
  if (player) fitGaits(doc, await io.read(JOG));
  if (character) prepareCharacter(doc, PEOPLE[name] ?? name);
  if (PEOPLE[name]) preparePerson(doc, name);
  const base = name.split('/').pop();
  doc.getRoot().listTextures().forEach((t, i) => {
    const ext = t.getMimeType() === 'image/jpeg' ? 'jpg' : t.getMimeType() === 'image/webp' ? 'webp' : 'png';
    t.setURI(`${base}-tex${i}.${ext}`);
  });
  for (const b of doc.getRoot().listBuffers()) b.setURI(`${base}.bin`);
  await io.write(to, doc);
  copied++;
}
// The website's recorded sounds (src/assets/sfx, all CC0), for Scripts/Game/Soundscape.cs.
const SFX = resolve(here, '../../src/assets/sfx');
mkdirSync(join(DEST, 'sounds'), { recursive: true });
for (const f of readdirSync(SFX)) if (/\.ogg$|^LICENSE/.test(f) && !(existsSync(join(DEST, 'sounds', f)) && statSync(join(DEST, 'sounds', f)).mtimeMs >= statSync(join(SFX, f)).mtimeMs)) copyFileSync(join(SFX, f), join(DEST, 'sounds', f));
// The licence of the third-party models travels with them.
if (!process.argv.includes('--players-only') && existsSync(join(SRC, 'nature/LICENSE.txt'))) copyFileSync(join(SRC, 'nature/LICENSE.txt'), join(DEST, 'nature/LICENSE.txt'));
console.log(`sync-models: ${copied} copied, ${kept} already there, from ${SRC}`);
if (missing.length) console.log(`sync-models: not found: ${missing.join(', ')}`);
const extra = existsSync(DEST) ? readdirSync(DEST) : [];
void extra;
