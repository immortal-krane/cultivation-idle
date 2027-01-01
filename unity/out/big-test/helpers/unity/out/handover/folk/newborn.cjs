// A young cultivator's save for folk-check.py, made by the game's own packed engine, on a day when somebody is on the Foothills'
// road and for as many days after it as can be had: node newborn.cjs <engine.js> <file to write>
const fs = require('fs'), vm = require('vm'); const c = vm.createContext({}); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8') + ';globalThis.E=AscendantEngine', c); const e = c.E;
if (!e.folk) throw new Error('this engine does not know the folk: applyfolkengine.py, then node unity/tools/sync-shared.mjs, then package again');
e.beginBirth(''); const b = JSON.parse(e.birthView()); const no = e.createCultivator(JSON.stringify({ name: 'Check', gender: 'female', manual: b.manuals[0].id, path: 'jian', race: 'human' })); if (no) throw new Error(no);
const d = JSON.parse(e.row('')); for (const k of ['csum', 'sum', 'steam']) delete d[k];
Object.assign(d.player, { stage: 5, hp: 9999, qi: 9999 }); d.stats.cycles = 50; d.action = { type: 'meditate' };
const out = []; for (let day = 1; day <= 150; day++) { d.time.worldSec = day * 240 + 5; e.open(JSON.stringify(d)); while (e.catchUp(1000) < 1); out[day] = JSON.parse(e.folk('azureFoothills')).traveller; }
let best = 1, most = -1; for (let day = 1; day <= 146; day++) { const n = [0, 1, 2].filter(i => out[day + i]).length; if (n > most && out[day]) { most = n; best = day; } }
d.time.worldSec = best * 240 + 5; console.log(`day ${best}: ${out.slice(best, best + 3).map(x => x || 'nobody').join(', ')}`);
fs.writeFileSync(process.argv[3], JSON.stringify(d));
