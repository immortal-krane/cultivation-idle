// The built lands as solid things, read out of the files Unity wrote, without Unity: the ground, walls, stairs and floors, trunks and stones, and the water.
// Used by ways-clear.mjs. Everything is told in Unity's metres (x west, z south) and in the world's own height.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const ASSETS = path.join(ROOT, 'unity/AscendantDaoSteam/Assets'), KIT = path.join(ASSETS, 'Models/steam/kit')
const { meshes } = await import(pathToFileURL(path.join(ROOT, 'unity/tools/kit-links.mjs')).href)
const N = 257, END = Buffer.from('0000000000000000000001000000550100000000', 'hex')
const mul = (a, b) => { const o = new Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0) } return o }
export const put = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]
const trs = (p, q, s) => { const [x, y, z, w] = q; return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y - z * w) * s[1], 2 * (x * z + y * w) * s[2], p[0], 2 * (x * y + z * w) * s[0], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z - x * w) * s[2], p[1], 2 * (x * z - y * w) * s[0], 2 * (y * z + x * w) * s[1], (1 - 2 * (x * x + y * y)) * s[2], p[2]] }
const vec = (b, k) => { const m = new RegExp('  ' + k + ': \\{x: ([^,}]+), y: ([^,}]+), z: ([^,}]+)(?:, w: ([^}]+))?').exec(b); return m ? m.slice(1).filter(v => v !== undefined).map(Number) : null }
const id = (b, k) => new RegExp(k + ': \\{fileID: (-?\\d+)').exec(b)?.[1]

let guids; const kitGuid = g => { if (!guids) { guids = new Map(); for (const f of fs.readdirSync(KIT)) if (f.endsWith('.glb.meta')) guids.set(/guid: (\w+)/.exec(fs.readFileSync(path.join(KIT, f), 'utf8'))[1], f.slice(0, -5)) } return guids.get(g) }
const models = new Map()
/** The corners of a kit mesh, nine numbers a face, X the other way round as Unity has it. */
function kitMesh(file, link) {
  let m = models.get(file); if (!m) { m = { of: meshes(fs.readFileSync(path.join(KIT, file))), tris: new Map() }; models.set(file, m) }
  if (!m.tris.has(link)) { const q = m.of.get(link); m.tris.set(link, q ? { name: q.part ?? q.name, t: q.shape().split('|').filter(Boolean).flatMap(f => f.split('/').flatMap(v => { const c = v.split(',').map(Number); return [-c[0] / 1000, c[1] / 1000, c[2] / 1000] })) } : null) }
  return m.tris.get(link)
}
const sizes = new Map()
/** How much room a kit model takes, seen from above: [x0, z0, x1, z1, how high]; null for one the kit does not have. */
export function room(model) {
  if (!sizes.has(model)) { const f = model + '.glb'; let o = null; if (fs.existsSync(path.join(KIT, f))) { o = [1e9, 1e9, -1e9, -1e9, 0]; for (const k of meshes(fs.readFileSync(path.join(KIT, f))).keys()) { const t = kitMesh(f, k)?.t ?? []; for (let i = 0; i < t.length; i += 3) { o[0] = Math.min(o[0], t[i]); o[1] = Math.min(o[1], t[i + 2]); o[2] = Math.max(o[2], t[i]); o[3] = Math.max(o[3], t[i + 2]); o[4] = Math.max(o[4], t[i + 1]) } } } sizes.set(model, o) } return sizes.get(model)
}
/** A mesh the land's own build wrote as text beside its tiles. */
function ownMesh(file) {
  const s = fs.readFileSync(file, 'latin1'); if (!s.startsWith('%YAML')) return null
  const n = +/m_VertexCount: (\d+)/.exec(s)[1], d = Buffer.from(/_typelessdata: ([0-9a-f]*)/.exec(s)[1], 'hex'), wide = d.length / n, form = +/m_IndexFormat: (\d)/.exec(s)[1], x = Buffer.from(/m_IndexBuffer: ([0-9a-f]*)/.exec(s)[1], 'hex'), t = []
  for (let k = 0; k < x.length / (form ? 4 : 2); k++) { const v = (form ? x.readUInt32LE(k * 4) : x.readUInt16LE(k * 2)) * wide; t.push(d.readFloatLE(v), d.readFloatLE(v + 4), d.readFloatLE(v + 8)) }
  return { name: path.basename(file, '.asset'), t }
}

export class Built {
  constructor(land) {
    this.land = land; this.dir = path.join(ASSETS, 'World/Built', land); this.tiles = new Map(); this.grounds = new Map(); this.unread = new Map()
    const m = /heights kept from (-?[\d.]+) over ([\d.]+) m/.exec(fs.readFileSync(path.join(ROOT, 'unity/out', land + '-report.txt'), 'utf8')); this.base = +m[1]; this.range = +m[2]
    this.own = new Map(); for (const f of fs.readdirSync(path.join(this.dir, 'Tiles'))) if (f.endsWith('.asset.meta') && !f.startsWith('Ground')) this.own.set(/guid: (\w+)/.exec(fs.readFileSync(path.join(this.dir, 'Tiles', f), 'utf8'))[1], path.join(this.dir, 'Tiles', f.slice(0, -5)))
    this.wilds()
  }
  heights(a, b) {
    const k = a + '_' + b; if (this.grounds.has(k)) return this.grounds.get(k)
    const f = path.join(this.dir, 'Tiles', `Ground ${k}.asset`); let o = null
    if (fs.existsSync(f)) { const d = fs.readFileSync(f), c = Buffer.alloc(4); c.writeInt32LE(N * N); let at = -1; for (let p = 0; (p = d.indexOf(c, p)) >= 0; p++) { const e = p + 4 + N * N * 2; if (e + END.length <= d.length && d.subarray(e, e + END.length).equals(END)) at = p + 4 } if (at < 0) throw new Error('no heights in ' + f); o = new Float32Array(N * N); for (let j = 0; j < N * N; j++) o[j] = this.base + d.readInt16LE(at + j * 2) / 32766 * this.range }
    this.grounds.set(k, o); return o
  }
  /** The height of the ground, and how steep it is there, degrees. */
  ground(x, z) {
    const a = Math.floor(x / 256), b = Math.floor(z / 256), t = this.heights(a, b); if (!t) return { y: NaN, steep: 0 }
    let u = x - a * 256, v = z - b * 256; const i = Math.min(255, Math.floor(u)), j = Math.min(255, Math.floor(v)); u -= i; v -= j
    const p = t[j * N + i], q = t[j * N + i + 1], r = t[(j + 1) * N + i], s = t[(j + 1) * N + i + 1], [dx, dz] = u + v <= 1 ? [q - p, r - p] : [s - r, s - q]
    return { y: u + v <= 1 ? p + dx * u + dz * v : s - dx * (1 - u) - dz * (1 - v), steep: Math.atan(Math.hypot(dx, dz)) * 180 / Math.PI }
  }
  tile(a, b) {
    const k = a + '_' + b; if (this.tiles.has(k)) return this.tiles.get(k); const f = path.join(this.dir, 'Tiles', `T${k}.unity`), out = { solids: [], water: [] }; this.tiles.set(k, out); if (!fs.existsSync(f)) return out
    const G = new Map(), T = new Map(), byG = new Map(), cols = []
    for (const d of fs.readFileSync(f, 'latin1').split('\n--- !u!')) {
      const h = /^(\d+) &(-?\d+)/.exec(d); if (!h) continue
      if (h[1] === '1') G.set(h[2], { name: (/\n  m_Name: (.*)/.exec(d)?.[1] ?? '').trim(), on: !/m_IsActive: 0/.test(d), layer: +(/m_Layer: (\d+)/.exec(d)?.[1] ?? 0) })
      else if (h[1] === '4') { const g = id(d, 'm_GameObject'); T.set(h[2], { g, up: id(d, 'm_Father'), m: trs(vec(d, 'm_LocalPosition'), vec(d, 'm_LocalRotation'), vec(d, 'm_LocalScale')) }); byG.set(g, h[2]) }
      else if ((h[1] === '65' || h[1] === '64' || h[1] === '136' || h[1] === '135') && !/m_IsTrigger: 1/.test(d) && !/m_Enabled: 0/.test(d)) cols.push([h[1], d])
      else if (h[1] === '114' && /\n  level: [0-9a-f]{100}/.test(d)) { const c = /corner: \{x: ([^,]+), y: ([^}]+)\}/.exec(d); out.water.push({ x: +c[1], z: +c[2], molten: /molten: 1/.test(d), level: Buffer.from(/\n  level: ([0-9a-f]+)/.exec(d)[1], 'hex') }) }
    }
    const world = t => t.w ??= (T.get(t.up) ? mul(world(T.get(t.up)), t.m) : t.m)
    for (const [kind, d] of cols) {
      const g = id(d, 'm_GameObject'), t = T.get(byG.get(g)), o = G.get(g); if (!t || !o || o.layer === 2) continue
      let on = true; for (let q = t; q; q = T.get(q.up)) if (!G.get(q.g).on) on = false; const up = T.get(t.up), top = up ? G.get(up.g).name : ''; if (!on || /^Off the beast|^Camera/.test(o.name)) continue
      const m = world(t), solid = { part: o.name, of: top || o.name, tris: null, kind }
      if (kind === '65' || kind === '136' || kind === '135') {
        const c = vec(d, 'm_Center'); let s
        if (kind === '65') s = vec(d, 'm_Size'); else { const r = +/m_Radius: (\S+)/.exec(d)[1], tall = kind === '136' ? +/m_Height: (\S+)/.exec(d)[1] : 2 * r; s = [1.77 * r, Math.max(tall, 2 * r), 1.77 * r] }
        const v = []; for (let i = 0; i < 8; i++) v.push(put(m, c[0] + (i & 1 ? .5 : -.5) * s[0], c[1] + (i & 2 ? .5 : -.5) * s[1], c[2] + (i & 4 ? .5 : -.5) * s[2]))
        solid.tris = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]].flatMap(([p, q, r, w]) => [...v[p], ...v[q], ...v[r], ...v[p], ...v[r], ...v[w]]); solid.shut = true
      } else {
        const r = /m_Mesh: \{fileID: (-?\d+), guid: (\w+)/.exec(d); if (!r) continue; const file = kitGuid(r[2]), q = file ? kitMesh(file, r[1]) : this.own.has(r[2]) ? ownMesh(this.own.get(r[2])) : null
        if (!q) { this.unread.set((file ?? r[2]) + ' ' + o.name, (this.unread.get((file ?? r[2]) + ' ' + o.name) ?? 0) + 1); continue }
        solid.tris = []; for (let i = 0; i < q.t.length; i += 3) solid.tris.push(...put(m, q.t[i], q.t[i + 1], q.t[i + 2])); if (file) solid.model = file.slice(0, -4)
      }
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < solid.tris.length; i++) { const c = i % 3; if (solid.tris[i] < lo[c]) lo[c] = solid.tris[i]; if (solid.tris[i] > hi[c]) hi[c] = solid.tris[i] } solid.lo = lo; solid.hi = hi; out.solids.push(solid)
    }
    return out
  }
  /** Every solid whose box reaches into a square round a place. What reaches over from the next tile is kept by its own tile. */
  near(x, z, r) { const o = []; for (let a = Math.floor((x - r - 40) / 256); a <= Math.floor((x + r + 40) / 256); a++) for (let b = Math.floor((z - r - 40) / 256); b <= Math.floor((z + r + 40) / 256); b++) for (const s of this.tile(a, b).solids) if (s.lo[0] < x + r && s.hi[0] > x - r && s.lo[2] < z + r && s.hi[2] > z - r) o.push(s); return o }
  /** The height of the water there, or -Infinity. */
  water(x, z) {
    let best = -Infinity; for (const w of this.tile(Math.floor(x / 256), Math.floor(z / 256)).water) { let u = (x - w.x) / 4, v = (z - w.z) / 4; if (u < 0 || v < 0 || u > 64 || v > 64) continue; const i = Math.min(63, Math.floor(u)), j = Math.min(63, Math.floor(v)); u -= i; v -= j; let sum = 0, share = 0; for (let c = 0; c < 4; c++) { const h = w.level.readUInt16LE(((j + (c >> 1)) * 65 + i + (c & 1)) * 2); if (!h) continue; const by = (c & 1 ? u : 1 - u) * (c >> 1 ? v : 1 - v) + 1e-4; sum += (h / 50 - 100) * by; share += by } if (share) best = Math.max(best, sum / share) } return best
  }
  wilds() {
    const f = path.join(this.dir, 'Wilds/Wilds.bytes'); this.grown = new Map(); if (!fs.existsSync(f)) return; const d = fs.readFileSync(f), heart = fs.readFileSync(path.join(this.dir, 'Heart.unity'), 'latin1'), kinds = [...heart.matchAll(/\n  - name: (.*)\n    reach: .*\n    near: .*\n    far: .*\n    trunk: (.*)\n/g)].map(m => ({ name: m[1].trim(), trunk: +m[2] }))
    const first = 24 + 4 * (d.readInt32LE(0) * d.readInt32LE(4) + 1), count = d.readInt32LE(20); if (first + count * 21 !== d.length) throw new Error('another form of ' + f)
    for (let i = 0, p = first; i < count; i++, p += 21) { const k = kinds[d[p + 20]]; if (!k || !(k.trunk > 0)) continue; const x = d.readFloatLE(p), z = d.readFloatLE(p + 8), h = d.readFloatLE(p + 12), key = Math.floor(x / 16) + '_' + Math.floor(z / 16); if (!this.grown.has(key)) this.grown.set(key, []); this.grown.get(key).push({ x, y: d.readFloatLE(p + 4), z, r: k.trunk * h, h, name: k.name }) }
  }
  trunks(x, z, r) { const o = []; for (let a = Math.floor((x - r) / 16); a <= Math.floor((x + r) / 16); a++) for (let b = Math.floor((z - r) / 16); b <= Math.floor((z + r) / 16); b++) for (const t of this.grown.get(a + '_' + b) ?? []) if (Math.hypot(t.x - x, t.z - z) < t.r + r) o.push(t); return o }
}

/** Everything level or not under a place, from above: { y, up (how level, 1 is flat), of }. */
export function floors(solids, x, z) {
  const o = []; for (const s of solids) { if (x < s.lo[0] || x > s.hi[0] || z < s.lo[2] || z > s.hi[2]) continue; const t = s.tris; for (let i = 0; i < t.length; i += 9) {
    const ax = t[i], az = t[i + 2], bx = t[i + 3] - ax, bz = t[i + 5] - az, cx = t[i + 6] - ax, cz = t[i + 8] - az, d = bx * cz - bz * cx; if (Math.abs(d) < 1e-9) continue; const px = x - ax, pz = z - az, u = (px * cz - pz * cx) / d, v = (bx * pz - bz * px) / d; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue
    const by = t[i + 4] - t[i + 1], cy = t[i + 7] - t[i + 1], nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx; o.push({ y: t[i + 1] + by * u + cy * v, up: Math.abs(ny) / Math.hypot(nx, ny, nz), s }) } }
  return o.sort((p, q) => q.y - p.y)
}
/** How near the middle line of a body, from `lo` to `hi` over a place, comes to a solid: metres, 0 where it stands in it. */
export function gap(s, x, z, lo, hi, r) {
  if (s.lo[1] > hi || s.hi[1] < lo || s.lo[0] > x + r || s.hi[0] < x - r || s.lo[2] > z + r || s.hi[2] < z - r) return 9
  let best = 9; const t = s.tris; for (let i = 0; i < t.length; i += 9) { // the face cut to the body's height, seen from above: how near the middle
    let p = [[t[i], t[i + 1], t[i + 2]], [t[i + 3], t[i + 4], t[i + 5]], [t[i + 6], t[i + 7], t[i + 8]]]; for (const [h, g] of [[lo, 1], [hi, -1]]) { const q = []; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length], u = (a[1] - h) * g, v = (b[1] - h) * g; if (u >= 0) q.push(a); if (u * v < 0) { const w = u / (u - v); q.push([a[0] + (b[0] - a[0]) * w, h, a[2] + (b[2] - a[2]) * w]) } } p = q } if (!p.length) continue
    let side = 0, within = p.length > 2; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length], dx = b[0] - a[0], dz = b[2] - a[2], l = dx * dx + dz * dz, u = l > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / l)) : 0; best = Math.min(best, Math.hypot(a[0] + dx * u - x, a[2] + dz * u - z)); const c = dx * (z - a[2]) - dz * (x - a[0]); if (Math.abs(c) > 1e-9) { if (side * c < 0) within = false; side = c } else if (l > 0) within = within && true } if (within && side) best = 0 }
  if (best > r * 0.5 && s.shut) { const up = floors([s], x, z); if (up.length > 1 && up[0].y > lo && up[up.length - 1].y < hi) best = 0 }
  return best
}
