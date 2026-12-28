// Before a pack: does every built land still find each kit mesh it hangs on? No Unity, no Blender, changes nothing.
//   node unity/tools/kit-links.mjs [<checkout>] [--kit <folder>] [--land <name>]... [--no-shapes]
// A built land keeps links into the kit's model files: "this file, the mesh of this name", the name as a number. A model built again in Blender can
// lose a name (collision shapes are numbered anew at every build: COL_14_RAMP.002, .007), and then the land has a stair one falls through, or a house
// one does not see. Looked at: every scene, prefab and asset of World/Built, against the models Unity has now (Assets/Models/steam/kit) and against
// those it would copy in (art/models/steam/kit of the same checkout, or --kit). For each link:
//   LOST   the file has no mesh of that name
//   OTHER  the name now belongs to another part (the land's COL_3_RAMP hangs on the mesh of COL_5)
//   BOXES  the boxes the land has baked for the piece's walls and floors are not the model's any more: it was built with another form of it
//   SHAPE  a stair or floor one walks on is not as it was in the file's last version (git) with the walls the land has
// Run it while no land is being built: a land in the making is empty (EMPTY), and says nothing.
// Ends with 1 if there is any. Mend the model's names (KIT-D2.md, "Houses that change colour far off"), or build the land.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2), taken = new Set(), after = k => { const i = args.indexOf(k); if (i < 0) return null; taken.add(i).add(i + 1); return args[i + 1] }
const kitArg = after('--kit'), lands = []
args.forEach((a, i) => { if (a === '--land') { lands.push(args[i + 1]); taken.add(i).add(i + 1) } })
const ROOT = path.resolve(args.find((a, i) => !a.startsWith('--') && !taken.has(i)) ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'))
const ASSETS = path.join(ROOT, 'unity/AscendantDaoSteam/Assets'), HAS = path.join(ASSETS, 'Models/steam/kit'), NEXT = path.resolve(kitArg ?? path.join(ROOT, 'art/models/steam/kit')), BUILT = path.join(ASSETS, 'World/Built')

// Unity's number for a part of an imported file: xxHash64 of "Type:<kind>-><the importer's name for it>0", read as a signed number
const M = (1n << 64n) - 1n, P = [11400714785074694791n, 14029467366897019727n, 1609587929392839161n, 9650029242287828579n, 2870177450012600261n]
const rot = (x, r) => ((x << r) | (x >> (64n - r))) & M, mul = (a, b) => (a * b) & M, add = (a, b) => (a + b) & M, step = (a, i) => mul(rot(add(a, mul(i, P[1])), 31n), P[0])
function xx(b) {
  const n = b.length
  let p = 0, h = P[4]
  if (n >= 32) {
    const v = [add(P[0], P[1]), P[1], 0n, -P[0] & M]
    for (; p <= n - 32; p += 32) for (let i = 0; i < 4; i++) v[i] = step(v[i], b.readBigUInt64LE(p + 8 * i))
    h = add(add(rot(v[0], 1n), rot(v[1], 7n)), add(rot(v[2], 12n), rot(v[3], 18n)))
    for (const q of v) h = add(mul(h ^ step(0n, q), P[0]), P[3])
  }
  h = add(h, BigInt(n))
  for (; p + 8 <= n; p += 8) h = add(mul(rot(h ^ step(0n, b.readBigUInt64LE(p)), 27n), P[0]), P[3])
  if (p + 4 <= n) { h = add(mul(rot(h ^ mul(BigInt(b.readUInt32LE(p)), P[0]), 23n), P[1]), P[2]); p += 4 }
  for (; p < n; p++) h = mul(rot(h ^ mul(BigInt(b[p]), P[4]), 11n), P[0])
  h ^= h >> 33n; h = mul(h, P[1]); h ^= h >> 29n; h = mul(h, P[2]); h ^= h >> 32n
  return h
}
const known = new Map()
export const linkOf = name => { if (!known.has(name)) known.set(name, BigInt.asIntN(64, xx(Buffer.from(`Type:Mesh->meshes/${name}0`))).toString()); return known.get(name) }

/** A model file's meshes by their link: { part, name, shape() }, the shape as the points of all its corners, in order of their size. */
export function meshes(b) {
  const n = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n), out = new Map(), used = new Set()
  const at = i => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], o = (v.byteOffset || 0) + (a.byteOffset || 0), w = { SCALAR: 1, VEC3: 3 }[a.type], [z, get] = { 5126: [4, 'readFloatLE'], 5125: [4, 'readUInt32LE'], 5123: [2, 'readUInt16LE'], 5121: [1, 'readUInt8'] }[a.componentType]
    return { count: a.count, get: (k, c) => bin[get](o + k * (v.byteStride || w * z) + c * z) }
  }
  g.meshes.forEach((m, k) => {
    let name = m.name
    for (let i = 0; used.has(name); i++) name = `${m.name}_${i}`
    used.add(name)
    const part = g.nodes.find(d => d.mesh === k)?.name
    const box = () => { const a = g.accessors[m.primitives[0].attributes.POSITION], lo = a.min, hi = a.max; return [-(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]] }
    out.set(linkOf(name), { name, part, box, shape: () => m.primitives.flatMap(p => {
      const V = at(p.attributes.POSITION), I = p.indices === undefined ? { count: V.count, get: i => i } : at(p.indices), tris = []
      for (let i = 0; i + 2 < I.count; i += 3) tris.push([0, 1, 2].map(j => [0, 1, 2].map(c => Math.round(V.get(I.get(i + j, 0), c) * 1000)).join()).sort().join('/'))
      return tris
    }).sort().join('|') })
  })
  return out
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const guids = new Map()
  for (const f of fs.readdirSync(HAS)) if (f.endsWith('.glb.meta')) guids.set(/guid: (\w+)/.exec(fs.readFileSync(path.join(HAS, f), 'utf8'))[1], f.slice(0, -9))
  const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(d, e.name)) : /\.(unity|prefab|asset)$/.test(e.name) ? [path.join(d, e.name)] : [])
  const stands = new Map() // land|model|its baked boxes -> { n, first, boxes }
  const links = new Map() // land|model|number|the land's name for it -> { n, first, time }
  let read = 0
  const seenLands = new Map(), empty = []
  for (const land of fs.readdirSync(BUILT, { withFileTypes: true }).filter(e => e.isDirectory() && e.name !== 'KitStreet' && (!lands.length || lands.includes(e.name))).map(e => e.name)) {
    let count = 0
    for (const f of files(path.join(BUILT, land))) {
      const raw = fs.readFileSync(f)
      if (raw.toString('latin1', 0, 5) !== '%YAML') continue // terrain and the like: no kit mesh in it
      read++
      const time = fs.statSync(f).mtimeMs, text = raw.toString('latin1'), docs = text.split('\n--- !u!'), names = new Map()
      for (const b of docs) if (b.startsWith('1 &')) names.set(/&(-?\d+)/.exec(b)[1], /\n  m_Name: (.*)/.exec(b)?.[1].trim())
      const father = new Map(), turned = new Set(), box = new Map(), house = new Map(), of = b => /m_GameObject: \{fileID: (-?\d+)/.exec(b)?.[1]
      for (const b of docs) if (b.startsWith('4 &')) {
        father.set(of(b), /m_Father: \{fileID: (-?\d+)/.exec(b)?.[1])
        if (/m_LocalScale: \{x: -/.test(b)) turned.add(of(b)) // a mirrored house's box, turned by hand (FoothillsRooms.cs Unmirror)
      }
      for (const b of docs) {
        const go = /^(33|65) &/.test(b) && of(b), up = go && father.get(go), as = go && names.get(go)
        if (!up || !as) continue
        if (b.startsWith('33')) { const model = /_LOD\d$/.test(as) && guids.get(/m_Mesh: \{fileID: -?\d+, guid: (\w+)/.exec(b)?.[1]); if (model) house.set(up, model) }
        else if (as.startsWith('COL_')) {
          const v = k => { const m = new RegExp(k + ': \\{x: ([^,]+), y: ([^,]+), z: ([^}]+)\\}').exec(b); return [+m[1], +m[2], +m[3]] }
          if (!box.has(up)) box.set(up, new Map())
          const at = v('m_Center')
          if (turned.has(go)) at[0] = -at[0]
          box.get(up).set(as, [...at, ...v('m_Size')])
        }
      }
      const looks = new Map()
      for (const [up, model] of house) {
        const boxes = box.get(up) ?? new Map(), key = [land, model, [...boxes].sort().map(([k, v]) => k + v.map(q => q.toFixed(2))).join(';')].join('|')
        looks.set(model, boxes)
        if (stands.has(key)) stands.get(key).n++; else stands.set(key, { land, model, n: 1, first: path.basename(f), boxes })
      }
      for (const b of docs) for (const [, id, g] of b.matchAll(/m_(?:Mesh|SharedMesh): \{fileID: (-?\d+), guid: (\w+)/g)) {
        const model = guids.get(g)
        if (!model) continue
        count++
        const as = names.get(/m_GameObject: \{fileID: (-?\d+)/.exec(b)?.[1]) ?? '', key = [land, model, id, as].join('|'), had = links.get(key)
        if (had) { had.n++; had.time = Math.min(had.time, time) } else links.set(key, { n: 1, first: path.basename(f), time, boxes: looks.get(model) })
      }
    }
    if (count) seenLands.set(land, count); else if (!['Rough', 'World'].includes(land)) empty.push(land)
  }
  const open = new Map(), load = (dir, model) => { const k = path.join(dir, model + '.glb'); if (!open.has(k)) open.set(k, fs.existsSync(k) ? meshes(fs.readFileSync(k)) : null); return open.get(k) }
  const past = new Map(), git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] })
  function before(model, time) { // the file's versions, newest first, that the land may have been built with
    if (!past.has(model)) past.set(model, git('log', '--all', '--format=%H %ct', '--', `art/models/steam/kit/${model}.glb`).toString().trim().split('\n').filter(Boolean).map(l => { const [h, t] = l.split(' '); return { h, t: t * 1000, m: null } }))
    return past.get(model).filter(v => v.t <= time + 6 * 3600e3)
  }
  /** The parts whose baked box is not the model's: within 5 mm, X the other way round in Unity. */
  function moved(boxes, m) {
    const off = [], parts = [...m.values()].filter(q => q.part?.startsWith('COL_') && !/_RAMP|_MESH|_SHELL/.test(q.part)), had = new Set()
    for (const q of parts) {
      const was = boxes.get(q.part), now = q.box()
      had.add(q.part)
      if (!was || now.some((v, i) => Math.abs(v - was[i]) > 0.005)) off.push(q.part)
    }
    return [...off, ...[...boxes.keys()].filter(k => !had.has(k))]
  }
  const bad = [], tested = { links: 0, shapes: 0, noPast: 0 }
  for (const l of stands.values()) if (l.boxes.size) for (const [where, dir] of [['in Unity', HAS], ['to be copied in', NEXT]]) {
    const m = load(dir, l.model), off = m && moved(l.boxes, m)
    if (off?.length) bad.push([l.land, l.model, off.length + ' of ' + l.boxes.size, 'BOXES', where, off.slice(0, 6).join(' '), l])
  }
  for (const [key, l] of links) {
    const [land, model, id, as] = key.split('|'), now = load(HAS, model)
    tested.links += l.n
    for (const [where, dir] of [['in Unity', HAS], ['to be copied in', NEXT]]) {
      const m = dir === HAS ? now : load(dir, model)
      if (!m) { if (dir === HAS) bad.push([land, model, as, 'LOST', where, 'the file is gone', l]); continue }
      const hit = m.get(id)
      if (!hit) { bad.push([land, model, as, 'LOST', where, now?.get(id)?.name ?? 'number ' + id, l]); continue }
      if (as.startsWith('COL_') && hit.part !== as) { bad.push([land, model, as, 'OTHER', where, `${hit.name} is ${hit.part}`, l]); continue }
      if (!as.startsWith('COL_') || args.includes('--no-shapes')) continue
      let was = null
      for (const v of before(model, l.time)) {
        try { v.m ??= meshes(git('show', `${v.h}:art/models/steam/kit/${model}.glb`)) } catch { v.m = new Map() }
        if (v.m.has(id) && (!l.boxes || !moved(l.boxes, v.m).length)) { was = v.m.get(id); break }
      }
      if (!was) { tested.noPast++; continue }
      tested.shapes++
      if (was.shape() !== hit.shape()) bad.push([land, model, as, 'SHAPE', where, hit.name, l])
    }
  }
  console.log(`${ROOT}\n${read} files of ${seenLands.size} lands, ${tested.links} links to ${new Set([...links.keys()].map(k => k.split('|')[1])).size} kit models; ${[...stands.values()].reduce((a, l) => a + l.n, 0)} pieces' baked boxes looked at; stairs and floors compared with the old ones: ${tested.shapes}, no old one found for ${tested.noPast}`)
  console.log([...seenLands].map(([l, n]) => `${l} ${n}`).join(', '))
  for (const [land, model, as, what, where, say, l] of bad) console.log(`${what.padEnd(6)} ${land.padEnd(18)} ${model.padEnd(26)} ${as.padEnd(22)} ${where}: ${say} (${l.n} times, first in ${l.first})`)
  empty.push(...lands.filter(l => !seenLands.has(l) && !empty.includes(l)))
  for (const l of empty) console.log(`EMPTY  ${l}: no link to the kit in it: not built, or being built now`)
  const fine = !bad.length && !empty.length && seenLands.size > 0
  console.log(fine ? 'PASS: every link finds its mesh' : `FAIL: ${bad.length} kinds of link, ${empty.length} empty lands, ${seenLands.size} lands read`)
  process.exitCode = fine ? 0 : 1
}
