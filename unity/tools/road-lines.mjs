// The middle of every cart road of the built lands, for the wheel ruts in the ground's paint (RoadsNear.cs, Shaders/Ruts.hlsl).
// A built land keeps no list of its roads, so this takes them from what the land's own build wrote down:
//
//   node unity/tools/road-lines.mjs            writes Assets/Resources/RoadLines.bytes; run it after any land was built, before the pack
//   node unity/tools/road-lines.mjs --check    writes nothing; exit 1 when the file is no longer what the builds say
//
// Only what a cart uses: the kinds imperial, avenue, country and mountain, and the streets of villages. No footpath, and no street of a city.
// The file: int32 roads; then for each: float32 half its width, int32 points, int32 east and north of the first in decimetres,
// and for each point after it two signed bytes, east and north from the last, in decimetres (a point about every 4 m).
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const unity = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(unity, 'out')
const file = join(unity, 'AscendantDaoSteam/Assets/Resources/RoadLines.bytes'), plans = join(unity, 'AscendantDaoSteam/Assets/World/Regions')
const Carts = new Set(['imperial', 'avenue', 'country', 'mountain'])
const wrong = [], parts = []; let roads = 0, length = 0

for (const name of readdirSync(plans).filter(f => f.endsWith('.json') && f !== 'azureFoothills.json').sort()) {
  const id = name.slice(0, -5), plan = JSON.parse(readFileSync(join(plans, name), 'utf8')); if (!plan.roads?.list) continue
  // The Foothills' ways have no land's name before them; a file that has it is an old one.
  const ways = join(out, id === 'foothills' ? 'roads.txt' : id + '-roads.txt'), report = join(out, (id === 'foothills' ? 'azureFoothills' : id) + '-report.txt')
  if (!existsSync(ways)) { wrong.push(id + ': no ' + ways); continue }
  if (!existsSync(report) || Math.abs(statSync(ways).mtimeMs - statSync(report).mtimeMs) > 120000) { wrong.push(id + ': its roads and its report are of two different builds'); continue }
  const kind = Object.fromEntries(plan.roads.list.map(r => [r.id, r.kind])); let of = 0
  for (const line of readFileSync(ways, 'utf8').split(/\r?\n/).filter(Boolean)) {
    const [road, text] = line.split('|'), k = kind[road] ?? (/Street(Back|Bank|\d)/.test(road) && !/^city/.test(road) ? 'village' : null); if (k !== 'village' && !Carts.has(k)) continue
    const all = text.split(';').map(p => p.split(',').map(v => Math.round(Number(v) * 10))), pts = all.filter((p, i) => i % 2 === 0 || i === all.length - 1); if (pts.length < 3) continue
    const b = Buffer.alloc(16 + (pts.length - 1) * 2); b.writeFloatLE((k === 'village' ? 4 : plan.roads.kinds[k].width) / 2, 0); b.writeInt32LE(pts.length, 4); b.writeInt32LE(pts[0][0], 8); b.writeInt32LE(pts[0][1], 12)
    for (let i = 1; i < pts.length; i++) for (let c = 0; c < 2; c++) {
      const d = pts[i][c] - pts[i - 1][c]; if (d < -127 || d > 127) wrong.push(id + ' ' + road + ': a step of ' + d / 10 + ' m, too long for the file'); else b.writeInt8(d, 14 + i * 2 + c)
    }
    parts.push(b); roads++; of++; length += (all.length - 1) * 2
  }
  if (!of) wrong.push(id + ': not one cart road')
}

const head = Buffer.alloc(4); head.writeInt32LE(roads, 0); const data = Buffer.concat([head, ...parts]), was = existsSync(file) ? readFileSync(file) : null
wrong.forEach(w => console.log('FAIL ' + w))
if (process.argv.includes('--check')) { const same = !!was && was.equals(data); console.log((same ? 'PASS' : 'FAIL') + ' RoadLines.bytes ' + (same ? 'is' : 'is NOT') + ' what the builds say'); process.exit(same && !wrong.length ? 0 : 1) }
if (wrong.length) { console.log('nothing written'); process.exit(1) }
writeFileSync(file, data); console.log(roads + ' roads, about ' + (length / 1000).toFixed(0) + ' km, ' + (data.length / 1024).toFixed(0) + ' KB')
