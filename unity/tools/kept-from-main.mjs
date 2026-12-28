// node unity/tools/kept-from-main.mjs: where every kept place of today's game stands (east, north, the way it faces, and the way there from its road), read from the lands built in the main checkout,
// into shared/world/kept-today.json. A land filled with new places puts each back there (FoothillsSitesFind.cs, AsToday). Run it again after main has built a land.
import fs from 'node:fs';
const B = 'C:/Users/keife/Project/cultivation-idle/unity/AscendantDaoSteam/Assets/World/Built/', out = {}; const off = { herb: 1.9 };
const r = (v, n = 2) => +v.toFixed(n);
for (const land of fs.readdirSync(B).filter((d) => fs.existsSync(B + d + '/Heart.unity')).sort()) {
  const t = fs.readFileSync(B + land + '/Heart.unity', 'utf8'), L = (out[land] = {});
  const xz = (s, k) => { const m = s.match(new RegExp('\\n    ' + k + ': \\{x: ([-\\d.e]+), y: [-\\d.e]+, z: ([-\\d.e]+)\\}')); return [+m[1], +m[2]]; };
  for (const part of t.split(/\n  - id: /).slice(1)) {
    const id = part.slice(0, part.search(/\r?\n/)).trim(), kind = (part.match(/^[^\n]*\n    kind: (\w+)/) || [])[1]; if (!kind || !['seat', 'hunt', 'king', 'herb', 'wood', 'ore', 'fish', 'secret', 'meeting', 'land', 'shelter'].includes(kind)) continue;
    const s = part.replace(/\r/g, ''), at = xz(s, 'at'), stand = xz(s, 'stand'), yaw = +s.match(/\n    yaw: ([-\d.e]+)/)[1], a = (yaw * Math.PI) / 180; let p = at;
    if (off[kind]) p = [stand[0] + Math.sin(a) * off[kind], stand[1] + Math.cos(a) * off[kind]]; // a lotus was moved out onto the water: the spot that was looked for lies before whoever stands there
    const way = [...((s.match(/\n    way:\n((?:    - \{.*\}\n)+)/) || [])[1] || '').matchAll(/x: ([-\d.e]+), y: [-\d.e]+, z: ([-\d.e]+)/g)].flatMap((m) => [r(-m[1], 1), r(-m[2], 1)]);
    L[id] = way.length > 3 ? [r(-p[0]), r(-p[1]), r(yaw, 1), way] : [r(-p[0]), r(-p[1]), r(yaw, 1)];
  }
}
fs.writeFileSync('shared/world/kept-today.json', '{\n' + Object.entries(out).map(([k, v]) => ' ' + JSON.stringify(k) + ': {\n' + Object.entries(v).map(([i, q]) => '  ' + JSON.stringify(i) + ': ' + JSON.stringify(q)).join(',\n') + '\n }').join(',\n') + '\n}\n');
for (const k in out) console.log(k, Object.keys(out[k]).length);
