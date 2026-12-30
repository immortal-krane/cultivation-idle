// Does a place marked `exact` in a land's plan stand in something else? Reads the built land itself (no Unity needed).
//   node unity/tools/exact-overlaps.mjs [--world <Assets/World>] [--out <unity/out>] [--all] [--move <place>=<E>,<N>] [land ...]
// The builder puts an exact place down without asking what stands there (LandPlaces.Exactly). This takes the solid boxes of
// each such place from its tiles and measures them against the solid boxes of everything else near it, and against the
// middle lines of the roads (<out>/<land>-roads.txt). Depth is how far the two must be moved apart, in metres; "E,N" is the way
// the PLACE must go. Then, softer: what larger thing
// (2 m and more) stands on the ground the plan gives the place by its `size`, though the two do not touch. Not seen: things with
// neither boxes nor capsules (ramps, a few boulders), plants, water, and the ground's own height.
// --move <place>=<E>,<N> tries another spot for one place before the plan is changed.
// --all looks at every place of the plan that has a spot of its own, not only the exact ones.
import fs from 'node:fs'; import path from 'node:path'
const arg = process.argv.slice(2), opt = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg.splice(i, 2)[1] }
const World = opt('--world', 'unity/AscendantDaoSteam/Assets/World'), Out = opt('--out', 'unity/out'), move = opt('--move', '').split(/[=,]/), all = arg.includes('--all'), only = arg.filter(a => a !== '--all')
const Size = 256, Least = 0.1, NEAR = 25

const cross = (m, n) => [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]]
const turn = (q, v) => { const u = q.slice(0, 3), a = cross(u, v).map((k, i) => k + q[3] * v[i]), b = cross(u, a); return v.map((k, i) => k + 2 * b[i]) }
const num = '(-?[\\d.eE+-]+)', V3 = k => new RegExp(k + ': \\{x: ' + num + ', y: ' + num + ', z: ' + num), V4 = new RegExp('m_LocalRotation: \\{x: ' + num + ', y: ' + num + ', z: ' + num + ', w: ' + num)
const three = (b, r) => { const m = b.match(r); return m ? m.slice(1).map(Number) : null }, P = V3('m_LocalPosition'), S = V3('m_LocalScale'), C = V3('m_Center'), Z = V3('m_Size')

/** Every object of a tile with its solid boxes: { name, at: [E, N], boxes: [{ q: four corners in E,N; lo, hi }] } */
function readTile(file) {
  const G = {}, T = {}, byG = {}, boxes = []
  for (const b of fs.readFileSync(file, 'latin1').split(/^--- !u!/m)) {
    const h = b.match(/^(\d+) &(-?\d+)/); if (!h) continue
    if (h[1] === '1') G[h[2]] = { n: (b.match(/m_Name: (.*)/) || [, ''])[1].trim(), on: !/m_IsActive: 0/.test(b) }
    else if (h[1] === '4') { const g = b.match(/m_GameObject: \{fileID: (-?\d+)/)[1]; T[h[2]] = { g, p: three(b, P), s: three(b, S), q: three(b, V4), f: b.match(/m_Father: \{fileID: (-?\d+)/)[1] }; byG[g] = h[2] }
    else if (h[1] === '65' && !/m_IsTrigger: 1/.test(b) && !/m_Enabled: 0/.test(b)) boxes.push({ g: b.match(/m_GameObject: \{fileID: (-?\d+)/)[1], c: three(b, C), s: three(b, Z) })
    else if (h[1] === '136' && !/m_IsTrigger: 1/.test(b) && !/m_Enabled: 0/.test(b)) { const w = 1.6 * +b.match(/m_Radius: (\S+)/)[1]; boxes.push({ g: b.match(/m_GameObject: \{fileID: (-?\d+)/)[1], c: three(b, C), s: [w, +b.match(/m_Height: (\S+)/)[1], w] }) } // a trunk or a well: the square that lies in its round
  }
  const world = (id, v) => { for (let a = T[id]; a; a = T[a.f]) v = turn(a.q, v.map((k, i) => k * a.s[i])).map((k, i) => k + a.p[i]); return v }
  const top = id => { let k = id; while (T[k] && T[T[k].f] && !/^(T-?\d+_-?\d+|Tile.*)$/.test(G[T[T[k].f].g].n) && T[T[k].f].f !== '0') k = T[k].f; return k }
  const things = {}
  for (const b of boxes) {
    const id = byG[b.g]; if (!id) continue; const t = top(id), n = G[b.g].n; if (/^Off the beast|^Camera|^Shut$/.test(n)) continue
    const at = world(t, [0, 0, 0]), o = things[t] ??= { name: G[T[t].g].n, at: [-at[0], -at[2]], boxes: [] }, y = [], q = []
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const up of [-1, 1]) { const w = world(id, [b.c[0] + x * b.s[0] / 2, b.c[1] + up * b.s[1] / 2, b.c[2] + z * b.s[2] / 2]); y.push(w[1]); if (up < 0) q.push([-w[0], -w[2]]) }
    o.boxes.push({ q, lo: Math.min(...y), hi: Math.max(...y), n })
  }
  return Object.values(things)
}
/** How deep two flat four-cornered shapes stand in each other, and the way out for the first; null when apart. */
function depth(a, b) {
  let best = null; const mid = q => [0, 1].map(i => q.reduce((s, p) => s + p[i], 0) / q.length)
  for (const q of [a, b]) for (let i = 0; i < q.length; i++) {
    const p = q[i], r = q[(i + 1) % q.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]); if (l < 1e-4) continue
    const n = [(r[1] - p[1]) / l, (p[0] - r[0]) / l], on = s => s.map(v => v[0] * n[0] + v[1] * n[1]), A = on(a), B = on(b)
    const d = Math.min(Math.max(...A) - Math.min(...B), Math.max(...B) - Math.min(...A)); if (d <= 0) return null
    if (!best || d < best.d) { const m = mid(a), k = mid(b), s = (m[0] - k[0]) * n[0] + (m[1] - k[1]) * n[1] < 0 ? -1 : 1; best = { d, way: [n[0] * s, n[1] * s] } }
  }
  return best
}
const inside = (p, q) => { let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (s && c * s < 0) return false; s = c || s } return true }

const spot = q => [0, 1].map(i => q.reduce((s, p) => s + p[i], 0) / q.length)
let hits = 0, looked = 0; const lands = fs.readdirSync(World + '/Built').filter(l => fs.existsSync(`${World}/Built/${l}/Tiles`) && (!only.length || only.includes(l)))
for (const land of lands) {
  const f = [land, land.replace(/^azureFoothills$/, 'foothills')].map(n => `${World}/Regions/${n}.json`).reverse().find(fs.existsSync); if (!f) continue
  const places = (JSON.parse(fs.readFileSync(f, 'utf8')).places || []).filter(p => p.near && p.model && (all || p.exact)); if (!places.length) { console.log(`${land}: no exact place`); continue }
  const cache = {}, tile = (a, b) => cache[a + '_' + b] ??= (n => fs.existsSync(n) ? readTile(n) : [])(`${World}/Built/${land}/Tiles/T${a}_${b}.unity`)
  const rf = `${Out}/${land}-roads.txt`, roads = fs.existsSync(rf) ? fs.readFileSync(rf, 'utf8').trim().split(/\r?\n/).map(l => { const [n, p] = l.split('|'); return { n, p: (p || '').split(';').map(x => x.split(',').map(Number)) } }) : []
  console.log(`${land}: ${places.length} place${places.length > 1 ? 's' : ''}${roads.length ? '' : ' (no roads file)'}`)
  const found = []
  for (const p of places) {
    const [e, n] = p.near, r = Math.max(...(p.size || [10, 10]).slice(0, 2)) / 2 + NEAR, things = []
    for (let a = Math.floor((-e - r) / Size); a <= Math.floor((-e + r) / Size); a++) for (let b = Math.floor((-n - r) / Size); b <= Math.floor((-n + r) / Size); b++) things.push(...tile(a, b))
    const front = (p.facing ?? 180) * Math.PI / 180, W = [Math.cos(front), -Math.sin(front)], D = [Math.sin(front), Math.cos(front)], [w2, d2] = (p.size || [10, 10]).map(k => k / 2)
    const plot = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [e + W[0] * x * w2 + D[0] * z * d2, n + W[1] * x * w2 + D[1] * z * d2])
    const base = p.model.replace(/^.*[/:]/, ''), own = things.filter(t => t.name.replace(/Open$/, '') === base && Math.hypot(t.at[0] - e, t.at[1] - n) < (all ? 60 : 3)).sort((x, y) => Math.hypot(x.at[0] - e, x.at[1] - n) - Math.hypot(y.at[0] - e, y.at[1] - n))[0]
    if (!own) { if (all) continue; console.log(`  ${p.id}: no boxes of its own in the tiles; only its ground is measured`); found.push({ p, own: { name: base, at: [e, n], boxes: [] }, things, plot }); continue }
    if (p.id === move[0]) { // the same boxes, set down elsewhere
      const s = [move[1] - e, move[2] - n], to = q => q.map(k => [k[0] + s[0], k[1] + s[1]]); console.log(`  ${p.id} tried at ${move[1]} E, ${move[2]} N`)
      const moved = { ...own, boxes: own.boxes.map(b => ({ ...b, q: to(b.q) })) }; found.push({ p: { ...p, near: [+move[1], +move[2]] }, own: moved, things: things.filter(t => t !== own), plot: to(plot) }); continue
    }
    found.push({ p, own, things, plot })
  }
  const isPlace = new Map(found.map(x => [x.own.name + x.own.at.map(k => k.toFixed(1)), x.p.id]))
  for (const { p, own, things, plot } of found) {
    looked++; const lines = [], seen = {}
    for (const t of things) {
      if (t === own || t.name === own.name && Math.hypot(t.at[0] - own.at[0], t.at[1] - own.at[1]) < 0.01) continue
      let worst = null
      for (const x of own.boxes) for (const y of t.boxes) { const up = Math.min(x.hi, y.hi) - Math.max(x.lo, y.lo); if (up < Least) continue; const d = depth(x.q, y.q); if (d && d.d > Least && (!worst || d.d > worst.d)) worst = { ...d, up, at: spot(y.q) } }
      if (!worst && !all) for (const y of t.boxes) { const d = Math.max(...y.q.map((a, i) => Math.hypot(a[0] - y.q[(i + 1) % 4][0], a[1] - y.q[(i + 1) % 4][1]))) >= 2 && depth(plot, y.q); if (d && d.d > 0.5 && (!worst || d.d > worst.d)) worst = { ...d, soft: true, at: spot(y.q) } }
      if (!worst) continue; const key = t.name + t.at.map(k => k.toFixed(1)); if (seen[key]) continue; seen[key] = 1; const id = isPlace.get(key)
      if (worst.soft) { lines.push([-1 / worst.d, `    (stands ${worst.d.toFixed(1)} m on its ground, not touching: ${t.name}${id ? `, the place ${id}` : ''} at ${(t.at[0] || t.at[1] ? t.at : worst.at).map(k => k.toFixed(0)).join(' E, ')} N)`]); continue }
      lines.push([worst.d, `    ${worst.d.toFixed(1)} m into ${t.name}${id ? ` (the place ${id})` : ''} at ${(t.at[0] || t.at[1] ? t.at : worst.at).map(k => k.toFixed(0)).join(' E, ')} N; ${worst.up.toFixed(1)} m of height in common; away: ${worst.way.map(k => (k * worst.d).toFixed(1)).join(', ')} E,N`])
    }
    for (const w of roads) { let k = 0, at; for (const q of w.p) if (own.boxes.some(b => b.hi - b.lo > 0.5 && inside(q, b.q))) { k++; at ??= q } if (k) lines.push([0.01 * k, `    the middle of the road ${w.n} runs through it (${k} points, first ${at.map(Math.round).join(' E, ')} N)`]) }
    if (lines.length) { if (lines.some(l => l[0] > 0)) hits++; console.log(`  ${p.id} (${own.name}, ${own.boxes.length} boxes) at ${p.near.join(' E, ')} N`); for (const l of lines.sort((a, b) => b[0] - a[0])) console.log(l[1]) }
  }
}
console.log(`${looked} places looked at, ${hits} touch something`)
