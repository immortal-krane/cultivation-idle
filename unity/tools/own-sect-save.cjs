// A throwaway cultivator who leads a sect of their own, to which one old sect (Azure Cloud) has submitted:
//   node own-sect-save.cjs <account folder>
// The shared test cultivator (shared/fixtures/late-game-two-lives.json) with that sect founded, unsigned, as keep-round.mjs makes its own.
// For -savecheck lastlands -only submitted. It never writes over a save: a folder with a slot0.json is refused.
const fs = require('fs'), path = require('path'); const dir = process.argv[2];
if (!dir) { console.error('node own-sect-save.cjs <account folder>'); process.exit(2); }
const file = path.join(dir, 'slot0.json');
if (fs.existsSync(file)) { console.error(file + ' is there already: nothing was written'); process.exit(1); }
const row = JSON.parse(fs.readFileSync(path.join(__dirname, '../../shared/fixtures/late-game-two-lives.json'), 'utf8')), d = row.data;
for (const k of ['csum', 'sum', 'steam']) delete d[k];
Object.assign(d, { action: null, activityQueue: [], lastUpdate: Date.now() });
d.stats = { ...d.stats, cycles: 50 }; // the page of one's arts opens after three
Object.assign(d.map, { regionId: 'azureFoothills', travellingTo: null });
Object.assign(d.ownSect, { founded: true, name: 'Quiet Peak', alignment: 'neutral', specialty: 'sword', foundedAt: d.lastUpdate, submitted: ['azureCloud'], relations: {} });
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, JSON.stringify({ stamp: row.stamp, slot: 0, data: d }), { flag: 'wx' });
fs.writeFileSync(path.join(dir, 'throwaway'), '');
console.log(`${file}: leads ${d.ownSect.name}; ${d.ownSect.submitted.join(', ')} has submitted to it`);
