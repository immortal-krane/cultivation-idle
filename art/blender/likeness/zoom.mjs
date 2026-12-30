// node zoom.mjs out.jpg scale img,x,y,w,h ... : crops side by side, with a ruler every 10 px
import sharp from 'sharp'
const [,, out, k, ...L] = process.argv; let X = 0, H = 0; const C = []
for (const l of L) { const [f, ...n] = l.split(','), [x, y, w, h] = n.map(Number), K = +k; const b = await sharp(f).extract({ left: x, top: y, width: w, height: h }).resize(w * K, h * K, { kernel: 'cubic' }).toBuffer(); let g = ''
  for (let i = Math.ceil(x / 10) * 10; i < x + w; i += 10) g += `<line x1="${(i - x) * K}" y1="0" x2="${(i - x) * K}" y2="${h * K}" stroke="#fff" stroke-opacity=".22"/><text x="${(i - x) * K + 2}" y="11" font-size="12" fill="#ff0">${i}</text>`
  for (let i = Math.ceil(y / 10) * 10; i < y + h; i += 10) g += `<line x1="0" y1="${(i - y) * K}" x2="${w * K}" y2="${(i - y) * K}" stroke="#fff" stroke-opacity=".22"/><text x="1" y="${(i - y) * K - 2}" font-size="12" fill="#0ff">${i}</text>`
  C.push({ input: b, left: X, top: 0 }, { input: Buffer.from(`<svg width="${w * K}" height="${h * K}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`), left: X, top: 0 }); X += w * K + 6; H = Math.max(H, h * K) }
await sharp({ create: { width: X, height: H, channels: 3, background: '#000' } }).composite(C).jpeg({ quality: 90 }).toFile(out)
