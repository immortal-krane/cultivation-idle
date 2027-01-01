// A throwaway save with the Foothills' terror lair found, made by the game's own packed engine: node terror-save.cjs <engine.js> <file> <young|strong>
const fs = require('fs'), vm = require('vm'); const c = vm.createContext({}); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8') + ';globalThis.E=AscendantEngine', c); const e = c.E;
e.beginBirth(''); const b = JSON.parse(e.birthView()); const no = e.createCultivator(JSON.stringify({ name: 'Check', gender: 'female', manual: b.manuals[0].id, path: 'jian', race: 'human' })); if (no) throw new Error(no);
let d = JSON.parse(e.row('')); for (const k of ['csum', 'sum', 'steam']) delete d[k];
d.wilds.terrors.azureFoothills = { tracks: 40 }; d.action = { type: 'meditate' };
if (process.argv[4] !== 'young') Object.assign(d.player, { realm: 2, stage: 9 });
// Their whole vitality and qi at that realm, as the engine counts them (a number set by hand is not brought down to it).
e.open(JSON.stringify(d)); e.ground('terror_azureFoothills'); const h = JSON.parse(e.view()).hunt; const most = (t) => Number(t.split(' / ')[1].replace(/[^0-9.]/g, ''));
Object.assign(d.player, { hp: most(h.hp.text), qi: most(h.qi.text) }); d.stats.cycles = 50;
fs.writeFileSync(process.argv[3], JSON.stringify(d));
