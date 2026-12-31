// Leads the ways that ways-clear.mjs finds wrong round what they hit, and writes the plans anew with nothing else changed.
//   node docs/world-plan/finish/ways-mend.mjs --out <folder> [--spots <folder>] [--table <file>] [--tale <file>] [land or land:place ...]     says what became of each
// --table: the same for people with a name, and for the nameless of a place that moves (no id: known by their old way), a line each, for the game to read (Scripts/Game/WaysMended.cs) until the lands are built with the new plans.
// A way keeps its ends (moved at most 3 m where one lies in something) and its points that are good; between them it goes the shortest way that is
// clear on both sides, near its old line. What cannot be led round is cut short where at least 6 m of it are good, and otherwise its person stands.
import fs from 'node:fs'; import path from 'node:path'; import { floors } from './solids.mjs'; import { SPOTS, of, whose, landsOf, measureAll, standAll, stand, ways, wrong } from './ways-clear.mjs'
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1] }, dir = opt('--spots') ?? SPOTS, out = opt('--out'), table = opt('--table'), told = opt('--tale'); if (!out) throw new Error('--out <folder>')
const G = 0.5, R = 0.4, Far = 25, r2 = v => +v.toFixed(2), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const total = w => w.slice(1).reduce((s, q, i) => s + dist(w[i], q), 0)
/** Where somebody of the place stands already. */
const held = run => [...(run.people ?? []).flatMap(q => q.day ?? [q]), ...(run.crowd ?? [])].filter(t => t.at).map(t => t.at)
/** Points all along a way, a metre apart, each with one further on to look at. */
const every = w => { const o = []; for (let i = 1; i < w.length; i++) { const l = dist(w[i - 1], w[i]); for (let s = 0; s < l; s++) o.push([[w[i - 1][0] + (w[i][0] - w[i - 1][0]) * s / l, w[i - 1][1] + (w[i][1] - w[i - 1][1]) * s / l], w[i]]) } return o }
/** How high over the ground a deck is that one can stand on there, or 0. */
const onDeck = (land, p) => { const b = of(whose(land, -p[0], -p[1])), near = b.near(-p[0], -p[1], 1), g = b.ground(-p[0], -p[1]).y, t = floors(near, -p[0], -p[1]).filter(f => f.up > 0.9)[0]; return t && t.y - g > 0.12 && t.y - g < 5 && t.y > b.water(-p[0], -p[1]) && !floors(near, -p[0] + 0.4, -p[1]).some(f => f.y > t.y + 0.3) ? t.y - g : 0 }
function mender(land, lift, soft, stops) { const fine = bad => !bad.some(b => !(soft && b[0] === 'feet in')), sunk = bad => bad.some(b => b[0] === 'feet in');
  const cells = new Map(), cell = (e, n) => { const k = e + ',' + n; let c = cells.get(k); if (!c) { const s = standAll(land, stops, [e * G, n * G], R, lift); cells.set(k, c = { low: sunk(s.bad), ok: fine(s.bad) && !(s.steep > 42), ys: s.ys, steep: s.steep, floor: s.floor }) } return c }
  const clean = (a, b) => fine(measureAll(land, stops, [a, b], lift, 0.3).faults.map(f => [f.kind]))
  const off = (p, line) => { let m = 1e9; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; m = Math.min(m, Math.hypot(a[0] + dx * u - p[0], a[1] + dy * u - p[1])) } return m }
  /** The nearest good spot to a point, the point itself if it is one. */
  const good = (p, most) => { if (fine(standAll(land, stops, p, 0.3, lift).bad)) return p; let best = null, d = most; const e = Math.round(p[0] / G), n = Math.round(p[1] / G), k = Math.ceil(most / G); for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) { const q = [(e + i) * G, (n + j) * G], m = dist(p, q); if (m < d && cell(e + i, n + j).ok) { d = m; best = q } } return best }
  function route(a, b, line) {
    const lo = [Math.min(a[0], b[0]) - Far, Math.min(a[1], b[1]) - Far], hi = [Math.max(a[0], b[0]) + Far, Math.max(a[1], b[1]) + Far], S = [Math.round(a[0] / G), Math.round(a[1] / G)], T = [Math.round(b[0] / G), Math.round(b[1] / G)], cost = new Map(), from = new Map(), Q = [], K = q => q[0] + ',' + q[1]
    const push = (f, q) => { let i = Q.length; Q.push([f, q]); while (i && Q[(i - 1) >> 1][0] > Q[i][0]) { [Q[i], Q[(i - 1) >> 1]] = [Q[(i - 1) >> 1], Q[i]]; i = (i - 1) >> 1 } }, pop = () => { const r = Q[0], l = Q.pop(); if (Q.length) { Q[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < Q.length && Q[c][0] < Q[m][0]) m = c; if (m === i) break; [Q[i], Q[m]] = [Q[m], Q[i]]; i = m } } return r }
    // The ends are good where they are, though the crossing of the grid beside them may not be: any good crossing within a metre is a start or an end.
    const by = p => { const o = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const q = [Math.round(p[0] / G) + i, Math.round(p[1] / G) + j]; if (cell(...q).ok && clean(p, [q[0] * G, q[1] * G])) o.push(q) } return o }
    const goal = new Set(by(b).map(K)); if (!goal.size) return null; for (const q of by(a)) { cost.set(K(q), 0); push(dist(q, T) * G, q) }
    const done = new Set(); let n = 0; while (Q.length && n++ < 60000) {
      const [, q] = pop(), k = K(q); if (done.has(k)) continue; done.add(k)
      if (goal.has(k)) { const p = [[...b]]; for (let c = k; c; c = from.get(c)) { const v = c.split(',').map(Number); p.unshift([v[0] * G, v[1] * G]) } p.unshift([...a]); const o = [p[0]]; for (let i = 0; i < p.length - 1;) { let j = p.length - 1; while (j > i + 1 && !(dist(p[i], p[j]) < 14 && clean(p[i], p[j]))) j--; o.push(p[j]); i = j } return o }
      const h = cell(...q); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (!i && !j) continue; const v = [q[0] + i, q[1] + j], w = [v[0] * G, v[1] * G]; if (w[0] < lo[0] || w[1] < lo[1] || w[0] > hi[0] || w[1] > hi[1]) continue; const c = cell(...v); if (!c.ok || c.ys.some((v, m) => Math.abs(v - h.ys[m]) > 0.5) || i && j && (!cell(q[0] + i, q[1]).ok || !cell(q[0], q[1] + j).ok)) continue
        const g = cost.get(k) + Math.hypot(i, j) * G * (1 + 0.12 * Math.min(8, off(w, line)) + (c.steep > 30 ? 1 : 0) + (c.floor ? 2 : 0) + (c.low ? 6 : 0)), kv = K(v); if (g < (cost.get(kv) ?? 1e9)) { cost.set(kv, g); from.set(kv, k); push(g + dist(v, T) * G, v) } }
    }
    return null
  }
  /** One way there: { way, cut } or null. */
  function there(line) {
    const o = []; let at = null, cut = false; line.forEach((p, i) => { const end = i === 0 || i === line.length - 1, q = good(p, end ? 3 : 0.01); if (!q) { if (end) cut = true; return } if (!at) { o.push(at = q); return } if (dist(at, q) < 0.05) return; if (clean(at, q)) { o.push(at = q); return } const r = route(at, q, line); if (r) { o.push(...r.slice(1)); at = q } else if (end) cut = true })
    return o.length > 1 ? { way: o, cut } : null
  }
  return walk => {
    const L = walk.length; let k = 0; for (let m = 1; m < L; m++) { let same = true; for (let i = 1; m + i < L; i++) if (m - i < 0 || dist(walk[m + i], walk[m - i]) > 0.01) { same = false; break } if (same && m + (m - 1) === L - 1) k = m } // there and back again, without the first point told twice
    const line = k ? walk.slice(0, k + 1) : walk; let t = there(line); const tb = !t || t.cut ? there([...line].reverse()) : null; if (tb && (!t || total(tb.way) > total(t.way))) t = { way: tb.way.reverse(), cut: tb.cut }
    if (!t || total(t.way) < Math.min(6, total(line) * 0.8)) return null
    const w = t.way.map(p => p.map(r2)), all = k ? [...w, ...w.slice(1, -1).reverse()] : w; if (measureAll(land, stops, all, lift).faults.some(wrong)) return null; return { walk: all, cut: t.cut }
  }
}
const sorted = v => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v
/** Where each value of a JSON text begins and ends, by its path. */
function spans(t) {
  const o = new Map(); let i = 0; const gap = () => { while (/\s/.test(t[i])) i++ }, str = () => { const a = i++; while (t[i] !== '"') i += t[i] === '\\' ? 2 : 1; i++; return JSON.parse(t.slice(a, i)) }
  const val = p => { gap(); const a = i; if (t[i] === '{' || t[i] === '[') { const list = t[i++] === '['; let n = 0; gap(); while (t[i] !== '}' && t[i] !== ']') { let k = n++; if (!list) { k = str(); gap(); i++ } val(p + '/' + k); gap(); if (t[i] === ',') { i++; gap() } } i++ } else if (t[i] === '"') str(); else while (/[^\s,\]}]/.test(t[i])) i++; o.set(p, [a, i]) }
  val(''); return o
}
fs.mkdirSync(out, { recursive: true }); let left = 0; const tale = [], seen = new Map()
for (const land of landsOf(dir)) {
  if (args.length && !args.some(a => a.split(':')[0] === land)) continue; const file = path.join(dir, land + '.json'); let text = fs.readFileSync(file, 'utf8'); const plan = JSON.parse(text), menders = new Map(), of3 = w => { const k = w.goes || w.stops.length > 1 ? w.place : ''; if (!menders.has(k)) menders.set(k, [mender(land, true, false, w.stops), mender(land, w.lift, false, w.stops), mender(land, w.lift, true, w.stops)]); return menders.get(k) }, cuts = [], where = spans(text), num = v => Number.isInteger(v) ? v + '.0' : String(v), two = p => `[${p.map(num).join(', ')}]`
  for (const w of ways(plan)) {
    if (args.length && !args.includes(land) && !args.includes(land + ':' + w.place)) continue
    const was = w.turn.walk, m = measureAll(land, w.stops, was, w.lift), three = of3(w), low = m.faults.some(f => f.kind === 'feet in'); if (!m.faults.some(wrong) && !low) continue; const key = land + w.named + (w.stops.length > 1 ? w.place : '') + JSON.stringify(was); if (!seen.has(key)) { let t = three[w.named ? 0 : 1](was); if (!w.named && (!t || t.cut)) { const q = m.faults.some(wrong) ? three[2](was) : 'left'; if (q === 'left' || q && (!t || !q.cut || total(q.walk) > total(t.walk))) t = q } seen.set(key, t) } const to = seen.get(key); if (to === 'left') { left++; continue } const row = { land, place: w.place, who: w.who, nth: w.nth, name: w.name, named: w.named, goes: w.goes, was, len: r2(m.len), faults: m.faults.filter(f => f.kind !== 'brushes') }
    if (to) { w.turn.walk = to.walk; tale.push({ ...row, how: to.cut ? 'cut' : 'round', now: to.walk, long: r2(total(to.walk)) }) }
    else { const taken = held(plan.places[w.place].run), free = p => taken.every(q => dist(p, q) > 1.2), e = every(was), spot = e.find(([p]) => free(p) && !standAll(land, w.stops, p, 0.25, false).bad.length && !(stand(land, -p[0], -p[1]).steep > 35)), deck = spot ? 0 : e.map(([p, q]) => [p, q, onDeck(land, p)]).find(v => v[2] && free(v[0])), [p, q] = spot ?? deck ?? e[0]; delete w.turn.walk; w.turn.at = p.map(r2); w.turn.facing = Math.round((Math.atan2(q[0] - p[0], q[1] - p[1]) * 180 / Math.PI + 360) % 360); if (deck) w.turn.up = r2(deck[2]); w.turn.does = 'stands'; tale.push({ ...row, how: 'stands', at: w.turn.at, up: w.turn.up, facing: w.turn.facing, bad: spot || deck ? undefined : 1 }) }
    const at = w.path, [a, b] = where.get(at + '/walk'), pad = '\n' + ' '.repeat(at.split('/').length); if (to) cuts.push([a, b, '[' + to.walk.map(p => pad + ' ' + two(p)).join(',') + pad + ']']); else { const k = text.lastIndexOf('"walk"', a), d = where.get(at + '/does'); cuts.push([k, b, `"at": ${two(w.turn.at)},${pad}${w.turn.up ? `"up": ${w.turn.up},${pad}` : ''}"facing": ${w.turn.facing}`]); if (d) cuts.push([...d, '"stands"']) }
  }
  for (const [a, b, v] of cuts.sort((p, q) => q[0] - p[0])) text = text.slice(0, a) + v + text.slice(b); if (cuts.length) { if (JSON.stringify(sorted(JSON.parse(text))) !== JSON.stringify(sorted(plan))) throw new Error(land + ': the text and the plan differ'); fs.writeFileSync(path.join(out, land + '.json'), text) }
}
if (told) fs.writeFileSync(told, JSON.stringify(tale)); if (table) fs.writeFileSync(table, tale.filter(t => t.named || t.goes).map(t => [t.land + ':' + t.place, t.named ? t.who : '', t.nth, t.was.length, t.len.toFixed(1), t.now ? t.now.map(p => p.join(',')).join(' ') : ['at ' + t.at.join(','), t.facing, t.up ?? 0].join(' ')].join('|')).join('\n') + '\n')
 const c = {}; for (const t of tale) c[(t.named ? 'named ' : 'nameless ') + t.how] = (c[(t.named ? 'named ' : 'nameless ') + t.how] ?? 0) + 1; console.log(c, 'left in low steps', left)
for (const t of tale) if (t.named) console.log(`${t.land} ${t.place} ${t.name}: ${t.how}, ${t.len} -> ${t.long ?? 'at ' + t.at.join('/') + (t.bad ? ' BAD ' + JSON.stringify(t.bad) : '')}  [${t.faults.map(f => f.kind + ' ' + f.what + ' ' + f.metres).join('; ')}]`)
