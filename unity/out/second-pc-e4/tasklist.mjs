// node unity/out/second-pc-e3/tasklist.mjs <shipped.ts of the pack's branch> <tasks.json>: every task with the number of its parts, for tasks.py
import { readFileSync, writeFileSync } from 'node:fs';
const [from, to] = process.argv.slice(2), src = readFileSync(from, 'utf8'), a = src.indexOf('String.raw`', src.indexOf('export const SHIPPED_TASKS')) + 11;
const t = JSON.parse(src.slice(a, src.indexOf('`)', a))); writeFileSync(to, JSON.stringify(t.map(q => [q.id, q.parts.length]))); console.log(t.length + ' tasks');
