// node grid.mjs <sheet.png> <left> <top> <w> <h> <zoom> <out.jpg> [step]  a crop with a px ruler in the sheet's own numbers
import sharp from 'sharp'
const [,, ref, l, t, w, h, z, out, st = 10] = process.argv, [L, T, W, H, Z, D] = [l, t, w, h, z, st].map(Number); let g = ''
for (let x = Math.ceil(L / D) * D; x < L + W; x += D) { const X = (x - L) * Z, b = x % (5 * D) === 0; g += `<line x1="${X}" y1="0" x2="${X}" y2="${H * Z}" stroke="${b ? '#ff3' : '#fff'}" stroke-opacity="${b ? .55 : .22}"/>`; if (x % (2 * D) === 0) g += `<text x="${X + 2}" y="11" font-size="11" fill="#ff3">${x}</text>` }
for (let y = Math.ceil(T / D) * D; y < T + H; y += D) { const Y = (y - T) * Z, b = y % (5 * D) === 0; g += `<line y1="${Y}" x1="0" y2="${Y}" x2="${W * Z}" stroke="${b ? '#ff3' : '#fff'}" stroke-opacity="${b ? .55 : .22}"/>`; g += `<text x="1" y="${Y - 1}" font-size="11" fill="#ff3">${y}</text>` }
await sharp(ref).removeAlpha().extract({ left: L, top: T, width: W, height: H }).resize(Math.round(W * Z), Math.round(H * Z), { kernel: 'cubic' }).composite([{ input: Buffer.from(`<svg width="${Math.round(W * Z)}" height="${Math.round(H * Z)}">${g}</svg>`) }]).jpeg({ quality: 88 }).toFile(out)
