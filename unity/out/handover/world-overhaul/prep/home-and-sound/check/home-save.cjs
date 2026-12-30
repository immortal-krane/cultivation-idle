// A throwaway cultivator for `-savecheck home`, made by the game's own packed engine: the Cave Abode open, and two floor
// lanterns, a stone bed and a prayer cushion in the Storage Ring.
//   node home-save.cjs <engine.js> <an account folder with no save in it>
const fs = require('fs'), path = require('path'), vm = require('vm'); const [, , from, folder] = process.argv;
const file = path.join(folder, 'slot0.json'); if (fs.existsSync(file)) throw new Error('there is a save there already: ' + file + ' (never written over)');
const load = () => { const c = vm.createContext({}); vm.runInContext(fs.readFileSync(from, 'utf8') + ';globalThis.E=AscendantEngine', c); return c.E; };
const e = load(); e.beginBirth(''); const b = JSON.parse(e.birthView()); const no = e.createCultivator(JSON.stringify({ name: 'Check', gender: 'female', manual: b.manuals[0].id, path: 'jian', race: 'human' })); if (no) throw new Error(no);
const d = JSON.parse(e.row('')); for (const k of ['csum', 'sum', 'steam']) delete d[k];
Object.assign(d.player, { realm: 1, stage: 8, hp: 9999, qi: 9999 }); d.stats.cycles = 50; d.action = { type: 'meditate' };
Object.assign(d.bank, { furn_lantern: 2, furn_bed: 1, furn_cushion: 1 });
const repo = path.resolve(__dirname, '../../../../../../..');
const stamp = JSON.parse(fs.readFileSync(path.join(repo, 'shared/fixtures/late-game-two-lives.json'), 'utf8')).stamp;
fs.mkdirSync(folder, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ stamp, slot: 0, data: d }));
// Opened again in a fresh engine, from the file, as the game will.
const o = load(); o.open(JSON.stringify(JSON.parse(fs.readFileSync(file, 'utf8')).data)); while (o.catchUp(1000) < 1);
const home = JSON.parse(o.home('hall')), page = JSON.parse(o.speak('self', 'home')).page;
if (home.lock || !page.buttons.some((x) => x.id === 'go')) throw new Error('the home is not open: ' + home.lock);
console.log('opens; lock "' + home.lock + '", ' + home.pieces.length + ' pieces, ring ' + home.ring.map((r) => r.kind + ' x' + r.have).join(', ') + '; "Your home" offers ' + page.buttons.map((x) => x.id).join(', '));
console.log('made ' + file);
