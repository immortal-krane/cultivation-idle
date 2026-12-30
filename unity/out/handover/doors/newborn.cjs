// A young cultivator with a full purse for doors-check.py, made by the game's own packed engine: node newborn.cjs <engine.js> <file to write>
const fs = require('fs'), vm = require('vm'); const c = vm.createContext({}); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8') + ';globalThis.E=AscendantEngine', c); const e = c.E;
e.beginBirth(''); const b = JSON.parse(e.birthView()); const no = e.createCultivator(JSON.stringify({ name: 'Check', gender: 'female', manual: b.manuals[0].id, path: 'jian', race: 'human' })); if (no) throw new Error(no);
const d = JSON.parse(e.row('')); for (const k of ['csum', 'sum', 'steam']) delete d[k];
Object.assign(d.player, { realm: 1, stage: 7, hp: 9999, qi: 9999 }); d.stats.cycles = 50; d.spiritStones = 5000; d.bank.spiritGrass = 60; d.action = { type: 'meditate' };
e.open(JSON.stringify(d)); while (e.catchUp(1000) < 1); const page = JSON.parse(e.speak('self', 'bag')).page; if (!page) throw new Error('this engine has no doors');
fs.writeFileSync(process.argv[3], JSON.stringify(d));
