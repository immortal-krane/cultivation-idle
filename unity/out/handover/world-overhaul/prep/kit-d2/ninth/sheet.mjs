// Before (left) and after (right), 5 m above 40 m, for the trees named.   node sheet.mjs <folder of pictures> <out.jpg> a,b
import sharp from 'sharp'
const [dir, out, names] = process.argv.slice(2), W = 760, H = 475, put = []
let y = 0
for (const n of names.split(',')) for (const q of ['5m', '40m']) {
  for (const [i, t] of ['before', 'after'].entries()) put.push({ input: await sharp(`${dir}/${n}-${q}-${t}.png`).resize(W, H).toBuffer(), left: i * (W + 6), top: y })
  y += H + 6
}
await sharp({ create: { width: W * 2 + 6, height: y, channels: 3, background: '#111' } }).composite(put).jpeg({ quality: 86 }).toFile(out)
