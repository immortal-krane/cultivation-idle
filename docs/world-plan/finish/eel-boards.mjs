// Are the boards the game lays for the Eel Lantern Market right (patches/after-e6-eel-boards.md)? On paper, no game needed:
//   node docs/world-plan/finish/eel-boards.mjs [the C# file, or the patch]
// Reads the numbers out of School.Decks.cs itself and measures them against the Marsh's plan, bed, water, boats and buildings at the three stops:
// boards over the bed and clear of all that stands there, everybody and every way on them, marks and things in reach of them, the gangway down to
// where one can wade. Ends with 1 if anything is wrong.
import fs from 'node:fs'; import { of } from './ways-clear.mjs';
const root = new URL('../../../', import.meta.url), rel = 'unity/AscendantDaoSteam/Assets/Scripts/Game/School.Decks.cs';
const file = process.argv[2] ?? [new URL(rel, root), new URL('patches/after-e6-eel-boards.patch', import.meta.url)].find((f) => fs.existsSync(f));
let cs = fs.readFileSync(file, 'utf8').replace(/\r/g, ''); if (cs.includes('diff --git')) cs = cs.split('diff --git').find((d) => d.includes(`+++ b/${rel}`)).split('\n').filter((l) => l.startsWith('+')).map((l) => l.slice(1)).join('\n');
const nums = (s) => s.match(/-?\d+(\.\d+)?(?=f)/g).map(Number), table = (name) => [...cs.slice(cs.indexOf(` ${name} =`)).split('};')[0].matchAll(/new\[\] \{([^}]*)\}/g)].map((m) => nums(m[1]));
const value = (n) => Number(cs.match(new RegExp(`\\b${n} = (-?[\\d.]+)f`))[1]);
const strips = table('Strips'), oars = table('Oars'), gangs = Object.fromEntries([...cs.matchAll(/\{ "(\w+)", new\[\] \{([^}]*)\} \}/g)].map((m) => [m[1], nums(m[2])])), lake = value('Lake'), top = lake + value('BoardsUp'), comes = value('Comes');
const plan = JSON.parse(fs.readFileSync(new URL('shared/world/spots/blackwindMarsh.json', root))).places.eelLanternMarket, run = plan.run, land = of('blackwindMarsh');
const axes = (turn) => { const a = (138 + turn) * Math.PI / 180; return [[Math.sin(a), Math.cos(a)], [Math.cos(a), -Math.sin(a)]]; }, wrong = [];
const local = (q, c, turn) => { const [u, v] = axes(turn), e = q[0] - c[0], n = q[1] - c[1]; return [e * u[0] + n * u[1], e * v[0] + n * v[1]]; };
const onStrip = (u, v, by = 0) => strips.some((s) => u >= s[0] + by && u <= s[1] - by && v >= s[2] + by && v <= s[3] - by);
const must = (ok, what) => { if (!ok) wrong.push(what); };
for (const stop of ['stakes', 'landing', 'boot']) {
  const s = run.stops[stop], g = gangs[stop], [U, V] = axes(s.turn), to = (u, v) => [s.at[0] + u * U[0] + v * V[0], s.at[1] + u * U[1] + v * V[1]]; must(g, `${stop}: no gangway`); if (!g) continue;
  const boats = run.changed.filter((c) => c.stop === stop && c.model === 'ferryBoat').map((c) => local(c.at, s.at, s.turn));
  for (const o of oars) must(boats.some((b) => Math.hypot(b[0] - o[0], b[1] - o[1]) < 0.15), `${stop}: no boat at ${o}, where an oar is reckoned with`);
  const floor = (u, v) => onStrip(u, v) || boats.some((b) => Math.abs(u - b[0]) < 1.45 && Math.abs(v - b[1]) < 4.2);
  let bed = -99; for (const t of strips) for (let u = t[0]; u <= t[1]; u += 0.5) for (let v = t[2]; v <= t[3]; v += 0.5) {
    const [e, n] = to(u, v); bed = Math.max(bed, land.ground(-e, -n).y); must(Math.abs(land.water(-e, -n) - lake) < 0.03, `${stop}: the water at ${u},${v} is not at ${lake}`);
    const by = land.near(-e, -n, 0.5).filter((o) => o.of !== 'ferryBoat').map((o) => o.of); must(!by.length && !land.trunks(-e, -n, 0.5).length, `${stop}: ${by[0] ?? 'a tree'} stands in the boards at ${u.toFixed(1)},${v.toFixed(1)}`);
  }
  must(bed < top - 0.1, `${stop}: the bed comes up through the boards, ${bed.toFixed(2)}`); must(onStrip(comes, 0, 0.4), `${stop}: one is set down beside the boards`);
  let people = 0, points = 0; const each = (who, at) => { const [u, v] = local(at, [-1840, -4088], 0); points++; must(floor(u, v), `${stop}: ${who} has nothing under their feet at ${u.toFixed(1)},${v.toFixed(1)}`); };
  for (const [who, days] of [...run.people.map((p) => [p.id, p.day]), ...run.crowd.map((c, i) => [`crowd ${i}`, [c]])]) { people++; for (const t of days) if (!t.walk) each(who, t.at); else for (let i = 1; i < t.walk.length; i++) { const [a, b] = [t.walk[i - 1], t.walk[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25); for (let k = 0; k <= n; k++) each(who, [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } }
  let far = 0; for (const [id, m] of [...Object.entries(run.marks), ...Object.entries(run.things)]) { const [u, v] = local(m.at, [-1840, -4088], 0); let near = 99; for (let x = -5; x <= 5; x += 0.25) for (let y = -5; y <= 5; y += 0.25) if (floor(u + x, v + y)) near = Math.min(near, Math.hypot(x, y)); far = Math.max(far, near); must(near < 1, `${stop}: ${id} is ${near.toFixed(1)} m from any floor`); }
  const r = g[2] * Math.PI / 180, along = (d) => [g[0] + Math.cos(r) * d, g[1] + Math.sin(r) * d]; must(onStrip(g[0], g[1], 0.3), `${stop}: the gangway does not begin on the boards`);
  for (let d = 0; d <= g[4]; d += 0.25) for (const side of [-1.1, 0, 1.1]) { const [u, v] = [along(d)[0] - Math.sin(r) * side, along(d)[1] + Math.cos(r) * side], [e, n] = to(u, v); must(!boats.some((b) => Math.abs(u - b[0]) < 1.65 && Math.abs(v - b[1]) < 4.5), `${stop}: the gangway runs into a boat ${d} m along`); must(!land.near(-e, -n, 0.4).filter((o) => o.of !== 'ferryBoat').length, `${stop}: something stands in the gangway ${d} m along`); }
  const [e, n] = to(...along(g[4])), ground = land.ground(-e, -n).y, slope = Math.atan2(top - g[5], g[4] - g[3]) * 180 / Math.PI; must(Math.abs(ground - g[5]) < 0.15, `${stop}: the gangway ends at ${g[5]}, the ground there is ${ground.toFixed(2)}`); must(slope < 25, `${stop}: the gangway is steep, ${slope.toFixed(0)} degrees`);
  // From its end to dry land, never deeper than one can wade (1.15 m; a hand's breadth kept back).
  const seen = new Set(), line = [[Math.round(e), Math.round(n), 0]]; let dry = null; while (line.length && dry === null) { const [x, y, d] = line.shift(), key = `${x},${y}`; if (seen.has(key) || d > 200) continue; seen.add(key); const h = land.ground(-x, -y).y; if (lake - h > 1.05) continue; if (h > lake + 0.1) { dry = d; break; } for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) line.push([x + i, y + k, d + 1]); }
  must(dry !== null, `${stop}: no way from the gangway to dry land`); console.log(`${stop}: ${people} people (${points} points) looked at, bed at most ${bed.toFixed(2)}, marks at most ${far.toFixed(1)} m off a floor, gangway ${g[4]} m to ${ground.toFixed(2)} (${slope.toFixed(0)} degrees), dry land ${dry} m on`);
}
console.log(wrong.length ? `WRONG ${wrong.length}\n  ${wrong.slice(0, 20).join('\n  ')}` : 'nothing wrong'); process.exit(wrong.length ? 1 : 0);
