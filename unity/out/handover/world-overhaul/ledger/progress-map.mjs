// Makes World-Progress-Map.html in the project root: the world map with what is there and what is not, for the
// overhaul and the expansion. The page holds words of the two assignments, so it is never committed.
//   node unity/out/handover/world-overhaul/ledger/progress-map.mjs
import fs from 'node:fs';
import sharp from 'sharp';

const X = '.claude/worktrees/world-save/';
const LANDS = [
  ['azureFoothills', 'Azure Foothills', /azure cloud/i], ['willowmere', 'Willowmere', /willowmere/i],
  ['blackwindMarsh', 'Blackwind Marsh', /blackwind/i], ['redDust', 'Red Dust', /red dust/i],
  ['emberWastes', 'Ember Wastes', /ember wastes/i], ['frostpeak', 'Frostpeak', /frostpeak/i],
  ['kunlun', 'Kunlun', /kunlun/i], ['mirageSands', 'Mirage Sands', /mirage sands/i],
  ['leviathanCoast', 'Leviathan Coast', /leviathan/i], ['soulValley', 'Soul Valley', /wailing souls|soul valley/i],
  ['venomJungle', 'Venom Jungle', /venom jungle/i], ['thousandIsles', 'Thousand Isles', /thousand isles/i],
  ['ghostlightFens', 'Ghostlight Fens', /ghostlight/i], ['fallenBattlefield', 'Fallen Battlefield', /battlefield/i],
  ['cloudpiercer', 'Cloudpiercer', /cloudpiercer/i], ['southernWilds', 'Southern Wilds', /southern wilds/i],
];
const landOf = s => { const m = LANDS.filter(l => l[2].test(s)); return m.length === 1 ? m[0][0] : null; };
const plain = s => (s || '').replace(/^\s*(?:[-*]|\d+\.|#+|- \[.\])\s*/, '').replace(/\*\*|`/g, '').replace(/^F\d+\s*/, '').trim();
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const rowsOf = j => Array.isArray(j) ? j : j.rows ? Object.values(j.rows) : Object.values(j);

// ---- the overhaul: each line of the assignment belongs to the land its heading names
const OL = fs.readFileSync('Ascendant-Dao-Unity-Finish-Overhaul-Claude.md', 'utf8').split(/\r?\n/);
const at = []; let land = null, head = '';
OL.forEach((l, i) => { const m = l.match(/^(#{1,4})\s+(.*)/); if (m) { if (m[1].length <= 2) land = landOf(m[2]); head = plain(m[2]).replace(/\s*[·◆].*Partial.*/, ''); } at[i + 1] = [land, head]; });
const OS = { done: 'ok', present: 'unproven', unverified: 'unproven', partial: 'part', missing: 'none', held: 'wait' };
const over = rowsOf(json('unity/out/handover/world-overhaul/ledger/rows.json')).filter(r => OS[r.state]).map(r => ({
  s: OS[r.state], l: at[r.line]?.[0] || 'all', g: at[r.line]?.[1] || '', t: plain(r.text || OL[r.line - 1]).slice(0, 260), n: OS[r.state] === 'ok' ? '' : (r.next || r.decision || '').slice(0, 260) }));

// ---- the expansion: 472 entries, 392 of them with a spot on the map
const EL = fs.readFileSync('Ascendant-Dao-Unity-Finish-Expansion-Claude.md', 'utf8').split(/\r?\n/);
const entries = {}; let cur = null, eland = null;
for (const l of EL) { let m;
  if (m = l.match(/^### (.*)/)) eland = landOf(m[1]);
  if (m = l.match(/^\*\*(\d{3}) · (.*?) · (\S+) — .*\*\*/)) cur = entries['E' + m[1]] = { name: m[2], l: eland || 'all' };
  else if (cur && !cur.at && (m = l.match(/^Map \[(-?[\d.]+), (-?[\d.]+)\]/))) cur.at = [+m[1], +m[2]]; }
const ES = { done: 'ok', ready: 'built', unverified: 'unproven', partial: 'part', missing: 'none', held: 'wait' };
const exp = [];
for (const f of fs.readdirSync(X + 'docs/world-plan/finish/rows').filter(f => f.endsWith('.json'))) for (const r of rowsOf(json(X + 'docs/world-plan/finish/rows/' + f))) {
  if (!ES[r.state]) continue; const e = entries[r.id.slice(0, 4)];
  exp.push({ s: ES[r.state], l: e?.l || 'all', e: e ? r.id.slice(0, 4) : '', g: e?.name || r.under || 'Shared systems', t: plain(r.ask || e?.name).slice(0, 260), n: /ready|done/.test(r.state) ? '' : (r.next || r.note || r.decision || '').slice(0, 260) });
}
const spots = Object.entries(entries).filter(([, e]) => e.at).map(([id, e]) => ({ id, name: e.name, l: e.l, x: 550 + e.at[0] / 8, y: 457 - e.at[1] / 8 }));

// ---- the picture, and which land each point belongs to (filled from the towns up to the drawn borders)
const src = X + 'unity/out/world-map.png';
const { data: px, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, P = (x, y) => (y * W + x) * 3;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = P(x, y); if (px[i] > 220 && px[i + 1] > 210 && px[i + 2] < 90 && x > 380 && x < 720 && y > 255 && y < 595) { const j = P(Math.min(W - 1, x + 5), Math.min(H - 1, y + 5)); px[i] = px[j]; px[i + 1] = px[j + 1]; px[i + 2] = px[j + 2]; } }
const seeds = { azureFoothills: [550, 457], willowmere: [320, 610], blackwindMarsh: [370, 881], redDust: [840, 600], emberWastes: [1310, 524], frostpeak: [1080, 97], kunlun: [1440, 345], mirageSands: [1360, 897], leviathanCoast: [1790, 410], soulValley: [225, 197], venomJungle: [1150, 1130], thousandIsles: [1700, 704], ghostlightFens: [281, 1096], fallenBattlefield: [880, 924], cloudpiercer: [1610, 91], southernWilds: [1670, 1070] };
const own = new Uint8Array(W * H), wall = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) if (px[i * 3] < 36 && px[i * 3 + 1] < 36 && px[i * 3 + 2] < 36) wall[i] = 1;
// how far each point is from a border; the lands grow from the middle outwards, so they meet in the gaps where a river or road crosses one
const near = i => { const x = i % W; return [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W].filter(j => j >= 0 && j < W * H); };
const far = new Int32Array(W * H).fill(-1); let q = []; wall.forEach((v, i) => { if (v) { far[i] = 0; q.push(i); } });
for (let h = 0; h < q.length; h++) for (const j of near(q[h])) if (far[j] < 0) { far[j] = far[q[h]] + 1; q.push(j); }
const heap = []; for (let i = 0; i <= Math.max(W, H); i++) heap.push([]);
LANDS.forEach(([id], k) => { const [x, y] = seeds[id], i = (y + 14) * W + x + 14; own[i] = k + 1; heap[far[i]].push(i); });
for (let d = heap.length - 1; d >= 0;) { const i = heap[d].pop(); if (i === undefined) { d--; continue; } for (const j of near(i)) if (!own[j]) { own[j] = own[i]; const e = Math.min(d, far[j]); heap[e].push(j); } }
const inside = LANDS.map((l, k) => own.reduce((a, v) => a + (v === k + 1), 0));
const mask = Buffer.alloc(W * H * 3); own.forEach((v, i) => { mask[i * 3] = v * 14; });
const uri = async (s, t) => `data:image/${t};base64,` + (await s.toBuffer()).toString('base64');
const map = await uri(sharp(px, { raw: { width: W, height: H, channels: 3 } }).modulate({ saturation: .12, brightness: .78 }).jpeg({ quality: 78 }), 'jpeg');
const maskUri = await uri(sharp(mask, { raw: { width: W, height: H, channels: 3 } }).resize(1000, 667, { kernel: 'nearest' }).png(), 'png');
const mid = Object.fromEntries(LANDS.map(([id], k) => { let sx = 0, sy = 0, n = 0; for (let i = 0; i < W * H; i += 7) if (own[i] === k + 1) { sx += i % W; sy += i / W | 0; n++; } return [id, [sx / n, sy / n]]; }));
Object.assign(mid, { thousandIsles: [1780, 740], leviathanCoast: [1760, 470], frostpeak: [900, 150], soulValley: [245, 215] });

const data = { made: new Date().toLocaleString('en-CA', { dateStyle: 'long', timeStyle: 'short' }), lands: LANDS.map(([id, name]) => ({ id, name, x: mid[id][0], y: mid[id][1] })), over, exp, spots,
  before: { day: '28 December', over: 698, exp: 0 } }; // what the first map counted
const html = fs.readFileSync(new URL('./progress-map.html', import.meta.url), 'utf8').replace('/*DATA*/', () => 'const D=' + JSON.stringify(data).replace(/</g, '\\u003c') + ';').replace('MAP_URI', () => map).replace('MASK_URI', () => maskUri);
fs.writeFileSync('World-Progress-Map.html', html);
const count = r => r.reduce((c, x) => (c[x.s] = (c[x.s] || 0) + 1, c), {});
console.log('overhaul', over.length, count(over), 'without a land', over.filter(r => r.l === 'all').length);
console.log('expansion', exp.length, count(exp), 'without a land', exp.filter(r => r.l === 'all').length, 'spots', spots.length);
console.log('land areas in points', LANDS.map((l, k) => l[0] + ' ' + inside[k]).join(', '));
console.log((html.length / 1e6).toFixed(1) + ' MB');
