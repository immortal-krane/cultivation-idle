// A throwaway cultivator fit to fight a land's terror, with its lair found, made by the game's own packed engine:
//   node lair-save.cjs <engine.js> <file> <land> [<the land their cultivation counts in>]
// Each realm and stage is tried against it on the engine alone, sixty blows either way, and the one taken is the quickest fight that
// still wounds them (or closing in the middle of it proves nothing) and is won with half their vitality to spare.
const fs = require('fs'), vm = require('vm'); const [, , from, file, land, counts = land] = process.argv;
let now = Date.now(); class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } } // the engine lets a blow fall only so often: here time is ours
const c = vm.createContext({ Date: Clock }); vm.runInContext(fs.readFileSync(from, 'utf8') + ';globalThis.E=AscendantEngine', c); const e = c.E;
e.beginBirth(''); const b = JSON.parse(e.birthView()); const no = e.createCultivator(JSON.stringify({ name: 'Check', gender: 'female', manual: b.manuals[0].id, path: 'jian', race: 'human' })); if (no) throw new Error(no);
const made = JSON.parse(e.row('')); for (const k of ['csum', 'sum', 'steam']) delete made[k];
const most = (t) => { const n = t.split(' / ')[1]; return parseFloat(n.replace(/,/g, '')) * ({ K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[n.slice(-1)] ?? 1); }, terror = 'terror_' + land, HAND = 0.55; // seconds between two blows by hand, the walking after it counted in
const at = (realm, stage, regionId, more) => { const d = JSON.parse(JSON.stringify(made)); d.wilds.terrors[land] = { tracks: 40 }; d.stats.cycles = 50; d.action = { type: 'meditate' }; d.map.regionId = regionId; d.map.visited = [...new Set([...d.map.visited, land, regionId])]; Object.assign(d.player, { realm, stage }, more); return d; };
let best = null;
// From the strongest down: only a terror that never touches the strong (Red Ledger) is met by somebody nearer its equal.
for (let realm = 13; realm >= 0; realm--) for (let stage = 9; stage >= 1; stage--) {
  e.open(JSON.stringify(at(realm, stage, land))); let g = JSON.parse(e.ground(terror)); const foe = g.animals[0]; if (!foe || foe.danger > (best ? 0 : 2) || (g.refused && !g.refused.startsWith('Recover'))) continue;
  // Their whole vitality and qi there, as the engine counts them (a number set by hand is not brought down to it).
  const h = JSON.parse(e.view()).hunt, whole = { hp: most(h.hp.text), qi: most(h.qi.text) }; e.open(JSON.stringify(at(realm, stage, land, whole))); e.ground(terror);
  let part = 1, blows = 0; while (blows < 60 && part > 0) { now += 600; const s = JSON.parse(e.strike('1', terror, false)); if (s.refused) throw new Error(land + ': ' + s.refused); blows++; if (s.part >= 0) part = s.part; } if (part <= 0) continue; // over before anything could be closed in the middle of it
  e.open(JSON.stringify(at(realm, stage, land, { ...whole, hp: whole.hp * 1e6 }))); e.ground(terror); let hits = 0, lost = 0; for (let i = 0; i < 60; i++) { const had = JSON.parse(e.row('')).player.hp, s = JSON.parse(e.struck('1', terror)); if (s && s.hit) { hits++; lost += had - JSON.parse(e.row('')).player.hp; } }
  const need = blows / (1 - part), theirs = (need * HAND) / foe.every, loss = (theirs * lost) / 60 / whole.hp, often = hits ? (foe.every * 60) / hits : Infinity;
  // A wound at least every two minutes; of two that both give one within half a minute, the quicker fight.
  const worth = need * HAND + Math.max(0, often - 30) * 4; if (loss < 0.5 && often <= 120 && (!best || worth < best.worth)) best = { realm, stage, need, loss, often, worth, whole, strength: foe.strength };
}
if (!best) throw new Error('no cultivator fit for ' + land);
fs.writeFileSync(file, JSON.stringify(at(best.realm, best.stage, counts, { ...best.whole })));
console.log(`${land}: realm ${best.realm} stage ${best.stage}, about ${best.need.toFixed(0)} blows, ${(best.loss * 100).toFixed(0)}% of their vitality, a wound every ${best.often.toFixed(0)} s, ${best.strength}`);
