// The stretch of road by each roadside shelter, for the people who walk there and wait out a storm in it (Crowd.Road.cs).
// A built land keeps its shelters but not its roads, so this takes both from what the land's own build wrote down:
//
//   node unity/tools/shelter-roads.mjs            writes Assets/Resources/ShelterRoads.txt; run it after any land was built, before the pack
//   node unity/tools/shelter-roads.mjs --check    writes nothing; exit 1 when the file is no longer what the builds say
//
// One line a shelter: its id|which of the points is nearest to it|east,north east,north ... (a point about every 4 m, 112 m each way at most).
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const unity = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(unity, 'out')
const file = join(unity, 'AscendantDaoSteam/Assets/Resources/ShelterRoads.txt')
const Each = 56 // road points (one every 2 m) kept on each side of the shelter
const wrong = [], lines = [], lone = []

for (const name of readdirSync(out).filter(f => f.endsWith('-report.txt')).sort()) {
  const id = name.slice(0, -'-report.txt'.length)
  const report = join(out, name), found = [...readFileSync(report, 'utf8').matchAll(/ \((shelter_(\w+?)_\d+)\) at (-?\d+) E, (-?\d+) N(?:, -?\d+ m, (\d+) m from a road)?/g)].filter(m => m[2] === id)
  if (!found.length) continue
  // The Foothills' ways have no land's name before them; a file that has it is an old one.
  const ways = join(out, id === 'azureFoothills' ? 'roads.txt' : id + '-roads.txt')
  if (!existsSync(ways)) { wrong.push(id + ': no ' + ways); continue }
  if (Math.abs(statSync(ways).mtimeMs - statSync(report).mtimeMs) > 120000) { wrong.push(id + ': its roads and its report are of two different builds'); continue }
  const roads = readFileSync(ways, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('|')[1].split(';').map(p => p.split(',').map(Number)))
  for (const [, shelter, , e, n, told] of found) {
    let best = { off: Infinity }
    for (const road of roads) road.forEach((p, i) => { const off = Math.hypot(p[0] - e, p[1] - n); if (off < best.off) best = { off, road, i } })
    // By a lane that is no road of the land: the build says so itself. It is a roof like any other, only nobody walks the road by it.
    if (best.off > 16 && Number(told) >= 16) { lone.push(shelter + ' (' + told + ' m)'); continue }
    if (best.off > 16) { wrong.push(shelter + ': the nearest road is ' + best.off.toFixed(0) + ' m off'); continue }
    const from = Math.max(0, best.i - Each) + (Math.min(best.i, Each) % 2), points = []; let at = 0
    for (let i = from; i <= Math.min(best.road.length - 1, best.i + Each); i += 2) { if (i === best.i) at = points.length; points.push(best.road[i].map(v => v.toFixed(1)).join(',')) }
    lines.push(shelter + '|' + at + '|' + points.join(' '))
  }
}

const text = lines.join('\n') + '\n', was = existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : ''
if (lone.length) console.log('by no road, so without walkers: ' + lone.join(', '))
wrong.forEach(w => console.log('FAIL ' + w))
if (process.argv.includes('--check')) { console.log((was === text ? 'PASS' : 'FAIL') + ' ShelterRoads.txt ' + (was === text ? 'is' : 'is NOT') + ' what the builds say'); process.exit(was === text && !wrong.length ? 0 : 1) }
if (wrong.length) { console.log('nothing written'); process.exit(1) }
writeFileSync(file, text); console.log(lines.length + ' shelters, ' + (text.length / 1024).toFixed(0) + ' KB')
