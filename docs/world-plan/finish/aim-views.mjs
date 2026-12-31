// Aims the pictures that rows still wait for, and draws beforehand what each will show, without Unity: from the built lands (the tiles Unity wrote), so
// walls, houses, trees, the ground and the water between are asked, not guessed.
//   node docs/world-plan/finish/aim-views.mjs <aims.json> [--only <row or part>] [--draw <folder>] [--write <views file>] [--land <land>]
// aims.json: [{ row, land, place, show: [...], hour, weather, burst, every, far: [m, ...], up: [m, ...], from: [degrees], day, when, name, look }]; what has a `day` (a festival) goes to a file of its own. What to show:
//   changed:<id>   what the build put down for a deed (also changed:motion:<id>)        model:<name>[@metres]  every piece of the kit of that name round the place
//   thing:<id> mark:<id> person:<id> beast:<id> gather:<n> crowd:<n>  what the layout has there      at:<east>,<north>[,<tall>[,<wide>[,<over the ground>]]]   a spot
// Per aim it looks from 24 sides, the given distances and heights, keeps eyes that stand free (no wall within a metre, no crown, no roof, dry ground), counts
// how much of the thing is in plain sight, and takes the best two about 90 degrees apart. floor= is the ground's own height, so `up` is what it says.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { Built, put, floors } from './solids.mjs'
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '../../..'), ASSETS = path.join(ROOT, 'unity/AscendantDaoSteam/Assets')
const { meshes } = await import(pathToFileURL(path.join(ROOT, 'unity/tools/kit-links.mjs')).href)
const mul = (a, b) => { const o = new Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o }
const trs = (p, q, s) => { const [x, y, z, w] = q; return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y - z * w) * s[1], 2 * (x * z + y * w) * s[2], p[0], 2 * (x * y + z * w) * s[0], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z - x * w) * s[2], p[1], 2 * (x * z - y * w) * s[0], 2 * (y * z + x * w) * s[1], (1 - 2 * (x * x + y * y)) * s[2], p[2]] }
const vec = (b, k) => { const m = new RegExp('  ' + k + ': \\{x: ([^,}]+), y: ([^,}]+), z: ([^,}]+)(?:, w: ([^}]+))?').exec(b); return m ? m.slice(1).filter(v => v !== undefined).map(Number) : null }
const id = (b, k) => new RegExp(k + ': \\{fileID: (-?\\d+)').exec(b)?.[1]

// Every .glb the project has, by Unity's number for the file.
const files = new Map(); (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) { if (!/^(Built|_Recovery|Scripts|Plugins)$/.test(e.name)) walk(path.join(d, e.name)) } else if (e.name.endsWith('.glb.meta')) { const g = /guid: (\w+)/.exec(fs.readFileSync(path.join(d, e.name), 'utf8')); if (g) files.set(g[1], path.join(d, e.name.slice(0, -5))) } } })(ASSETS)
const byName = new Map([...files.values()].map(f => [path.basename(f, '.glb'), f])), models = new Map()
const soup = q => q.shape().split('|').filter(Boolean).flatMap(f => f.split('/').flatMap(v => { const c = v.split(',').map(Number); return [-c[0] / 1000, c[1] / 1000, c[2] / 1000] }))
function model(file) { let m = models.get(file); if (!m) { m = { of: meshes(fs.readFileSync(file)), tris: new Map() }; models.set(file, m) } return m }
function mesh(file, link) { const m = model(file); if (!m.tris.has(link)) { const q = m.of.get(link); let t = null; try { t = q ? soup(q) : null } catch { t = null } m.tris.set(link, t) } return m.tris.get(link) }
/** All of a model that one sees, near by. */
function whole(name) { const f = byName.get(name); if (!f) return null; const o = []; for (const [k, q] of model(f).of) { const n = q.part ?? q.name; if (/^COL|_LOD[1-9]|Camera/i.test(n)) continue; const t = mesh(f, k); if (t) for (const v of t) o.push(v) } return o }
function ownMesh(file) {
  const s = fs.readFileSync(file, 'latin1'); if (!s.startsWith('%YAML')) return null; const d = Buffer.from(/_typelessdata: ([0-9a-f]*)/.exec(s)?.[1] ?? '', 'hex'), n = +/m_VertexCount: (\d+)/.exec(s)[1]; if (!d.length) return null
  const wide = d.length / n, form = +/m_IndexFormat: (\d)/.exec(s)[1], x = Buffer.from(/m_IndexBuffer: ([0-9a-f]*)/.exec(s)[1], 'hex'), t = []; if (wide % 4) return null
  for (let k = 0; k < x.length / (form ? 4 : 2); k++) { const v = (form ? x.readUInt32LE(k * 4) : x.readUInt16LE(k * 2)) * wide; t.push(d.readFloatLE(v), d.readFloatLE(v + 4), d.readFloatLE(v + 8)) } return t
}

export class Seen extends Built {
  constructor(land) { super(land); this.shown = new Map(); const h = fs.readFileSync(path.join(this.dir, 'Heart.unity'), 'latin1'); this.crown = new Map([...h.matchAll(/\n  - name: (.*)\n    reach: (.*)\n/g)].map(m => [m[1].trim(), +m[2]])) }
  /** Everything a tile draws: { name, up (the names over it), t (faces), lo, hi }. */
  drawn(a, b) {
    const k = a + '_' + b; if (this.shown.has(k)) return this.shown.get(k); const f = path.join(this.dir, 'Tiles', `T${k}.unity`), out = []; this.shown.set(k, out); if (!fs.existsSync(f)) return out
    const G = new Map(), T = new Map(), byG = new Map(), M = []
    for (const d of fs.readFileSync(f, 'latin1').split('\n--- !u!')) { const h = /^(\d+) &(-?\d+)/.exec(d); if (!h) continue
      if (h[1] === '1') G.set(h[2], { name: (/\n  m_Name: (.*)/.exec(d)?.[1] ?? '').trim(), on: !/m_IsActive: 0/.test(d) })
      else if (h[1] === '4') { const g = id(d, 'm_GameObject'); T.set(h[2], { g, up: id(d, 'm_Father'), m: trs(vec(d, 'm_LocalPosition'), vec(d, 'm_LocalRotation'), vec(d, 'm_LocalScale')) }); byG.set(g, h[2]) }
      else if (h[1] === '33') { const r = /m_Mesh: \{fileID: (-?\d+), guid: (\w+)/.exec(d); if (r) M.push([id(d, 'm_GameObject'), r[1], r[2]]) } }
    const world = t => t.w ??= (T.get(t.up) ? mul(world(T.get(t.up)), t.m) : t.m), chain = t => { const o = []; for (let q = t; q; q = T.get(q.up)) o.push(G.get(q.g)?.name ?? ''); return o }
    const add = (name, up, t, m) => { const o = new Float32Array(t.length), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < t.length; i += 3) { const p = put(m, t[i], t[i + 1], t[i + 2]); for (let c = 0; c < 3; c++) { o[i + c] = p[c]; if (p[c] < lo[c]) lo[c] = p[c]; if (p[c] > hi[c]) hi[c] = p[c] } } out.push({ name, up, t: o, lo, hi }) }
    for (const [g, link, guid] of M) { const t = T.get(byG.get(g)), n = G.get(g); if (!t || !n || /_LOD[1-9]$|^Camera|^Off the/.test(n.name)) continue; const up = chain(t); let on = true; for (let q = t; q; q = T.get(q.up)) if (!G.get(q.g)?.on) on = false; if (!on && !up.some(x => x.startsWith('Changed '))) continue
      const own = this.own.get(guid); if (own && /(Field|Rice) far|^Way|Seam/.test(path.basename(own))) continue; const s = files.has(guid) ? mesh(files.get(guid), link) : own ? ownMesh(own) : null; if (s?.length) add(n.name, up, s, world(t)) }
    // A light, smoke or water that the game makes itself: a box where it hangs.
    for (const [g, n] of G) if (n.name.startsWith('Changed ')) { const t = T.get(byG.get(g)); if (!t || out.some(o => o.up.includes(n.name))) continue; const w = world(t); add(n.name, [n.name], box(0.6, 0.6, 0.6), [1, 0, 0, w[3], 0, 1, 0, w[7], 0, 0, 1, w[11]]) }
    return out
  }
  round(x, z, r) { const o = []; for (let a = Math.floor((x - r - 40) / 256); a <= Math.floor((x + r + 40) / 256); a++) for (let b = Math.floor((z - r - 40) / 256); b <= Math.floor((z + r + 40) / 256); b++) for (const s of this.drawn(a, b)) if (s.lo[0] < x + r && s.hi[0] > x - r && s.lo[2] < z + r && s.hi[2] > z - r) o.push(s); return o }
  crowns(x, z, r) { return this.trunks(x, z, r).map(t => ({ ...t, wide: (this.crown.get(t.name) ?? 0.5) * t.h })) }
}
const box = (w, h, d) => { const v = []; for (let i = 0; i < 8; i++) v.push([(i & 1 ? .5 : -.5) * w, (i & 2 ? 1 : 0) * h, (i & 4 ? .5 : -.5) * d]); return [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]].flatMap(([p, q, r, s]) => [...v[p], ...v[q], ...v[r], ...v[p], ...v[r], ...v[s]]) }
const ball = (r, y0, y1) => { const o = [], N = 8, K = 4, at = (i, j) => { const a = i / N * Math.PI * 2, b = j / K * Math.PI; return [Math.sin(b) * Math.cos(a) * r, (y0 + y1) / 2 - Math.cos(b) * (y1 - y0) / 2, Math.sin(b) * Math.sin(a) * r] }; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) o.push(...at(i, j), ...at(i + 1, j), ...at(i + 1, j + 1), ...at(i, j), ...at(i + 1, j + 1), ...at(i, j + 1)); return o }

/** A picture of W by H: what is at each point (0 sky, else a number of `parts`), how far, how lit. */
const FOV = 55 * Math.PI / 180, NEAR = 0.1
export function draw(eye, yaw, pitch, parts, W, H, buf) {
  const z = buf?.z ?? new Float32Array(W * H), who = buf?.who ?? new Int32Array(W * H), lit = buf?.lit ?? new Uint8Array(W * H); z.fill(1e9); who.fill(0); lit.fill(0)
  const F = H / 2 / Math.tan(FOV / 2), Y = yaw * Math.PI / 180, P = pitch * Math.PI / 180, f = [-Math.sin(Y) * Math.cos(P), -Math.sin(P), -Math.cos(Y) * Math.cos(P)], r = [-Math.cos(Y), 0, Math.sin(Y)], u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]; if (u[1] < 0) for (let i = 0; i < 3; i++) u[i] = -u[i]
  const sees = Math.hypot(W / 2, H / 2) / F
  for (let n = 0; n < parts.length; n++) { const s = parts[n], c = [0, 1, 2].map(i => (s.lo[i] + s.hi[i]) / 2 - eye[i]), R = Math.hypot(s.hi[0] - s.lo[0], s.hi[1] - s.lo[1], s.hi[2] - s.lo[2]) / 2, dep = c[0] * f[0] + c[1] * f[1] + c[2] * f[2], off = Math.sqrt(Math.max(0, c[0] ** 2 + c[1] ** 2 + c[2] ** 2 - dep * dep)); if (dep < -R || off > Math.max(0, dep) * sees + R * Math.sqrt(1 + sees * sees) + 0.1) continue
    const t = s.t; for (let i = 0; i < t.length; i += 9) { let q = []; for (let k = 0; k < 9; k += 3) { const x = t[i + k] - eye[0], y = t[i + k + 1] - eye[1], w = t[i + k + 2] - eye[2]; q.push([x * r[0] + y * r[1] + w * r[2], x * u[0] + y * u[1] + w * u[2], x * f[0] + y * f[1] + w * f[2]]) }
      if (q[0][2] < NEAR && q[1][2] < NEAR && q[2][2] < NEAR) continue
      if (q.some(p => p[2] < NEAR)) { const o = []; for (let k = 0; k < 3; k++) { const a = q[k], b = q[(k + 1) % 3]; if (a[2] >= NEAR) o.push(a); if ((a[2] >= NEAR) !== (b[2] >= NEAR)) { const w = (NEAR - a[2]) / (b[2] - a[2]); o.push([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, NEAR]) } } q = o }
      const ux = t[i + 3] - t[i], uy = t[i + 4] - t[i + 1], uz = t[i + 5] - t[i + 2], vx = t[i + 6] - t[i], vy = t[i + 7] - t[i + 1], vz = t[i + 8] - t[i + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1, L = 110 + 90 * Math.abs(ny) / nl + 50 * Math.abs(nx * .8 + nz * .6) / nl
      const S = q.map(p => [W / 2 + p[0] * F / p[2], H / 2 - p[1] * F / p[2], 1 / p[2]])
      for (let k = 1; k + 1 < S.length; k++) { const A = S[0], B = S[k], C = S[k + 1], ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(ar) < 1e-6) continue
        const x0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - .5)), x1 = Math.min(W - 1, Math.floor(Math.max(A[0], B[0], C[0]) - .5)), y0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(A[1], B[1], C[1]) - .5))
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5, py = y + .5, w1 = ((px - A[0]) * (C[1] - A[1]) - (py - A[1]) * (C[0] - A[0])) / ar, w2 = ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0])) / ar; if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue; const d = 1 / (A[2] + (B[2] - A[2]) * w1 + (C[2] - A[2]) * w2), at = y * W + x; if (d < z[at]) { z[at] = d; who[at] = n + 1; lit[at] = L } } } } }
  return { z, who, lit }
}
const lands = new Map(), of = l => { if (!lands.has(l)) lands.set(l, new Seen(l)); return lands.get(l) }, plans = new Map(), plan = l => { if (!plans.has(l)) plans.set(l, JSON.parse(fs.readFileSync(path.join(ROOT, 'shared/world/spots', l + '.json'), 'utf8')).places); return plans.get(l) }
const move = (t, x, y, z, turn = 0) => { const o = new Float32Array(t.length), c = Math.cos(turn), s = Math.sin(turn), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < t.length; i += 3) { o[i] = t[i] * c + t[i + 2] * s + x; o[i + 1] = t[i + 1] + y; o[i + 2] = t[i + 2] * c - t[i] * s + z; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], o[i + k]); hi[k] = Math.max(hi[k], o[i + k]) } } return { t: o, lo, hi } }
const middle = w => Array.isArray(w[0]) ? w[Math.floor(w.length / 2)] : w
/** What stands over the ground there, at most `lift` high: a quay, a floor, a terrace. */
function level(b, x, z, lift = 1.3) { const g = b.ground(x, z).y, f = floors(b.near(x, z, 0.5), x, z).filter(q => q.up > 0.7 && q.y > g - 0.3 && q.y < g + lift); return Math.max(g, f[0]?.y ?? -1e9) }

export function targets(a) {
  const b = of(a.land), P = plan(a.land)[a.place], R = P?.run ?? {}, hour = a.hour ?? 11, out = [], lost = [], inDay = h => !h || (h[0] <= h[1] ? hour >= h[0] && hour < h[1] : hour >= h[0] || hour < h[1]), at = (what, e, n, shape, up = 0, floor) => out.push({ name: what, up: [], ...move(shape, -e, (floor ?? level(b, -e, -n)) + up, -n) })
  for (const s of a.show) { const [kind, ...rest] = s.split(':'), what = rest.join(':'), before = out.length
    if (kind === 'changed') { const [x, z] = [-P.at[0], -P.at[1]]; for (const o of b.round(x, z, (P.reach ?? 30) + 120)) if (o.up.includes(`Changed ${a.land}:${a.place} ${what}`)) out.push({ ...o, name: s }) }
    else if (kind === 'model') { const [m, r] = what.split('@'), [e, n] = a.near ?? P.at, d = +(r ?? (P.reach ?? 30) + 20); for (const o of b.round(-e, -n, d)) if ((o.up.includes(m) || o.up.includes(m + "Open") || o.name.replace(/_LOD0$/, "") === m) && Math.hypot((o.lo[0] + o.hi[0]) / 2 + e, (o.lo[2] + o.hi[2]) / 2 + n) < d) out.push({ ...o, name: s }) }
    else if (kind === 'at') { const [e, n, tall = 1, wide = 1, up = 0] = what.split(',').map(Number); at(s, e, n, box(wide, tall, wide), up) }
    else { const pick = { thing: R.things?.[what], mark: R.marks?.[what], person: [...(R.people ?? []), ...Object.values(R.events ?? {}).flatMap(e => e.people ?? [])].find(x => x.id === what), beast: [...(R.beasts ?? []), ...(R.eyes ?? [])].find(x => x.id === what), gather: R.gather?.[+what], crowd: R.crowd?.[+what] }[kind]; if (pick) { const d = pick.day ? pick.day.find(y => inDay(y.hours) && (y.at || y.walk)) : inDay(pick.hours) ? pick : null, w = d && (d.at ?? d.walk ?? d.around), p = w && middle(w), n = [].concat(pick.n ?? 1).at(-1), big = kind === 'beast' ? [Math.max(0.5, (pick.long ?? 2.4) * 0.6), pick.tall ?? Math.max(0.4, (pick.long ?? 2.2) * 0.6)] : kind === 'thing' || kind === 'mark' ? [0.8, 0.9] : [0.5, 1.7]
        if (p) for (let i = 0; i < Math.min(n, 12); i++) { const q = i ? [p[0] + Math.sin(i * 2.4) * (d.apart ?? pick.apart ?? 1.6) * Math.sqrt(i), p[1] + Math.cos(i * 2.4) * (d.apart ?? pick.apart ?? 1.6) * Math.sqrt(i)] : p; at(s, q[0], q[1], box(big[0], big[1], big[0]), d.up ?? pick.up ?? 0) } } }
    if (out.length === before) lost.push(s) }
  return { out, lost }
}
const SKY = [168, 190, 208], hue = n => { let h = 7; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return [95 + h % 90, 85 + (h >> 7) % 80, 70 + (h >> 13) % 80] }
/** The ground and the water round a place, as faces. */
function earth(b, x, z, R) { const g = [], w = []; const patch = (step, from, to) => { for (let i = Math.floor((x - to) / step); i * step < x + to; i++) for (let j = Math.floor((z - to) / step); j * step < z + to; j++) { const X = i * step, Z = j * step, d = Math.max(Math.abs(X + step / 2 - x), Math.abs(Z + step / 2 - z)); if (d < from || d >= to) continue; const h = [b.ground(X, Z).y, b.ground(X + step, Z).y, b.ground(X, Z + step).y, b.ground(X + step, Z + step).y]; if (h.some(Number.isNaN)) continue; g.push(X, h[0], Z, X + step, h[1], Z, X, h[2], Z + step, X + step, h[1], Z, X + step, h[3], Z + step, X, h[2], Z + step); const l = b.water(X + step / 2, Z + step / 2); if (l > Math.min(...h)) w.push(X, l, Z, X + step, l, Z, X, l, Z + step, X + step, l, Z, X + step, l, Z + step, X, l, Z + step) } }
  patch(1, 0, 40); patch(8, 40, R); const o = []; for (const [name, t] of [['ground', g], ['water', w]]) for (let i = 0; i < t.length; i += 9000) o.push({ name, up: [], ...move(t.slice(i, i + 9000), 0, 0, 0) }); return o }

export function aim(a) {
  const b = of(a.land), { out: aims, lost } = targets(a); if (!aims.length) return { a, lost, best: [] }
  const lo = [0, 1, 2].map(i => Math.min(...aims.map(s => s.lo[i]))), hi = [0, 1, 2].map(i => Math.max(...aims.map(s => s.hi[i]))), mid = lo.map((v, i) => (v + hi[i]) / 2), size = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2])
  const fars = a.far ?? [Math.max(4, size * 0.6), Math.max(6, size * 0.9), Math.max(9, size * 1.4)].map(v => Math.min(v, 60)), ups = a.up ?? [2.4, 3.6], R = Math.max(...fars) + 60, same = new Set(aims.map(s => s.t.length + '|' + s.lo.join())), around = b.round(mid[0], mid[2], R).filter(s => !same.has(s.t.length + '|' + s.lo.join()) && (!s.up.some(n => n.startsWith('Changed ')) || (a.with ?? []).some(w => s.up.some(n => n.endsWith(' ' + w)))))
  const trees = b.crowns(mid[0], mid[2], R), parts = [...aims, ...around, ...trees.flatMap(t => [{ name: 'tree', up: [], ...move(ball(t.wide * 0.6, t.h * 0.3, t.h), t.x, t.y, t.z) }, { name: 'trunk', up: [], ...move(box(t.r * 2, t.h * 0.5, t.r * 2), t.x, t.y, t.z) }]), ...earth(b, mid[0], mid[2], 200)], W = 96, H = 54, buf = { z: new Float32Array(W * H), who: new Int32Array(W * H), lit: new Uint8Array(W * H) }, tried = []
  const plants = around.filter(s => s.up.includes('Plants') && s.hi[1] - s.lo[1] > 3)
  for (const far of fars) for (let k = 0; k < 24; k++) { const yaw = k * 15; if (a.from && !a.from.some(f => Math.abs(((yaw - f + 540) % 360) - 180) <= (a.wide ?? 30))) continue
    const Y = yaw * Math.PI / 180, x = mid[0] + Math.sin(Y) * far, z = mid[2] + Math.cos(Y) * far, g = b.ground(x, z).y; if (Number.isNaN(g)) continue; const wet = b.water(x, z), floor = a.inside ? level(b, x, z, a.inside) : level(b, x, z), stand = Math.max(floor, wet > floor + 0.6 ? wet - 0.4 : -1e9)
    for (const up of ups) { const eye = [x, stand + up, z], drop = Math.atan2(eye[1] - mid[1], far) * 180 / Math.PI, pitch = Math.max(-25, Math.min(60, drop)); let bad = ''
      if (trees.some(t => Math.hypot(t.x - x, t.z - z) < t.wide + 1 && eye[1] > t.y + t.h * 0.2 && eye[1] < t.y + t.h * 1.1 && t.h >= 3)) bad = 'crown'; if (plants.some(s => eye.every((v, i) => v > s.lo[i] - 2 && v < s.hi[i] + 2))) bad = 'plant'
      if (!a.inside && !bad) { const over = b.near(x, z, 1).some(s => s.hi[1] > eye[1] && x > s.lo[0] && x < s.hi[0] && z > s.lo[2] && z < s.hi[2] && floors([s], x, z).some(q => q.y > eye[1])); if (over) bad = 'roof' }
      if (bad) continue; const alone = draw(eye, yaw, pitch, aims, W, H, buf); let all = 0; for (const v of alone.who) if (v) all++; if (!all) continue; draw(eye, yaw, pitch, parts, W, H, buf); let see = 0, close = 0; for (let i = 0; i < W * H; i++) { if (buf.who[i] > 0 && buf.who[i] <= aims.length) see++; if (buf.z[i] < 1.3 && buf.who[i] > aims.length) close++ }
      const part = see / all, share = see / (W * H), score = part * 2 + Math.min(share, 0.15) * 8 - close / (W * H) * 6 - (wet > floor + 0.6 ? 0.3 : 0) - (up > 3 ? 0.15 : 0) - Math.abs(pitch) / 200; tried.push({ yaw, far, up, eye, floor: stand, pitch, part, share, close: close / (W * H), score }) } }
  tried.sort((p, q) => q.score - p.score); const first = tried[0], second = first && (tried.find(t => { const d = Math.abs(((t.yaw - first.yaw + 540) % 360) - 180); return d >= 60 && d <= 125 && t.score > first.score - 1.2 && t.part > 0.15 }) ?? tried.find(t => Math.abs(((t.yaw - first.yaw + 540) % 360) - 180) >= 45 && t.part > 0.15))
  return { a, lost, mid, size, parts, aims, best: [first, second].filter(Boolean) }
}
const r1 = v => String(Math.round(v * 10) / 10)
export const line = (a, t, k) => { const name = `${a.row}-${a.name ?? a.place}-${String(a.hour ?? 11).replace('.', '')}-${'ab'[k]}`; return `${name} eye ${r1(-t.eye[0])} ${r1(-t.eye[2])} ${r1(t.up)} ${t.yaw} ${r1(t.pitch)} 0 hour=${a.hour ?? 11} floor=${t.floor.toFixed(2)}${a.weather ? ' weather=' + a.weather : ''}${a.wind != null ? ' wind=' + a.wind : ''}${a.burst ? ` burst=${a.burst} every=${a.every ?? 1}` : ''}` }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1] }, only = opt('--only'), folder = opt('--draw'), write = opt('--write'), land = opt('--land'), list = JSON.parse(fs.readFileSync(args[0], 'utf8')).filter(a => (!only || only.split(',').includes(a.row)) && (!land || a.land === land)), lines = {}, sharp = folder ? (await import('sharp')).default : null, tiles = []; if (folder) fs.mkdirSync(folder, { recursive: true })
  for (const a of list) { const t0 = Date.now(); let r; try { r = aim(a) } catch (e) { console.log(a.row, 'BROKE', e.stack.split('\n').slice(0, 3).join(' ')); continue }
    console.log(`${a.row} ${a.place}: ${r.lost.length ? 'NOT FOUND ' + r.lost.join(' ') + '; ' : ''}${r.best.length ? `${r.aims.length} parts, ${r.size.toFixed(1)} m; ` + r.best.map(t => `${t.yaw}° ${t.far.toFixed(0)} m, ${Math.round(t.part * 100)}% in sight, ${(t.share * 100).toFixed(1)}% of the picture${t.close > 0.02 ? ', CLOSE' : ''}`).join(' | ') : 'NO VIEW'} (${Date.now() - t0} ms)`)
    const own = lines[a.day ?? ''] ??= []; if (r.best.length) own.push('', `# ${a.row} ${a.look ?? a.show.join(', ')}`); for (const [k, t] of r.best.entries()) { own.push(line(a, t, k)); if (!folder) continue; const W = 480, H = 270, d = draw(t.eye, t.yaw, t.pitch, r.parts, W, H), px = Buffer.alloc(W * H * 3); for (let i = 0; i < W * H; i++) { const n = d.who[i]; let c = SKY; if (n) { const s = r.parts[n - 1], base = n <= r.aims.length ? [255, 40, 30] : s.name === 'ground' ? [120, 135, 80] : s.name === 'water' ? [70, 120, 160] : s.name === 'tree' ? [50, 95, 50] : s.name === 'trunk' ? [80, 60, 40] : hue(s.up.at(-2) ?? s.name); c = base.map(v => Math.min(255, v * d.lit[i] / 210)) } px.set(c.map(Math.round), i * 3) }
      const words = `<svg width="${W}" height="18"><rect width="${W}" height="18" fill="#000"/><text x="4" y="13" font-size="12" fill="#fff" font-family="sans-serif">${`${a.row}-${'ab'[k]} ${a.show.join(' ')}`.slice(0, 74).replace(/[<&]/g, ' ')}</text></svg>`; tiles.push(await sharp(px, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: Buffer.from(words), top: 0, left: 0 }]).png().toBuffer()) } }
  if (folder) for (let s = 0; s * 12 < tiles.length; s++) { const part = tiles.slice(s * 12, s * 12 + 12), h = Math.ceil(part.length / 3); await sharp({ create: { width: 1440, height: h * 270, channels: 3, background: '#222' } }).composite(part.map((input, i) => ({ input, left: i % 3 * 480, top: Math.floor(i / 3) * 270 }))).jpeg({ quality: 80 }).toFile(path.join(folder, `${land ?? 'all'}-${s}.jpg`)) }
  if (write) for (const [day, l] of Object.entries(lines)) fs.writeFileSync(day ? write.replace(/\.txt$/, `-${day}.txt`) : write, (day ? `# Only on the day itself: ${day}, ${list.find(a => a.day === day).when ?? 'see test-account.mjs festivals'}\n` : '') + l.join('\n').trimStart() + '\n')
}
