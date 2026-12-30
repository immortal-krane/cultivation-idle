// Writes plan-again.txt: what plan-rows did not show (roofs or trees stood before it), close by and at eye height: up to two things of each set, from three sides.
//   node unity/out/handover/world-overhaul/prep/views/plan-again.mjs
// Takes the open rows whose "next" names plan-again.txt. Reads the plans of the expansion's branch while it stands in its own folder.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../../../../..');
const D = [join(root, '.claude/worktrees/world-save/unity/AscendantDaoSteam/Assets/World/Regions'), join(root, 'unity/AscendantDaoSteam/Assets/World/Regions')].find(existsSync);
const want = new Set(JSON.parse(readFileSync(join(here, '../../ledger/rows.json'), 'utf8')).rows.filter(r => r.state !== 'done' && (r.next ?? '').includes('plan-again.txt')).map(r => r.id));
const NIGHT = ['L1418', 'L2392', 'L2308'], COMMON = /^(goods|stoneBench|potBlue|waterTrough|nature\/)/;
const o = ['# PLAN-AGAIN: made by plan-again.mjs, do not edit. For -savecheck views -views <this file>. Points are reckoned from the plans, none was tried.', '# name how east north up yaw pitch far [hour]'], seen = new Set(); let n = 0;
for (const f of readdirSync(D).filter(f => f.endsWith('.json')).sort()) { const land = f.replace('.json', ''), j = JSON.parse(readFileSync(join(D, f), 'utf8')), mine = []; let k = 0;
  for (const s of j.stands ?? []) { const ids = [...new Set((s.why ?? '').match(/\b[LF]\d{3,4}(\.\d+)?\b/g) ?? [])].filter(i => want.has(i)), at = (s.things ?? []).filter(t => Array.isArray(t.at)); if (!ids.length || !at.length) continue; ids.forEach(i => seen.add(i));
    const kinds = [...new Set(at.map(t => t.what))].sort((a, b) => COMMON.test(a) - COMMON.test(b)).slice(0, 2), hour = ids.some(i => NIGHT.includes(i)) ? 20 : at.some(t => t.late) ? 20 : 11; k++;
    mine.push(`# ${ids.join(' ')}: ${s.set}: ${kinds.join(', ')}`);
    kinds.forEach((w, q) => { const t = at.find(u => u.what === w); for (const yaw of [0, 120, 240]) { const a = yaw * Math.PI / 180; n++; mine.push(`${land}-near-${k}${'ab'[q]}-${yaw} eye ${(t.at[0] - Math.sin(a) * 8).toFixed(1)} ${(t.at[1] - Math.cos(a) * 8).toFixed(1)} 2.4 ${yaw} 9 0 hour=${hour}`); } }); }
  if (mine.length) o.push(`# == ${land}`, ...mine); }
writeFileSync(join(here, 'plan-again.txt'), o.join('\n') + '\n'); console.log(`${n} views, ${seen.size} rows; without a spot in any plan: ${[...want].filter(i => !seen.has(i)).join(' ') || 'none'}`);
