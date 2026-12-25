// node rows.mjs <sheet.png> <panel 0-5> y0 y1 step [gap] : figure runs per row, in the sheet's own px
import sharp from 'sharp'
const [,, f, P, y0, y1, st, gp] = process.argv, R = 512, p = +P, L = (p % 3) * R, T = (p / 3 | 0) * R, G = +(gp ?? 2)
const a = await sharp(f).removeAlpha().extract({ left: L, top: T, width: R, height: R }).raw().toBuffer()
for (let Y = +y0; Y <= +y1; Y += +st) { const y = Y - T, l = [0,0,0], r = [0,0,0]; for (let x = 0; x < 24; x++) for (let k = 0; k < 3; k++) { l[k] += a[(y*R+x+4)*3+k] / 24; r[k] += a[(y*R+R-1-x-4)*3+k] / 24 }
  const on = x => { let d = 0; for (let k = 0; k < 3; k++) d = Math.max(d, Math.abs(a[(y*R+x)*3+k] - l[k] - (r[k] - l[k]) * x / R)); return d > 13 }, runs = []; let s = -1, e = -9
  for (let x = 20; x < R - 20; x++) if (on(x)) { if (s < 0 || x - e > G) { if (s >= 0 && e - s > 1) runs.push([s, e]); s = x } e = x }
  if (s >= 0 && e - s > 1) runs.push([s, e]); console.log(Y, runs.map(([u, v]) => `${u + L}-${v + L}`).join('  ')) }
