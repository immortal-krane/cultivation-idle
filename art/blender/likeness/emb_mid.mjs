// node emb_mid.mjs <stages folder>: cuts the drawn embroidery out of the Mid sheets, six dots to a px, green ground 0, silver thread 1; also prints where each cut-out begins
import sharp from 'sharp'
export const R = { male: { front: [186, 232, 156, 186], back: [196, 810, 140, 116], sleeve: [1240, 132, 52, 70], bracer: [1252, 186, 46, 48] }, female: { front: [212, 262, 138, 154], back: [226, 836, 110, 72], sleeve: [1224, 142, 50, 70], bracer: [1238, 192, 40, 44] } }
for (const s of ['male', 'female']) for (const [n, [x, y, w, h]] of Object.entries(R[s])) {
  const { data, info } = await sharp(`${process.argv[2]}/${s}-03-mid.png`).removeAlpha().extract({ left: x, top: y, width: w, height: h }).resize(w * 6, h * 6, { kernel: 'cubic' }).raw().toBuffer({ resolveWithObject: true }), o = Buffer.alloc(info.width * info.height), lo = s === 'male' ? 78 : 84, hi = s === 'male' ? 178 : 184
  for (let i = 0; i < o.length; i++) o[i] = Math.max(0, Math.min(255, (.36 * data[i * 3] + .34 * data[i * 3 + 1] + .30 * data[i * 3 + 2] - lo) / (hi - lo) * 255))
  await sharp(o, { raw: { width: info.width, height: info.height, channels: 1 } }).png().toFile(`emb/${s}_mid_${n}.png`) }
