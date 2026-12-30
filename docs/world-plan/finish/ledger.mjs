// The finish list of the world expansion: every single thing asked for, one row each. See README.md beside this file.
//   node ledger.mjs make            writes the rows once from improve/asked.json, ASKED.md and record/*.json (never over rows that stand)
//   node ledger.mjs count           how many rows stand where, by shard; rows put off until after the finish ("later") are counted apart
//   node ledger.mjs later           those rows
//   node ledger.mjs show E005       the entry with its words, its rows and what the records say
//   node ledger.mjs find <words>
//   node ledger.mjs set E005.2 state=partial "evidence=..." "next=..."
//   node ledger.mjs split E005.2 "net crafting" "fishing equipment"
//   node ledger.mjs batch <file>    a line each: E005.2 state=ready | evidence=... | next=...
//   node ledger.mjs check           says what is wrong with the rows (exit 1)
import { readFileSync, writeFileSync, existsSync, readdirSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), improve = join(here, '../improve'), dir = join(here, 'rows');
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const STATES = ['open', 'context', 'same', 'missing', 'partial', 'unverified', 'ready', 'held', 'done'];
const FIELDS = ['state', 'evidence', 'build', 'seen', 'next', 'note', 'decision', 'ref', 'later'];
const SHARDS = [['lands-a', 1, 129], ['lands-b', 130, 235], ['lands-c', 236, 361], ['lands-d', 362, 455], ['houses', 456, 472]];
const shardOf = (n) => SHARDS.find(([, a, b]) => n >= a && n <= b)[0], id3 = (n) => String(n).padStart(3, '0');
const file = (s) => join(dir, s + '.json');
const all = () => readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), read(join(dir, f))]);
const save = (s, rows) => { const t = file(s) + '.tmp'; writeFileSync(t, '[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n'); renameSync(t, file(s)); };
const records = () => readdirSync(join(improve, 'record')).flatMap((f) => { const r = read(join(improve, 'record', f)); return Array.isArray(r) ? r : []; });
const [cmd, ...args] = process.argv.slice(2);

if (cmd === 'make') {
  const out = Object.fromEntries([...SHARDS.map(([s]) => [s, []]), ['shared', []]]), rec = new Map(records().filter((r) => r.n).map((r) => [r.n, r]));
  for (const e of read(join(improve, 'asked.json'))) {
    const rows = out[shardOf(e.n)], id = 'E' + id3(e.n), r = rec.get(e.n);
    const parts = e.asked.split(/\r?\n/).flatMap((l) => l.replace(/^[-•]\s*/, '').split(/(?<=[.!?])\s+(?=[A-Z])/)).map((s) => s.trim()).filter(Boolean);
    parts.forEach((ask, i) => rows.push({ id: `${id}.${i + 1}`, ask, state: 'open' }));
    (r?.did ?? []).filter((d) => /^On purpose/.test(d)).forEach((ask, i) => rows.push({ id: `${id}.o${i + 1}`, ask, state: 'open', kind: 'left out' }));
    (r?.left ?? []).forEach((ask, i) => rows.push({ id: `${id}.r${i + 1}`, ask, state: 'open', kind: 'left to do' }));
    rows.push({ id: `${id}.play`, ask: 'Played in the packed game: found from its clue or the map, walked to, entered, everything there done, left, come back to, saved and opened again', state: 'open', kind: 'play' });
  }
  const lines = readFileSync(join(improve, 'ASKED.md'), 'utf8').split(/\r?\n/), from = lines.findIndex((l) => l.startsWith('PART 2')), to = lines.findIndex((l) => l.startsWith('PART 5'));
  let part = '', head = '';
  lines.slice(from, to).forEach((l, i) => {
    const t = l.trim(); if (!t) return; const line = from + i + 1;
    if (/^PART \d/.test(t)) part = t; else if (/^-\s/.test(t) || /[.:]$/.test(t)) out.shared.push({ id: 'S' + line, ask: t.replace(/^-\s*/, ''), under: `${part.split(' — ')[0]}, ${head}`, state: 'open' }); else { head = t; out.shared.push({ id: 'S' + line, ask: t, under: part.split(' — ')[0], state: 'open' }); }
  });
  for (const [s, rows] of Object.entries(out)) if (existsSync(file(s))) console.log(s, 'stands already, left alone'); else { save(s, rows); console.log(s, rows.length); }
} else if (cmd === 'count') {
  const sum = {}, later = {}; for (const [s, rows] of all()) { const c = {}; for (const r of rows) { if (r.later) { const l = later[r.later] ??= {}; l[r.state] = (l[r.state] ?? 0) + 1; continue; } c[r.state] = (c[r.state] ?? 0) + 1; sum[r.state] = (sum[r.state] ?? 0) + 1; } console.log(s.padEnd(9), String(rows.filter((r) => !r.later).length).padStart(5), STATES.filter((x) => c[x]).map((x) => `${x} ${c[x]}`).join(', ')); }
  console.log('together ', String(Object.values(sum).reduce((a, b) => a + b, 0)).padStart(5), STATES.filter((x) => sum[x]).map((x) => `${x} ${sum[x]}`).join(', '));
  for (const [why, c] of Object.entries(later)) console.log('later    ', String(Object.values(c).reduce((a, b) => a + b, 0)).padStart(5), `${why}: ${STATES.filter((x) => c[x]).map((x) => `${x} ${c[x]}`).join(', ')} (not in the lines above; they do not hold up the finish)`);
} else if (cmd === 'later') {
  for (const [, rows] of all()) for (const r of rows) if (r.later) console.log(`${r.id} ${r.state} | ${r.later} | ${r.ask}`);
} else if (cmd === 'show') {
  const id = args[0], n = Number(id.slice(1)), e = read(join(improve, 'asked.json')).find((x) => x.n === n), c = read(join(improve, 'checklist.json')); const k = (Array.isArray(c) ? c : Object.values(c).find(Array.isArray)).find((x) => x.n === n);
  console.log(`${n}. ${e.name} (${k?.id})\n\nASKED: ${e.asked}\n\nRECORD: ${(k?.did ?? []).join(' · ')}\nLEFT: ${(k?.left ?? []).join(' · ')}\nCODE: ${k?.code} · ${k?.content}\nLAYOUT: ${k?.layout}\n`);
  for (const r of all().flatMap(([, x]) => x).filter((r) => r.id.startsWith(id + '.'))) console.log(JSON.stringify(r));
} else if (cmd === 'find') {
  const w = args.join(' ').toLowerCase(); for (const [, rows] of all()) for (const r of rows) if (JSON.stringify(r).toLowerCase().includes(w)) console.log(JSON.stringify(r));
} else if (cmd === 'set' || cmd === 'batch' || cmd === 'split') {
  const jobs = cmd === 'batch' ? readFileSync(args[0], 'utf8').split(/\r?\n/).filter(Boolean).map((l) => { const [, id, rest] = l.match(/^(\S+)\s+(.*)$/); return [id, rest.split(/\s+\|\s+/)]; }) : [[args[0], args.slice(1)]];
  const shards = new Map(all()), touched = new Set(); let bad = 0;
  for (const [id, vals] of jobs) {
    const hit = [...shards].find(([, rows]) => rows.some((r) => r.id === id)); if (!hit) { console.log('no row', id); bad++; continue; }
    const [s, rows] = hit, i = rows.findIndex((r) => r.id === id);
    if (cmd === 'split') { rows.splice(i, 1, ...vals.map((ask, j) => ({ ...rows[i], id: id + String.fromCharCode(97 + j), ask }))); touched.add(s); continue; }
    for (const v of vals) { const [, k, x] = v.match(/^(\w+)=([\s\S]*)$/) ?? []; if (!FIELDS.includes(k) || (k === 'state' && !STATES.includes(x))) { console.log('not understood', id, v); bad++; continue; } if (x) rows[i][k] = x; else delete rows[i][k]; touched.add(s); }
  }
  if (bad) { console.log('nothing written'); process.exit(1); } for (const s of touched) save(s, shards.get(s)); console.log(jobs.length, 'rows,', [...touched].join(', '));
} else if (cmd === 'check') {
  let bad = 0; const say = (r, w) => { console.log(r.id, w); bad++; }, rows = all().flatMap(([, x]) => x), ids = new Set();
  for (const r of rows) {
    if (ids.has(r.id)) say(r, 'twice'); ids.add(r.id); if (!STATES.includes(r.state)) say(r, 'has no such state');
    if (r.state === 'done' && !(r.build && r.evidence && r.seen)) say(r, 'is done without build, evidence and seen');
    if (r.state === 'ready' && !(r.evidence && r.next)) say(r, 'is ready without evidence, or without what still proves it');
    if (['missing', 'partial', 'unverified'].includes(r.state) && !r.next) say(r, 'is open work without a next step');
    if (r.later && ['done', 'context', 'same'].includes(r.state)) say(r, 'is closed and yet put off until later');
    if (r.state === 'held' && !r.decision) say(r, 'is held without the decision'); if (r.state === 'context' && !r.note) say(r, 'is context without a note');
  }
  for (const r of rows) if (r.state === 'same' && !ids.has(r.ref)) say(r, 'points at no row');
  for (const e of read(join(improve, 'asked.json'))) if (!rows.some((r) => r.id.startsWith('E' + id3(e.n) + '.'))) { console.log('entry', e.n, 'has no row'); bad++; }
  console.log(bad ? bad + ' faults' : 'no faults', rows.length, 'rows'); process.exit(bad ? 1 : 0);
} else console.log('make, count, later, show, find, set, split, batch or check');
