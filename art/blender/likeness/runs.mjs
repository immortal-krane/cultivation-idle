// node runs.mjs <sheet.png> [step]  outline of each panel, row by row: the filled runs left-right in the panel's own px
import sharp from 'sharp'
const [,, ref, st = 6] = process.argv, R = 512, N = ['front', 'front34', 'right', 'back', 'rear34', 'left']
for (let i of [0, 2, 3, 5]) {
  const a = await sharp(ref).removeAlpha().extract({ left: (i % 3) * R, top: (i / 3 | 0) * R, width: R, height: R }).raw().toBuffer(), out = []
  for (let y = 12; y < 500; y += +st) { const l = [0,0,0], r = [0,0,0]; for (let x = 4; x < 28; x++) for (let k = 0; k < 3; k++) { l[k] += a[(y*R+x)*3+k]/24; r[k] += a[(y*R+R-1-x)*3+k]/24 }
    const m = []; for (let x = 0; x < R; x++) { let d = 0; for (let k = 0; k < 3; k++) d = Math.max(d, Math.abs(a[(y*R+x)*3+k] - (l[k] + (r[k]-l[k])*x/R))); m.push(d > 14 ? 1 : 0) }
    const q = []; let s = -1, gap = 0; for (let x = 0; x < R; x++) { if (m[x]) { if (s < 0) s = x; gap = 0; var e = x } else if (s >= 0 && ++gap > 3) { if (e - s > 3) q.push(s + '-' + e); s = -1 } } if (q.length) out.push(y + ':' + q.join(',')) }
  console.log(N[i], out.join(' | '))
}
