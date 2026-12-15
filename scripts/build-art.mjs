// Converts the art masters in art/ into the compressed files the game actually ships.
//
//   npm run art
//
// The masters are ~34 MB of PNG and the whole game is 0.4 MB, so nothing in art/ may be shipped
// directly. This writes WebP into src/assets/art/, which Vite hashes, fingerprints and rewrites for
// whichever base the build uses — that last part matters, because the itch build is served from a
// subdirectory and an absolute path would 404 there.
//
// Output is regenerated, never hand-edited. Run it after adding or replacing anything in art/.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, existsSync, statSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { cleanSpecks } from './clean-specks.mjs';
import { headCrop } from './head-crop.mjs';
import { keyFlatBackground } from './key-background.mjs';
import { compressGlb, COMPRESS_VERSION } from './compress-glb.mjs';

const repo = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const OUT = repo('src/assets/art');

// Icons render at 20-48px, so 128 covers a retina 64px and nothing larger is ever needed.
// Regions are a wide band across the top of a panel; 960 is generous for that at any viewport.
const JOBS = [
  { from: 'art/icons', to: 'icons', width: 128, height: 128, quality: 88, alpha: true },
  { from: 'art/regions', to: 'regions', width: 960, height: 640, quality: 70, alpha: false },
  // Monster and boss portraits. Shown at up to 160px in the fight panel, so 320 covers retina.
  // Monster portraits are icons on a transparent ground, so they stand on the panel with no box
  // (scripts/art-prompts.test.ts has the style). An older opaque painting still builds: it simply
  // has no transparency to keep.
  { from: 'art/monsters', to: 'monsters', width: 320, height: 320, quality: 78, alpha: true, key: true },
  // Large illustrations behind a page: the meditating figure on Cultivation, the meridian chart.
  // (Not the meridian chart: that is built on its own, below, only once it has been measured.)
  // 1600, not 1200: the backdrop behind every page and the tribulation's storm fill the whole
  // screen, and their ink outlines went soft stretched across a wide monitor.
  { from: 'art/cultivators', to: 'cultivators', width: 768, height: 768, quality: 85, alpha: true },
  { from: 'art/scenes', to: 'scenes', width: 1600, height: 1600, quality: 72, alpha: false, skip: ['meridians.png'] },
  // Scenes from the story, shown while a walk or a room loads (src/ui/LoadingScroll.tsx), mounted
  // as a handscroll most of the screen wide.
  { from: 'art/loading', to: 'loading', width: 1600, height: 1600, quality: 74, alpha: false },
  // Painted scenes (art/OTHER-ART-PROMPTS.txt). A meeting fills the screen behind the talk sheet, a
  // moment is a band across the top of an opportunity, a battleground a band across the top of a
  // fight: all painted wide and cropped by the page, so 1600 wide is what any of them needs.
  { from: 'art/meetings', to: 'meetings', width: 1600, height: 1600, quality: 74, alpha: false },
  { from: 'art/moments', to: 'moments', width: 1600, height: 1600, quality: 72, alpha: false },
  { from: 'art/battlegrounds', to: 'battlegrounds', width: 1600, height: 1600, quality: 72, alpha: false },
  // The story's moments fill the whole screen, as the tribulation's storm does: 1600, the same.
  { from: 'art/story', to: 'story', width: 1600, height: 1600, quality: 74, alpha: false },
  // A town as a painting of its kind (data/townView.ts): the town sheet's width, its venues lettered on it.
  { from: 'art/towns', to: 'towns', width: 1600, height: 1600, quality: 76, alpha: false },
  // The Body Road (data/bodyRoad.ts): each realm's trial of endurance, behind its dialog, and the
  // road's own band at the top of its tab.
  { from: 'art/body-road', to: 'body-road', width: 1600, height: 1600, quality: 74, alpha: false },
  { from: 'art/soul-road', to: 'soul-road', width: 1600, height: 1600, quality: 74, alpha: false },
  // The painted world map. It zooms to four times the panel's width, so it keeps far more pixels
  // than any other painting: 3072 wide stays sharp at full zoom on a desktop panel.
  // Shipped only if it is the painting the map's dots were measured on (src/data/worldMapChart.json).
  { from: 'art/world', to: 'world', width: 3072, height: 2048, quality: 72, alpha: false, measured: { 'world-map.png': 'src/data/worldMapChart.json', 'upper-map.png': 'src/data/upperMapChart.json', 'below-map.png': 'src/data/belowMapChart.json', 'beyond-map.png': 'src/data/beyondMapChart.json' } },
  // The six sect emblems: round crests on a transparent ground, shown down to pennant size on the map.
  { from: 'art/sects', to: 'sects', width: 256, height: 256, quality: 82, alpha: true, key: true },
  // Character portraits, shown in a round frame at 56-72px. The masters are head-and-shoulders
  // with the face in the upper half, so the shipped file is cropped to the face first: shrinking
  // the whole painting into a 56px circle leaves a face the size of a grain of rice. The crop is
  // a fraction of the image, so a master at any resolution crops the same way.
  //
  // The newer portraits are busts on a transparent ground (art/OTHER-ART-PROMPTS.txt), and those are
  // cropped to the head they actually have rather than to fixed fractions: see `headCrop`. A flat
  // background ChatGPT painted instead of transparency is taken out first, as for the monsters.
  { from: 'art/portraits', to: 'portraits', width: 256, height: 256, quality: 80, alpha: true, key: true, crop: { left: 0.2, top: 0.02, size: 0.6 } },
  // The interface kit (art/OTHER-ART-PROMPTS.txt): frames, buttons, seals and the paper textures, drawn by
  // the stylesheet round panels and behind pages. Painted at 1-2k and shown far smaller, so each is
  // cut to what its largest use needs: a frame's corner is ~40px on screen, a tile ~200-400px.
  // The kit is painted on a transparent ground, so nothing is keyed out; it is trimmed to its edges.
  {
    from: 'art/ui', to: 'ui', width: 1024, height: 1024, quality: 86, alpha: true, trim: true,
    sizes: { 'panel-frame.png': 768, 'corner-ornament.png': 256, 'seal.png': 256, 'medallion.png': 192, 'parchment.png': 512, 'rice-paper.png': 512, 'silk.png': 384, 'button.png': 768, 'button-jade.png': 768, 'button-cinnabar.png': 768, 'cloud-motif.png': 640 },
  },
  // The cinematic band across the top of each page (and each profession). Seen full width, so it
  // keeps the most pixels of anything here; each page downloads only its own.
  {
    from: 'art/headers', to: 'headers', width: 1600, height: 1600, quality: 72, alpha: false,
    // Keep enough source pixels for the page banners on desktops scaled to 150%.
    sizes: { 'character.png': 2054, 'bank.png': 2076, 'world.png': 2054, 'combat.png': 2054, 'techniques.png': 2054, 'physique.png': 2054 },
  },
  // Profession and technique icons (art/OTHER-ART-PROMPTS.txt, art/TECHNIQUE-PROMPTS.txt), on a transparent ground like the rest.
  { from: 'art/skills', to: 'skills', width: 160, height: 160, quality: 86, alpha: true, key: true },
  { from: 'art/techniques', to: 'techniques', width: 128, height: 128, quality: 86, alpha: true, key: true },
];

/**
 * A painting that the game places things on by measurement ships only if it is the painting that
 * was measured. A new one is left out, with a note saying what to do, and the game draws its own
 * version until the measurements are redone.
 */
function measuredOk(job, dir, file) {
  const record = job.measured?.[file];
  if (!record) return true;
  const want = JSON.parse(readFileSync(repo(record), 'utf8')).sha256;
  const have = createHash('sha256').update(readFileSync(join(dir, file))).digest('hex');
  if (want === have) return true;
  console.log('');
  console.log(`build-art: ${job.from}/${file} is NEW. The places drawn on it have not been measured onto it yet,`);
  console.log('           so it is not shipped: the game keeps drawing its own until they are.');
  console.log(`           Re-measure, then put its fingerprint in ${record}: sha256 ${have}`);
  console.log('');
  return false;
}

/**
 * A master that came back wrong - a woman's portrait drawn as a man - is kept, not shipped: the game
 * shows its own drawn stand-in rather than the wrong face (scripts/held-art.json). It is held by its
 * exact fingerprint, so saving a new render over it ships the new one with nothing else to do.
 */
const HELD = JSON.parse(readFileSync(repo('scripts/held-art.json'), 'utf8')).held;
const heldBack = [];
function notHeld(job, dir, file) {
  const entry = HELD[`${job.from.replace(/^art\//, '')}/${file}`];
  if (!entry) return true;
  const have = createHash('sha256').update(readFileSync(join(dir, file))).digest('hex');
  if (have !== entry.sha256) return true;
  heldBack.push(`${job.from}/${file} (${entry.why})`);
  return false;
}

rmSync(OUT, { recursive: true, force: true });

let total = 0;
let count = 0;

for (const job of JOBS) {
  // Per folder: what this job had to clean, reported under it.
  const keyed = [];
  const cleaned = [];
  const dir = repo(job.from);
  if (!existsSync(dir)) {
    console.log(`build-art: ${job.from} is not there yet, skipping.`);
    continue;
  }
  const files = readdirSync(dir).filter((f) => f.endsWith('.png') && !job.skip?.includes(f) && measuredOk(job, dir, f) && notHeld(job, dir, f));
  if (!files.length) {
    console.log(`build-art: ${job.from} has nothing to ship yet, skipping.`);
    continue;
  }
  mkdirSync(join(OUT, job.to), { recursive: true });

  let jobBytes = 0;
  for (const file of files) {
    const name = basename(file, '.png');
    const dest = join(OUT, job.to, `${name}.webp`);
    let img = sharp(join(dir, file));
    // A portrait painted on a flat colour instead of the transparent ground it was asked for has
    // that colour taken out (scripts/key-background.mjs says exactly when).
    // Then any stray mark far from the figure - a model's faint "signature" in a corner - goes too
    // (scripts/clean-specks.mjs). Both only ever touch the shipped copy, never the master.
    if (job.key) {
      const { data, info } = await sharp(join(dir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let changed = false;
      if (keyFlatBackground(data, info.width, info.height)) {
        changed = true;
        keyed.push(name);
      }
      if (cleanSpecks(data, info.width, info.height) > 0) {
        changed = true;
        cleaned.push(name);
      }
      if (changed) img = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
    }
    if (job.crop) {
      const meta = await sharp(join(dir, file)).metadata();
      const raw = await img.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const head = headCrop(raw.data, raw.info.width, raw.info.height);
      if (head) {
        img = img.extract(head);
      } else {
        const side = Math.round(Math.min(meta.width, meta.height) * job.crop.size);
        img = img.extract({ left: Math.round(meta.width * job.crop.left), top: Math.round(meta.height * job.crop.top), width: side, height: side });
      }
    }
    // A kit piece painted small in the middle of a large transparent canvas is cut to what is
    // painted, so the stylesheet can size and slice it by its own edges.
    if (job.trim && (await img.clone().metadata()).hasAlpha) img = sharp(await img.trim({ threshold: 8 }).png().toBuffer());
    const side = job.sizes?.[file];
    img = img.resize(side ?? job.width, side ?? job.height, { fit: 'inside', withoutEnlargement: true });
    // Icons must keep their transparency; scenery is opaque and compresses far better without it.
    if (!job.alpha) img = img.flatten({ background: '#0e1113' });
    await img.webp({ quality: job.quality, alphaQuality: job.alpha ? 90 : undefined, effort: 6 }).toFile(dest);
    jobBytes += statSync(dest).size;
    count++;
  }
  total += jobBytes;
  console.log(`build-art: ${files.length} ${job.to} -> ${(jobBytes / 1024).toFixed(0)} KB`);
  if (job.key && keyed.length) console.log(`build-art: took a flat background out of ${keyed.length}: ${keyed.join(', ')}`);
  if (job.key && cleaned.length) console.log(`build-art: took stray marks (a signature, a speck) off ${cleaned.length}: ${cleaned.join(', ')}`);
}
if (heldBack.length) {
  console.log(`build-art: held back ${heldBack.length}, redo them (listed at the top of art/OTHER-ART-PROMPTS.txt):`);
  for (const h of heldBack) console.log(`           ${h}`);
}

// ── The meridian body ────────────────────────────────────────────────────────────────────────
//
// The body map draws this painting as the cultivator's body, with the channels and acupoints on
// top. It is painted on a transparent ground (art/OTHER-ART-PROMPTS.txt, the portrait part), so the panel
// shows around it and there is nothing to cut out.
//
// The acupoints are placed on it by landmarks measured off this one painting (src/ui/bodyArt.ts),
// and meridianChart.json holds its fingerprint. A different painting is not shipped until it has
// been measured: the game draws its own figure until then, with every point on it, instead of the
// old painting's points floating around a new body.
const chart = repo('art/scenes/meridians.png');
const measured = JSON.parse(readFileSync(repo('src/ui/meridianChart.json'), 'utf8'));
const chartSha = existsSync(chart) ? createHash('sha256').update(readFileSync(chart)).digest('hex') : null;
if (chartSha && chartSha !== measured.sha256) {
  console.log('');
  console.log('build-art: art/scenes/meridians.png is a NEW meridian body. The acupoints have not been');
  console.log('           measured on it yet, so it is not shipped: the game keeps drawing its own figure.');
  console.log('           Re-measure the landmarks in src/ui/bodyArt.ts on it, then put its fingerprint in');
  console.log(`           src/ui/meridianChart.json: sha256 ${chartSha}`);
  console.log('');
} else if (chartSha && (await sharp(chart).stats()).isOpaque) {
  console.log('build-art: art/scenes/meridians.png has no transparent background, so it is not shipped.');
} else if (chartSha) {
  mkdirSync(join(OUT, 'scenes'), { recursive: true });
  const dest = join(OUT, 'scenes', 'meridians-figure.webp');
  await sharp(chart).resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 78, alphaQuality: 90, effort: 6 }).toFile(dest);
  total += statSync(dest).size;
  count++;
  console.log(`build-art: meridian body -> ${(statSync(dest).size / 1024).toFixed(0)} KB`);
}

// ── The 3D models (docs/SPEC.md (M19), M19.7) ─────────────────────────────────────────────────
//
// art/models/player-male.glb and player-female.glb, art/models/buildings/<kind>.glb,
// art/models/cast/<castId>.glb, art/models/monsters/<monsterId>.glb and
// art/models/beasts/<species>.glb (tamed beasts, which walk with you) and
// art/models/townsfolk/<model>.glb (the ordinary people of the walk) and
// art/models/trees/<kind>.glb (each region's trees, world3d/trees.ts) and art/models/nature/<kind>.glb
// (what grows and lies under them, world3d/undergrowth.ts; CC0, see its LICENSE.txt) and
// art/models/furniture/<kind>.glb (the cave abode's rooms, world3d/RoomMode.tsx) and art/models/gear/<name>.glb
// (the jian and scabbard every swordsman carries, world3d/swordGear.ts, built in Blender by
// scripts/blender/swordplay): made from reference
// pictures with an image-to-3D generator (the players, the cast and the monsters that walk upright
// rigged and animated), as binary glTF. Checked that each really is one and is not so large that the walking mode's download
// doubles for it, then shipped with its textures scaled to 1024 px (scripts/shrink-glb.mjs): a
// generator paints 2048, most of the file, for things the walk draws a few hundred pixels tall.
// Until a model exists the game draws its own (the stand-in figure, the buildings from shapes, a
// monster's painted card). A tree is seen smaller still, hundreds at a time, so 512 px is plenty.
//
// The owner's 3D pass (2026-11-17): every model is now compressed for the game (scripts/compress-glb.mjs):
// WebP textures, meshopt geometry, and for the figures that move
// about the walk in numbers (the cast, townsfolk, monsters and tamed beasts) a lighter copy for
// distance. The players, seen biggest and closest, keep 2048 px textures. Encoding
// is slow (seconds a model), so each result is kept by the master's fingerprint and its settings in
// node_modules/.cache/compressed-models, and only a new or changed model is encoded again.
const MODEL_LIMIT = 6 * 1024 * 1024;
const rigVersion = createHash('sha256')
  .update(readFileSync(repo('scripts/character-rig.mjs')))
  .update(readFileSync(repo('unity/tools/player-surface.mjs')))
  .digest('hex');
const MODEL_CACHE = repo('node_modules/.cache/compressed-models');
const FAR_FOLDERS = new Set(['cast', 'townsfolk', 'monsters', 'beasts', 'children']);
for (const folder of ['', 'buildings', 'cast', 'monsters', 'beasts', 'townsfolk', 'trees', 'nature', 'furniture', 'gear', 'children']) {
  const max = folder === 'trees' || folder === 'nature' ? 512 : folder === '' ? 2048 : 1024;
  const far = FAR_FOLDERS.has(folder);
  // The buildings' paint is recoloured for each land from its pixels (world3d/BuildingScene.tsx), so it
  // stays an ordinary picture, and at 1024: a recoloured copy is full colour in video memory whatever it
  // was shipped as, and 2048 would be four times as much of it.
  const webp = folder !== 'buildings';
  const models = repo(`art/models/${folder}`);
  if (!existsSync(models)) continue;
  for (const name of readdirSync(models).filter((f) => f.endsWith('.glb'))) {
    const file = folder ? `${folder}/${name}` : name;
    const buf = readFileSync(join(models, name));
    if (buf.length < 12 || buf.toString('latin1', 0, 4) !== 'glTF' || buf.readUInt32LE(4) !== 2) {
      console.log(`build-art: art/models/${file} is not a binary glTF 2.0 file (a .glb), so it is not shipped.`);
      continue;
    }
    if (buf.length > MODEL_LIMIT) {
      console.log(`build-art: art/models/${file} is ${(buf.length / 1048576).toFixed(1)} MB, over ${MODEL_LIMIT / 1048576} MB, so it is not shipped.`);
      console.log('           Export it again with fewer polygons (a few thousand is plenty) or smaller textures (1024 px).');
      continue;
    }
    mkdirSync(repo(`src/assets/models/${folder}`), { recursive: true });
    const dest = repo(`src/assets/models/${file}`);
    const character = ['cast', 'townsfolk', 'children', 'monsters', 'beasts'].includes(folder) || /^player-(male|female)\.glb$/.test(file) ? file.slice(0, -4) : undefined;
    const key = createHash('sha256').update(buf).update(character ? rigVersion + character : '').update(`${COMPRESS_VERSION}:${max}:${far}:${webp}`).digest('hex').slice(0, 32);
    const cached = join(MODEL_CACHE, `${key}.glb`);
    let glb;
    if (existsSync(cached)) glb = readFileSync(cached);
    else {
      glb = await compressGlb(buf, { max, far, webp, character });
      mkdirSync(MODEL_CACHE, { recursive: true });
      writeFileSync(cached, glb);
    }
    writeFileSync(dest, glb);
    total += glb.length;
    count++;
    console.log(`build-art: model ${file} -> ${(glb.length / 1024).toFixed(0)} KB (${max} px${webp ? ' WebP' : ''}${far ? ', far copy' : ''})`);
  }
}

if (!count) {
  console.log('build-art: nothing to do.');
} else {
  console.log(`build-art: ${count} files, ${(total / 1024).toFixed(0)} KB total, written to src/assets/art/`);
}
