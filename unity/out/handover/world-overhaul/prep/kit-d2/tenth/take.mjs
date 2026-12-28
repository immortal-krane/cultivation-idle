// The tenth part into another checkout's kit: only its own files, and only its own rows of kit.json. Nothing else there is touched.
//   node unity/out/handover/world-overhaul/prep/kit-d2/tenth/take.mjs <the other checkout> [--redland] [--write]
// Without --write it only says what it would do. --redland takes Red Dust's new set and nothing else: only when Red Dust is built.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../../../../..')
const [to] = process.argv.slice(2).filter(a => !a.startsWith('--')), red = process.argv.includes('--redland'), write = process.argv.includes('--write')
if (!to) throw new Error('name the other checkout')
const KIT = 'art/models/steam/kit/', from = path.join(root, KIT), into = path.join(to, KIT)
if (path.resolve(from) === path.resolve(into)) throw new Error('that is this checkout')
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), json = f => JSON.parse(read(f)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// kit.json as text, a block for each row, so the rows that stay keep every letter
function cut(text) {
  const L = text.split('\n'), a = L.indexOf(' "variants": ['), rows = new Map()
  let e = a + 1
  while (L[e] === '  {') {
    let q = e
    while (!/^ {2}\},?$/.test(L[q])) q++
    const b = [...L.slice(e, q), '  }'].join('\n')
    rows.set(JSON.parse(b).name, b)
    e = q + 1
  }
  if (a < 0 || !rows.size) throw new Error('kit.json does not look as expected')
  return { head: L.slice(0, a + 1).join('\n'), rows, tail: L.slice(e).join('\n') }
}

const files = [], rows = new Map()
if (red) {
  const dir = path.join(here, 'redland-new')
  for (const v of json(path.join(dir, 'kit-rows.json'))) {
    rows.set(v.name, JSON.stringify(v, null, 1).split('\n').map(l => '  ' + l).join('\n'))
    files.push([path.join(dir, v.name + '.glb'), v.name + '.glb'])
  }
  files.push([path.join(dir, 'steamKit_redland.png'), 'steamKit_redland.png'], [path.join(dir, 'redland.json'), 'sets/redland.json'])
} else {
  const ours = cut(read(path.join(from, 'kit.json'))), sets = ['lived', 'mines']
  // houses whose far model wears its own colours again (KIT-D2, "Houses that change colour far off")
  const far = ['resPoorA', 'resPoorC', 'wtLoftHouse', 'wtTallHouse', 'wtDustTallHouse', 'wtDustShopTall', 'wtShopTall'], lands = ['Soul', 'Wilds', 'Jungle', 'Fens', 'Mirage', 'Isles', 'Kunlun', 'Coast', 'Field', 'Frost', 'Cloud']
  far.push(...lands.flatMap(l => [`hm${l}TallHouse`, `hm${l}ShopTall`]))
  const names = ['resPoorD', ...far.flatMap(n => [n, n + 'Open']), ...sets.flatMap(s => json(path.join(from, `sets/${s}.json`)).variants.map(v => v.name)),
    'resCommonFRoom1', 'resCommonFRoom2', 'resCommonIRoom2', 'resCommonIRoom3', 'campPavilionOpen', 'drumTowerBase', 'cavernMine', 'cavernDen', 'cavernSpring', 'cavernHermit']
  for (const n of names) { rows.set(n, ours.rows.get(n)); files.push([path.join(from, n + '.glb'), n + '.glb']) }
  for (const s of sets) files.push([path.join(from, `steamKit_${s}.png`), `steamKit_${s}.png`], [path.join(from, `sets/${s}.json`), `sets/${s}.json`])
  for (const s of ['fallen', ...lands.map(l => 'homes' + l)]) files.push([path.join(from, `sets/${s}.json`), `sets/${s}.json`])
}
for (const [n, b] of rows) if (!b) throw new Error('no row for ' + n)

const text = read(path.join(into, 'kit.json')), k = cut(text), was = JSON.parse(text), fresh = []
for (const [n, b] of rows) {
  if (k.rows.has(n)) { if (!same(JSON.parse(k.rows.get(n)), JSON.parse(b))) k.rows.set(n, b) } else fresh.push(n)
}
const order = [...k.rows.keys()]
for (const n of fresh.filter(n => /Room\d$/.test(n)).sort()) {
  const before = order.indexOf(n.replace(/\d$/, d => d - 1))
  if (before < 0) throw new Error('no room before ' + n)
  order.splice(before + 1, 0, n)
}
order.push(...fresh.filter(n => !/Room\d$/.test(n)))
let out = [k.head, order.map(n => k.rows.get(n) ?? rows.get(n)).join(',\n'), k.tail].join('\n')
const swap = (key, list) => {
  const part = new RegExp(` "${key}": \\[[\\s\\S]*?\\n \\]`)
  if (!part.test(out)) throw new Error('no ' + key + ' in kit.json')
  out = out.replace(part, () => ` "${key}": ` + JSON.stringify(list, null, 1).split('\n').map((l, i) => (i ? ' ' + l : l)).join('\n'))
}
if (!red) {
  const main = json(path.join(from, 'kit.json'))
  const sheets = main.sheets.filter(s => ['steamKit_lived', 'steamKit_mines'].includes(s.name) && !was.sheets.some(o => o.name === s.name))
  if (sheets.length) swap('sheets', [...was.sheets, ...sheets])
  const used = new Set([...rows.values()].flatMap(b => Object.keys(JSON.parse(b).materials ?? {})).filter(m => main.mmMaterials.includes(m)))
  if ([...used].some(m => !was.mmMaterials.includes(m))) swap('mmMaterials', [...new Set([...was.mmMaterials, ...used])].sort())
}
const now = JSON.parse(out), other = now.variants.filter(v => !rows.has(v.name)), old = was.variants.filter(v => !rows.has(v.name))
if (!same(other, old)) throw new Error('a row that is not ours would change')
const change = files.filter(([a, b]) => !fs.existsSync(path.join(into, b)) || !fs.readFileSync(a).equals(fs.readFileSync(path.join(into, b))))
console.log(`${change.length} of ${files.length} files to take, ${fresh.length} new rows, ${rows.size - fresh.length} rows of today; ${other.length} other rows stay letter for letter`)
if (!write) console.log('nothing written: add --write')
else {
  for (const [a, b] of change) fs.copyFileSync(a, path.join(into, b))
  fs.writeFileSync(path.join(into, 'kit.json'), out)
  console.log('written')
}
