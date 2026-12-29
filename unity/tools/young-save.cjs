// A young throwaway cultivator, made by the game's own packed engine and written as the account folder keeps one:
//   node young-save.cjs <engine.js> <account folder>
// The row is the engine's own, signed, with nothing changed in it; the stamp is in FileAccount's shape (Scripts/Core/Account.cs).
// For -savecheck lastlands -only mapyoung. It never writes over a save: a folder with a slot0.json is refused.
const fs = require('fs'), path = require('path'), vm = require('vm'); const [, , from, dir] = process.argv;
if (!from || !dir) { console.error('node young-save.cjs <engine.js> <account folder>'); process.exit(2); }
const file = path.join(dir, 'slot0.json');
if (fs.existsSync(file)) { console.error(file + ' is there already: nothing was written'); process.exit(1); }
const c = vm.createContext({}); vm.runInContext(fs.readFileSync(from, 'utf8') + ';globalThis.E=AscendantEngine', c); const e = c.E;
e.beginBirth(''); const b = JSON.parse(e.birthView()); const no = e.createCultivator(JSON.stringify({ name: 'Check', gender: 'female', manual: b.manuals[0].id, path: 'jian', race: 'human' })); if (no) throw new Error(no);
const row = e.row(''), data = JSON.parse(row);
const stamp = new Date().toISOString().replace('Z', '000+00:00');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, `{"stamp":${JSON.stringify(stamp)},"slot":0,"data":${row}}`, { flag: 'wx' });
console.log(`${file}: realm ${data.player.realm} stage ${data.player.stage}, counted in ${data.map.regionId}, save version ${data.version}`);
