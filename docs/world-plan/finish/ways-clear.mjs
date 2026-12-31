// Every way of the people of the new places (shared/world/spots: "walk" of people with a name, and of the crowd without), walked on paper
// through the lands as they are built here: what it goes through, and how the ground is.
//   node docs/world-plan/finish/ways-clear.mjs [land ...] [--spots <folder>] [--json <file>]     worst first; ends with 1 if anything is wrong
// Where the game has them walk: people with a name on the ground, or up on a floor, a step or a board of at most 0.44 m (School.cs, Along). The nameless
// keep to the ground (Editor/FoothillsWays.cs, Often), so what is over 0.12 m swallows their feet: told as "low steps", not counted as wrong. A bench or a
// A place that moves ("stops", School.Roams.cs) takes everybody along: their ways are walked at every stop, round what is put out there. Not where it floats.
// fire is no floor ("over a thing"). A body is 0.5 m wide and is looked at from 0.5 m over its feet to 1.6 m. Trees and stones of the wilds are asked of their own list.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { Built, floors, gap, room } from './solids.mjs'
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '../../..'), TILES = path.join(ROOT, 'unity/AscendantDaoSteam/Assets/World/Built')
export const Each = 0.25, Wide = 0.25, Low = 0.12, FLOOR = /Open$|flatPine|boardwalk|terrace|landing|step|stair|Gate|Walls between|bridge|Colliders/i, wrong = f => f.kind !== 'brushes' && f.kind !== 'feet in', Steep = 45.5 /* the game itself finds no floor on steeper ground */, WORST = ['no ground', 'waist-deep in', 'through', 'in water', 'jumps up or down', 'steep ground', 'over a thing', 'feet in']
export const SPOTS = path.join(ROOT, 'shared/world/spots'), landsOf = dir => fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
const built = new Map(); export const of = l => { if (!built.has(l)) built.set(l, new Built(l)); return built.get(l) }
const lies = new Map(), has = (l, k) => { const q = l + k; if (!lies.has(q)) lies.set(q, fs.existsSync(path.join(TILES, l, 'Tiles/Ground ' + k + '.asset'))); return lies.get(q) }
/** Whose ground it is: a few places lie over the border of their land. */
export const whose = (land, x, z) => { const k = Math.floor(x / 256) + '_' + Math.floor(z / 256); return has(land, k) ? land : landsOf(SPOTS).find(l => has(l, k)) ?? land }

/** What a body meets at a place: its height there (`was`: a step before), and all that is wrong, [kind, what, how deep]. */
export function stand(land, x, z, was = NaN, r = Wide, lift = true) {
  const b = of(whose(land, x, z)), g = b.ground(x, z), bad = []; if (Number.isNaN(g.y)) return { y: was, bad: [['no ground', '', 1]] }
  const near = b.near(x, z, 0.6 + r), f = floors(near, x, z).filter(q => q.up > 0.7), c = [...(g.steep < Steep ? [g.y] : []), ...f.map(q => q.y)].filter(v => Math.abs(v - g.y) < 0.45).sort((p, q) => Math.abs(p - g.y) - Math.abs(q - g.y)), named = q => q.s.of.replace(/ ?-?\d+_-?\d+.*$/, ''), up = lift ? f.filter(q => FLOOR.test(named(q)) && q.y > g.y + 0.04 && q.y < g.y + 0.44).sort((p, q) => Math.abs(p.y - g.y - 0.24) - Math.abs(q.y - g.y - 0.24))[0] : null, y = up ? up.y : c.length ? c[0] : Number.isNaN(was) ? g.y : was
  if (Math.abs(y - was) > 0.6) bad.push(['jumps up or down', '', Math.abs(y - was)])
  const top = f.find(q => q.y > y + 0.45 && q.y < y + 1.7 && q.s.lo[1] < y + 0.3), hit = new Set()
  for (const o of near) { const d = gap(o, x, z, y + 0.5, y + 1.6, r); if (d >= r) continue; const n = (o.of || '?').replace(/ ?-?\d+_-?\d+.*$/, ''); if (hit.has(n)) continue; hit.add(n); bad.push([top?.s === o ? 'waist-deep in' : d < 0.1 ? 'through' : 'brushes', n, d < 0.1 ? Math.min(1.1, o.hi[1] - y) : 0.2]) }
  const low = f.find(q => q.y > y + Low && q.y < y + 0.6 && q.s.lo[1] < y + 0.1); if (low) bad.push([FLOOR.test(named(low)) ? 'feet in' : 'over a thing', named(low), low.y - y])
  for (const t of b.trunks(x, z, r)) if (Math.abs(t.y - y) < 3 && t.h > 0.5) { const d = Math.hypot(t.x - x, t.z - z) < t.r + 0.05; bad.push([d ? 'through' : 'brushes', t.name, d ? 1 : 0.2]) }
  if (g.steep > Steep && y < g.y + 0.3) bad.push(['steep ground', '', g.steep / Steep]); const wet = b.water(x, z) - y; if (wet > 0.5) bad.push(['in water', '', wet])
  return { y, steep: g.steep, floor: y > g.y + 0.05, bad }
}
/** A way ([[east, north], ...]) from end to end: its length and its faults. */
export function measure(land, walk, lift = true, r = Wide) {
  const w = walk.map(([e, n]) => [-e, -n]), marks = new Map(); let s = 0, y = NaN, len = 0
  for (let i = 1; i < w.length; i++) { const l = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); len += l; for (; s <= len + 1e-6; s += Each) {
    const u = l ? 1 - (len - s) / l : 0, x = w[i - 1][0] + (w[i][0] - w[i - 1][0]) * u, z = w[i - 1][1] + (w[i][1] - w[i - 1][1]) * u, at = stand(land, x, z, y, r, lift); y = at.y
    for (const [kind, what, deep] of at.bad) { const k = kind + '|' + what, m = marks.get(k) ?? { kind, what, metres: 0, deep: 0 }; m.metres += Each; if (deep >= m.deep) { m.deep = deep; m.at = [-x, -z].map(v => +v.toFixed(1)) } marks.set(k, m) }
  } }
  return { len, faults: [...marks.values()] }
}
/** Where a place is laid: as the plan has it, and at each of its stops, with what is put out there. */
export function laid(p) {
  const run = p.run, o = [{ name: '', to: v => v, out: [] }], mid = run.pivot ?? p.at; for (const [name, s] of Object.entries(run.stops ?? {})) {
    const rows = (run.changed ?? []).filter(c => c.stop === name || c.id?.startsWith('stop:' + name + '+')); if (!s.at || rows.some(c => c.on === 'water')) continue; const a = (s.turn ?? 0) * Math.PI / 180, c = Math.cos(a), i = Math.sin(a)
    o.push({ name, to: ([e, n]) => [s.at[0] + (e - mid[0]) * c + (n - mid[1]) * i, s.at[1] - (e - mid[0]) * i + (n - mid[1]) * c], out: rows.filter(q => q.model && q.at && !(q.up > 1.5)).map(q => ({ of: q.model, at: q.at, yaw: ((q.facing ?? 0) + 180) * Math.PI / 180, room: room(q.model) })).filter(q => q.room && q.room[4] > 0.5) })
  } return o
}
const beside = (q, [e, n], r) => { const x = q.at[0] - e, z = q.at[1] - n, c = Math.cos(q.yaw), i = Math.sin(q.yaw), u = x * c - z * i, v = x * i + z * c; return Math.hypot(Math.max(q.room[0] - u, 0, u - q.room[2]), Math.max(q.room[1] - v, 0, v - q.room[3])) < r }
/** The same as `stand`, [east, north], at every stop at once: the worst of it, and the height at each. */
export function standAll(land, stops, p, r = Wide, lift = true) { const o = { bad: [], ys: [], steep: 0, floor: false }; for (const s of stops) { const q = s.to(p), a = stand(land, -q[0], -q[1], NaN, r, lift); o.ys.push(a.y); o.steep = Math.max(o.steep, a.steep ?? 90); o.floor ||= a.floor; o.bad.push(...a.bad); for (const t of s.out) if (beside(t, q, r)) o.bad.push(['through', t.of, 1]) } return o }
/** The same as `measure`, at every stop at once. */
export function measureAll(land, stops, walk, lift = true, r = Wide) {
  let len = 0; const faults = []; for (const s of stops) { const w = walk.map(s.to), m = measure(land, w, lift, r); len = m.len; const put = new Map(); if (s.out.length) for (let i = 1; i < w.length; i++) { const l = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); for (let d = 0; d <= l; d += Each) { const q = l ? w[i - 1].map((v, k) => v + (w[i][k] - v) * d / l) : w[i]; for (const t of s.out) if (beside(t, q, r)) { const f = put.get(t.of) ?? { kind: 'through', what: t.of, metres: 0, deep: 1, at: q.map(v => +v.toFixed(1)) }; f.metres += Each; put.set(t.of, f) } } } faults.push(...m.faults.concat([...put.values()]).map(f => s.name ? { ...f, stop: s.name } : f)) } return { len, faults }
}
/** Every way of a land: whose, and the object of the plan that holds it. */
export function* ways(plan) {
  for (const [place, p] of Object.entries(plan.places ?? {})) { const stops = laid(p), goes = !!p.run.stops;
    let who = 0; for (const q of p.run.people ?? []) { let n = 0; const path = `/places/${place}/run/people/${who++}`; for (const t of q.day ?? [q]) { if (t.walk) yield { path: q.day ? path + '/day/' + n : path, place, who: q.id, name: q.name ?? q.id, named: true, lift: true, stops, nth: n, turn: t }; n++ } }
    let n = 0; for (const t of p.run.crowd ?? []) { if (t.walk) yield { path: `/places/${place}/run/crowd/${n}`, place, who: 'crowd ' + n, name: `a ${t.look} without a name (${n})`, named: false, lift: goes, goes, stops, nth: 0, turn: t }; n++ }
  }
}
const score = f => (WORST.length - WORST.indexOf(f.kind)) * 100 + Math.min(99, f.metres * f.deep)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1] }, dir = opt('--spots') ?? SPOTS, json = opt('--json'), low = new Set(), all = [], sum = { true: [0, new Set()], false: [0, new Set()] }
  for (const land of landsOf(dir)) { if (args.length && !args.includes(land)) continue; for (const w of ways(JSON.parse(fs.readFileSync(path.join(dir, land + '.json'), 'utf8')))) { const m = measureAll(land, w.stops, w.turn.walk, w.lift); sum[w.named][0]++; for (const f of m.faults) { if (!wrong(f)) { if (f.kind === 'feet in') low.add([land, w.place, w.who, w.nth].join()); continue } sum[w.named][1].add([land, w.place, w.who, w.nth].join()); all.push({ land, place: w.place, who: w.who, nth: w.nth, name: w.name, named: w.named, len: +m.len.toFixed(1), ...f }) } } }
  all.sort((p, q) => q.named - p.named || score(q) - score(p)); if (json) fs.writeFileSync(json, '[' + all.map(f => JSON.stringify(f)).join(',\n') + ']\n')
  console.log(`people with a name: ${sum.true[0]} ways, ${sum.true[1].size} wrong; without a name: ${sum.false[0]} ways, ${sum.false[1].size} wrong; ${low.size} in low steps`)
  for (const f of all) console.log(`${f.land} ${f.place} ${f.name}: ${f.kind}${f.what && ' ' + f.what}${f.stop ? ' (stop ' + f.stop + ')' : ''} at ${f.at.join('/')}, ${f.metres.toFixed(1)} m of ${f.len}, ${f.deep.toFixed(1)}`)
  process.exitCode = all.length ? 1 : 0
}
