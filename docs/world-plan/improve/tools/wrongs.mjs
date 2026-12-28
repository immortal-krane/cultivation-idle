// The cut-short walks, wrong rooms and other bad lines of a land's checks that today's own checks do NOT have at the same spot.
// node docs/world-plan/improve/tools/wrongs.mjs <NN> <land>…   (rooms from unity/out/keep/<land>-rooms<NN>.txt)
import fs from 'node:fs'; import path from 'node:path';
const [,, nn, ...lands] = process.argv, MAIN = path.resolve(process.cwd(), '../../../unity/out'), MINE = 'unity/out';
const read = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/) : null, at = (l) => { const m = l.match(/at (-?[\d.]+) E, (-?[\d.]+) N/); return m && [+m[1], +m[2]]; };
for (const land of lands) { const pre = land === 'azureFoothills' ? '' : land + '-'; console.log('== ' + land);
  for (const k of ['way', 'place', 'road', 'camera', 'village']) { const a = read(`${MINE}/${pre}${k}-check.txt`), b = read(`${MAIN}/${pre}${k}-check.txt`); if (!a) { console.log(k, 'NO FILE OF MINE'); continue; }
    console.log(k + ': ' + a[0].slice(0, 170)); if (b) console.log('  today: ' + b[0].slice(0, 170)); const bad = (l) => /^\s*(STUCK|WRONG|BLOCKED|STOPPED)/.test(l), old = (b ?? []).filter(bad);
    for (const l of a.filter(bad)) { const p = at(l), same = old.some((o) => { const q = at(o); return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) < 4 : o === l; }); if (!same) console.log('  NEW ' + l.trim().slice(0, 230)); }
    const gone = old.filter((o) => { const q = at(o); return !a.filter(bad).some((l) => { const p = at(l); return p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 4; }); }).length; if (gone) console.log('  no longer bad: ' + gone); }
  const r = read(`${MINE}/keep/${land}-rooms${nn}.txt`); if (!r) { console.log('rooms: none yet'); continue; } console.log('rooms: ' + r[0].slice(0, 200));
  const by = {}; let now = null; for (const l of r.slice(1)) { if (/^WRONG/.test(l)) { now = l.match(/^WRONG\s+(\S+)/)[1]; (by[now] ??= { n: 0, where: [], why: new Set() }).n++; by[now].where.push((at(l) ?? []).join('/')); } else if (/^\S/.test(l)) now = null; else if (now && !/before the door/.test(l)) by[now].why.add(l.trim().replace(/-?\d+(\.\d+)?/g, '#').slice(0, 90)); }
  for (const [m, v] of Object.entries(by)) console.log(`  WRONG ${m} x${v.n} (${v.where.slice(0, 5).join(' ')}): ${[...v.why].slice(0, 3).join(' | ')}`); }
