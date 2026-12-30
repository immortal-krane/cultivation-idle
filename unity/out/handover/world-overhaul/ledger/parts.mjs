#!/usr/bin/env node
// Two kinds of rows close by themselves, with their evidence named:
//   headings  `parts` names the rows under it: closed when all of those are done; until then `next` says which are left
//   ties      `ties` names rows of the expansion's list (E…, S…, W…). `tie` = full: the row closes when all of those are done; part: their share is seen, the rest is in `next`
//   node parts.mjs           says what could close and what is left, writes nothing
//   node parts.mjs --write   writes it into rows.json (one writer at a time, as with ledger.mjs), then run ledger.mjs check
//   node parts.mjs --land Willowmere   the rows of the expansion to look at in that land's places, and what each closes here
// The expansion's rows are read from its own branch's folder while it stands there, else from docs/world-plan/finish/rows.
import { existsSync, readFileSync, readdirSync, writeFileSync, renameSync, openSync, closeSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../../../..'), DATA = join(here, 'rows.json'), LOCK = join(here, '.lock');
const XDIR = [join(root, '.claude/worktrees/world-save/docs/world-plan/finish/rows'), join(root, 'docs/world-plan/finish/rows')].find(existsSync);
const write = process.argv.includes('--write'), OPEN = ['missing', 'partial', 'unverified', 'present'];
if (write) { const h = openSync(LOCK, 'wx'); process.on('exit', () => { closeSync(h); unlinkSync(LOCK); }); }
const d = JSON.parse(readFileSync(DATA, 'utf8')), by = new Map(d.rows.map(r => [r.id, r]));
const X = new Map(); if (XDIR) for (const f of readdirSync(XDIR).filter(f => f.endsWith('.json'))) for (const r of JSON.parse(readFileSync(join(XDIR, f), 'utf8'))) X.set(r.id, r);
const end = (r, m, seen = new Set()) => { while (r && r.state === 'same' && r.ref && !seen.has(r.id)) { seen.add(r.id); r = m.get(r.ref); } return r; };
const ids = s => (s ?? '').split(/[\s,]+/).filter(Boolean), bad = [], n = { heads: 0, headsDone: 0, headsHeld: 0, full: 0, fullDone: 0, part: 0, partSeen: 0 };
// ties first, so that a heading can close in the same run
for (const r of d.rows) { if (!r.ties || !OPEN.includes(r.state) || r.parts) continue;
  const t = ids(r.ties).map(i => { const e = X.get(i); if (!e && XDIR) bad.push(`${r.id}: the expansion has no row ${i}`); return end(e, X); });
  const done = t.length && t.every(e => e?.state === 'done');
  if (r.tie === 'full') { n.full++; if (!done) continue; n.fullDone++; console.log(`closes: ${r.id} with ${r.ties}`);
    if (write) Object.assign(r, { state: 'done', build: [...new Set(t.map(e => e.build))].join(', '), evidence: `expansion ${ids(r.ties).join(', ')}: ${t.map(e => e.evidence).join('; ')}`.slice(0, 600), seen: [...new Set(t.map(e => e.seen))].join('; ').slice(0, 300), next: '' }); }
  else { n.part++; if (done) { n.partSeen++; console.log(`its share is seen: ${r.id}, the rest: ${r.next ?? ''}`.slice(0, 200)); } } }
for (let again = true; again;) { again = false; // a heading may stand under a heading
  for (const r of d.rows) { if (!r.parts || !OPEN.includes(r.state) || r.closing) continue;
    const p = ids(r.parts).map(i => { const e = end(by.get(i), by); if (!e) bad.push(`${r.id}: no row ${i}`); return e; }).filter(e => e && e !== r);
    const left = [...new Set(p.filter(e => OPEN.includes(e.state) || e.state === 'unmapped').map(e => e.id))], held = [...new Set(p.filter(e => e.state === 'held').map(e => e.id))];
    const own = r.rest ? ` Of its own: ${r.rest}` : '';
    if (left.length || r.rest) r.next = `${left.length} of ${p.length} parts left: ${left.slice(0, 14).join(', ')}${left.length > 14 ? ' and more' : ''}${held.length ? `; held: ${held.join(', ')}` : ''}.${own} Closes with them (parts.mjs)`;
    else if (held.length) { r.closing = 'held'; again = true; Object.assign(r, { state: 'held', decision: `only what the owner put off or decides is left: ${held.map(i => `${i} (${by.get(i).decision ?? ''})`).join('; ')}`.slice(0, 500), next: '' }); console.log(`held: ${r.id} with ${held}`); }
    else { r.closing = 'done'; again = true; Object.assign(r, { state: 'done', build: [...new Set(p.map(e => e.build).filter(Boolean))].slice(0, 6).join(', '), evidence: `all ${p.length} parts are done: ${p.map(e => e.id).join(', ')}`.slice(0, 600), seen: 'each part by its own row', next: '' }); console.log(`closes: ${r.id}`); } } }
for (const r of d.rows) if (r.parts) { if (OPEN.includes(r.state)) n.heads++; else if (r.closing === 'held') n.headsHeld++; else if (r.closing === 'done') n.headsDone++; delete r.closing; }
const at = process.argv.indexOf('--land'); if (at > 0) { const src = readFileSync(join(root, 'Ascendant-Dao-Unity-Finish-Expansion-Claude.md'), 'utf8'), w = process.argv[at + 1].toLowerCase(), m = {};
  for (const x of src.matchAll(/^\*\*(\d{3}) · (.*?) · (\S+) — /gm)) if (x[3].toLowerCase().startsWith(w)) m['E' + x[1]] = `${x[2]} (${x[3]})`;
  for (const [e, name] of Object.entries(m)) { const c = {}; for (const r of d.rows) if (OPEN.includes(r.state) && r.ties) for (const i of ids(r.ties)) if (i.split('.')[0] === e && !i.endsWith('.play')) (c[i] ??= []).push(r.id + (r.tie === 'part' ? '*' : ''));
    if (Object.keys(c).length) console.log(`${e} ${name}: ${Object.entries(c).map(([i, l]) => `${i} > ${l.join(' ')}`).join('; ')}`); } }
console.log(JSON.stringify(n)); for (const b of new Set(bad)) console.log('FAIL ' + b);
if (write) { writeFileSync(DATA + '.new', `{"source": ${JSON.stringify(d.source)},\n"rows": [\n${d.rows.map(r => JSON.stringify(r)).join(',\n')}\n]}\n`); renameSync(DATA + '.new', DATA); }
process.exitCode = bad.length ? 1 : 0;
