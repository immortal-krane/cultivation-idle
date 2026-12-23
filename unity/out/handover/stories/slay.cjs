// A land's terror fought to the end by the game's own packed engine, blow by blow with the calls the game makes for each sword stroke, so that a story step
// that waits for it can be played: node slay.cjs <engine.js> <save in> <land> <save out>. The cultivator is made strong and the lair is known; the kill is the engine's.
const fs = require('fs'), vm = require('vm'); const c = vm.createContext({ console });
vm.runInContext('globalThis.__t = ' + Date.now() + '; Date.now = () => globalThis.__t;', c);
vm.runInContext(fs.readFileSync(process.argv[2], 'utf8') + ';globalThis.E=AscendantEngine', c); const e = c.E, land = process.argv[4], lair = 'terror_' + land;
const d = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')); d.map.regionId = land; d.wilds.terrors[land] = { tracks: +process.argv[6] || 45 }; Object.assign(d.player, { realm: 8, stage: 9 });
const open = s => { e.open(JSON.stringify(s)); while (e.catchUp(1000) < 1); };
const state = () => { const s = JSON.parse(e.row('')); for (const k of ['csum', 'sum', 'steam']) delete s[k]; return s; };
open(d); e.ground(lair); const [, num, big] = JSON.parse(e.view()).hunt.hp.text.split(' / ')[1].match(/([\d.,]+)\s*([KMBT]?)/i), most = num.replace(/,/g, '') * ({ K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[big.toUpperCase()] || 1); // written short: "5.6K"
 d.player.hp = most; open(d);
const g = JSON.parse(e.ground(lair)); if (g.refused) throw new Error(g.refused);
let r, n = 0; do { c.__t += 1000; r = JSON.parse(e.strike('1', lair, false)); if (r.refused) throw new Error(r.refused); n++; } while (!r.fell && n < 100000);
const s = state(); console.log(`${g.animals[0].name}: ${n} blows, fell ${r.fell}, slain in the save ${s.wilds.terrors[land].slain}; ${r.got}`);
if (!s.wilds.terrors[land].slain) process.exit(1); fs.writeFileSync(process.argv[5], JSON.stringify(s));
