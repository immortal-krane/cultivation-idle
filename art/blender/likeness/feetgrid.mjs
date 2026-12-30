// node feetgrid.mjs <sex> <S> : my feet cut out at the same px as the sheet crops
import sharp from 'sharp'
const [,, sex, S] = process.argv, m = sex === 'male', ax = m ? 257 : 255, px = m ? 1246 : 1246, so = m ? 495 : 492
for (const [n, c, x0, y0, w, h, o] of [['feet', ax, m ? 265 : 262, m ? 455 : 452, 75, 45, 'a'], ['foot', m ? 1262 : 1256, m ? 1220 : 1217, m ? 455 : 452, 80, 45, 'b']]) {
  const f = `${S}/dn_${sex}_${n}.png`, r = (await sharp(f).metadata()).width, k = r / 130, X = (x0 - (c - 65)) * k, Y = (y0 - (440 - 65)) * k; let W = w * k, H = h * k, l = Math.max(0, Math.round(X)); W = Math.min(W, r - l)
  let g = ''; for (let a = Math.ceil(x0 / 5) * 5; a < x0 + w; a += 5) g += `<path d="M${(a - x0) * 12} 0V${h * 12}" stroke="#0ff" stroke-opacity=".45"/><text x="${(a - x0) * 12 + 2}" y="11" font-size="11" fill="#ff0">${a}</text>`; for (let b = Math.ceil(y0 / 5) * 5; b < y0 + h; b += 5) g += `<path d="M0 ${(b - y0) * 12}H${w * 12}" stroke="#0ff" stroke-opacity=".45"/><text x="2" y="${(b - y0) * 12 - 2}" font-size="11" fill="#ff0">${b}</text>`
  await sharp(f).extract({ left: l, top: Math.round(Y), width: Math.round(W), height: Math.round(Math.min(H, r - Y)) }).resize(Math.round(W / k * 12), Math.round(Math.min(H, r - Y) / k * 12)).extend({ top: 0, bottom: 540 - Math.round(Math.min(H, r - Y) / k * 12), left: 0, right: Math.max(0, w * 12 - Math.round(W / k * 12)), background: '#444' }).composite([{ input: Buffer.from(`<svg width="${w * 12}" height="540">${g}</svg>`) }]).png().toFile(`${S}/t/my_${sex}_${o}.png`)
}
