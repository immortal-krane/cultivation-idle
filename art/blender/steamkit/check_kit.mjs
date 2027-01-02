// Holds the kit's models against what the client counts on, straight from the .glb files: no Blender and no Unity needed.
//
//   node art/blender/steamkit/check_kit.mjs [--since <commit>] [--sheet steamKit_x,steamKit_y] [--names a,b] [--all] [--list]
//
// --since: every .glb changed or new since that commit (4110d577 if nothing is named). --list also prints what is only worth a look.
//
// WRONG  the row in kit.json is missing or tells another model: its triangles, the levels of detail it should have, a material the client
//        does not know, a box that is empty or upside down, a number that is not one, a model over the 6 MB limit, no ground under a building
// LOOK   may well be meant: wider than its row says, off its middle, open edges, few faces turned the wrong way, over the triangle budget,
//        nothing to bump into though it is large. The kit's own habits: `roofTop` is the ridge, so a finial or a chimney stands over it; a door,
//        a bridge and a chain have their origin at the hinge or the end; a cavern's one shell is seen from inside
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HOME = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const KIT = join(HOME, 'art', 'models', 'steam', 'kit')
const args = process.argv.slice(2)
const arg = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const kit = JSON.parse(readFileSync(join(KIT, 'kit.json'), 'utf8'))
const rows = new Map(kit.variants.map((v) => [v.name, v]))
const sheets = new Set(['steamKit', ...kit.sheets.map((s) => s.name)])

let names
if (args.includes('--all')) names = readdirSync(KIT).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4))
else if (arg('--names')) names = arg('--names').split(',')
else if (arg('--sheet')) names = kit.variants.filter((v) => arg('--sheet').split(',').includes(v.sheet)).map((v) => v.name)
else {
  const git = (...a) => execFileSync('git', ['-c', 'core.safecrlf=false', ...a, '--', 'art/models/steam/kit'], { cwd: HOME, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n')
  names = [...new Set([...git('diff', '--name-only', arg('--since') ?? '4110d577'), ...git('ls-files', '-o', '--exclude-standard')])].filter((f) => /kit\/[^/]+\.glb$/.test(f)).map((f) => f.split('/').pop().slice(0, -4))
}

// A budget per level of detail, by how much ground the piece covers: a bowl may not cost what a hall does.
const budget = (v) => { const area = v.w * v.d; return area < 4 ? 4000 : area < 40 ? 6000 : area < 150 ? 14000 : 34000 }
const LIMIT = 6 * 1024 * 1024
const FACING = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
const READ = { 5121: [1, 'readUInt8'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5126: [4, 'readFloatLE'] }

function open(path) {
  const data = readFileSync(path)
  if (data.toString('latin1', 0, 4) !== 'glTF') throw new Error('not a .glb')
  const long = data.readUInt32LE(12)
  const g = JSON.parse(data.toString('utf8', 20, 20 + long))
  const bin = 28 + long
  const read = (i) => {
    const a = g.accessors[i], view = g.bufferViews[a.bufferView], k = FACING[a.type], [size, how] = READ[a.componentType]
    const step = view.byteStride ?? size * k, from = bin + (view.byteOffset ?? 0) + (a.byteOffset ?? 0), out = new Float64Array(a.count * k)
    for (let n = 0; n < a.count; n++) for (let j = 0; j < k; j++) out[n * k + j] = data[how](from + n * step + j * size)
    return out
  }
  return { g, read, bytes: data.length }
}

/** A mesh's corners in Blender's axes (z up, the front at -y), with the node's own move, and its triangles. */
function mesh({ g, read }, node) {
  const at = [], tris = [], normals = [], mats = new Set(), t = node.translation ?? [0, 0, 0], s = node.scale ?? [1, 1, 1]
  if (node.rotation && Math.abs(Math.abs(node.rotation[3]) - 1) > 1e-6) throw new Error(node.name + ' is turned')
  for (const p of g.meshes[node.mesh].primitives) {
    const v = read(p.attributes.POSITION), nn = p.attributes.NORMAL !== undefined ? read(p.attributes.NORMAL) : null, base = at.length
    for (let i = 0; i < v.length; i += 3) { at.push([v[i] * s[0] + t[0], -(v[i + 2] * s[2] + t[2]), v[i + 1] * s[1] + t[1]]); normals.push(nn ? [nn[i], -nn[i + 2], nn[i + 1]] : null) }
    const f = p.indices !== undefined ? read(p.indices) : v.map((_, i) => i)
    for (let i = 0; i + 2 < f.length; i += 3) tris.push([base + f[i], base + f[i + 1], base + f[i + 2]])
    if (p.material !== undefined) mats.add(g.materials[p.material].name)
  }
  return { at, tris, normals, mats }
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const box = (at) => at.reduce((b, p) => { for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], p[k]); b[k + 3] = Math.max(b[k + 3], p[k]) } return b }, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9])

/** The corners at one place taken as one: each run of joined faces, how many edges have a face at one side only, and what it encloses. */
function parts({ at, tris }) {
  const id = new Map(), key = (p) => p.map((c) => Math.round(c * 5000)).join(), of = at.map((p) => { const k = key(p); if (!id.has(k)) id.set(k, id.size); return id.get(k) })
  const up = [...Array(id.size).keys()], root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }
  for (const t of tris) { up[root(of[t[0]])] = root(of[t[1]]); up[root(of[t[1]])] = root(of[t[2]]) }
  const edges = new Map(), vol = new Map()
  for (const t of tris) {
    const [a, b, c] = t.map((i) => of[i]); if (a === b || b === c || a === c) continue
    const r = root(a), o = at[t[0]]
    for (const [i, j] of [[a, b], [b, c], [c, a]]) { const k = i < j ? `${i},${j}` : `${j},${i}`; const e = edges.get(k) ?? [0, 0, r]; e[i < j ? 0 : 1]++; edges.set(k, e) }
    const v = vol.get(r) ?? { sum: 0, area: 0, from: o }; v.area += Math.hypot(...cross(sub(at[t[1]], o), sub(at[t[2]], o))) / 2; v.sum += dot(sub(at[t[0]], v.from), cross(sub(at[t[1]], v.from), sub(at[t[2]], v.from))) / 6; vol.set(r, v)
  }
  let openEdges = 0; const holed = new Set()
  for (const [f, b, r] of edges.values()) if (f !== b) { openEdges++; holed.add(r) }
  // cloth and leaves are two faces back to back: they enclose next to nothing, on either side of nought
  const inside = [...vol.entries()].filter(([r, v]) => !holed.has(r) && v.sum < -0.004 * v.area ** 1.5)
  return { openEdges, edges: edges.size, inside: inside.length, solids: vol.size - holed.size }
}

const wrong = [], look = []
const KNOWN = [/^steamKit(_\w+)?$/, /^mm_(plaster|darkTimber|redLacquer|roofTiles|stoneFoundation|doorsShutters|canopyFabric|avenuePaving)(_[0-9a-f]{6})?$/, /^glow_[0-9a-f]{6}$/, /^own_(pondWater|grassBlade|caveSky|cliffRock|flame|coals|(glass|ashRock)_[0-9a-f]{6}|cave(Rock|Floor)(_dry)?_[0-9a-f]{6})$/]
let seen = 0
for (const name of names.sort()) {
  const W = (s) => wrong.push([name, s]), L = (s) => look.push([name, s]), v = rows.get(name), path = join(KIT, name + '.glb')
  if (!existsSync(path)) { W('there is no such file'); continue }
  if (!v) { W('kit.json does not list it'); continue }
  let file, m = {}, cols = []
  try {
    file = open(path)
    for (const n of file.g.nodes) {
      if (n.mesh === undefined) continue
      const lod = /_LOD(\d)$/.exec(n.name)
      if (lod) { if (!n.name.startsWith(name + '_LOD')) W(`its mesh is called ${n.name}`); m['LOD' + lod[1]] = mesh(file, n) } else if (/^COL_/.test(n.name)) cols.push([n.name, mesh(file, n)]); else W(`a mesh of another name: ${n.name}`)
    }
  } catch (e) { W('cannot be read: ' + e.message); continue }
  seen++
  if (file.bytes > LIMIT) W(`${(file.bytes / 1048576).toFixed(1)} MB`)
  if (file.bytes !== v.bytes) L(`${file.bytes} bytes, its row says ${v.bytes}`)
  const want = v.kit === 'prop' || v.kit === 'room' || v.kit === 'leaf' || v.kit === 'yardleaf' || v.kit === 'cavern' ? ['LOD0'] : v.kit === 'stall' ? ['LOD0', 'LOD1'] : ['LOD0', 'LOD1', 'LOD2']
  for (const l of want) {
    if (!m[l]) { W(`no ${l}`); continue }
    if (m[l].tris.length !== v.triangles[l]) W(`${l} has ${m[l].tris.length} triangles, its row says ${v.triangles[l]}`)
    if (m[l].at.some((p) => p.some((c) => !Number.isFinite(c)))) W(`${l} has a corner that is nowhere`)
  }
  if (!m.LOD0) continue
  for (const [l, one] of Object.entries(m)) for (const mat of one.mats) {
    if (!KNOWN.some((k) => k.test(mat))) W(`${l} wears ${mat}, which nobody knows`)
    else if (/^steamKit/.test(mat) && (!sheets.has(mat) || mat !== (v.sheet ?? 'steamKit'))) W(`${l} wears ${mat}, its row says ${v.sheet ?? 'steamKit'}`)
    else if (l !== 'LOD0' && !/^steamKit/.test(mat)) L(`${l} wears ${mat}, not the sheet`)
  }
  for (const mat of m.LOD0.mats) if (/^(mm_|glow_|own_)/.test(mat) && !v.materials[mat]) W(`its row does not name ${mat}`)
  for (const l of [1, 2]) if (m['LOD' + l] && m['LOD' + l].tris.length > m['LOD' + (l - 1)].tris.length) W(`LOD${l} is heavier than LOD${l - 1}`)
  if (m.LOD2 && m.LOD0.tris.length > 600 && m.LOD2.tris.length > m.LOD0.tris.length * 0.6) L(`LOD2 still has ${m.LOD2.tris.length} of ${m.LOD0.tris.length}`)
  if (v.kit !== 'room' && v.kit !== 'cavern' && m.LOD0.tris.length > budget(v)) L(`${m.LOD0.tris.length} triangles on ${v.w} x ${v.d} m`)

  const b = box(m.LOD0.at), wide = b[3] - b[0], deep = b[4] - b[1], top = v.sockets?.roofTop
  if (v.kit === 'land' || v.kit === 'prop') {
    if (top !== undefined && Math.abs(top - b[5]) > 0.35 + 0.05 * Math.abs(b[5])) L(`it is ${b[5].toFixed(2)} m high, its row says ${top}`)
    if (wide > v.w * 1.35 + 0.6 || deep > v.d * 1.35 + 0.6) L(`${wide.toFixed(1)} x ${deep.toFixed(1)} m, its row says ${v.w} x ${v.d}`)
    if (wide < v.w * 0.45 && deep < v.d * 0.45) L(`only ${wide.toFixed(1)} x ${deep.toFixed(1)} m of ${v.w} x ${v.d}`)
    if (Math.abs(b[0] + b[3]) / 2 > v.w * 0.3 + 0.15 || (Math.abs(b[1] + b[4]) / 2 > v.d * 0.3 + 0.15 && Math.abs(b[4]) > 0.08)) L(`its middle is at ${((b[0] + b[3]) / 2).toFixed(2)}, ${((b[1] + b[4]) / 2).toFixed(2)}`)
    for (const l of ['LOD1', 'LOD2']) if (m[l]) { const c = box(m[l].at); if (Math.max(...b.map((x, i) => Math.abs(x - c[i]))) > 0.25 * Math.max(wide, deep, b[5] - b[2]) + 0.1) L(`${l} reaches elsewhere than the near one`) }
    if (b[2] > 0.06 && b[1] < -0.001 && b[4] > 0.001) L(`it begins ${b[2].toFixed(2)} m over the ground`)
  }
  // faces whose normals (their light) look the other way. At a rope's tight bend only the light is off: the face still lies with its neighbours.
  // Wrong is a face wound against a neighbour (one sees through it), or a tenth of the model.
  const at0 = m.LOD0.at, no = m.LOD0.normals, key = (v) => at0[v].map((x) => Math.round(x * 1e4)).join(), runs = new Map();
  for (const t of m.LOD0.tris) for (let k = 0; k < 3; k++) { const e = key(t[k]) + '|' + key(t[(k + 1) % 3]); runs.set(e, (runs.get(e) ?? 0) + 1); }
  let turned = 0, against = 0;
  for (const t of m.LOD0.tris) {
    if (!no[t[0]] || !(dot(cross(sub(at0[t[1]], at0[t[0]]), sub(at0[t[2]], at0[t[0]])), [0, 1, 2].map((k) => no[t[0]][k] + no[t[1]][k] + no[t[2]][k])) < -1e-9)) continue;
    turned++;
    if ([0, 1, 2].some((k) => { const a = key(t[k]), b = key(t[(k + 1) % 3]); return a !== b && runs.get(a + '|' + b) > 1 && !runs.has(b + '|' + a); })) against++;
  }
  if (against) W(`${against} faces are wound against their neighbours`);
  if (turned > m.LOD0.tris.length * 0.01) (turned > m.LOD0.tris.length * 0.1 ? W : L)(`${turned} faces look the other way than their light says`);
  const p = parts(m.LOD0)
  if (p.inside > (v.kit === 'cavern' ? 1 : 0)) L(`${p.inside} of ${p.solids} closed shapes are inside out`)
  if (p.openEdges > p.edges * 0.5) L(`${p.openEdges} of ${p.edges} edges are open`)

  for (const [n, c] of cols) {
    if (n === 'COL_MESH' || n === 'COL_SHELL') continue
    const q = box(c.at)
    if ([0, 1, 2].some((k) => q[k + 3] - q[k] < 0.004)) W(`${n} is flat`)
    // Which way the faces look counts only where the game stands on the shape itself. KitStreet.cs (Place) wraps a _RAMP anew (convex) and makes a
    // box of the bounds of every other COL_ but a _MESH
    if (/_MESH/.test(n) && parts(c).inside) W(`${n} is inside out`)
    if (q[0] < b[0] - 1.5 || q[1] < b[1] - 1.5 || q[3] > b[3] + 1.5 || q[4] > b[4] + 1.5 || q[5] > b[5] + 1) L(`${n} stands out of the model`)
  }
  if (!cols.length && (v.kit === 'land' || v.kit === 'tea') && b[5] > 0.45 && Math.max(wide, deep) > 0.9) L('nothing to bump into')
  for (const [i, s] of (v.sockets?.points ?? []).entries()) {
    const nums = s.at ? [...s.at, ...(s.stand ?? [])] : [s.x, s.y, s.z ?? 0]
    if (nums.some((c) => typeof c !== 'number' || !Number.isFinite(c))) W(`point ${s.name ?? i} is nowhere`)
    else if (Math.abs(nums[0]) > v.w + 4 || Math.abs(nums[1]) > v.d + 4) L(`point ${s.name} is ${nums[0]}, ${nums[1]}`)
  }
}
const kinds = {}
for (const [n, s] of look) { const k = s.replace(/-?[\d.]+/g, '#').replace(/COL_#\S*/, 'COL_#').replace(/point \S+/, 'point').replace(/(mm|glow|own)_\S+/, 'a texture'); (kinds[k] ??= []).push([n, s]) }
for (const [n, s] of wrong) console.log('WRONG', n + ':', s)
for (const [k, l] of Object.entries(kinds).sort((a, b) => b[1].length - a[1].length)) { console.log(`LOOK  ${l.length} x ${k}   ${l.slice(0, 4).map((x) => x[0]).join(', ')}`); if (args.includes('--list')) for (const [n, s] of l) console.log('        ', n + ':', s) }
console.log(`${seen} models read, ${wrong.length} wrong, ${look.length} to look at`)
process.exit(wrong.length ? 1 : 0)
