// The ways from one town to the next, for the few who walk them by day (TownWalkers.cs). A built land keeps no roads, so they are taken
// from what the land's own build wrote down, as unity/tools/shelter-roads.mjs does for the roadside shelters:
//
//   node unity/tools/town-roads.mjs            writes Assets/Resources/TownRoads.txt; run it after any land was built, before the pack
//   node unity/tools/town-roads.mjs --check    writes nothing; exit 1 when the file is no longer what the builds say
//
// One line a way: land|from|to|metres|east,north east,north ... from the edge of one town to the edge of the other. Two ways a land at most, the
// shortest first, none longer than one walks between breakfast and dusk, and no lane, street, trail or path to a sight.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const unity = process.env.UNITY_DIR ?? join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(unity, 'out'), world = join(unity, 'AscendantDaoSteam/Assets/World/Regions')
const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'AscendantDaoSteam/Assets/Resources/TownRoads.txt')
const Most = 1100, Least = 220, Ways = 2, Joins = 5, Inside = 0.8 // metres; roads that come this near each other meet; how much of a town's own circle is left out
const lines = [], none = []

/** Every town and village of a land's plan: what has a name, a kind, a middle and a radius. */
function towns(plan) {
  const all = []
  const walk = (o) => {
    if (Array.isArray(o)) o.forEach(walk)
    else if (o && typeof o === 'object') { if (o.kind && o.radius && o.name && Array.isArray(o.at) && !all.some(t => t.id === o.id)) all.push({ id: o.id, at: o.at, r: o.radius }); Object.values(o).forEach(walk) }
  }
  walk(plan)
  return all
}

/** A line with fewer points, none of the old ones further than `by` from it. */
function plain(points, by) {
  if (points.length < 3) return points
  const [a, b] = [points[0], points.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1
  let far = 0, at = 0
  points.forEach((p, i) => { const off = Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len; if (off > far) { far = off; at = i } })
  return far <= by ? [a, b] : [...plain(points.slice(0, at + 1), by).slice(0, -1), ...plain(points.slice(at), by)]
}

for (const name of readdirSync(world).filter(f => f.endsWith('.json')).sort()) {
  const id = name.slice(0, -5) === 'foothills' ? 'azureFoothills' : name.slice(0, -5), ways = join(out, id === 'azureFoothills' ? 'roads.txt' : id + '-roads.txt')
  if (name === 'azureFoothills.json' || !existsSync(ways)) continue // the Foothills' plan is foothills.json
  const all = towns(JSON.parse(readFileSync(join(world, name), 'utf8'))); if (all.length < 2) { none.push(id + ' (' + all.length + ' towns in its plan)'); continue }
  const roads = readFileSync(ways, 'utf8').split(/\r?\n/).filter(Boolean).filter(l => !/Street|Trail|^place|Lane|Slip/.test(l.split('|')[0])).map(l => l.split('|')[1].split(';').map(p => p.split(',').map(Number)))
  const nodes = [], next = [], cell = new Map(), key = (x, y) => Math.floor(x / Joins) + ',' + Math.floor(y / Joins)
  for (const road of roads) road.forEach((p, i) => {
    const n = nodes.length; nodes.push(p); next.push([]); const link = (m) => { const d = Math.hypot(p[0] - nodes[m][0], p[1] - nodes[m][1]); next[n].push([m, d]); next[m].push([n, d]) }
    if (i > 0) link(n - 1)
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const m of cell.get(key(p[0] + a * Joins, p[1] + b * Joins)) ?? []) if (m < n - i && Math.hypot(p[0] - nodes[m][0], p[1] - nodes[m][1]) < Joins) link(m)
    const k = key(p[0], p[1]); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(n)
  })
  const found = [], inside = (t, p) => Math.hypot(p[0] - t.at[0], p[1] - t.at[1]) < t.r * Inside
  all.forEach((a, i) => {
    // From everywhere at the town's edge at once, over the roads, to every other town.
    const cost = new Float64Array(nodes.length).fill(Infinity), from = new Int32Array(nodes.length).fill(-1), heap = []
    const push = (n, c) => { heap.push([c, n]); let k = heap.length - 1; while (k > 0) { const u = (k - 1) >> 1; if (heap[u][0] <= heap[k][0]) break; [heap[u], heap[k]] = [heap[k], heap[u]]; k = u } }
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { let s = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < heap.length && heap[c][0] < heap[s][0]) s = c; if (s === k) break; [heap[s], heap[k]] = [heap[k], heap[s]]; k = s } } return top }
    nodes.forEach((p, n) => { if (inside(a, p)) { cost[n] = 0; push(n, 0) } })
    while (heap.length) { const [c, n] = pop(); if (c > cost[n] || c > Most) continue; for (const [m, d] of next[n]) if (c + d < cost[m] && !inside(a, nodes[m])) { cost[m] = c + d; from[m] = n; push(m, c + d) } }
    all.slice(i + 1).forEach((b) => {
      let end = -1; nodes.forEach((p, n) => { if (inside(b, p) && (end < 0 || cost[n] < cost[end])) end = n }); if (end < 0 || !(cost[end] <= Most)) return
      const by = []; for (let n = end; n >= 0; n = from[n]) by.push(nodes[n]); by.reverse()
      if (cost[end] >= Least && !all.some(t => t !== a && t !== b && by.some(p => inside(t, p)))) found.push({ a: a.id, b: b.id, m: cost[end], by })
    })
  })
  found.sort((x, y) => x.m - y.m); const taken = found.slice(0, Ways); if (!taken.length) none.push(id)
  for (const f of taken) lines.push([id, f.a, f.b, f.m.toFixed(0), plain(f.by, 0.35).map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')].join('|'))
}

const text = lines.join('\n') + '\n', was = existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : ''
if (none.length) console.log('no two towns a day\'s walk apart: ' + none.join(', '))
if (process.argv.includes('--check')) { console.log((was === text ? 'PASS' : 'FAIL') + ' TownRoads.txt ' + (was === text ? 'is' : 'is NOT') + ' what the builds say'); process.exit(was === text ? 0 : 1) }
writeFileSync(file, text); console.log(lines.length + ' ways, ' + (text.length / 1024).toFixed(0) + ' KB')
