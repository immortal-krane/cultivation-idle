// Does a building keep its colours far off? Reads the built models: the mean colour of roof and walls at each distance, by area, as the sheet or the
// material's name gives it. No Blender, nothing is written.
//   node far-colours.mjs [<kit folder>] [--all] [--least 40]
// Only what one sees counts: the house is looked at from straight above and from its four sides, the foremost surface at each of 72 x 72 points. Roof: what looks up
// in the view from above, over 40 % of the height; walls: what stands upright in the four others. The distance between two colours is CIE76 (about 10: seen side by
// side; 25: another colour).
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2), K = args.find(a => fs.existsSync(path.join(a, 'kit.json'))) ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../../../art/models/steam/kit')
const LEAST = +(args[args.indexOf('--least') + 1] || 0) || 18, ALL = args.includes('--all')
const kit = JSON.parse(fs.readFileSync(path.join(K, 'kit.json'), 'utf8'))
const PLAIN = { plaster: 'e6dfcd', darkTimber: '6f4827', redLacquer: '9c3027', roofTiles: '48525e', stoneFoundation: '8d8b84', doorsShutters: '7a4e2c', canopyFabric: 'd8cdb2' }

function png(file) {
  const b = fs.readFileSync(file), d = []
  let i = 8, w, h, depth, type
  while (i < b.length) {
    const n = b.readUInt32BE(i), k = b.toString('latin1', i + 4, i + 8)
    if (k === 'IHDR') { w = b.readUInt32BE(i + 8); h = b.readUInt32BE(i + 12); depth = b[i + 16]; type = b[i + 17] } else if (k === 'IDAT') d.push(b.subarray(i + 8, i + 8 + n))
    i += 12 + n
  }
  const c = { 0: 1, 2: 3, 6: 4 }[type], step = depth / 8, B = c * step, L = w * B, r = zlib.inflateSync(Buffer.concat(d)), o = Buffer.alloc(L * h)
  for (let y = 0; y < h; y++) {
    const t = r[y * (L + 1)], q = y * (L + 1) + 1, z = y * L
    for (let x = 0; x < L; x++) {
      const a = x >= B ? o[z + x - B] : 0, u = y ? o[z - L + x] : 0, e = x >= B && y ? o[z - L + x - B] : 0
      let p = 0
      if (t === 1) p = a; else if (t === 2) p = u; else if (t === 3) p = (a + u) >> 1
      else if (t === 4) { const s = a + u - e, A = Math.abs(s - a), U = Math.abs(s - u), E = Math.abs(s - e); p = A <= U && A <= E ? a : U <= E ? u : e }
      o[z + x] = r[q + x] + p
    }
  }
  return (u, v) => { const x = Math.min(w - 1, Math.floor((u - Math.floor(u)) * w)), y = Math.min(h - 1, Math.floor((v - Math.floor(v)) * h)), i = y * L + x * B; return [o[i], o[i + (c > 1 ? step : 0)], o[i + (c > 1 ? 2 * step : 0)]] }
}
const sheets = {}
const sheet = n => (sheets[n] ??= png(path.join(K, n + '.png')))
const hexed = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
const lin = c => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const unlin = c => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
function lab(c) {
  const [r, g, b] = c.map(lin), f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
const apart = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]))
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')

function read(name, own) {
  const b = fs.readFileSync(path.join(K, name + '.glb')), n = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n), out = {}
  const acc = i => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], at = (v.byteOffset || 0) + (a.byteOffset || 0), w = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type]
    const [size, get] = { 5126: [4, 'readFloatLE'], 5125: [4, 'readUInt32LE'], 5123: [2, 'readUInt16LE'], 5121: [1, 'readUInt8'] }[a.componentType], step = v.byteStride || w * size
    return (k, c) => bin[get](at + k * step + c * size)
  }
  for (const d of g.nodes) {
    const lod = /_LOD(\d)$/.exec(d.name ?? '')
    if (!lod || d.mesh === undefined) continue
    const parts = g.meshes[d.mesh].primitives.map(p => ({ mat: g.materials[p.material]?.name ?? '', P: acc(p.attributes.POSITION), U: p.attributes.TEXCOORD_0 === undefined ? null : acc(p.attributes.TEXCOORD_0), I: p.indices === undefined ? null : acc(p.indices), n: g.accessors[p.indices ?? p.attributes.POSITION].count, lo: g.accessors[p.attributes.POSITION].min[1], hi: g.accessors[p.attributes.POSITION].max[1] }))
    const lo = Math.max(0, Math.min(...parts.map(p => p.lo))), hi = Math.max(...parts.map(p => p.hi)), R = 72
    const all = []
    for (const p of parts) {
      const m = p.mat.replace(/\.\d+$/, ''), h = /_([0-9a-f]{6})(?:_|$)/.exec(m), base = m.startsWith('mm_') ? m.slice(3).split('_')[0] : ''
      const fixed = m.startsWith('steamKit') ? null : h ? hexed(h[1]) : PLAIN[base] ? hexed(PLAIN[base]) : undefined
      if (fixed === undefined || (fixed === null && !p.U)) continue // glows and the like
      const tex = fixed ? null : sheet(own)
      for (let i = 0; i + 2 < p.n; i += 3) {
        const k = [0, 1, 2].map(j => (p.I ? p.I(i + j, 0) : i + j)), q = k.map(j => [p.P(j, 0), p.P(j, 1), p.P(j, 2)])
        const u = q[1].map((v, j) => v - q[0][j]), w = q[2].map((v, j) => v - q[0][j]), N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], len = Math.hypot(...N)
        if (len < 1e-9) continue
        const up = N[1] / len
        let c = fixed
        if (tex) { const U = k.map(j => [p.U(j, 0), p.U(j, 1)]), s = [[1 / 3, 1 / 3], [0.6, 0.2], [0.2, 0.6], [0.2, 0.2]].map(([a, b]) => tex(...[0, 1].map(t => U[0][t] * (1 - a - b) + U[1][t] * a + U[2][t] * b))); c = [0, 1, 2].map(t => unlin(s.reduce((a, v) => a + lin(v[t]), 0) / 4)) }
        all.push({ q, up, c })
      }
    }
    const least = [0, 1, 2].map(k => all.reduce((m, t) => Math.min(m, t.q[0][k], t.q[1][k], t.q[2][k]), 9e9)), most = [0, 1, 2].map(k => all.reduce((m, t) => Math.max(m, t.q[0][k], t.q[1][k], t.q[2][k]), -9e9))
    const sum = { roof: [0, 0, 0, 0], wall: [0, 0, 0, 0] }
    for (const [a, b, z, s] of [[0, 2, 1, 1], [0, 1, 2, 1], [0, 1, 2, -1], [2, 1, 0, 1], [2, 1, 0, -1]]) {
      const near = new Float64Array(R * R).fill(-9e9), who = new Array(R * R), wa = most[a] - least[a] || 1, wb = most[b] - least[b] || 1
      for (const t of all) {
        const p = t.q.map(v => [(v[a] - least[a]) / wa * R, (v[b] - least[b]) / wb * R, v[z] * s]), den = (p[1][1] - p[2][1]) * (p[0][0] - p[2][0]) + (p[2][0] - p[1][0]) * (p[0][1] - p[2][1])
        if (Math.abs(den) < 1e-9) continue
        const [x0, x1, y0, y1] = [Math.min(p[0][0], p[1][0], p[2][0]), Math.max(p[0][0], p[1][0], p[2][0]), Math.min(p[0][1], p[1][1], p[2][1]), Math.max(p[0][1], p[1][1], p[2][1])]
        for (let y = Math.max(0, Math.ceil(y0 - 0.5)); y < R && y + 0.5 <= y1; y++) for (let x = Math.max(0, Math.ceil(x0 - 0.5)); x < R && x + 0.5 <= x1; x++) {
          const u = ((p[1][1] - p[2][1]) * (x + 0.5 - p[2][0]) + (p[2][0] - p[1][0]) * (y + 0.5 - p[2][1])) / den, v = ((p[2][1] - p[0][1]) * (x + 0.5 - p[2][0]) + (p[0][0] - p[2][0]) * (y + 0.5 - p[2][1])) / den
          if (u < 0 || v < 0 || u + v > 1) continue
          const d = u * p[0][2] + v * p[1][2] + (1 - u - v) * p[2][2]
          if (d > near[y * R + x]) { near[y * R + x] = d; who[y * R + x] = t }
        }
      }
      const cell = wa * wb / R / R
      who.forEach((t, i) => {
        const w = z === 1 ? (t && near[i] > lo + 0.4 * (hi - lo) ? 'roof' : null) : t && Math.abs(t.up) < 0.2 ? 'wall' : null
        if (w) { for (let k = 0; k < 3; k++) sum[w][k] += lin(t.c[k]) * cell; sum[w][3] += cell }
      })
    }
    out[+lod[1]] = Object.fromEntries(Object.entries(sum).map(([w, s]) => [w, s[3] > 1 ? { c: s.slice(0, 3).map(v => unlin(v / s[3])), area: s[3] } : null]))
  }
  return out
}

const found = []
let looked = 0
for (const v of kit.variants) {
  const lods = Object.keys(v.triangles ?? {})
  if (lods.length < 2 || !fs.existsSync(path.join(K, v.name + '.glb')) || Math.min(v.w ?? 0, v.d ?? 0) < 2.5) continue
  looked++
  const r = read(v.name, v.sheet ?? 'steamKitAtlas'), row = { name: v.name, kit: v.kit, most: 0, says: [] }
  for (const w of ['roof', 'wall']) for (const l of [1, 2]) {
    const a = r[0]?.[w], b = r[l]?.[w]
    if (!a || !b || a.area < 6 || b.area < 6) continue
    const d = apart(a.c, b.c)
    row.most = Math.max(row.most, d)
    if (d >= LEAST) row.says.push(`${w} ${hex(a.c)} -> LOD${l} ${hex(b.c)} (${d.toFixed(0)})`)
  }
  if (row.says.length || ALL) found.push(row)
}
found.sort((a, b) => b.most - a.most)
console.log(`${looked} models looked at, ${found.length} change by ${LEAST} or more`)
for (const f of found) console.log(f.most.toFixed(0).padStart(4), f.kit.padEnd(6), f.name.padEnd(30), f.says.join('; '))
