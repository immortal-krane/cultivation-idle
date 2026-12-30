// Two better pictures, by day and by night, of each place that play-places.mjs has walked to.
// Its own pictures are taken from the edge of the place (0.9 of its reach), and in a jungle that shows trees. These are taken from inside:
//   -a  an eye twelve metres before the things of the place, from the side where the walk ended (the save says where);
//   -b  the cultivator stands there, seen as a player sees them. The game steps an eye back, up to 40 m, when it is in a crown (inside-five, 30 December); it leaves this one where it is.
//
//   node docs/world-plan/finish/views-inside.mjs <out folder of play-places run> <views file to write> [--only greenEye,haft] [--not greenEye]
//   AscendantDao.exe -savecheck views -views <views file> ...      as play-places.mjs starts it
// It only reads the run and the layouts, and writes the one file.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { height } from '../improve/tools/ground.mjs'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..'), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const [out, to, ...rest] = process.argv.slice(2), opt = (n) => { const i = rest.indexOf(n); return i < 0 ? null : rest[i + 1].split(',') }
const plan = read(path.join(root, 'docs/world-plan/finish/play-places.json')), only = opt('--only'), not = opt('--not') ?? [], lines = [], none = []
const r1 = (v) => +v.toFixed(1), yaw = (a, b) => Math.round(((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI + 360) % 360)
for (const p of read(out + '/state.json').places) {
  const [land, id] = p.split(':'), file = `${out}/${id}-in/after.json`
  if (not.includes(id) || (only && !only.includes(id))) continue
  if (!fs.existsSync(file)) { none.push(id); continue }
  const at = read(file).data.steam?.place, spot = read(`${root}/shared/world/spots/${land}.json`).places[id], stand = at ? [at.x, -at.z] : plan[p].door
  const things = Object.values(spot.run?.things ?? {}).map((t) => t.at).filter(Array.isArray), all = things.length ? things : [spot.at]
  const near = (q) => all.filter((t) => Math.hypot(t[0] - q[0], t[1] - q[1]) < 12).length, mid = all.reduce((a, b) => (near(b) > near(a) ? b : a)) // where most of them stand together
  const d = Math.max(1, Math.hypot(stand[0] - mid[0], stand[1] - mid[1])), from = Math.atan2(stand[0] - mid[0], stand[1] - mid[1])
  // From that side, unless the ground there lies more than two metres higher or lower than the things (stillWood: its camp is on the rim, the way below it): then the next side round that is level.
  const round = [0, 30, -30, 60, -60, 90, -90, 120, -120, 150, -150, 180].map((a) => { const b = from + (a * Math.PI) / 180, q = [mid[0] + Math.sin(b) * 12, mid[1] + Math.cos(b) * 12], off = Math.abs(height('ours', land, ...q) - height('ours', land, ...mid)); return { q, off: Number.isFinite(off) ? off : 99 } })
  // Water there, by the land's own ground. Over a border that ground is not known: then no floor, or the cultivator falls under the world (envoysTomb).
  const dry = (q) => { const h = height('ours', land, ...q); return !Number.isFinite(h) || h > 0.2 }
  const before = round.find((x) => x.off < 2)?.q ?? round.reduce((a, b) => (b.off < a.off ? b : a)).q
  for (const [k, how, up, pitch, far] of [['a', 'eye', 2.5, 6, 0], ['b', 'stand', 0, 12, 7]]) for (const h of [10, 22]) lines.push([`${id}-${k}-${h === 10 ? 'day' : 'night'}`, how, ...before.map(r1), up, yaw(before, mid), pitch, far, 'hour=' + h, ...(dry(before) ? [] : ['floor=0.1'])].join(' '))
}
fs.writeFileSync(to, lines.join('\n') + '\n')
console.log(lines.length, 'pictures of', lines.length / 4, 'places', none.length ? '; not walked yet: ' + none.join(' ') : '')
