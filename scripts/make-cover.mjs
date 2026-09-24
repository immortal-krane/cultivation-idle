// Turns a piece of cover art into itch.io's 630x500 cover, with the title lockup laid over it.
//
//   npm run cover -- art/cover-source.png
//   npm run cover -- art/cover-source.png --offset-y 30
//   npm run cover -- art/cover-source.png --no-wordmark
//
// Generated art usually comes back square or portrait, and itch's cover is neither: it is 630x500,
// a shallow landscape. Something has to be cut. This crops the widest band of that shape it can
// take out of the source, so you choose what survives rather than letting a resize decide.
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const COVER_W = 630;
const COVER_H = 500;
const RATIO = COVER_W / COVER_H;

const args = process.argv.slice(2);
const source = args.find((a) => !a.startsWith('--'));
const flag = (name) => args.includes(`--${name}`);
const value = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? Number(args[i + 1]) : undefined;
};

if (!source || !existsSync(source)) {
  console.error('Usage: npm run cover -- <image> [--offset-y N] [--no-wordmark]');
  console.error('  --offset-y  top edge of the crop in source pixels (default: centred)');
  if (source) console.error(`\n"${source}" does not exist.`);
  process.exit(1);
}

const repo = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
mkdirSync(repo('screenshots'), { recursive: true });
const OUT = repo('screenshots/cover-630x500.png');

const image = sharp(source);
const { width, height } = await image.metadata();
if (!width || !height) {
  console.error('make-cover: could not read the image dimensions.');
  process.exit(1);
}

// The largest 630x500-shaped rectangle that fits inside the source.
const cropW = Math.min(width, Math.round(height * RATIO));
const cropH = Math.round(cropW / RATIO);
const left = Math.round((width - cropW) / 2);
const centred = Math.round((height - cropH) / 2);
const top = Math.max(0, Math.min(height - cropH, value('offset-y') ?? centred));

let pipeline = sharp(source).extract({ left, top, width: cropW, height: cropH }).resize(COVER_W, COVER_H);

if (!flag('no-wordmark')) {
  // A scrim: a gradient from nothing to near-black across the bottom of the frame.
  //
  // Generated art does not reliably leave a dark band to put a title on, however politely you ask,
  // and gold lettering over pale mist is unreadable. Darkening what is behind the words is the
  // standard fix and it costs the picture almost nothing, because the bottom of a cover is where
  // the least interesting part of the composition already lives.
  const scrim = Buffer.from(
    `<svg width="${COVER_W}" height="${COVER_H}" xmlns="http://www.w3.org/2000/svg">
       <defs>
         <linearGradient id="s" x1="0" y1="0" x2="0" y2="1">
           <stop offset="52%" stop-color="#0e1113" stop-opacity="0"/>
           <stop offset="78%" stop-color="#0e1113" stop-opacity="0.72"/>
           <stop offset="100%" stop-color="#0e1113" stop-opacity="0.94"/>
         </linearGradient>
       </defs>
       <rect width="${COVER_W}" height="${COVER_H}" fill="url(#s)"/>
     </svg>`,
  );
  // Sized to about two thirds of the width and sat in the lower band.
  const markW = Math.round(COVER_W * 0.68);
  const mark = await sharp(repo('public/wordmark.svg'), { density: 300 })
    .resize(markW, Math.round(markW / 3))
    // A transparent skirt, because "south" sits the lockup flush against the bottom edge.
    .extend({ bottom: 26, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  // Both layers in ONE composite call, scrim first. Calling .composite() twice does not stack the
  // layers — the second call replaces the first, and the scrim disappears with no error at all.
  pipeline = pipeline.composite([
    { input: scrim, gravity: 'center' },
    { input: mark, gravity: 'south' },
  ]);
}

await pipeline.png().toFile(OUT);

const kept = Math.round((cropH / height) * 100);
console.log(`make-cover: ${OUT} written from ${source}.`);
console.log(`make-cover: took a ${cropW}x${cropH} band starting ${top}px down, keeping ${kept}% of the height.`);
if (kept < 70) {
  console.log('make-cover: that is a lot to lose. Pass --offset-y to choose which band survives, or');
  console.log('            re-render the art at 63:50 so nothing has to be cut.');
}
