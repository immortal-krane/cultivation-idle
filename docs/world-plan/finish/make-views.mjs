// Writes proof-views.txt: the pictures for the rows of the finish list that a picture can prove (row-tasks.json, "look"), the most rows for a picture first.
//   node docs/world-plan/finish/make-views.mjs
// Each view is aimed at the thing its rows speak of, by the built layout (shared/world/spots), from two sides that no hill shuts off, 2.6 m over the ground.
// What it cannot know: trees and houses between, lakes and rivers above the bed. That is why there are two sides.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { height } from '../improve/tools/ground.mjs'

const here = path.dirname(fileURLToPath(import.meta.url)), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), root = path.join(here, '../../..')
const proves = read(path.join(here, 'row-tasks.json')), entry = read(path.join(here, 'entry-places.json')), spots = {}
for (const f of fs.readdirSync(path.join(root, 'shared/world/spots'))) spots[f.slice(0, -5)] = read(path.join(root, 'shared/world/spots', f)).places
// Rows of the shared part whose place is not in their number.
const SHARED = { S1396: 'southernWilds:oysterRacks', S1397: 'thousandIsles:tenThousandWings', S1399: 'ghostlightFens:barrowThatFloats', S1403: 'redDust:townKilnrow' }
// What must be seen going: some pictures one after the other. And the hour, where the row names one.
const MOVES = /mov|walk|patrol|drift|turn|flow|falling|steam|smoke|wind|gust|kite|sway|round|come|go up|slide|run|cycle|hatch|behaviour|feeding|chain|tide|ferry|cart|lift|beam|wing|crane|fish/i
const hourOf = (s) => /midnight|\bnight|lantern|lamp|in the dark|glow|firefl|moth|ghost/i.test(s) ? 22 : /dusk|evening/i.test(s) ? 18.5 : /dawn|at about six/i.test(s) ? 6 : null
const inDay = (h, [a, b]) => a <= b ? h >= a && h < b : h >= a || h < b

/** Everything of a place that has a spot, by its id, with the hours it is there. */
function known(run) {
  const at = {}, put = (id, p, hours) => { if (id && Array.isArray(p) && !(id in at)) at[id] = { at: Array.isArray(p[0]) ? p[Math.floor(p.length / 2)] : p, hours } }
  for (const k of ['people', 'eyes', 'beasts']) for (const x of run[k] ?? []) { const d = (x.day ?? [x]).find((y) => (y.at || y.walk) && (!y.hours || inDay(12, y.hours))) ?? (x.day ?? [x]).find((y) => y.at || y.walk); if (d) put(x.id, d.at ?? d.walk, d.hours) }
  for (const k of ['things', 'marks', 'stops']) for (const [id, x] of Object.entries(run[k] ?? {})) put(id, x.at)
  for (const k of ['changed', 'motions', 'rides']) for (const x of run[k] ?? []) put(x.id ?? x.piece, x.at ?? x.line)
  return at
}
const rows = fs.readdirSync(path.join(here, 'rows')).flatMap((f) => read(path.join(here, 'rows', f))), views = new Map(), without = []
for (const r of rows) {
  const w = proves[r.id]; if (w?.how !== 'look' || !['ready', 'unverified', 'partial'].includes(r.state)) continue
  const id = SHARED[r.id] ?? entry[+r.id.slice(1, 4)], [land, place] = (r.id[0] === 'E' || SHARED[r.id] ? id ?? '' : '').split(':'), s = spots[land]?.[place]
  if (!s?.run) { without.push(r); continue }
  const all = known(s.run), words = `${r.ask} ${r.evidence ?? ''}`, all4 = [...(w.tasks ?? []), ...(w.pages ?? [])], own = all4.length > 3 ? [] : all4.map((x) => x.split('.')[1]) // a row that names every task of its place is about the place
  const plain = words.replace(/unity\/\S+|\S+\.(cs|json|patch|md|test\.ts)/g, ' ').replace(/shipped at .*/s, ' ').replace(/[a-z]\w+:[a-z]\w+/g, ' '), named = [...new Set([...own, ...(plain.match(/[a-z][A-Za-z0-9]{3,}/g) ?? [])])].filter((x) => all[x])
  const beast = !named.length && /beast|creature|crane|turtle|serpent|fox|ram\b|herd|moth|ape|frog|roc|bird|scorpion|crocodile|deer/i.test(r.ask) ? [...(s.run.beasts ?? []), ...(s.run.eyes ?? [])].map((x) => x.id).filter((x) => all[x]) : []
  const what = named[0] ?? beast[0] ?? 'whole', aim = all[what]?.at ?? s.at, far = what === 'whole' ? Math.min(Math.max(s.reach * 0.8, 22), 60) : 11
  let hour = hourOf(r.ask) ?? (/\b(by|at) (night|dusk|dawn)\b/i.test(plain) ? hourOf(plain) : null); const h = all[what]?.hours; if (h && (hour === null || !inDay(hour, h))) hour = Math.round(((h[0] + (((h[1] - h[0]) + 24) % 24) / 2) % 24) * 10) / 10
  const k = `${land}-${place}-${what}@${hour ?? 11}`, v = views.get(k) ?? views.set(k, { land, place, what, aim, far, hour: hour ?? 11, wayIn: s.wayIn ?? 180, rows: [], burst: false, wet: '' }).get(k)
  v.rows.push(r); if (MOVES.test(r.ask)) v.burst = true; if (/\brain|storm|lightning/i.test(r.ask)) v.wet = ' storm'
}
/** How far the ground between stands into the line from the eye to the aim, in metres; and how the eye stands. */
function side(v, yaw) {
  const [E, N] = v.aim, r = yaw * Math.PI / 180, e = E - Math.sin(r) * v.far, n = N - Math.cos(r) * v.far, g = height('main', v.land, e, n), t = height('main', v.land, E, N), sea = g < 0
  const eye = (sea ? 0.1 : g) + 2.6, to = Math.max(t, 0) + 1.2; let shut = 0
  for (let i = 1; i < 12; i++) { const f = i / 12, y = eye + (to - eye) * f; shut = Math.max(shut, height('main', v.land, e + (E - e) * f, n + (N - n) * f) - y) }
  return { yaw, e, n, sea, shut: Number.isFinite(g) && Number.isFinite(shut) ? shut : 99, pitch: Math.round(Math.atan2(eye - to, v.far) * 1800 / Math.PI) / 10 }
}
const lines = [], num = (x) => String(Math.round(x * 10) / 10), order = [...views.values()].sort((a, b) => b.rows.length - a.rows.length || a.land.localeCompare(b.land) || a.place.localeCompare(b.place)); let pictures = 0, shut = 0
for (const v of order) {
  const from = Array.from({ length: 12 }, (_, i) => { const yaw = (v.wayIn + 180 + i * 30) % 360, off = Math.min(i, 12 - i) * 30; return { ...side(v, yaw), off } }), a = [...from].sort((x, y) => (x.shut > 0) - (y.shut > 0) || (x.shut > 0 ? x.shut - y.shut : x.off - y.off))[0]
  const apart = (x) => { const d = Math.abs(x.yaw - a.yaw) % 360; return Math.min(d, 360 - d) }, b = from.filter((x) => apart(x) >= 60 && apart(x) <= 150).sort((x, y) => (x.shut > 0) - (y.shut > 0) || x.shut - y.shut || Math.abs(apart(x) - 90) - Math.abs(apart(y) - 90))[0]
  if (a.shut > 0) shut++
  lines.push('', ...v.rows.map((r) => `# ${r.id} ${r.ask.replace(/\s+/g, ' ').slice(0, 110)}`))
  for (const [n, x] of [['a', a], ['b', b]]) { pictures++; lines.push(`${v.land}-${v.place}-${v.what}-${num(v.hour)}-${n} eye ${num(x.e)} ${num(x.n)} ${x.sea ? '2.6' : '-2.2'} ${num((x.yaw + 360) % 360)} ${num(x.pitch)} 0 hour=${num(v.hour)}${v.wet}${v.burst ? ' burst=4 every=1.5' : ''}${x.sea ? ' floor=0.1' : ''}`) }
}
const n = order.reduce((x, v) => x + v.rows.length, 0)
fs.writeFileSync(path.join(here, 'proof-views.txt'), `# Pictures for ${n} rows of the finish list that a picture can prove, ${order.length} views from two sides each, most rows for a view first. Made by make-views.mjs; do not edit.
#   AscendantDao.exe -savecheck views -views <this file> -account unity/out/e3/sittings/<land> -out <dir> -only <land>
# One land at a time, with the account that has played that land: what only stands after a deed is there then. The rows a view is for stand above it.
# An eye stands 4.8 m higher than its line says over dry ground (-2.2 is 2.6 m), and as it says over the sea with floor=0.1.
# Not tried in the game: a tree or a house may be between, which is what the second side is for.
${lines.join('\n')}\n`)
console.log(`${n} rows, ${order.length} views, ${pictures} spots; a hill in the way of ${shut}. No place for ${without.length}: ${without.map((r) => r.id).join(' ')}`)
const by = {}; for (const v of order) by[v.land] = (by[v.land] ?? 0) + 1; console.log(by, 'aimed at the thing itself:', order.filter((v) => v.what !== 'whole').length)
