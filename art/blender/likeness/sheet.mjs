// node sheet.mjs <sheet.png> <render prefix> <out prefix> [over]   ->  <out>_sheet.jpg (3x2), <out>_side.jpg (reference beside render), <out>_over.jpg (half and half overlay)
import sharp from 'sharp'; import fs from 'fs'
const [,, ref, pre, out] = process.argv; const N = ['front','front34','right','back','rear34','left']; const R = 512
const ren = await Promise.all(N.map(n => fs.existsSync(`${pre}_${n}.png`) ? sharp(`${pre}_${n}.png`).resize(R, R).flatten({ background: '#999' }).png().toBuffer() : sharp({ create: { width: R, height: R, channels: 3, background: '#444' } }).png().toBuffer()))
const org = await Promise.all(N.map((n, i) => sharp(ref).extract({ left: (i % 3) * R, top: (i / 3 | 0) * R, width: R, height: R }).png().toBuffer()))
const lay = (w, h, items) => sharp({ create: { width: w, height: h, channels: 3, background: '#999' } }).composite(items)
await lay(R * 3, R * 2, ren.map((b, i) => ({ input: b, left: (i % 3) * R, top: (i / 3 | 0) * R }))).jpeg({ quality: 92 }).toFile(out + '_sheet.jpg')
const cut = b => sharp(b).extract({ left: 96, top: 0, width: 320, height: R }).toBuffer()
const rc = await Promise.all(ren.map(cut)), oc = await Promise.all(org.map(cut))
await lay(1920, R * 2, rc.flatMap((b, i) => [{ input: oc[i], left: (i % 3) * 640, top: (i / 3 | 0) * R }, { input: b, left: (i % 3) * 640 + 320, top: (i / 3 | 0) * R }])).jpeg({ quality: 92 }).toFile(out + '_side.jpg')
const half = await Promise.all(ren.map(b => sharp(b).ensureAlpha(0.5).toBuffer()))
await lay(R * 3, R * 2, org.flatMap((b, i) => [{ input: b, left: (i % 3) * R, top: (i / 3 | 0) * R }, { input: half[i], left: (i % 3) * R, top: (i / 3 | 0) * R }])).jpeg({ quality: 92 }).toFile(out + '_over.jpg')
