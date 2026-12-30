// node edges.mjs <sheet> <panel 0-5> [step]   per row: left and right edge of the whole figure (px of the sheet), runs of figure pixels
import sharp from 'sharp'; const [,, f, p, st = '8'] = process.argv, R = 512, i = +p, ox = (i % 3) * R, oy = (i / 3 | 0) * R, a = await sharp(f).removeAlpha().extract({ left: ox, top: oy, width: R, height: R }).raw().toBuffer(), o = []
for (let y = 8; y < 494; y += +st) { const l = [0,0,0], r = [0,0,0]; for (let x = 0; x < 24; x++) for (let k = 0; k < 3; k++) { l[k] += a[(y*R+x+4)*3+k] / 24; r[k] += a[(y*R+R-1-x-4)*3+k] / 24 }
 const m = []; for (let x = 0; x < R; x++) { let d = 0; for (let k = 0; k < 3; k++) d = Math.max(d, Math.abs(a[(y*R+x)*3+k] - l[k] - (r[k] - l[k]) * x / R)); m.push(d > 11) }
 const runs = []; let s = -1, gap = 0; for (let x = 0; x < R; x++) { if (m[x]) { if (s < 0) s = x; gap = 0 } else if (s >= 0 && ++gap > 3) { if (x - gap - s > 2) runs.push([s + ox, x - gap + ox]); s = -1; gap = 0 } }
 if (runs.length) o.push(`${y + oy}: ` + runs.map(q => q.join('-')).join(' ')) }
console.log(o.join('\n'))
