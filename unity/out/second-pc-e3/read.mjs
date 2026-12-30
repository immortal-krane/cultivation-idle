// What an account has done of one land's tasks, by its save, the same count as tasks.py makes. Only reads.
//   node unity/out/second-pc-e3/read.mjs <shipped.ts of the pack's branch> <land> <account folder> [an earlier account of the same cultivator: is anything lost?]
import { readFileSync } from 'node:fs';
const [from, land, acc, earlier] = process.argv.slice(2), src = readFileSync(from, 'utf8'), a = src.indexOf('String.raw`', src.indexOf('export const SHIPPED_TASKS')) + 11;
const tasks = JSON.parse(src.slice(a, src.indexOf('`)', a))).filter(t => t.id.startsWith(land + ':')); if (!tasks.length) throw new Error('no tasks known for ' + land);
const steps = f => { const d = JSON.parse(readFileSync(f + '/slot0.json', 'utf8')).data; return (typeof d === 'string' ? JSON.parse(d) : d).known?.steps ?? {}; };
const now = steps(acc), done = tasks.filter(t => (now[t.id] ?? 0) >= t.parts.length), name = t => t.id.split(':')[1];
console.log(`${land}: ${done.length} of ${tasks.length} tasks done by the save\nDone: ${done.map(name).join(', ')}\nNot done: ${tasks.filter(t => !done.includes(t)).map(name).join(', ')}`);
if (earlier) { const was = steps(earlier), lost = Object.keys(was).filter(k => (now[k] ?? 0) < was[k]); console.log(lost.length ? 'FAIL the save lost: ' + lost.join(', ') : `PASS ${Object.keys(was).length} steps from before, none lost`); }
