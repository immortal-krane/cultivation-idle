// Writes land-plan-rows.txt: pictures of what the land plans put down for rows of the ledger ("stands", "why": L…), two sides each, land by land.
//   node unity/out/handover/world-overhaul/prep/views/land-plan-rows.mjs [folder with the lands' plans]
// The plans of the expansion's branch are read while it stands in its own folder. Rows that are closed are left out, so run it again before a round.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../../../../..');
const D = process.argv[2] ?? [join(root, '.claude/worktrees/world-save/unity/AscendantDaoSteam/Assets/World/Regions'), join(root, 'unity/AscendantDaoSteam/Assets/World/Regions')].find(existsSync);
const rows = new Map(JSON.parse(readFileSync(join(here, '../../ledger/rows.json'), 'utf8')).rows.map(r => [r.id, r])), OPEN = ['missing', 'partial', 'unverified', 'present'];
const o = ['# LAND-PLAN-ROWS: made by land-plan-rows.mjs, do not edit. For -savecheck views -views <this file>. Points are reckoned from the plans, none was tried.',
  '# A thing that is missing in the picture: look for it under "NO ROOM FOR" in the land\'s build report first.', '# name how east north up yaw pitch far [hour]'];
const per = {}, seen = new Set(); let views = 0;
for (const f of readdirSync(D).filter(f => f.endsWith('.json')).sort()) { const land = f.replace('.json', ''), j = JSON.parse(readFileSync(join(D, f), 'utf8')); let k = 0; const mine = [];
  for (const s of j.stands ?? []) { const ids = [...new Set((s.why ?? '').match(/\b[LF]\d{3,4}(\.\d+)?\b/g) ?? [])].filter(i => OPEN.includes(rows.get(i)?.state)); const at = (s.things ?? []).filter(t => Array.isArray(t.at));
    if (!ids.length || !at.length) continue; for (const i of ids) { per[i] = (per[i] ?? 0) + 1; seen.add(i); }
    // the spot with the most things within 25 m of one another
    const near = t => at.filter(u => Math.hypot(u.at[0] - t.at[0], u.at[1] - t.at[1]) < 25), best = at.map(near).sort((a, b) => b.length - a.length)[0];
    const e = best.reduce((a, t) => a + t.at[0], 0) / best.length, n = best.reduce((a, t) => a + t.at[1], 0) / best.length, r = Math.max(...best.map(t => Math.hypot(t.at[0] - e, t.at[1] - n)));
    const away = Math.min(38, Math.max(13, 10 + r * 1.5)), name = `${land}-${++k}`; mine.push(`# ${ids.join(' ')}: ${s.set}: ${[...new Set(best.map(t => t.what))].slice(0, 6).join(', ')}`);
    for (const yaw of [30, 210]) { const a = yaw * Math.PI / 180; views++; mine.push(`${name}-${yaw} eye ${(e - Math.sin(a) * away).toFixed(1)} ${(n - Math.cos(a) * away).toFixed(1)} ${(3 + away / 12).toFixed(1)} ${yaw} 10 0 hour=${best.some(t => t.late) ? 20 : 11}`); } }
  if (mine.length) o.push(`# == ${land}`, ...mine); }
writeFileSync(join(here, 'land-plan-rows.txt'), o.join('\n') + '\n'); console.log(`${views} views, ${seen.size} open rows: ${[...seen].join(' ')}`);
