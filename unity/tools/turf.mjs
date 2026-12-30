// The grass trial round Cloudrest: makes its two pictures from the bought photo, by hand, once:
//
//   node unity/tools/turf.mjs          writes Assets/World/Bought/turf.png and turfNormal.png
//   node unity/tools/turf.mjs --try <folder outside the repo>   writes them there instead, to look at
//
// The photo's licence bans sharing the files or anything made from them, and this repo is public. So it writes nothing into the repo until git
// itself says that the folder is ignored, that the rule is committed, and that nothing in it is tracked.
//
// turf.png is light and dark only (0.5: no change), without the photo's own colour and without its blotches, which are what repeat.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const from = join(root, 'unity/out/poliigon/FlatGrass/Poliigon_GrassPatchyGround_4585_')
const bought = 'unity/AscendantDaoSteam/Assets/World/Bought'
const stop = (why) => { console.error('STOPPED, nothing written: ' + why); process.exit(1) }

const trying = process.argv.indexOf('--try')
let to = join(root, bought)
if (trying > 0) {
  if (!process.argv[trying + 1]) stop('--try needs a folder')
  to = resolve(process.argv[trying + 1])
  const inside = relative(root, to)
  if (!isAbsolute(inside) && !inside.startsWith('..')) stop('--try is for a folder outside the repo')
} else {
  for (const f of [bought + '/turf.png', bought + '/turf.png.meta', bought + '/turfNormal.png', bought + '/turfNormal.png.meta', bought + '.meta'])
    if (spawnSync('git', ['check-ignore', '-q', '--no-index', f], { cwd: root }).status !== 0) stop('git does not ignore ' + f + ' (unity/.gitignore)')
  if (execFileSync('git', ['ls-files', '--', bought, bought + '.meta'], { cwd: root, encoding: 'utf8' }).trim()) stop('git tracks something in ' + bought)
  if (!spawnSync('git', ['show', 'HEAD:unity/.gitignore'], { cwd: root, encoding: 'utf8' }).stdout.includes('AscendantDaoSteam/Assets/World/Bought/')) stop('the ignore rule is not committed yet: commit unity/.gitignore first')
}
for (const f of ['BaseColor.jpg', 'Normal.jpg']) if (!existsSync(from + f)) stop('no ' + from + f + ' (only the main PC has the photo)')

const read = async (f) => { const { data, info } = await sharp(from + f).removeAlpha().raw().toBuffer({ resolveWithObject: true }); if (info.width !== info.height || info.channels !== 3) stop(f + ' is not a square colour picture'); return { data, n: info.width } }

/** A soft blur that runs on over the edges, as the picture does on the ground. */
function blur(src, n, wide) {
  const r = Math.ceil(wide * 3), k = []; let sum = 0
  for (let i = -r; i <= r; i++) { const w = Math.exp(-(i * i) / (2 * wide * wide)); k.push(w); sum += w }
  const pass = (a, sx, sy) => {
    const out = new Float32Array(n * n)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let t = 0; for (let i = -r; i <= r; i++) t += a[(((y + i * sy) % n + n) % n) * n + ((x + i * sx) % n + n) % n] * k[i + r]; out[y * n + x] = t / sum }
    return out
  }
  return pass(pass(src, 1, 0), 0, 1)
}
const spread = (a) => { const s = Float32Array.from(a).sort(); return [s[Math.floor(s.length * 0.01)], s[Math.floor(s.length * 0.99)]] }
const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length

const colour = await read('BaseColor.jpg'), n = colour.n, light = new Float32Array(n * n)
const linear = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
for (let i = 0; i < n * n; i++) light[i] = 0.2126 * linear(colour.data[i * 3]) + 0.7152 * linear(colour.data[i * 3 + 1]) + 0.0722 * linear(colour.data[i * 3 + 2])
const px = n / 1024, broad = blur(light, n, 24 * px), grain = blur(light.map((v, i) => v / Math.max(broad[i], 1e-4)), n, 1.5 * px)
const level = mean(grain), turf = Buffer.alloc(n * n); let cut = 0
for (let i = 0; i < n * n; i++) { const v = grain[i] / level * 0.5; if (v > 1) cut++; turf[i] = Math.round(Math.min(1, v) * 255) }

const photo = await read('Normal.jpg'); if (photo.n !== n) stop('the two pictures are not the same size')
const nx = new Float32Array(n * n), ny = new Float32Array(n * n)
for (let i = 0; i < n * n; i++) { nx[i] = photo.data[i * 3] / 127.5 - 1; ny[i] = photo.data[i * 3 + 1] / 127.5 - 1 }
const ax = blur(nx, n, 1.5 * px), ay = blur(ny, n, 1.5 * px), mx = mean(ax), my = mean(ay)
// Which way green points: on a real surface the change of x going up is the change of y going right. Unity wants green up.
let same = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) same += (ax[((y + n - 1) % n) * n + x] - ax[((y + 1) % n) * n + x]) * (ay[y * n + (x + 1) % n] - ay[y * n + (x + n - 1) % n])
const up = same >= 0 ? 1 : -1, bump = Buffer.alloc(n * n * 3)
for (let i = 0; i < n * n; i++) { const x = ax[i] - mx, y = (ay[i] - my) * up, z = Math.sqrt(Math.max(0.05, 1 - x * x - y * y)), l = Math.hypot(x, y, z); bump[i * 3] = Math.round((x / l * 0.5 + 0.5) * 255); bump[i * 3 + 1] = Math.round((y / l * 0.5 + 0.5) * 255); bump[i * 3 + 2] = Math.round((z / l * 0.5 + 0.5) * 255) }

mkdirSync(to, { recursive: true })
await sharp(turf, { raw: { width: n, height: n, channels: 1 } }).toColourspace('b-w').png().toFile(join(to, 'turf.png'))
await sharp(bump, { raw: { width: n, height: n, channels: 3 } }).png().toFile(join(to, 'turfNormal.png'))
const [low, high] = spread(turf.map ? Float32Array.from(turf, (v) => v / 127.5) : [])
console.log(`${n} px, into ${to}\nturf: average ${(mean(Float32Array.from(turf)) / 127.5).toFixed(3)} (1 changes nothing), 98 of 100 points from ${low.toFixed(2)} to ${high.toFixed(2)}; at half strength ${(1 + (low - 1) / 2).toFixed(2)} to ${(1 + (high - 1) / 2).toFixed(2)}; ${cut} points cut off\nnormal: green ${up > 0 ? 'was up already' : 'was down and is turned over'}`)
