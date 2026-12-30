// node stack.mjs out.jpg width in... : pictures one above the other
import sharp from 'sharp'
const [,, out, w, ...f] = process.argv; let y = 0; const L = []
for (const i of f) { const b = await sharp(i).resize({ width: +w }).toBuffer(), h = (await sharp(b).metadata()).height; L.push({ input: b, left: 0, top: y }); y += h }
await sharp({ create: { width: +w, height: y, channels: 3, background: '#000' } }).composite(L).jpeg({ quality: 88 }).toFile(out)
