// node unity/tools/stood-on.mjs <trial number>: the fixed points where named people stand (Folk.cs) and where side stories have a point of their own (Stories.Book.cs), beside every
// trial layout (unity/out/keep/tried<number>-<land>.txt): which new building or thing has come within its own half width of one. What today's build has there too is left out.
import fs from 'node:fs';
const v = process.argv[2], G = 'unity/AscendantDaoSteam/Assets/Scripts/Game/', M = 'C:/Users/keife/Project/cultivation-idle/', kit = JSON.parse(fs.readFileSync('art/models/steam/kit/kit.json', 'utf8')), pts = [];
const size = {}; for (const d of Object.values(kit.variants)) size[d.name] = [d.w ?? 4, d.d ?? 4];
fs.readFileSync(G + 'Folk.cs', 'utf8').split('\n').forEach((l, i) => { for (const m of l.matchAll(/new Stand\("(\w+)", ([-\d.]+)f?, ([-\d.]+)f?, ([-\d.]+)f?/g)) pts.push([m[1], -m[2], -m[4], 'Folk.cs:' + (i + 1)]); });
let land = ''; fs.readFileSync(G + 'Stories.Book.cs', 'utf8').split('\n').forEach((l, i) => { land = (l.match(/land = "(\w+)"/) || [])[1] ?? land; for (const m of l.matchAll(/en = new Vector2\(([-\d.]+)f?, ([-\d.]+)f?\)/g)) pts.push([land, +m[1], +m[2], 'Stories.Book.cs:' + (i + 1)]); });
const by = {}; for (const p of pts) (by[p[0]] ??= []).push(p); console.log('points', pts.length, 'in', Object.keys(by).length, 'lands; sizes', Object.keys(size).length);
for (const [l, ps] of Object.entries(by)) {
  const f = `unity/out/keep/tried${v}-${l}.txt`; if (!fs.existsSync(f)) continue;
  const spots = JSON.stringify(JSON.parse(fs.readFileSync(`shared/world/spots/${l}.json`, 'utf8')).places); let near = 0;
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) { const q = line.split('|'); if (q.length !== 4) continue; const s = size[q[1].replace('kit:', '')] ?? [4, 4], r = Math.hypot(s[0], s[1]) / 2 * 0.8;
    for (const p of ps) { const d = Math.hypot(q[2] - p[1], q[3] - p[2]); if (d < r + 0.5) { near++; console.log('  ', l, p[3], p[1].toFixed(0), p[2].toFixed(0), q[1] || q[0], d.toFixed(1) + ' m of ' + r.toFixed(1)); } } }
  console.log(l, ps.length, 'points,', near, 'near something');
}
