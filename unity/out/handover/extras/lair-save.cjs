// A throwaway save of a made-up person who stands in a land, knows its terror's lair and can fight it fairly, made by the game's own packed engine:
//   node lair-save.cjs <engine.js> <file> <land> [realm] [stage]
// On paper, trading blows without stepping aside, the General and the Stair-Breaker beat realm 5, stage 9 and lose to realm 6, stage 0 (about 340 blows). Realm 6, stage 5 is the default.
const fs = require('fs'), vm = require('vm'); const c = vm.createContext({}); vm.runInContext(fs.readFileSync(process.argv[2], 'utf8') + ';globalThis.E=AscendantEngine', c); const e = c.E;
const land = process.argv[4], lair = 'terror_' + land;
e.beginBirth(''); const b = JSON.parse(e.birthView()); const no = e.createCultivator(JSON.stringify({ name: 'Check', gender: 'female', manual: b.manuals[0].id, path: 'jian', race: 'human' })); if (no) throw new Error(no);
const d = JSON.parse(e.row('')); for (const k of ['csum', 'sum', 'steam']) delete d[k];
if (!d.wilds.terrors) throw new Error('no terrors in the save'); d.wilds.terrors[land] = { tracks: 45 }; d.map.regionId = land; d.action = { type: 'meditate' };
Object.assign(d.player, { realm: +(process.argv[5] || 6), stage: +(process.argv[6] || 5) });
// Their whole vitality and qi at that realm, as the engine counts them. It writes large numbers short: "389.2K".
const most = (t) => { const [, n, big] = t.split(' / ')[1].match(/([\d.,]+)\s*([KMBT]?)/i); return n.replace(/,/g, '') * ({ K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[big.toUpperCase()] || 1); };
e.open(JSON.stringify(d)); e.ground(lair); const h = JSON.parse(e.view()).hunt;
Object.assign(d.player, { hp: most(h.hp.text), qi: most(h.qi.text) }); d.stats.cycles = 50;
e.open(JSON.stringify(d)); const g = JSON.parse(e.ground(lair)); if (g.refused) throw new Error(g.refused);
fs.writeFileSync(process.argv[3], JSON.stringify(d)); console.log(land + ': ' + g.animals[0].name + ', ' + g.animals[0].rank + ', ' + g.animals[0].strength);
