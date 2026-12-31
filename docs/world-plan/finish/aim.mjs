// Aims pictures: from a table of things (which row, where the thing stands, how big it is) it finds two eyes for each, about 90 degrees apart,
// with nothing between the eye and the thing in the built land: no wall, fence, rock, trunk, crown of a tree or rise of the ground.
//
//   node docs/world-plan/finish/aim.mjs docs/world-plan/finish/aims-sea-sand-snow.txt [--only part] [--write]     writes views-aim-<land>.txt beside this file
//   AscendantDao.exe -savecheck views -views <views-aim-land.txt> -account <that has played the land> -out <dir>
//
// A line of the table:  rows | land | name | E/N | what=value ... | what must be plain in the picture
//   s  how wide the thing is, metres (2)     h  the height of its middle over the ground there (1)     y  the same as a world height, for what stands on a roof or rock
//   d  how far off, metres (2.5 times s, 6 to 25)     from  the side to look from, compass (90: the eye stands east of it)     sea=1  the eye may be over water, as from a boat
//   deck  the world height of a floor built there: the eye stands on it, not on the ground     in=1  inside a room whose floor is `deck`     one=1  one picture is enough
//   hour, weather, burst, every, wind go to the view as they are; hours=9,23 makes one pair for each hour
// `floor=` is always written, with the height of the ground at the eye: without it the game looks down from above, finds the cultivator and not the ground, and the eye stands 4.8 m too high.
// aim-views.mjs, made in the same hour for the other eight lands, does the same by names from the layout and draws the view; for new views take that one. This one keeps the table of these eight.
// A finished view (its place is `! how east north ...`) is copied.
// Reads the lands as Unity wrote them (solids.mjs), and starts nothing.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { Built, floors, gap } from './solids.mjs'
const HERE = path.dirname(fileURLToPath(import.meta.url)), UP = 2.5, LOW = 2.3, args = process.argv.slice(2), only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null, rad = Math.PI / 180
const lands = new Map(), out = new Map(), weak = []
function land(name) {
  if (!lands.has(name)) { const b = new Built(name), heart = fs.readFileSync(path.join(b.dir, 'Heart.unity'), 'latin1'); b.crown = new Map([...heart.matchAll(/\n  - name: (.*)\n    reach: (.*)\n    near: .*\n    far: .*\n    trunk: .*\n/g)].map(m => [m[1].trim(), +m[2]])); lands.set(name, b) }
  return lands.get(name)
}
/** Where a line first meets a face of a solid, metres from its start, or Infinity. */
function meets(solids, p, q, far) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], lo = [0, 1, 2].map(i => Math.min(p[i], q[i])), hi = [0, 1, 2].map(i => Math.max(p[i], q[i])); let best = Infinity, who = null
  for (const s of solids) {
    if (s.lo[0] > hi[0] || s.hi[0] < lo[0] || s.lo[1] > hi[1] || s.hi[1] < lo[1] || s.lo[2] > hi[2] || s.hi[2] < lo[2]) continue; const t = s.tris
    for (let i = 0; i < t.length; i += 9) {
      const ax = t[i + 3] - t[i], ay = t[i + 4] - t[i + 1], az = t[i + 5] - t[i + 2], bx = t[i + 6] - t[i], by = t[i + 7] - t[i + 1], bz = t[i + 8] - t[i + 2], hx = d[1] * bz - d[2] * by, hy = d[2] * bx - d[0] * bz, hz = d[0] * by - d[1] * bx, a = ax * hx + ay * hy + az * hz; if (Math.abs(a) < 1e-12) continue
      const sx = p[0] - t[i], sy = p[1] - t[i + 1], sz = p[2] - t[i + 2], u = (sx * hx + sy * hy + sz * hz) / a; if (u < 0 || u > 1) continue; const gx = sy * az - sz * ay, gy = sz * ax - sx * az, gz = sx * ay - sy * ax, v = (d[0] * gx + d[1] * gy + d[2] * gz) / a; if (v < 0 || u + v > 1) continue
      const w = (bx * gx + by * gy + bz * gz) / a; if (w > 0 && w < 1 && w * far < best) { best = w * far; who = s.model ?? s.of }
    }
  }
  return [best, who]
}
function aim(t) {
  const b = land(t.land), k = t.k, x = -t.E, z = -t.N, s = +(k.s ?? 2), d = +(k.d ?? Math.max(6, Math.min(25, 2.5 * s))), deck = k.deck !== undefined ? +k.deck : null, inside = !!k.in, sea = !!k.sea
  const g = b.ground(x, z).y, sheet = b.water(x, z), mid = k.y !== undefined ? +k.y : (deck ?? Math.max(g, sheet)) + +(k.h ?? 1), solids = b.near(x, z, d * 1.5 + 6), trees = b.trunks(x, z, d * 1.5 + 14).map(q => ({ ...q, c: q.h >= 3 && !/rock|stone/.test(q.name) ? (b.crown.get(q.name) ?? 0) * q.h : 0 })), found = [], cut = new Map()
  const leaves = p => trees.some(q => q.c && p[1] > q.y + q.h * 0.25 && p[1] < q.y + q.h * 1.05 && Math.hypot(p[0] - q.x, p[2] - q.z) < q.c)
  for (const share of inside ? [1, 0.8, 0.6, 1.2] : [1, 0.8, 1.2, 1.45]) for (let a = 0; a < 360; a += inside ? 15 : 10) {
    const r = d * share, ex = x - Math.sin(a * rad) * r, ez = z - Math.cos(a * rad) * r, ground = b.ground(ex, ez), wet = b.water(ex, ez); let foot = ground.y; if (!(foot > -900)) continue
    const over = floors(solids, ex, ez).filter(f => f.up > 0.9 && f.y > ground.y - 0.3)
    if (deck !== null) { const f = over.find(f => Math.abs(f.y - deck) < 0.8); if (f) foot = f.y; else if (inside) continue }
    if (deck === null || foot === ground.y) { if (over.length && over[0].y > foot + 1.3) continue; if (over.length) foot = Math.max(foot, over[0].y) }
    if (wet > foot + 0.2) { if (!sea) continue; foot = wet } else if (ground.steep > 34 && foot === ground.y) continue
    const eye = [ex, foot + (inside ? LOW : UP), ez]; if (solids.some(q => gap(q, ex, ez, foot + 0.6, eye[1] + 0.3, inside ? 0.45 : /Plants/.test(q.of) ? 3 : 0.9) < (inside ? 0.45 : /Plants/.test(q.of) ? 3 : 0.9))) continue
    if (trees.some(q => Math.hypot(q.x - ex, q.z - ez) < q.r + 0.9) || leaves(eye)) continue
    let seen = 0, all = 0; const tall = Math.min(s * 0.3, +(k.t ?? s * 0.6) / 2)
    for (const side of [-0.35, 0, 0.35]) for (const up of [-1, 0, 1]) {
      const p = [x + Math.cos(a * rad) * side * s, mid + up * tall, z - Math.sin(a * rad) * side * s], far = Math.hypot(p[0] - ex, p[1] - eye[1], p[2] - ez), free = far - Math.max(0.35, s * 0.5); all++
      const [hit, who] = meets(solids, eye, p, far); if (hit < free) { cut.set(who, (cut.get(who) ?? 0) + 1); continue }
      let ok = true; for (let m = 0.6; m < free && ok; m += 0.6) { const w = m / far, q = [ex + (p[0] - ex) * w, eye[1] + (p[1] - eye[1]) * w, ez + (p[2] - ez) * w]; if (b.ground(q[0], q[2]).y > q[1]) { ok = false; cut.set('the ground', (cut.get('the ground') ?? 0) + 1) } else if (leaves(q) || trees.some(o => q[1] < o.y + o.h && Math.hypot(o.x - q[0], o.z - q[2]) < o.r)) { ok = false; cut.set('trees', (cut.get('trees') ?? 0) + 1) } } if (ok) seen++
    }
    const pitch = Math.atan2(eye[1] - mid, r) / rad, off = k.from !== undefined ? Math.abs(((a - k.from + 540) % 360) - 180) / 180 : 0
    found.push({ a, r, E: -ex, N: -ez, foot, yaw: (a + 180) % 360, pitch, seen: seen / all, worth: seen / all * 10 - Math.abs(share - 1) * 2 - off * 3 - Math.max(0, Math.abs(pitch) - 25) / 10 })
  }
  found.sort((p, q) => q.worth - p.worth); const one = found[0], two = one && found.filter(q => { const w = Math.abs(((q.a - one.a + 540) % 360) - 180); return w >= 60 && w <= 130 }).sort((p, q) => q.worth - p.worth)[0]
  return { eyes: [one, k.one ? null : two].filter(q => q && q.seen >= 0.33), one, cut: [...cut].sort((p, q) => q[1] - p[1]).slice(0, 3).map(q => q[0]).join(', '), tried: found.length }
}
for (const raw of fs.readFileSync(args[0], 'utf8').split(/\r?\n/)) {
  if (!raw.trim() || raw.startsWith('#')) continue; const [rows, where, name, at, more, plain] = raw.split('|').map(v => v.trim()); if (only && !raw.includes(only)) continue
  if (!out.has(where)) out.set(where, []); const lines = out.get(where)
  if (at.startsWith('!')) { lines.push(`# ${rows} ${plain}`, `${where}-${name} ${at.slice(1).trim()}`); continue }
  const [E, N] = at.split('/').map(Number), k = Object.fromEntries(more.split(/\s+/).filter(Boolean).map(v => v.split('='))), got = aim({ land: where, E, N, k }), extra = ['weather', 'burst', 'every', 'wind'].filter(v => k[v] !== undefined).map(v => ` ${v}=${k[v]}`).join('')
  const said = `${where} ${name} (${rows})`; if (!got.eyes.length) { weak.push(`${said}: NO EYE of ${got.tried} sees a third of it; between stand ${got.cut || 'nothing told'}`); continue }
  if (got.eyes.length < 2 && !k.one) weak.push(`${said}: one eye only; between stand ${got.cut}`); for (const e of got.eyes) if (e.seen < 0.7) weak.push(`${said}: only ${Math.round(e.seen * 100)}% of it is free from ${e.a} degrees; between stand ${got.cut}`)
  lines.push(`# ${rows} ${plain}`); for (const hour of (k.hours ?? k.hour ?? '12').split(',')) got.eyes.forEach((e, i) => lines.push(`${where}-${name}${k.hours ? '-' + hour.replace('.', '_') : ''}-${'ab'[i]} eye ${e.E.toFixed(1)} ${e.N.toFixed(1)} ${k.in ? LOW : UP} ${e.yaw} ${e.pitch.toFixed(0)} 0 hour=${hour}${extra} floor=${e.foot.toFixed(1)}`))
}
let n = 0; for (const [l, lines] of out) { const v = lines.filter(q => !q.startsWith('#')).length; n += v; console.log(`${l}: ${v} views for ${new Set(lines.filter(q => q.startsWith('#')).flatMap(q => q.match(/[ES]\d+(?:\.\w+)?/g) ?? [])).size} rows`)
  if (args.includes('--write')) fs.writeFileSync(path.join(HERE, `views-aim-${l}.txt`), `# Made by aim.mjs from ${path.basename(args[0])}; change the table, not this. Every eye was tried against the built land of World-e6: nothing solid stands between.\n# AscendantDao.exe -savecheck views -views <this file> -account <that has played ${l}> -out <dir>\n${lines.join('\n')}\n`); else if (only) console.log(lines.join('\n')) }
console.log(`${n} views\n` + weak.join('\n'))
