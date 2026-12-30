// The run that the 472 ".play" rows ask for: come to a place on foot, save there, close the game, open it again there, and see the place by day and by night.
// It needs no code of its own in the game: it starts World-e5 (or any later pack) again and again with switches that are in it already.
//
//   node docs/world-plan/finish/play-places.mjs plan                          writes play-places.json: how one walks to each place, and where the pictures are taken from.
//                                                                             Reads unity/out/<land>-roads.txt (Azure: roads.txt), so: after every build of a land, on the PC that built it
//   node docs/world-plan/finish/play-places.mjs list [land]                   the places, their rows, what a run can prove of each, and the minutes
//   node docs/world-plan/finish/play-places.mjs run <land> --pack <folder of AscendantDao.exe> --account <test account> --out <folder>
//        [--quiet <another quiet.py>] [--only yongsha,secondOasis] [--sit 5] [--ready]
//        --sit n: first play everything there, up to n sittings with days between, until each task of those places is done or a sitting brings nothing new.
//        --ready: give the account what the land asks for before that (test-account.mjs ready). Its evidence is then "readied".
//        Started again it goes on where it stopped. A file STOP in the out folder ends it after the start in hand. The account given is copied, and stays as it was.
//   node docs/world-plan/finish/play-places.mjs judge <out folder> [--seen yongsha,secondOasis] [--below yongsha]
//        what is proven for each place. --seen names the places whose two pictures somebody has looked at and found right: only those rows go into batch.txt,
//        for ledger.mjs. --below names the places under the ground that a run of -savecheck under -only has gone into and out of
//        (patches/after-e5-under-the-new-places, for the pack after World-e5). It never writes into the ledger.
//
// For each place two starts, about a minute together:
//   1  -savecheck road -oneway   set down on the road 120 m out, run in, stand still, close as a player closes. The save is the proof: it says where they stand.
//   2  -savecheck look           the same save opened again: where they stand, what the screen says, a picture; closed again.
// Then one start for the land with a picture by day and by night of each place (-savecheck views). Where no road goes there (isles, ledges) they are set down instead
// of walked (-savecheck walk -to), and the report says so.
// What it cannot show: that somebody who does not know finds the place from its clue, and that the tasks go well by hand. The tour answers them through the engine.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { height } from '../improve/tools/ground.mjs'
import { isDone, TASKS } from './test-account.mjs'

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..').replace(/\\/g, '/')
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), r1 = (v) => +v.toFixed(1)
const [cmd, ...rest] = process.argv.slice(2), opt = (n) => { const i = rest.indexOf(n); return i < 0 ? null : rest[i + 1] }, PLAN = path.join(here, 'play-places.json')
const entry = read(path.join(here, 'entry-places.json')), rowsOf = {}
for (const [e, p] of Object.entries(entry)) for (const q of [].concat(p)) (rowsOf[q] ??= []).push(`E${e.padStart(3, '0')}.play`)
const OUT = 120, OVER = 60, COLD = 40 // metres of road, or of open ground, before the place; how far a road may end from it and still be its road

/** What a run can prove of a place, by how the layout says one gets there. */
const kind = (p) => (/^hidden/.test(p.why) ? 'clue' : p.by === 'boat' || p.by === 'flight' ? 'water or air' : 'walk')

function plan() {
  const out = {}, none = [], HAND = read(path.join(here, 'play-places-hand.json'))
  for (const land of [...new Set(Object.keys(rowsOf).map((p) => p.split(':')[0]))]) {
    const spots = read(`${root}/shared/world/spots/${land}.json`).places, file = `${root}/unity/out/${land === 'azureFoothills' ? '' : land + '-'}roads.txt`
    if (!fs.existsSync(file)) throw new Error('no roads of ' + land + ': ' + file)
    const roads = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((l) => l.split('|')).filter((x) => x[1]).map((x) => x[1].split(';').map((q) => q.split(',').map(Number)))
    for (const id of Object.keys(rowsOf).filter((p) => p.startsWith(land + ':'))) {
      const s = spots[id.split(':')[1]], a = (s.wayIn * Math.PI) / 180, edge = (r) => [r1(s.at[0] + Math.sin(a) * r), r1(s.at[1] + Math.cos(a) * r)], door = edge(Math.min(90, Math.max(12, s.reach)) * 0.9)
      let best = null; for (const r of roads) r.forEach((q, i) => { const d = far(q, s.at); if (!best || d < best.d) best = { d, r, i } })
      const p = { at: s.at, reach: Math.min(90, Math.max(12, s.reach)), by: s.reachBy.is, why: s.reachBy.why, door, yaw: Math.round((s.wayIn + 180) % 360) }
      if (best && best.d <= Math.min(90, s.reach) + COLD) {
        const side = (step) => { const w = [best.r[best.i]]; let m = 0; for (let i = best.i + step; i >= 0 && i < best.r.length && m < OUT; i += step) { m += far(best.r[i], best.r[i - step]); w.push(best.r[i]) } return { w, m } }
        const [x, y] = [side(-1), side(1)], way = (x.m >= y.m ? x : y).w.reverse(), thin = way.filter((q, i) => i === 0 || i === way.length - 1 || i % 2 === 0)
        // The road ends outside: the last steps go to the edge of the place that lies nearest to the road's end. The side it opens to may be the far one, with houses and rock between.
        const end = way[way.length - 1], off = far(end, s.at), rim = Math.min(90, Math.max(12, s.reach)) * 0.85
        if (off > rim) thin.push([s.at[0] + ((end[0] - s.at[0]) / off) * rim, s.at[1] + ((end[1] - s.at[1]) / off) * rim])
        if (thin.length > 1) { p.route = thin.map((q) => q.map(r1)); p.metres = Math.round(thin.slice(1).reduce((n, q, i) => n + far(q, thin[i]), 0)) }
      }
      // On foot, but no road is drawn to it: straight over open ground, the first way round from the side it opens to that is dry and not steep. If a wall is there, the walk says so.
      if (!p.route && p.by !== 'boat' && p.by !== 'flight') for (const turn of [0, 30, -30, 60, -60, 90, -90]) {
        const b = a + (turn * Math.PI) / 180, way = []; for (let m = OVER; m >= 0; m -= 4) way.push([r1(door[0] + Math.sin(b) * m), r1(door[1] + Math.cos(b) * m)])
        const up = way.map((q) => height('ours', land, ...q)); if (up.every((h, i) => h > 0.3 && (i === 0 || Math.abs(h - up[i - 1]) < 2))) { p.route = way; p.metres = OVER; p.over = true; break }
      }
      // Laid by hand where the reckoned way ran into a wall or knew no stair (play-places-hand.json: the sect's stairs and bridges, taken from the built land).
      if (HAND[id]) { p.route = HAND[id]; p.metres = Math.round(p.route.slice(1).reduce((n, q, i) => n + far(q, p.route[i]), 0)); delete p.over }
      if (!p.route) none.push(id); const g = height('ours', land, door[0], door[1]); p.up = Number.isFinite(g) ? r1(Math.max(g, 0.9)) : 3; if (!(g > 0.2)) p.wet = true
      const built = JSON.stringify(s.run ?? {}); if (/"inside":"/.test(built)) p.below = true; if (Object.keys(s.run?.rooms ?? {}).length) p.rooms = true
      out[id] = p
    }
  }
  fs.writeFileSync(PLAN, '{\n' + Object.entries(out).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n')
  console.log(Object.keys(out).length, 'places,', none.length, 'without a road, where they are set down:', none.join(' '))
}

const MIN = { road: 0.6, look: 0.4, views: 0.35, sit: 6 } // minutes of a start, or of a place's two pictures; reckoned from World-e4's runs
function list(only) {
  const all = read(PLAN), lands = {}
  for (const [id, p] of Object.entries(all)) { const l = (lands[id.split(':')[0]] ??= { places: 0, rows: new Set(), walk: new Set(), clue: new Set(), 'water or air': new Set(), set: 0 }); l.places++; if (!p.route) l.set++; for (const r of rowsOf[id]) { l.rows.add(r); l[kind(p)].add(r) }
    if (only === id.split(':')[0]) console.log(id.padEnd(40), rowsOf[id].join(' ').padEnd(24), kind(p).padEnd(13), p.route ? p.metres + (p.over ? ' m of open ground' : ' m of road') : 'set down', p.below ? '+ under the ground' : '', '|', TASKS.filter((t) => t.id.startsWith(id + '.')).length, 'tasks |', p.why) }
  let sum = 0; for (const [l, x] of Object.entries(lands)) { const m = x.places * (MIN.road + MIN.look + MIN.views); sum += m; if (!only || only === l) console.log(l.padEnd(18), String(x.places).padStart(3), 'places', String(x.rows.size).padStart(3), 'rows: walk', x.walk.size, ', water or air', x['water or air'].size, ', clue', x.clue.size, '; set down at', x.set, ';', Math.round(m), 'min') }
  if (!only) console.log('together', Math.round(sum), 'min')
}

const save = (dir) => read(path.join(dir, 'slot0.json')).data
/** Where the save says they stand: metres east and north, and height. */
const stands = (d) => { const p = d.steam?.place; return p ? { land: p.regionId, at: [p.x, -p.z], y: p.y } : null }
const undone = (d, id) => TASKS.filter((t) => t.id.startsWith(id + '.') && !isDone(d.known.steps, t)).map((t) => t.id.slice(id.length + 1))

function run(land) {
  const pack = opt('--pack')?.replace(/\\/g, '/').replace(/\/$/, ''), given = opt('--account'), out = opt('--out') && path.resolve(opt('--out')).replace(/\\/g, '/'), only = opt('--only')?.split(','), all = read(PLAN)
  if (!pack || !given || !out) throw new Error('run <land> --pack <folder> --account <folder> --out <folder>')
  if (!fs.existsSync(pack + '/AscendantDao.exe')) throw new Error('no game in ' + pack)
  if (/LocalLow/i.test(path.resolve(given) + out)) throw new Error('That is where a player\'s own saves lie. Not there.')
  if (!/\(test\)$/.test(save(given)?.player?.name ?? '')) throw new Error('This is not the test cultivator. Nothing was started.')
  const places = Object.keys(all).filter((p) => p.startsWith(land + ':') && (!only || only.includes(p.split(':')[1]))); if (!places.length || (only && places.length !== only.length)) throw new Error('not all of these places are in play-places.json')
  const acc = out + '/account', state = out + '/state.json'; fs.mkdirSync(out, { recursive: true }); if (!fs.existsSync(acc)) fs.cpSync(given, acc, { recursive: true })
  const did = fs.existsSync(state) ? read(state) : { land, pack, places, steps: {} }; for (const p of places) if (!did.places.includes(p)) did.places.push(p)
  const quiet = [opt('--quiet'), root.replace(/\/\.claude\/worktrees\/.*/, '') + '/unity/out/overhaul/c1/quiet.py', root + '/unity/out/overhaul/c1/quiet.py'].find((f) => f && fs.existsSync(f)); if (!quiet) throw new Error('no quiet.py: it is what stops our game when Fortnite opens')
  /** One start of the game on the account in hand. Its save before and after is kept beside its report. */
  const start = (name, minutes, args) => {
    if (did.steps[name]) return false
    if (fs.existsSync(out + '/STOP')) { console.log('STOP: ended before', name); process.exit(0) }
    const dir = `${out}/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); fs.copyFileSync(acc + '/slot0.json', dir + '/before.json')
    const t = Date.now(), r = spawnSync('python', [quiet, 'run', path.join(here, 'play-places-start.py'), String(minutes), pack + '/AscendantDao.exe', '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0', '-account', acc, '-out', dir, '-logFile', dir + '/log.txt', ...args], { encoding: 'utf8', env: { ...process.env, PACK: pack } })
    const said = (r.stdout ?? '') + (r.stderr ?? ''); fs.writeFileSync(dir + '/start.txt', said)
    // Whatever ended it early may have left half a save: the account goes back to what it was before this start, and the step is played again next time.
    if (/FORTNITE|Fortnite is open|NO RESULT|STOPPED|Traceback/.test(said) || r.error) { fs.copyFileSync(dir + '/before.json', acc + '/slot0.json'); console.log('ended at', name + ':', said.trim().split('\n').slice(-1)[0] || r.error?.message); process.exit(1) }
    fs.copyFileSync(acc + '/slot0.json', dir + '/after.json'); did.steps[name] = { seconds: Math.round((Date.now() - t) / 1000), exceptions: fs.existsSync(dir + '/log.txt') ? fs.readFileSync(dir + '/log.txt', 'utf8').split('Exception').length - 1 : -1 }
    fs.writeFileSync(state, JSON.stringify(did, null, 1)); console.log(name, did.steps[name].seconds, 's'); return true
  }
  const tool = (...a) => { const r = spawnSync('node', [path.join(here, 'test-account.mjs'), acc, ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); console.log(' ', r.stdout.trim().slice(0, 200)); return r.stdout }

  const sits = +(opt('--sit') ?? 0); if (sits && !did.given) { if (rest.includes('--ready')) { tool('ready', land); tool('stock', land) } did.given = rest.includes('--ready') ? 'readied' : 'as it was'; fs.writeFileSync(state, JSON.stringify(did, null, 1)) }
  for (let n = 1; n <= sits; n++) {
    if (did.steps[`sit-${n}`]) continue
    const open = places.filter((p) => undone(save(acc), p).length); if (!open.length) break; const left = () => places.reduce((k, p) => k + undone(save(acc), p).length, 0), was = left()
    if (n > 1 && !did[`days-${n}`]) { did[`days-${n}`] = tool('next', land, '30', '--engine', pack + '/AscendantDao_Data/StreamingAssets/engine/engine.js').trim(); fs.writeFileSync(state, JSON.stringify(did, null, 1)) }
    start(`sit-${n}`, 60, ['-places', '-only', open.join(','), '-play', '-rounds', '6', '-pages', ...(n === 1 ? ['-use', '-asks', '-pagepics'] : [])]); console.log(' ', left(), 'of', was, 'tasks still open'); if (n > 1 && left() === was) break
  }
  const routes = out + '/routes.txt', views = out + '/views.txt'
  fs.writeFileSync(routes, places.filter((p) => all[p].route).map((p) => p.replace(':', '-') + '|' + all[p].route.map((q) => q.join(',')).join(';')).join('\n') + '\n')
  fs.writeFileSync(views, places.flatMap((p) => [10, 22].map((h) => [p.split(':')[1] + (h === 10 ? '-day' : '-night'), 'eye', ...all[p].door, 3, all[p].yaw, 8, 0, 'hour=' + h, ...(all[p].wet ? ['floor=0.1'] : [])].join(' '))).join('\n') + '\n')
  for (const p of places) {
    const id = p.split(':')[1], q = all[p]
    if (q.route) start(id + '-in', 6, ['-savecheck', 'road', '-route', routes, '-only', p.replace(':', '-'), '-oneway', '-hour', '10'])
    else start(id + '-in', 6, ['-savecheck', 'walk', '-to', [...q.door, q.up].join(',')])
    start(id + '-again', 6, ['-savecheck', 'look'])
  }
  start('views-' + places.map((p) => p.split(':')[1]).join('+').slice(0, 60), 60, ['-savecheck', 'views', '-views', views])
  console.log('played. Now: node docs/world-plan/finish/play-places.mjs judge', out)
}

/** What the second opening no longer has of what the first left. Things that only come more are no loss. */
function lost(a, b) {
  const no = []
  for (const [k, n] of Object.entries(a.known.steps)) if (!((b.known.steps[k] ?? 0) >= n)) no.push('step ' + k)
  for (const k of a.known.read) if (!b.known.read.includes(k)) no.push('read ' + k)
  const dayOnly = /^raw\.|\.(paid|blessed)$|\.tries\d+\.\d+$/ // had today only: the save lets yesterday's go (known.ts, DAY_ONLY)
  for (const k of Object.keys(a.known.people)) if (!b.known.people[k] && !dayOnly.test(k)) no.push('met ' + k)
  for (const [k, n] of Object.entries(a.bank)) if ((b.bank[k] ?? 0) < n) no.push('goods ' + k)
  for (const [k, v] of Object.entries(a.kept.world)) if (JSON.stringify(v) !== JSON.stringify(b.kept.world[k])) no.push('kept ' + k)
  return no
}
function judge(out) {
  const did = read(out + '/state.json'), all = read(PLAN), seen = opt('--seen')?.split(',') ?? [], batch = [], good = {}
  const views = Object.keys(did.steps).filter((s) => s.startsWith('views-')).map((s) => `${out}/${s}`), text = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '')
  for (const p of did.places) {
    const id = p.split(':')[1], q = all[p], yes = [], no = [], a = `${out}/${id}-in`, b = `${out}/${id}-again`
    if (!did.steps[id + '-in'] || !did.steps[id + '-again']) { console.log('OPEN', p, 'not played yet'); continue }
    const before = read(a + '/before.json').data, left = read(a + '/after.json').data, after = read(b + '/after.json').data, at = stands(left), was = stands(before), road = text(a + '/savecheck-road.txt'), look = text(b + '/savecheck-look.txt')
    if (!q.route) yes.push('set down, not walked'); else if (/^PASS there: [\d.]+ m in/m.test(road)) yes.push(`walked in, ${q.metres} m ${q.over ? 'over open ground' : 'of road'}`); else no.push('the walk: ' + (/^FAIL.*/m.exec(road)?.[0] ?? 'no report'))
    if (at && at.land === p.split(':')[0] && far(at.at, q.at) <= q.reach + 15) yes.push('stands in the place'); else no.push('stands elsewhere: ' + JSON.stringify(at))
    const knew = Object.keys(before.known.steps).some((k) => k === 'map.' + p || k.startsWith(p + '.')); if (knew && was && far(was.at, q.at) > q.reach + 80) yes.push('had been there, was away, came back'); else no.push(knew ? 'they were there already, so nobody came back' : 'never there before this run')
    const open = undone(left, p); if (open.length) no.push('not done yet: ' + open.join(', ')); else yes.push('every task there is done')
    const m = /^opened (-?[\d.]+) E, (-?[\d.]+) N, (-?[\d.]+) m/m.exec(look); if (m && at && far([+m[1], +m[2]], at.at) < 3 && Math.abs(+m[3] - at.y) < 3 && /^engine Ready/m.test(look)) yes.push('saved and opened again on the same spot'); else no.push('opened again elsewhere, or not at all: ' + (m?.[0] ?? 'no report'))
    const gone = lost(left, after); if (gone.length) no.push('the second opening lacks: ' + gone.slice(0, 6).join(', ')); else yes.push('nothing lost')
    const pics = ['day', 'night'].map((h) => views.map((v) => `${v}/${id}-${h}.png`).find((f) => fs.existsSync(f))); if (pics.every(Boolean)) yes.push(seen.includes(id) ? 'seen by day and by night' : 'pictures to look at: ' + pics.join(' ')); else no.push('no pictures')
    const bad = [id + '-in', id + '-again'].reduce((n, s) => n + Math.max(0, did.steps[s].exceptions), 0); if (bad) no.push(bad + ' exceptions in the logs')
    if (q.below) { if (opt('--below')?.split(',').includes(id)) yes.push('gone down into and out of'); else no.push('its part under the ground is not gone into by this run') } if (q.rooms) yes.push('(its houses are gone into by another check, rooms)')
    if (kind(q) === 'clue') no.push('FOR A PERSON: found from its clue (' + q.why + ')'); if (kind(q) === 'water or air' || !q.route) no.push('coming there by ' + (q.by === 'path' ? 'the way without a road' : q.by) + ' was not played by this run')
    good[p] = !no.length && seen.includes(id) ? yes : null; console.log(no.length ? 'OPEN' : good[p] ? 'PROVEN' : 'LOOK', p, rowsOf[p].join(' '), '\n   yes:', yes.join('; '), no.length ? '\n   no:  ' + no.join('; ') : '')
  }
  // A row that names several places is proven only when all of them are.
  for (const r of new Set(did.places.flatMap((p) => rowsOf[p]))) { const ps = [].concat(entry[String(+r.slice(1, 4))]); if (ps.every((p) => good[p])) batch.push(`${r} state=done | build=${path.basename(did.pack)} | evidence=${ps.map((p) => p + ': ' + good[p].join(', ')).join('; ')}; its tasks were answered through the engine, not by hand${save(out + '/account').edited ? ' (readied cultivator)' : ''} | seen=${path.relative(root, out).replace(/\\/g, '/')} | next=`) }
  fs.writeFileSync(out + '/batch.txt', batch.join('\n') + (batch.length ? '\n' : '')); console.log(batch.length, 'rows in', out + '/batch.txt')
}

if (cmd === 'plan') plan(); else if (cmd === 'list') list(rest[0]); else if (cmd === 'run') run(rest[0]); else if (cmd === 'judge') judge(rest[0]); else throw new Error('plan, list, run or judge?')
