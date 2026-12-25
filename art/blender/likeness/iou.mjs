// node iou.mjs <sheet.png> <transparent render prefix> <out.jpg> : silhouette overlap per view, floor shadow left out
import sharp from 'sharp'
import { existsSync } from 'fs'
const [,, ref, pre, out] = process.argv, N = ['front','front34','right','back','rear34','left'], R = 512, tiles = []
const high = ref.includes('-high'), mid = ref.includes('-mid') || high, AL = mid ? 45 : 127; const sole = high ? (ref.includes('female') ? [491, 490] : [490, 490]) : mid ? (ref.includes('female') ? [491, 484] : [489, 489]) : ref.includes('early') ? [490, 490] : ref.includes('female') ? [492, 1001 - 512] : [495, 1003 - 512]; let sum = 0
for (let i = 0; i < 6; i++) {
  if (!existsSync(`${pre}_${N[i]}.png`)) continue      // a single view may be scored on its own
  const a = await sharp(ref).removeAlpha().extract({ left: (i % 3) * R, top: (i / 3 | 0) * R, width: R, height: R }).raw().toBuffer()
  const b = await sharp(`${pre}_${N[i]}.png`).resize(R, R).ensureAlpha().raw().toBuffer(), so = sole[i / 3 | 0]
  // background: a plane fitted along each row from the outer columns
  const m = new Uint8Array(R * R)
  for (let y = 0; y < R; y++) { const l = [0,0,0], r = [0,0,0]; for (let x = 0; x < 24; x++) for (let k = 0; k < 3; k++) { l[k] += a[(y*R+x+4)*3+k] / 24; r[k] += a[(y*R+R-1-x-4)*3+k] / 24 }
    for (let x = 0; x < R; x++) { let d = 0, lum = 0; for (let k = 0; k < 3; k++) { const g = l[k] + (r[k] - l[k]) * x / R, e = a[(y*R+x)*3+k] - g; d = Math.max(d, Math.abs(e)); lum += e / 3 } const floor = y > so - 14; const c = [0,1,2].map(k => a[(y*R+x)*3+k]); m[y*R+x] = y > so + 1 ? 0 : floor ? ((c[0] - c[2] > 26 && Math.abs(lum) > 14) || lum < -88 ? 1 : 0) : d > (ref.includes('female-02') ? 19 : 12) ? 1 : 0 } }
  for (const [v, r] of [[1, 3], [0, 3]]) { const c = m.slice(); for (let y = r; y < R - r; y++) for (let x = r; x < R - r; x++) if (c[y*R+x] === v) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (j*j + k*k <= r*r + 1) m[(y+j)*R+x+k] = v }
  // keep the largest blob, then fill what the background cannot reach
  const lab = new Int32Array(R * R).fill(-1); let best = [0, -1], id = 0
  for (let s = 0; s < R * R; s++) if (m[s] && lab[s] < 0) { const q = [s]; lab[s] = id; let n = 0; while (q.length) { const p = q.pop(); n++; const x = p % R; for (const t of [x ? p - 1 : -1, x < R-1 ? p + 1 : -1, p - R, p + R]) if (t >= 0 && t < R*R && m[t] && lab[t] < 0) { lab[t] = id; q.push(t) } } if (n > best[0]) best = [n, id]; id++ }
  const bg = new Uint8Array(R * R), q = [0]; bg[0] = 1; while (q.length) { const p = q.pop(), x = p % R; for (const t of [x ? p - 1 : -1, x < R-1 ? p + 1 : -1, p - R, p + R]) if (t >= 0 && t < R*R && !bg[t] && lab[t] !== best[1]) { bg[t] = 1; q.push(t) } }
  // gaps (between legs) that the fill closed: open them again where the sheet clearly shows background
  const A_ = new Uint8Array(R * R); for (let p = 0; p < R * R; p++) A_[p] = (lab[p] === best[1] || (!bg[p] && m[p])) && p / R < so - 13 ? 1 : 0
  const score = (dx, dy) => { let I = 0, U = 0; for (let y = 4; y < so - 13; y++) for (let x = 20; x < R - 20; x++) { const A = A_[y*R+x], B = b[((y-dy)*R+x-dx)*4+3] > AL; if (A && B) I++; if (A || B) U++ } return I / U }
  let bs = [0, 0, 0]; for (let dy = -3; dy <= 3; dy++) for (let dx = -16; dx <= 16; dx++) { const s = score(dx, dy); if (s > bs[0]) bs = [s, dx, dy] }
  let I = 0, U = 0; const o = Buffer.alloc(R * R * 3), rows = {}
  for (let p = 0; p < R * R; p++) { const A = A_[p], B = b[p*4+3] > AL && p / R < so - 13; if (A && B) I++; if (A || B) U++; const y = Math.floor(p / R / 64); rows[y] ??= [0, 0]; if (A && !B) rows[y][0]++; if (B && !A) rows[y][1]++; o.set(A && B ? [70,70,70] : A ? [230,70,50] : B ? [50,120,230] : [215,210,205], p * 3) }
  sum += I / U; console.log(N[i].padEnd(8), (I / U * 100).toFixed(1) + '%', 'best shift', bs[1] + ',' + bs[2], '->', (bs[0] * 100).toFixed(1) + '%', 'missing|extra:', Object.values(rows).map(r => r.join('|')).join('  ')); tiles.push({ input: o, raw: { width: R, height: R, channels: 3 }, left: (i % 3) * R, top: (i / 3 | 0) * R })
}
console.log('mean', (sum / 6 * 100).toFixed(1) + '%'); await sharp({ create: { width: R * 3, height: R * 2, channels: 3, background: '#fff' } }).composite(tiles).jpeg({ quality: 90 }).toFile(out)
