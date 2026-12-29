// Throwaway cultivators for the checks huntlife, storm, lifeend and nextlife, made by the packed engine itself:
//   node unity/tools/test-lives.cjs <engine.js> <an empty folder> [stamp from shared/fixtures/late-game-two-lives.json]
// It makes one account folder each: hunter, storm-stands, storm-breaks, oldage, next. In each lies slot0.json and THROWAWAY.txt; without that file the checks
// refuse to begin, so that none of them can ever run on somebody's real cultivator. It writes nowhere else, and refuses a folder that holds anything.
const fs = require('fs'), path = require('path'), vm = require('vm');
const [, , engine, out, fixture] = process.argv; if (!engine || !out) { console.log('node unity/tools/test-lives.cjs <engine.js> <an empty folder> [fixture]'); process.exit(2); }
if (fs.existsSync(out) && fs.readdirSync(out).length) { console.log('not empty, so nothing was made: ' + out); process.exit(2); }
let code = fs.readFileSync(engine, 'utf8'); const long = code.length; code = code.replace(/(\w+)\.birthView = birthView;/, '$&$1.rebirthState = rebirthState;'); if (code.length === long) throw new Error('the wheel was not found in this engine');
let clock = Date.now(); class When extends Date { constructor(...a) { a.length ? super(...a) : super(clock); } static now() { return clock; } }
const load = () => { const c = vm.createContext({ console, Date: When }); vm.runInContext(code + ';globalThis.E=AscendantEngine', c); return c.E; };
const bare = (e) => { const d = JSON.parse(e.row('')); for (const k of ['csum', 'sum', 'steam']) delete d[k]; return d; }, copy = (d) => JSON.parse(JSON.stringify(d));
let e = load(); e.beginBirth(''); const b = JSON.parse(e.birthView()); const no = e.createCultivator(JSON.stringify({ name: 'Check', gender: 'female', manual: b.manuals[0].id, path: 'jian', race: 'human' })); if (no) throw new Error(no);
const born = bare(e); born.stats.cycles = 50; born.action = null;
const live = (d, sec, step = 500, gone = 0) => { const g = load(); clock += gone * 3600e3; g.open(JSON.stringify(d)); while (g.catchUp(1000) < 1); for (let t = 0; t < sec * 1000; t += step) { clock += step; g.tick(); } return g; };
const most = (t) => Number(t.split(' / ')[1].replace(/[^0-9.]/g, ''));
const whole = (d) => { const g = load(); g.open(JSON.stringify(d)); g.ground('lowerTerraces'); const h = JSON.parse(g.view()).hunt; Object.assign(d.player, { hp: most(h.hp.text), qi: most(h.qi.text) }); return d; };
const made = {};
// Young enough that a wolf is a fight, and its king far too much.
made.hunter = copy(born); Object.assign(made.hunter.player, { stage: 5, hp: 9999, qi: 9999 }); made.hunter.action = { type: 'meditate' };
// At the peak of Foundation, everything ready, five tries behind them, one root and a calm heart. The one who is struck down has no pill to mend
// with, no gear and less of the Dao. Which seed goes which way is found by trying.
const peak = (resist) => { const d = copy(born), p = d.player; Object.assign(p, { realm: 2, stage: 9, daoHeart: 100 }); p.root.elements = p.root.elements.slice(0, 1); Object.assign(d.circulation, { phase: 'stabilize', stability: 100 }); for (const k in d.daos) d.daos[k].level = resist ? 3 : 1; p.breakthroughLog = Array.from({ length: 5 }, () => ({ realm: 3, outcome: 'failed', at: clock })); whole(d); if (!resist) { d.bank = {}; if (p.equipment) p.equipment = {}; if (d.equipment) d.equipment = {}; } return d; };
const storm = (want) => {
  for (let seed = 0; seed < 200; seed++) {
    const d = peak(want); d.rng.seed = (d.rng.seed + seed * 7919) >>> 0; const at = clock;
    // The same answer however long the check takes to come to the button, and played hours after it was made; or another seed.
    let same = true; for (const [sec, gone] of [[3, 0], [40, 0], [15, 4], [15, 14]]) { clock = at; const g = live(d, sec, 500, gone), o = JSON.parse(g.breakThrough() || 'null'); if (!o || !o.storm || !!o.success !== want) { same = false; break; } } clock = at; if (same) return [d, seed];
  }
  return null;
};
for (const [name, want] of [['storm-stands', true], ['storm-breaks', false]]) { const s = storm(want); if (s) made[name] = s[0]; else console.log('LOOK no save was found whose storm ' + (want ? 'they stand through' : 'breaks them') + ' however long one waits'); }
// Their years are spent a few seconds after it is opened; and the same cultivator after the website's wheel, before the next birth.
made.oldage = copy(born); made.oldage.player.bornWorldSec = -1e9; made.oldage.action = { type: 'meditate' };
{ const g = live(made.oldage, 30); if (!JSON.parse(g.view()).ended) throw new Error('they did not grow old'); made.next = JSON.parse(JSON.stringify(g.rebirthState(bare(g)))); }
let stamp = { schema: 1 }; if (fixture) stamp = JSON.parse(fs.readFileSync(fixture, 'utf8')).stamp;
for (const n in made) { const d = path.join(out, n); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'slot0.json'), JSON.stringify({ stamp, slot: 0, data: made[n] })); fs.writeFileSync(path.join(d, 'THROWAWAY.txt'), 'A test cultivator, made by test-lives.cjs. The checks may end its life.\n'); console.log('made ' + n); }
