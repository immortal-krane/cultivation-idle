// Writes plan-front.txt: what plan-again did not show, from its own front and at eye height. -savecheck views -views plan-front.txt
//   node unity/out/handover/world-overhaul/prep/views/plan-front.mjs
// Takes the open rows whose "next" names plan-front.txt.
// WHY plan-again MISSED: an "eye" of ViewTour stands 4.8 m higher than its line says. The tour looks for the ground from above and finds
// the head of the cultivator, who waits 3 m over the ground and is 1.8 m tall. So a line here asks for 4.8 m less than is meant.
// Do not mend that in ViewTour: every older file of views was set by its pictures, and the packs could no longer be laid side by side.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../../../../..'), HEAD = 4.8;
const D = [join(root, '.claude/worktrees/world-save/unity/AscendantDaoSteam/Assets/World/Regions'), join(root, 'unity/AscendantDaoSteam/Assets/World/Regions')].find(existsSync);
const want = new Set(JSON.parse(readFileSync(join(here, '../../ledger/rows.json'), 'utf8')).rows.filter(r => r.state !== 'done' && (r.next ?? '').includes('plan-front.txt')).map(r => r.id));
const NIGHT = ['L2308', 'L1796'], COMMON = /^(goods|stoneBench|potBlue|waterTrough|waterVat|woodPile|post|nature\/)/, SMALL = /^(walnutBell|bridleInSand|bentRod|bootPair|courierBag|onionBowl|orchid|secret|clothTorn|lanternFallen|trapBroken|rootRing|walkingSticks|emptyChair|plaitedReeds)/, BIG = /^(wtBleached|frostDress|fallMouth|stage)/;
// Before the marsh the bed lies under the sea: 4.8 m less would stand in the water. Those spots count from a fixed height instead (floor=), and ask for what is meant.
const AFLOAT = ['before Old Sunken-Eye', 'the way behind the reeds'], ashore = l => l.replace(/ eye (\S+) (\S+) (\S+) /, (m, x, z, up) => ` eye ${x} ${z} ${(+up + HEAD).toFixed(1)} `) + ' floor=0.5';
const o = ['# PLAN-FRONT: made by plan-front.mjs, do not edit. For -savecheck views -views <this file>. The heights are 4.8 m less than meant: plan-front.mjs says why.', '# name how east north up yaw pitch far [hour]'], seen = new Set(); let n = 0;
const line = (name, x, z, up, yaw, pitch, hour) => { n++; return `${name} eye ${x.toFixed(1)} ${z.toFixed(1)} ${(up - HEAD).toFixed(1)} ${Math.round((yaw + 360) % 360)} ${pitch} 0 hour=${hour}`; };
const from = (name, [e, no], dir, far, up, pitch, hour) => { const a = dir * Math.PI / 180; return line(name, e + Math.sin(a) * far, no + Math.cos(a) * far, up, dir + 180, pitch, hour); };
for (const f of readdirSync(D).filter(f => f.endsWith('.json')).sort()) { const land = f.replace('.json', ''), j = JSON.parse(readFileSync(join(D, f), 'utf8')), mine = []; let k = 0;
  for (const s of j.stands ?? []) { const ids = [...new Set((s.why ?? '').match(/\b[LF]\d{3,4}(\.\d+)?\b/g) ?? [])].filter(i => want.has(i)), at = (s.things ?? []).filter(t => Array.isArray(t.at)); if (!ids.length || !at.length) continue; ids.forEach(i => seen.add(i)); k++;
    const kinds = [...new Set(at.map(t => t.what))].sort((a, b) => COMMON.test(a) - COMMON.test(b)).slice(0, 4), hour = ids.some(i => NIGHT.includes(i)) ? 20 : 11; let q = 0;
    mine.push(`# ${ids.join(' ')}: ${s.set}`);
    for (const w of kinds) for (const t of at.filter(u => u.what === w).slice(0, kinds.length > 2 ? 1 : 2)) { const id = `${land}-front-${k}${'abcdefgh'[q++]}`;
      if (w === 'hollowTreeCrown') { for (const d of [0, 120, 240]) mine.push(from(`${id}-far-${d}`, t.at, d, 160, 45, 5, hour)); mine.push(from(`${id}-road`, t.at, 270, 60, 2, -15, hour)); continue; }
      const far = SMALL.test(w) ? 3 : BIG.test(w) ? 13 : 7, up = SMALL.test(w) ? 1.7 : 2, pitch = SMALL.test(w) ? 24 : BIG.test(w) ? 0 : 6, face = t.face ?? 0;
      for (const d of [0, 70]) { const l = from(`${id}-${w}-${d}`, t.at, face + d, far, up, pitch, hour); mine.push(AFLOAT.includes(s.set) ? ashore(l) : l); } } }
  if (mine.length) o.push(`# == ${land}`, ...mine); }
const bag = [708.39, 594.11];
o.push('# L1555: the courier\'s bag, on its post since steam-lore f897f419 (it hung under the grass before)', ...[0, 70].map(d => from(`courierBag-e3-${d}`, bag, 253 + d, 4, 2, 6, 11)), '# L1534: the ferry with its ferryman, from two sides; its bed lies 5 m under the river, so they count from the water', ...[45, 225].map(d => from(`ferry-e3-${d}`, [-558, 255], d, 14, 3 + HEAD, 8, 11) + ' floor=14'));
// The third list (kit-d2/eleventh/third/LIST.md): looks at a point; floor= is the height of the deck or the ground there, so these ask for the height that is meant.
const look = (name, [e, no], [te, tn], up, pitch, hour, floor) => line(name, e, no, up + HEAD, Math.atan2(te - e, tn - no) * 180 / Math.PI, pitch, hour) + ` floor=${floor}`;
const round = ([e, no], dir, far) => [e + Math.sin(dir * Math.PI / 180) * far, no + Math.cos(dir * Math.PI / 180) * far];
const bow = [8232.2, -4653.6], pane = [1696.6, 2418.1], house = [5991.9, -2260.3], cottage = [7996, -2801.7];
o.push('# F258.1 L2833: the bow on the post by the stool (patch watchers-bow): from the outer edge of the deck, and past the post',
  look('bow-e3-deck', [8234.1, -4656.1], bow, 1.6, 14, 10, 56.6), look('bow-e3-side', [8230.6, -4656.7], bow, 1.6, 14, 10, 56.6),
  '# L1969: frost on a front window of a frostDressA, close by, by day and with light behind', look('frost-e3-day', [1696, 2421], pane, 1.9, 2, 11, 159.7), look('frost-e3-night', [1696, 2421], pane, 1.9, 2, 20, 159.7),
  '# L1446: the two bleached houses near and far, door and roof in the picture. A door or roof in the wrong stuff: leave those two models out',
  look('bleached-e3-house-near', round(house, 356, 13), house, 2, 0, 11, 11.9), look('bleached-e3-house-side', round(house, 40, 14), house, 2, 0, 11, 11.9), look('bleached-e3-house-far', round(house, 356, 90), house, 14, 7, 11, 11.9),
  look('bleached-e3-cottage-near', round(cottage, 201, 8.5), cottage, 2, 0, 11, 13.8), look('bleached-e3-cottage-side', round(cottage, 271, 13), cottage, 2, 0, 11, 13.8), look('bleached-e3-cottage-far', round(cottage, 225, 90), cottage, 28, 16, 11, 13.8));
// The divers come only where nobody looks: the first view stands by their house and looks away.
o.push('# L2465: the pearl diver from the side, one whole dive (the check shows them behind the player\'s head)',
  look('divers-e3-away', [8690, -2496], [8690, -2520], 3.5, 5, 9, 0), look('divers-e3-side', [8695.5, -2470], [8688.4, -2465], 2.2, 14, 9, 0) + ' burst=12 every=3');
writeFileSync(join(here, 'plan-front.txt'), o.join('\n') + '\n'); console.log(`${n} views, ${seen.size} rows; without a spot in any plan: ${[...want].filter(i => !seen.has(i)).join(' ') || 'none'}`);
