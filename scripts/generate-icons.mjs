// Rasterizes public/icon.svg into the PNG icons the web app manifest and iOS need.
// Run with: npm run icons
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const BG = '#0e1113';
const pub = (file) => fileURLToPath(new URL(`../public/${file}`, import.meta.url));
const svg = await readFile(pub('icon.svg'));

await sharp(svg, { density: 384 }).resize(192, 192).png().toFile(pub('pwa-192x192.png'));
await sharp(svg, { density: 384 }).resize(512, 512).png().toFile(pub('pwa-512x512.png'));
await sharp(svg, { density: 384 }).resize(180, 180).flatten({ background: BG }).png().toFile(pub('apple-touch-icon.png'));

// Maskable icons need the artwork inside the central 80% safe zone.
const inner = await sharp(svg, { density: 384 }).resize(384, 384).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: BG } })
  .composite([{ input: inner, gravity: 'center' }])
  .png()
  .toFile(pub('maskable-512x512.png'));

// The title lockup, rasterised for anywhere that cannot take an SVG: the itch.io page, a social
// card, or as the overlay layer on top of whatever cover art you end up with.
// Note the type is drawn with an installed system serif, so render this on the machine whose
// fonts you want baked in. The PNGs are what you hand out; the SVG stays the master.
const wordmark = await readFile(pub('wordmark.svg'));
const shot = (file) => fileURLToPath(new URL(`../screenshots/${file}`, import.meta.url));
await mkdir(fileURLToPath(new URL('../screenshots/', import.meta.url)), { recursive: true });

// Transparent, for laying over art.
await sharp(wordmark, { density: 300 }).resize(1800, 600).png().toFile(shot('wordmark-1800x600.png'));
// On the game's own ink, for anywhere that needs a solid background.
await sharp(wordmark, { density: 300 })
  .resize(1800, 600)
  .flatten({ background: BG })
  .png()
  .toFile(shot('wordmark-1800x600-ink.png'));

console.log('Icons written to public/, wordmark PNGs written to screenshots/');
