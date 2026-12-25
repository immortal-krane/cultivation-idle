// What a beast's blows take in a minute, today and with 1-kinds.patch, for every kind in the 16 lands.
//
//   node damage.mjs             before and after, and what one can do about each way. Last line PASS or FAIL.
//   node damage.mjs --without   the same with today's code on both sides: the lines marked (new) must say FAIL.
//   node damage.mjs --table     the kinds, for README.md
//
// Reads only: the ways from 1-kinds.patch itself, the engine's numbers from src/data, the bodies from their prefabs. It plays
// Herd.cs's own steps (come on, turn, draw back, strike, run, circle) at 60 steps a second against somebody who stands still and
// takes everything, for ten minutes. It rolls no dice: a blow that meets them counts as the beast's attack, so chance to hit,
// armour and crits, which nothing here touches, are left out on both sides. Flat ground, nothing in the way.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { registerHooks } from 'node:module';
registerHooks({ resolve(s, c, n) { if (/^\.\.?\//.test(s) && c.parentURL?.startsWith('file:')) for (const e of ['.ts', '/index.ts']) { const u = new URL(s + e, c.parentURL); if (fs.existsSync(fileURLToPath(u))) return n(u.href, c); } return n(s, c); } });
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../../../../../../..'), at = (p) => import(pathToFileURL(repo + '/' + p).href);
const { MONSTERS } = await at('src/data/combat.ts'), H = await at('src/data/hunt.ts'), { TERRORS } = await at('src/data/terrors.ts');
const without = process.argv.includes('--without'), DT = 1 / 60, SECS = 600;

// ---- the ways, out of the patch
const cs = fs.readFileSync(here + '/1-kinds.patch', 'utf8').split(/\r?\n/).filter((l) => l[0] === '+').map((l) => l.slice(1)).join('\n'), WAYS = {}, KIND = {}, THIRD = {};
for (const m of cs.matchAll(/^\s+(?:public static readonly FightWay\s+)?(\w+) = new FightWay \{ (.*?) \}[,;]/gm)) { const w = { wind: 0.55, lands: 1.7, from: 0, far: 0, run: 0, past: 0, stops: false, between: 'Stands', pace: 0 }; for (const f of m[2].split(', ')) { const [k, v] = f.split(' = '); w[k] = v[0] === '"' ? v.slice(1, -1) : v === 'true' ? true : v.startsWith('Between.') ? v.slice(8) : parseFloat(v); } WAYS[m[1]] = w; }
for (const m of cs.matchAll(/Are\((\w+), "([^"]+)"\)/g)) for (const id of m[2].split(' ')) KIND[id] = m[1];
for (const m of cs.matchAll(/\{ "(terror_\w+)", (\w+) \}/g)) THIRD[m[1]] = m[2];
const wayOf = (id, n) => (without ? WAYS.Plain : WAYS[(n % 3 === 2 && THIRD[id]) || KIND[id] || 'Plain']);

// ---- the kinds
const dir = repo + '/unity/AscendantDaoSteam/Assets/World/Built/Common/Resources/Monsters/', all = [];
const body = (id) => { const s = fs.readFileSync(dir + id + '.prefab', 'utf8'), f = (n) => +(s.match(new RegExp('^  ' + n + ': ([-\\d.e]+)', 'm')) || [])[1]; const b = { tall: f('tall'), half: f('half'), deep: f('deep'), hover: f('hover'), plan: f('plan') }; b.spine = Math.max(0, b.deep / 2 - b.half); b.nose = Math.max(b.half, b.deep / 2); b.weight = Math.sqrt(Math.min(5, Math.max(0.6, Math.max(b.tall, b.deep * 0.6) / 1.6))); b.lane = Math.min(b.half * 0.5 + 0.8, 1.3); return b; };
for (const g of H.HUNTING_GROUNDS) for (const id of [...g.monsters, ...(g.king ? [g.king] : [])]) all.push({ id, land: g.regionId, what: id === g.king ? 'king' : '' });
for (const t of TERRORS) all.push({ id: 'terror_' + t.regionId, land: t.regionId, what: 'terror' });
for (const k of all) { k.m = MONSTERS[k.id]; k.b = body(k.id); k.king = k.what !== ''; k.every = k.m.attackIntervalSec; }

// ---- one fight. They stand at 0, 0 and do nothing.
const BODIES = 1, FOE = H.FOE_REACH, OLD = { winds: H.FOE_WINDUP_SEC, lands: FOE + 0.4 - BODIES }, deg = 180 / Math.PI, turn = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
function fight(kinds, now, secs = SECS) {
  const Q = kinds.map((k, i) => { const a = (i / kinds.length) * Math.PI * 2 + 0.3; return { k, x: Math.cos(a) * 9, z: Math.sin(a) * 9, yaw: 0, mode: 'chase', timer: 0.8, n: 0, owed: 0, blows: [], reach: 0, step: 0, turns: i % 2 ? 1 : -1 }; });
  const gapOf = (q) => { const fx = Math.sin(q.yaw / deg), fz = Math.cos(q.yaw / deg), b = q.k.b; let on = -q.x * fx - q.z * fz; on = Math.max(-b.spine, Math.min(b.spine, on)); return Math.hypot(-q.x - fx * on, -q.z - fz * on) - b.half; };
  const face = (q, to) => { const d = turn(q.yaw, to), most = (420 / q.k.b.weight) * DT; q.yaw += Math.max(-most, Math.min(most, d)); };
  const you = (q) => Math.atan2(-q.x, -q.z) * deg, go = (q, dir, v) => { q.x += Math.sin(dir / deg) * v * DT; q.z += Math.cos(dir / deg) * v * DT; };
  let most = 0; const steps = Math.round(secs / DT);
  for (let i = 0; i < steps; i++) {
    const t = i * DT;
    for (const q of Q) {
      const { k } = q, b = k.b; q.timer -= DT; let gap = gapOf(q); if (q.n && gap <= H.STRIKE_REACH - BODIES) q.reach++; if (q.n && gap <= 3.5) q.step++;
      const rests = () => { const rest = k.every - q.spent, pays = Math.min(Math.max(rest - 0.3, 0), q.owed); q.owed -= pays; q.timer = Math.max(0.3, rest - pays); q.mode = 'rest'; };
      if (q.mode === 'chase') {
        if (q.timer > 0) { face(q, you(q)); continue; }
        const w = now ? null : wayOf(k.id, q.n), lane = !!w && w.far > 0 && gap >= w.from && gap <= w.far;
        if (lane || gap + BODIES <= FOE - 0.3) {
          if (Math.abs(turn(q.yaw, you(q))) > 50) { face(q, you(q)); continue; }
          if (!now && !without && !k.king && Q.filter((o) => o !== q && o.mode === 'wind').length >= 2) { face(q, you(q)); q.owed = Math.min(q.owed + DT, k.every); continue; }
          q.way = w; q.lane = lane; q.winds = w && (lane || !w.far) ? w.wind : OLD.winds; q.lands = w && (lane || !w.far) ? w.lands : OLD.lands; q.spent = 0; q.n++; q.mode = 'wind'; q.timer = q.winds;
          if (lane) { q.dir = you(q); q.far = Math.hypot(q.x, q.z); q.ran = 0; q.long = q.far + w.past; q.met = false; }
          continue;
        }
        const v = 3.9 * (k.king ? 0.85 : 1); face(q, you(q)); go(q, you(q), Math.min(v, Math.hypot(q.x, q.z) / DT));
      } else if (q.mode === 'wind') {
        if (q.lane) face(q, q.dir); if (q.timer > 0) continue; q.spent = q.winds;
        if (q.lane && q.way.run > 0) { q.mode = 'run'; continue; }
        if (q.lane ? q.far <= b.nose + q.lands : gap <= q.lands) q.blows.push(t); if (q.lane) q.lanes = (q.lanes ?? 0) + 1; rests();
      } else if (q.mode === 'run') {
        q.spent += DT; let st = Math.min(q.way.run * DT, q.long - q.ran), met = false;
        if (!q.met && q.far <= q.ran + st + b.nose + 0.3) { met = q.met = true; q.blows.push(t); q.lanes = (q.lanes ?? 0) + 1; if (q.way.stops) st = Math.max(0, Math.min(st, q.far - b.nose - 0.3 - q.ran)); }
        face(q, q.dir); go(q, q.dir, st / DT); q.ran += st; if (q.ran >= q.long - 0.01 || (met && q.way.stops)) rests();
      } else {
        const turning = q.way ? Math.max(0.6, 0.2 + (180 * b.weight) / 420) : 0.6, w = q.way, next = w ? wayOf(k.id, q.n) : null, lane = !!next && next.far > 0 && gap >= next.from && gap <= next.far, v = 3.9 * (k.king ? 0.85 : 1);
        if (w && !lane && gap > 0.9 && gap < 3.5 && (w.between !== 'Stands' || w.run > 0 || next.from > 0) && q.timer < 0.15 + (gap - 0.9) / 3.9 + (w.run > 0 ? turning : 0)) { face(q, you(q)); go(q, you(q), v); }
        else if (w && next.from > 0 && q.timer >= turning && Math.hypot(q.x, q.z) - b.nose < next.from + 0.5) { face(q, you(q) + 180); go(q, you(q) + 180, v); }
        else if (w && next.from <= 0 && q.timer >= 0.4 && w.between === 'Circles') { const a = you(q) / deg, c = Math.max(-1, Math.min(1, (gap - 1.35) * 2)); go(q, Math.atan2(Math.cos(a) * q.turns + Math.sin(a) * c, -Math.sin(a) * q.turns + Math.cos(a) * c) * deg, w.pace); face(q, you(q) + (b.plan === 4 ? 0 : 40 * q.turns)); }
        else if (q.timer < turning || next?.from > 0) face(q, you(q));
        if (q.timer <= 0) q.mode = 'chase';
      }
    }
    most = Math.max(most, Q.filter((q) => q.mode === 'wind').length);
  }
  return { most, by: Q.map((q) => { const b = q.blows, span = b.length > 1 ? (b[b.length - 1] - b[0]) / (b.length - 1) : Infinity; return { a: 60 / span, first: b.filter((x) => x <= b[0] + 60).length, reach: q.reach / steps, step: q.step / steps, lanes: (q.lanes ?? 0) / Math.max(1, b.length) }; }) };
}

const wayName = (k) => { const w = KIND[k.id] || 'Plain'; return WAYS[w].name + (THIRD[k.id] ? ', every third ' + WAYS[THIRD[k.id]].name : ''); };
if (process.argv.includes('--table')) { let l = ''; for (const k of all) { if (k.land !== l) console.log(`| **${(l = k.land)}** | | |`); console.log(`| ${k.m.name}${k.what ? ' (' + k.what + ')' : ''} | ${wayName(k)} | ${k.every} s |`); } process.exit(); }

let bad = 0; const say = (ok, line) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + line); }, n1 = (x) => x.toFixed(1), n0 = (x) => Math.round(x).toLocaleString('en');
console.log('one alone, against somebody who stands and takes it\n' + ['kind'.padEnd(26), 'way'.padEnd(26), 'blows/min', 'now', 'then', 'damage/min', 'now', 'then', 'change', 'in blade\'s reach now, then', 'or one step in'].join('  '));
let shown = 1, unseen = '', worst = 0, where = '', open = 1, whose = '', ways = new Set();
for (const k of all) {
  const a = fight([k], true).by[0], b = fight([k], false).by[0], off = b.a / a.a - 1; ways.add(JSON.stringify(wayOf(k.id, 0))); const due = without ? 0 : [0, 1, 2].filter((n) => wayOf(k.id, n).far > 0).length / 3; if (due > 0 && b.lanes / due < shown) { shown = b.lanes / due; unseen = k.id; } if (Math.abs(off) > Math.abs(worst)) { worst = off; where = k.id; } if (b.step < open) { open = b.step; whose = k.id; }
  console.log([k.id.padEnd(26), (without ? 'plain' : wayName(k)).padEnd(26), n1(a.a).padStart(8), n1(b.a).padStart(8), n0(a.a * k.m.attack).padStart(9), n0(b.a * k.m.attack).padStart(9), ((off * 100).toFixed(1) + '%').padStart(7), (Math.round(a.reach * 100) + '%').padStart(6), (Math.round(b.reach * 100) + '%').padStart(5), (Math.round(b.step * 100) + '%').padStart(5)].join('  '));
}
console.log('\nfour together, as a ground has them (the ground\'s first kind four times, and a mix)');
let worst4 = 0, where4 = '', together = 0; const herd = H.GROUND_HERD;
for (const g of H.HUNTING_GROUNDS) for (const mix of [false, true]) {
  const four = Array.from({ length: herd }, (_, i) => all.find((k) => k.id === g.monsters[mix ? i % g.monsters.length : 0] && k.land === g.regionId)), a = fight(four, true), b = fight(four, false), sum = (r) => r.by.reduce((s, x, i) => s + x.a * four[i].m.attack, 0), off = sum(b) / sum(a) - 1;
  if (Math.abs(off) > Math.abs(worst4)) { worst4 = off; where4 = g.id ?? g.regionId; } together = Math.max(together, b.most);
}
console.log(`the furthest from today ${(worst4 * 100).toFixed(1)}% at ${where4}; at most ${together} drew back at once\n`);

// ---- what one can do: from first sight to the blow, with a quarter of a second to see it, from where a swordsman stands (0.95 m from its side)
console.log('time left over after getting out, seconds: seen after 0.25, then out of the shape at a walk (2.4 m/s) or a run (6.2 m/s); the broadest beast of each way, and the narrowest');
const WHO = 0.25, FROM = 0.95, spare = []; const room = (w, k, v) => { const lane = w.far > 0, wide = lane ? k.b.lane : w.lands - FROM, t = w.wind + (w.run ? Math.max(0, Math.max(w.from, FROM) - 0.3) / w.run : 0); return t - WHO - wide / v; };
for (const [n, w] of Object.entries(without ? { Plain: WAYS.Plain } : WAYS)) { const them = without ? all : all.filter((k) => (KIND[k.id] || 'Plain') === n || THIRD[k.id] === n); if (!them.length && n !== 'Plain') continue; const o = (them.length ? them : all).slice().sort((p, c) => c.b.lane - p.b.lane), k = o[0], thin = o[o.length - 1], walk = room(w, k, 2.4), run = room(w, k, 6.2); spare.push([n, walk, run]); console.log(`${w.name.padEnd(8)} drawn back ${w.wind.toFixed(2)} s   at a walk ${walk.toFixed(2).padStart(5)}   at a run ${run.toFixed(2).padStart(5)}   narrowest: at a walk ${room(w, thin, 2.4).toFixed(2).padStart(5)}`); }
console.log('');
say(Math.abs(worst) < 0.03, `one alone takes as much in a minute as today: furthest off ${(worst * 100).toFixed(1)}% (${where})`);
say(Math.abs(worst4) < 0.03, `so do four together: furthest off ${(worst4 * 100).toFixed(1)}% (${where4})`);
say(spare.every((s) => s[2] >= 0.1), `every way can be run out of, with 0.1 s to spare or more: least ${Math.min(...spare.map((s) => s[2])).toFixed(2)}`);
say(open > 0.85, `none is out of reach of a blade with its step in (3.5 m) for more than 15% of the time: ${whose} ${Math.round((1 - open) * 100)}%`);
say(all.every((k) => KIND[k.id]), 'every kind that lives in the 16 lands is in the table: ' + all.length);
if (!without) say(shown > 0.45, `one who stands close still meets about half or more of the blows that should come along a line: least ${Math.round(shown * 100)}% of those due${unseen ? ' (' + unseen + ')' : ''}`);
say(ways.size >= 6, `(new) the kinds fight in different ways: ${ways.size}`);
say(together <= 2, `(new) no more than two of a herd draw back at once: ${together}`);
console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
