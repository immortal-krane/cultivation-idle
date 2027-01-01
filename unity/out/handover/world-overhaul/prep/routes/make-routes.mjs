// Walking routes for `-savecheck road -route <file> -only <name>`, laid along the roads the builder wrote down (unity/out/<land>-roads.txt; the Foothills write plain roads.txt).
//   node make-routes.mjs <folder with the roads files> [<second folder, for a land the first has not>] > routes.txt
// It joins the roads where they meet and takes the shortest way; what it cannot join it says on stderr.
import fs from 'node:fs';
const [, , ...dirs] = process.argv, LANDS = 'azureFoothills willowmere soulValley blackwindMarsh ghostlightFens redDust fallenBattlefield frostpeak cloudpiercer kunlun emberWastes mirageSands leviathanCoast thousandIsles venomJungle southernWilds'.split(' ');
const pts = [], adj = [], roads = {}, cell = new Map(), key = (x, y) => Math.floor(x / 10) + ',' + Math.floor(y / 10);
const link = (a, b, extra = 0) => { const d = Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]) + extra; adj[a].push([b, d]); adj[b].push([a, d]); };
for (const land of LANDS) {
  const f = dirs.flatMap(d => land === 'azureFoothills' ? [d + '/roads.txt', d + '/' + land + '-roads.txt'] : [d + '/' + land + '-roads.txt']).find(x => fs.existsSync(x)); if (!f) { console.error('no roads of', land); continue; }
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const [name, p] = line.split('|'); if (!p) continue; const ids = [];
    for (const q of p.split(';')) { const [e, n] = q.split(',').map(Number); const i = pts.push([e, n, land + ':' + name]) - 1; adj.push([]); if (ids.length) link(ids[ids.length - 1], i); ids.push(i); const k = key(e, n); (cell.get(k) ?? cell.set(k, []).get(k)).push(i); }
    roads[land + ':' + name] = ids;
  }
}
const near = (e, n, r) => { const out = []; const c = Math.ceil(r / 10), x = Math.floor(e / 10), y = Math.floor(n / 10); for (let i = -c; i <= c; i++) for (let j = -c; j <= c; j++) for (const p of cell.get((x + i) + ',' + (y + j)) ?? []) { const d = Math.hypot(pts[p][0] - e, pts[p][1] - n); if (d <= r) out.push([p, d]); } return out.sort((a, b) => a[1] - b[1]); };
for (const ids of Object.values(roads)) for (const [k, i] of ids.entries()) { const end = k === 0 || k === ids.length - 1; for (const [j, d] of near(pts[i][0], pts[i][1], end ? 60 : 6)) if (pts[j][2] !== pts[i][2]) { link(i, j, d); if (end) break; } }
function way(a, b) { // Dijkstra with a plain heap
  const best = new Map([[a, 0]]), from = new Map(), heap = [[0, a]]; const push = x => { heap.push(x); let i = heap.length - 1; while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { const p = (i - 1) >> 1; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
  while (heap.length) { const [d, i] = pop(); if (i === b) break; if (d > best.get(i)) continue; for (const [j, w] of adj[i]) if (d + w < (best.get(j) ?? 1e12)) { best.set(j, d + w); from.set(j, i); push([d + w, j]); } }
  if (!best.has(b)) return null; const out = [b]; while (out[out.length - 1] !== a) out.push(from.get(out[out.length - 1])); return out.reverse();
}
function put(name, a, b, tail) {
  if (process.env.WALK && !name.startsWith('walk-')) return;
  const w = a == null || b == null ? null : way(a, b); if (!w) { console.error('NO WAY', name, a == null ? '(no start)' : '', b == null ? '(no end)' : ''); return; }
  const xy = w.map(i => pts[i].slice(0, 2)); if (tail) xy.push(tail); const thin = [xy[0]]; let long = 0, jump = 0;
  for (let i = 1; i < xy.length; i++) { const d = Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]); long += d; if (!(tail && i === xy.length - 1)) jump = Math.max(jump, d); const t = thin[thin.length - 1]; if (i === xy.length - 1 || Math.hypot(xy[i][0] - t[0], xy[i][1] - t[1]) >= 4) thin.push(xy[i]); }
  console.log(name + '|' + thin.map(p => p.map(v => +v.toFixed(1)).join(',')).join(';')); console.error(name.padEnd(34), String(Math.round(long)).padStart(6), 'm,', (long / 6.2 / 60).toFixed(1).padStart(5), 'min one way, longest gap on the road', jump.toFixed(0), 'm' + (tail ? ', last leg off the road ' + Math.hypot(tail[0] - pts[b][0], tail[1] - pts[b][1]).toFixed(0) + ' m' : ''));
}
function back(i, far) { const best = new Map([[i, 0]]), open = [i]; let most = i; while (open.length) { open.sort((x, y) => best.get(y) - best.get(x)); const p = open.pop(); if (best.get(p) > best.get(most)) most = p; if (best.get(p) >= far) return p; for (const [j, w] of adj[p]) if (best.get(p) + w < (best.get(j) ?? 1e12)) { best.set(j, best.get(p) + w); open.push(j); } } return most; }
const mid = r => { const i = roads[r]; return i ? i[i.length >> 1] : null; }, end = r => { const i = roads[r]; return i ? i[i.length - 1] : null; }, start = r => roads[r]?.[0] ?? null;
// The start of each land for a journey between towns: a street of its largest town.
const HUB = { azureFoothills: 'avenueNS', willowmere: 'cityTown0', soulValley: null, blackwindMarsh: 'reedmoorStreet0', ghostlightFens: 'lampwickStreet0' };
for (const l of LANDS) if (!HUB[l]) { const s = Object.keys(roads).filter(r => r.startsWith(l + ':')).map(r => r.split(':')[1]); HUB[l] = s.find(r => /^avenueNS$|^cityTown0$/.test(r)) ?? s.find(r => /Street0$/.test(r)) ?? s.find(r => /Street/.test(r)); }
const hub = l => mid(l + ':' + HUB[l]);
if (process.env.LIST) { for (const l of LANDS) console.error(l, HUB[l], Object.keys(roads).filter(r => r.startsWith(l + ':')).map(r => r.split(':')[1]).filter(r => !/Lane|Trail|city|place/.test(r)).join(' ')); }
put('sect', hub('azureFoothills'), end('azureFoothills:sectRoad'));
put('marsh', mid('blackwindMarsh:reedmoorStreet0'), end('blackwindMarsh:lampwick'));
put('causeway', mid('ghostlightFens:lampwickStreet0'), end('ghostlightFens:causeway'));
put('longStair', mid('cloudpiercer:cloudsaddleStreet0'), end('cloudpiercer:stairRoad'));
for (const [a, b] of [['azureFoothills', 'willowmere'], ['azureFoothills', 'redDust'], ['azureFoothills', 'soulValley'], ['azureFoothills', 'blackwindMarsh'], ['azureFoothills', 'frostpeak'], ['willowmere', 'soulValley'], ['willowmere', 'blackwindMarsh'], ['blackwindMarsh', 'redDust'], ['blackwindMarsh', 'fallenBattlefield'], ['blackwindMarsh', 'ghostlightFens'], ['redDust', 'fallenBattlefield'], ['redDust', 'emberWastes'], ['redDust', 'mirageSands'], ['fallenBattlefield', 'mirageSands'], ['frostpeak', 'cloudpiercer'], ['cloudpiercer', 'kunlun'], ['kunlun', 'emberWastes'], ['cloudpiercer', 'leviathanCoast'], ['mirageSands', 'emberWastes'], ['mirageSands', 'venomJungle'], ['venomJungle', 'southernWilds']]) put('road-' + a + '-' + b, hub(a), hub(b));
for (const l of LANDS) { const f = dirs.map(d => d + '/' + l + '-report.txt').find(x => fs.existsSync(x)), m = f && fs.readFileSync(f, 'utf8').match(/^ {2}lair: .*? at (-?[\d.]+) E, (-?[\d.]+) N/m); if (!m) { console.error('no lair in', l); continue; } const at = [+m[1], +m[2]], by = near(at[0], at[1], 600)[0]; if (!by) { console.error('NO ROAD within 600 m of the lair in', l); continue; }
  // from 150 m back along the roads, so that one comes to it as a traveller does
  put('lair-' + l, back(by[0], 150), by[0], at); }
// The stops of the owner's walk that no route above goes to (ledger/WALK.md). WALK=1 writes only these.
const by = (e, n, r = 90) => near(e, n, r)[0]?.[0] ?? null;
put('walk-falls', hub('azureFoothills'), by(703, 662));
put('walk-hermit', hub('azureFoothills'), by(247, 697), [251, 691]);
put('walk-den', by(690, 655), by(785, 668));
put('walk-mill', by(-1846, -1176), end('willowmere:placesilentWheel'));
put('walk-well', by(2320, -1330), end('redDust:placedebtorsWell'));
put('walk-hundred', start('emberWastes:placehpHall'), end('emberWastes:placehpHall'));
put('walk-bell', by(4070, 2825), by(4222, 2905), [4254, 2930]);
put('walk-halls', by(7990, 930), by(8012, 995));
put('walk-oasis', by(6518, -3766), by(6420, -3750));
