// Closes rows of the finish list from the saves that the playing tour leaves behind. It shows what it would close, and writes only when told to.
//   node docs/world-plan/finish/close-from-saves.mjs [--write] [--near] [--not E001.1,E002.2] [folder ...]
//        folder: one with runs in it; without any: unity/out/e2, e3 and e4. The pack is told from the folder's name.
// The rule: a row is proven when finishing its tasks is all that it asks (row-tasks.json, "task") and EVERY task named there stands as done in a save of a
// packed run. A row that asks more is not closed here:
//   "save and open again"  only when a report of an earlier run on that account says the task was played to its end and the save of a later run still has it
//   "look at it"           only when a run of the pack took a picture of the place (all of them are looked at by eye; SECOND-PLAY.md)
//   pages and works named  only when a report says that the page of that person or thing was opened; a row that hangs on pages alone is listed and never closed
// Two kinds of proof, kept apart in the evidence. Plain: ended by a cultivator to whom nothing was given. Readied: ended only after test-account.mjs gave goods, rank
// or days (the save says "edited"; plain.json beside it has what was done before, and which tasks of other lands were only given: those count for nothing). That proves the task, not that a player gets there, and the row says so.
// The second PC's saves stay there. It sends what each sitting left done as a list, Reference/E4-tasks.md in the notes (beside the main checkout, never in git); --notes <file> reads another.
// --not: rows that a reader has kept open, because they ask for more than their tasks show.
// --near also lists the rows that lack one task, with its name.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { TASKS, isDone } from './test-account.mjs'

const here = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), write = args.includes('--write'), near = args.includes('--near')
const said = args.includes('--notes') ? args.splice(args.indexOf('--notes'), 2)[1] : path.resolve(spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).stdout.trim(), '../Reference/E4-tasks.md')
const kept = new Set(args.includes('--not') ? args.splice(args.indexOf('--not'), 2)[1].split(',') : [])
const roots = args.filter((a) => !a.startsWith('--'))
const proves = JSON.parse(fs.readFileSync(path.join(here, 'row-tasks.json'), 'utf8')), byId = new Map(TASKS.map((t) => [t.id, t]))

const saves = [], reports = []
const walk = (dir, deep = 0) => { for (const e of fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []) { const p = path.join(dir, e.name).replace(/\\/g, '/'); if (e.isDirectory() && deep < 4) walk(p, deep + 1); else if (e.name === 'slot0.json') saves.push(p); else if (e.name === 'places-tour.txt') reports.push(p) } }
for (const r of roots.length ? roots : ['unity/out/e2', 'unity/out/e3', 'unity/out/e4']) walk(r)

const plain = new Set(), done = new Map(), told = new Map(), opened = new Map(), shot = new Map()
for (const f of saves) { let d; try { d = JSON.parse(fs.readFileSync(f, 'utf8')).data } catch { console.log('cannot be read:', f); continue } if (!/\(test\)$/.test(d?.player?.name ?? '')) continue; const before = path.join(path.dirname(f), 'plain.json'); const kept = d.edited && fs.existsSync(before) ? JSON.parse(fs.readFileSync(before, 'utf8')) : { done: [] }, given = new Set(kept.given ?? []); for (const t of kept.done) plain.add(t)
  for (const t of TASKS) if (isDone(d.known.steps, t) && !given.has(t.id)) { if (!d.edited) plain.add(t.id); (done.get(t.id) ?? done.set(t.id, []).get(t.id)).push(f) } }
for (const f of reports) {
  for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    let m = /^PASS (\S+) > .*\[(\S+:\S+\.\S+)\]: played to its end/.exec(l); if (m) { (told.get(m[2]) ?? told.set(m[2], []).get(m[2])).push(f); opened.set(m[1], f); continue }
    if ((m = /^PASS (\S+:\S+\.\S+) > /.exec(l))) opened.set(m[1], f)
  }
  for (const p of fs.readdirSync(path.dirname(f))) { const m = /^places-(\w+)-(\w+)\.png$/.exec(p); if (m) shot.set(`${m[1]}:${m[2]}`, path.dirname(f).replace(/\\/g, '/') + '/' + p) }
}
/** What the second PC has written down: "### land, sitting 3 (readied): 60 of 74 ...", then "Done: place.task, ...". Sittings of a land stand in the order in which they were played. */
const sat = []
if (fs.existsSync(said)) { let now = null; for (const l of fs.readFileSync(said, 'utf8').split(/\r?\n/)) {
  const m = /^### (\w+), sitting (\S+?)( \(readied\))?: /.exec(l); if (m) { sat.push(now = { land: m[1], readied: !!m[3], name: `second PC/e4/tasks-${m[1]}-${m[2]}`, turn: 4000 + sat.length, done: new Set() }); continue }
  if (!now || !l.startsWith('Done: ')) continue
  for (const w of l.slice(6).split(', ')) { const id = now.land + ':' + w.trim(); if (!byId.has(id)) continue; now.done.add(id); if (!now.readied) plain.add(id); (done.get(id) ?? done.set(id, []).get(id)).push(now.name) } now = null
} }
/** A later sitting of the same land, in this pack or a later one, whose save still holds what an earlier one has told of: the save was opened again. */
const land = (t) => t.split(':')[0], pack = (f) => +(/\/e(\d+)\//.exec(f)?.[1] ?? 0), turn = (f, l) => { const m = new RegExp(`round-${l}-(\\d+)/`).exec(f); return m ? pack(f) * 1000 + +m[1] : 0 }
const reopened = (t) => { const l = land(t), first = Math.min(...(told.get(t) ?? []).map((f) => turn(f, l)).filter(Boolean)); const at = Math.min(first, ...sat.filter((s) => s.done.has(t)).map((s) => s.turn)); return sat.some((s) => s.done.has(t) && s.turn > at) || reports.some((r) => turn(r, l) > first && done.get(t)?.some((s) => pack(s) === pack(r) && s.includes(`/${l}/`))) }

if (args.includes('--done')) { console.log(JSON.stringify({ done: [...done.keys()], opened: [...opened.keys()] })); process.exit() } // for to-friday.mjs
const close = [], almost = [], pages = []; let asked = 0
for (const f of fs.readdirSync(path.join(here, 'rows'))) for (const r of JSON.parse(fs.readFileSync(path.join(here, 'rows', f), 'utf8'))) {
  if (r.later || !['ready', 'unverified', 'partial'].includes(r.state)) continue // put off until after the finish: closed by nobody here
  if (kept.has(r.id)) continue
  const w = proves[r.id]; if (!w) continue
  if (w.how === 'press') { const p = [...(w.pages ?? [])]; if (p.length && !w.unknown && p.every((x) => opened.has(x))) pages.push([r.id, r.ask, p]); continue }
  if (w.how !== 'task' || !w.tasks?.length || w.unknown) continue
  asked++
  const no = w.tasks.filter((t) => !done.has(t)), shut = (w.pages ?? []).filter((p) => !opened.has(p)), more = [], next = r.next ?? ''
  if (r.state === 'partial') more.push('it is only partly built'); if (/^Layout:/.test(r.ask)) more.push('a layout: the tour does not walk to the marks'); if (w.works) more.push('a work named beside its tasks: ' + w.works[0])
  if (/build the land|look at it as|by day and by night|After Thursday|then walk|owner/i.test(next)) more.push('its next asks more: ' + next.slice(0, 70))
  if (/open again/.test(next) && !w.tasks.every(reopened)) more.push('no save opened again with it')
  if (/look at it/.test(next) && !w.tasks.every((t) => shot.has(t.slice(0, t.lastIndexOf('.'))))) more.push('no picture of the place')
  if (!no.length && !shut.length && !more.length) close.push([r, w]); else almost.push([r, no, shut, more])
}
const one = (s) => s.replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ')
console.log(`${saves.length} saves, ${reports.length} reports, ${sat.length} sittings of the second PC: ${done.size} of ${TASKS.length} tasks done. ${asked} open rows hang on tasks alone.`)
const readied = (w) => w.tasks.filter((t) => !plain.has(t))
console.log(`\nWould close ${close.length}, ${close.filter(([, w]) => !readied(w).length).length} of them by plain play, the others only with a readied cultivator:`); for (const [r, w] of close) console.log(`  ${readied(w).length ? 'readied' : 'plain  '} ${r.id}  ${r.ask.slice(0, 80)}  <- ${w.tasks.map((t) => t.split(':')[1]).join(', ')}`)
console.log(`\n${pages.length} rows hang on a page that was opened; read them by eye, they are not closed here.`); if (near) for (const [id, ask, p] of pages) console.log(`  ${id}  ${ask.slice(0, 80)}  <- ${p.join(', ')}`)
const lack = {}; for (const [, no, shut, more] of almost) { const k = no.length ? 'tasks not done' : shut.length ? 'a page not opened' : more[0].split(':')[0]; lack[k] = (lack[k] ?? 0) + 1 } console.log('\nNot closed:', lack)
if (near) for (const [r, no, shut, more] of almost) if (no.length + shut.length + more.length === 1) console.log(`  ${r.id}  lacks ${[...no, ...shut, ...more][0]}`)
if (write && close.length) {
  const file = path.join(here, 'close.tmp'), bad = close.filter(([, w]) => w.tasks.some((t) => !byId.has(t))); if (bad.length) throw new Error('a task that is not in the game: ' + bad[0][0].id)
  fs.writeFileSync(file, close.map(([r, w]) => { const seen = [...new Set(w.tasks.map((t) => (told.get(t) ?? done.get(t))[0]))]
    const packs = seen.map((x) => /\/(e\d+)\//.exec(x)?.[1]); if (packs.includes(undefined)) throw new Error('which pack? ' + seen)
    return `${r.id} state=done | build=${[...new Set(packs)].sort().map((x) => 'World-' + x).join(', ')} | evidence=${one(r.evidence ?? '')}; in the packed game: ${w.tasks.length > 1 ? 'all ' + w.tasks.length + ' tasks' : 'its task'} played to the end, and the save has ${w.tasks.length > 1 ? 'them' : 'it'} as done${readied(w).length ? `. READIED: ${readied(w).join(', ')} ended only after the test cultivator was given goods, rank or days; it proves the task, not that a player gets there` : ' (plain play)'} | seen=${seen.join(', ')} | next=` }).join('\n') + '\n')
  const go = spawnSync(process.execPath, [path.join(here, 'ledger.mjs'), 'batch', file], { encoding: 'utf8' }); fs.unlinkSync(file); console.log('\n' + go.stdout + go.stderr); process.exit(go.status)
}
