// A minute of each land's terror fight, the same cultivator and the same dice, on two packs' engines:
//   node damage.cjs <folder of saves> <minutes> <out.txt> <name=engine.js> [<name=engine.js> ...]
// The cultivator strikes every 0.55 s and stands in every blow. No pill. Venom (the habit) is counted apart from blows; what they mend themselves is in "net".
const fs = require('fs'), vm = require('vm'), cp = require('child_process'), path = require('path');
const [, , dir, mins, outFile, ...packs] = process.argv; const M = +mins;
const LANDS = 'azureFoothills willowmere blackwindMarsh redDust emberWastes frostpeak kunlun mirageSands leviathanCoast soulValley venomJungle thousandIsles ghostlightFens fallenBattlefield cloudpiercer southernWilds'.split(' ');
const engines = packs.map((p) => { const [name, file] = p.split('='); const st = { now: 1.8e12, seed: 1 }; class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(st.now); } static now() { return st.now; } }
  const c = vm.createContext({ Date: Clock }); vm.runInContext('Math.random=()=>0.5', c); c.__r = () => { st.seed = (st.seed * 1664525 + 1013904223) >>> 0; return st.seed / 4294967296; }; vm.runInContext('Math.random=()=>__r()', c);
  vm.runInContext(fs.readFileSync(file, 'utf8') + ';globalThis.E=AscendantEngine', c); return { name, file, st, e: c.E }; });
const lines = [], say = (l) => { console.log(l); lines.push(l); };
say(['terror'.padEnd(18), 'pack'.padEnd(6), 'you deal/min', 'blows cost/min', 'habit cost/min', 'net vitality by minute', 'ends'].join(' | '));
for (const land of LANDS) {
  const f = path.join(dir, land + '.json'); if (!fs.existsSync(f)) try { cp.execFileSync('node', [path.join(__dirname, '../../handover/keep/lair-save.cjs'), engines[engines.length - 1].file, f, land], { stdio: 'ignore' }); } catch { say(land + ': no save made'); continue; }
  for (const { name, st, e } of engines) {
    const T = 'terror_' + land, sum = { deal: 0, blows: 0, habit: 0 }; let net = [], end = '', runs = 3, secs = 0;
    for (let r = 0; r < runs; r++) {
      st.now = 1.8e12 + r * 1e9; st.seed = 77 + r; const d = JSON.parse(fs.readFileSync(f, 'utf8')); d.lastTick = st.now; d.lastSeen = st.now; e.open(JSON.stringify(d)); if (e.catchUp) e.catchUp(50); const foe = JSON.parse(e.ground(T)).animals[0]; const max = d.player.hp; const hp = () => JSON.parse(e.stateJson()).player.hp;
      { const s = JSON.parse(e.stateJson()); s.player.hp = max; }
      let t = 0, me = 0.3, it = foe.every, tell = 0, part = 1, quick = 1, mine = []; const start = hp();
      while (t < M * 60) { t += 0.05; st.now += 50; secs += 0.05; if (Math.round(t * 20) % 4 === 0) e.tick();
        if (t >= tell + 0.5) { if (e.habit) { const a = hp(), h = JSON.parse(e.habit('1', T, t - tell) || 'null'); sum.habit += (a - hp()) / max; quick = h ? h.quick : 1; } tell = t; }
        if (t >= me) { me = t + 0.61; const s = JSON.parse(e.strike('1', T, false)); if (s.refused) { end = s.refused; break; } if (s.part >= 0) { sum.deal += Math.max(0, part - s.part); part = s.part; } if (s.fell) { end = 'falls at ' + t.toFixed(0) + ' s'; break; } }
        if (t >= it) { it = t + foe.every / quick; const a = hp(), s = JSON.parse(e.struck('1', T)); sum.blows += (a - hp()) / max; if (s && s.fell) { end = 'DRIVES THEM OFF at ' + t.toFixed(0) + ' s'; break; } }
        if (Math.round(t * 20) % 1200 === 0) mine.push(hp() / max); }
      mine.push(hp() / max); if (r === 0) net = mine;
    }
    const pm = (v) => ((v / secs) * 6000).toFixed(1) + '%'; say([land.padEnd(18), name.padEnd(6), pm(sum.deal).padStart(12), pm(sum.blows).padStart(14), pm(sum.habit).padStart(14), net.map((v) => (v * 100).toFixed(0)).join(' ').padEnd(24), end].join(' | '));
  }
}
fs.writeFileSync(outFile, lines.join('\n') + '\n');
