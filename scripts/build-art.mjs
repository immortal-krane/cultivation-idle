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
import { mkdirSync, readdirSync, existsSync, statSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const repo = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const OUT = repo('src/assets/art');

// Icons render at 20-48px, so 128 covers a retina 64px and nothing larger is ever needed.
// Regions are a wide band across the top of a panel; 960 is generous for that at any viewport.
const JOBS = [
  { from: 'art/icons', to: 'icons', width: 128, height: 128, quality: 88, alpha: true },
  { from: 'art/regions', to: 'regions', width: 960, height: 640, quality: 70, alpha: false },
];

rmSync(OUT, { recursive: true, force: true });

let total = 0;
let count = 0;

for (const job of JOBS) {
  const dir = repo(job.from);
  if (!existsSync(dir)) {
    console.log(`build-art: ${job.from} is not there yet, skipping.`);
    continue;
  }
  const files = readdirSync(dir).filter((f) => f.endsWith('.png'));
  if (!files.length) {
    console.log(`build-art: ${job.from} has no PNGs yet, skipping.`);
    continue;
  }
  mkdirSync(join(OUT, job.to), { recursive: true });

  let jobBytes = 0;
  for (const file of files) {
    const name = basename(file, '.png');
    const dest = join(OUT, job.to, `${name}.webp`);
    let img = sharp(join(dir, file)).resize(job.width, job.height, { fit: 'inside', withoutEnlargement: true });
    // Icons must keep their transparency; scenery is opaque and compresses far better without it.
    if (!job.alpha) img = img.flatten({ background: '#0e1113' });
    await img.webp({ quality: job.quality, alphaQuality: job.alpha ? 90 : undefined, effort: 6 }).toFile(dest);
    jobBytes += statSync(dest).size;
    count++;
  }
  total += jobBytes;
  console.log(`build-art: ${files.length} ${job.to} -> ${(jobBytes / 1024).toFixed(0)} KB`);
}

if (!count) {
  console.log('build-art: nothing to do.');
} else {
  console.log(`build-art: ${count} files, ${(total / 1024).toFixed(0)} KB total, written to src/assets/art/`);
}
