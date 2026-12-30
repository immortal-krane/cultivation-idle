#!/usr/bin/env node
// The permanent checklist of the owner's finish assignment (25 December 2026).
//   node ledger.mjs init                      once: every non-blank line of the assignment becomes a row; refuses if rows exist
//   node ledger.mjs set <id> key=value ...    change a row (state, seen, build, evidence, next, files, decision, land, owner, ref, note, ties, tie, parts)
//   node ledger.mjs batch <file>              many rows: "L1234 state=missing | next=..." or "L1460-L1465 state=context | note=..." a line
//   node ledger.mjs split <id> "part" "part"  a compound row into parts <id>.1, <id>.2 ...
//   node ledger.mjs find <words>              rows holding all the words
//   node ledger.mjs report                    write FINISH-LEDGER.md from the rows
//   node ledger.mjs check                     every source line has its row, no row is called done without evidence
// The assignment's words stay in its own file, which is not in git (public repo): rows.json keeps line numbers, FINISH-LEDGER.md shows the words and stays out of git too.
// Rows live in rows.json. Never edit FINISH-LEDGER.md by hand. One writer at a time: a lock file guards it.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, openSync, closeSync, unlinkSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../../../..');
const SRC = join(root, 'Ascendant-Dao-Unity-Finish-Overhaul-Claude.md');
const DATA = join(here, 'rows.json'), LOCK = join(here, '.lock'), OUT = join(here, '../FINISH-LEDGER.md');
// unmapped: not yet judged. context: explains, asks for nothing. same: covered by the row in ref.
const STATES = ['unmapped', 'context', 'same', 'missing', 'partial', 'unverified', 'held', 'present', 'done'];
const KEYS = ['state', 'seen', 'build', 'evidence', 'next', 'files', 'decision', 'land', 'owner', 'ref', 'note', 'ties', 'tie', 'parts'];
const PARTS = [[1, 'Intro'], [112, 'A findings'], [908, 'B brief'], [4089, 'B appendix'], [4592, 'C older list'], [5163, 'D records']];
const partOf = n => PARTS.filter(p => p[0] <= n).pop()[1];
const load = () => { const d = JSON.parse(readFileSync(DATA, 'utf8')); const src = lines(), path = [], sec = [];
  src.forEach((raw, i) => { const h = /^(#{1,6})\s+(.*)/.exec(raw.trim()); if (h) { path.length = h[1].length - 1; path[h[1].length - 1] = h[2]; } sec[i + 1] = path.filter(Boolean).slice(-2).join(' > '); });
  for (const x of d.rows) { x.text ??= (src[x.line - 1] ?? '').trim(); x.section = sec[x.line] ?? ''; } return d; };
const save = d => { const own = x => /\.\d+$/.test(x.id);
  const rows = d.rows.map(({ section, text, ...x }) => JSON.stringify(own(x) ? { ...x, text } : x));
  writeFileSync(DATA + '.new', `{"source": ${JSON.stringify(d.source)},\n"rows": [\n${rows.join(',\n')}\n]}\n`); renameSync(DATA + '.new', DATA); };
const fail = t => { console.error(t); process.exit(1); };
const locked = f => { let h; try { h = openSync(LOCK, 'wx'); } catch { fail('Another session is writing the ledger; try again.'); }
  process.on('exit', () => { closeSync(h); unlinkSync(LOCK); });
  f(); };
const lines = () => readFileSync(SRC, 'utf8').split(/\r?\n/);
const hash = l => createHash('sha256').update(l.join('\n')).digest('hex').slice(0, 16);
const [cmd, ...a] = process.argv.slice(2);

function init() {
  if (existsSync(DATA)) fail('rows.json exists: init runs once only.');
  const src = lines(), rows = [], path = [];
  src.forEach((raw, i) => {
    const n = i + 1, t = raw.trim();
    const h = /^(#{1,6})\s+(.*)/.exec(t);
    if (h) { path.length = h[1].length - 1; path[h[1].length - 1] = h[2]; }
    if (!t || t === '---' || /^\|?[\s:|-]+$/.test(t) || t.startsWith('```')) return;
    const f = /^- (F\d{3}) \*\*(\w+)/.exec(t);
    const row = { id: f ? f[1] : 'L' + String(n).padStart(4, '0'), line: n, part: partOf(n), section: path.filter(Boolean).slice(-2).join(' > '), text: t,
      state: h ? 'context' : f ? f[2].toLowerCase() : 'unmapped' };
    rows.push(row);
    // a finding that names several things in its title: one part each
    if (f) { const title = /\*\*\w+ · (.*?)\*\* —/.exec(t); const bits = title ? title[1].split(';').map(s => s.trim()).filter(Boolean) : [];
      if (bits.length > 1) bits.forEach((b, k) => rows.push({ id: `${f[1]}.${k + 1}`, line: n, part: row.part, section: row.section, text: b, state: row.state })); }
  });
  save({ source: { file: 'Ascendant-Dao-Unity-Finish-Overhaul-Claude.md', lines: src.length, sha: hash(src) }, rows });
  console.log(`${rows.length} rows from ${src.length} lines`);
}
const get = (d, id) => d.rows.find(r => r.id === id) ?? fail(`No row ${id}`);
function set(id, pairs) { const d = load(), r = get(d, id);
  for (const p of pairs) { const k = p.slice(0, p.indexOf('=')), v = p.slice(p.indexOf('=') + 1);
    if (!KEYS.includes(k)) fail(`No field "${k}": ${KEYS.join(', ')}`);
    if (k === 'state' && !STATES.includes(v)) fail(`No state "${v}": ${STATES.join(', ')}`);
    r[k] = v; }
  if (r.state === 'done' && !(r.evidence && r.build && r.seen)) fail('done needs evidence=, build= and seen= (how it was checked).');
  if (r.state === 'same' && !(r.ref && d.rows.some(x => x.id === r.ref))) fail('same needs ref= an existing row.');
  save(d); console.log(`${id}: ${r.state}`); }
// A file of lines: "<id or L-range> key=value | key=value". A range (L1460-L1465) sets only rows still unmapped.
function batch(file) { const d = load(); let n = 0;
  readFileSync(file, 'utf8').split(/\r?\n/).forEach((l, i) => { if (!l.trim() || l.startsWith('#')) return;
    const m = /^(\S+)\s+(.*)$/.exec(l) ?? fail(`line ${i + 1}: nothing to set`), g = /^L(\d+)-L(\d+)$/.exec(m[1]);
    const rows = g ? d.rows.filter(r => r.line >= +g[1] && r.line <= +g[2] && r.state === 'unmapped') : [get(d, m[1])];
    for (const p of m[2].split(' | ')) { const k = p.slice(0, p.indexOf('=')).trim(), v = p.slice(p.indexOf('=') + 1).trim();
      if (!KEYS.includes(k)) fail(`line ${i + 1}: no field "${k}"`); if (k === 'state' && !STATES.includes(v)) fail(`line ${i + 1}: no state "${v}"`);
      for (const r of rows) r[k] = v; }
    for (const r of rows) { n++; if (r.state === 'done' && !(r.evidence && r.build && r.seen)) fail(`line ${i + 1}: done needs evidence, build and seen`);
      if (r.state === 'same' && !d.rows.some(x => x.id === r.ref)) fail(`line ${i + 1}: same needs ref=`); } });
  save(d); console.log(`${n} rows set`); }
function split(id, bits) { const d = load(), r = get(d, id), i = d.rows.indexOf(r);
  if (d.rows.some(x => x.id.startsWith(id + '.'))) fail(`${id} is split already.`);
  if (bits.length < 2) fail('Give at least two parts.');
  d.rows.splice(i + 1, 0, ...bits.map((b, k) => ({ id: `${id}.${k + 1}`, line: r.line, part: r.part, section: r.section, text: b, state: r.state }))); save(d); console.log(`${id}: ${bits.length} parts`); }
const tally = rows => STATES.map(s => rows.filter(r => r.state === s).length);
const cell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ');
function report() { const d = load(), o = [];
  o.push('# The finish ledger', '', 'Every line of the owner\'s finish assignment (25 December 2026) as a row. Written by `ledger/ledger.mjs report`: do not edit by hand, use `set`.', '',
    '`unmapped` = nobody has judged this line yet. `present` = the audit of 25 December found it; it still needs a check where touched. `done` = checked on a named build, with evidence.', '',
    `| Part | ${STATES.join(' | ')} |`, `| --- |${STATES.map(() => ' ---: |').join('')}`);
  for (const p of PARTS) o.push(`| ${p[1]} | ${tally(d.rows.filter(r => r.part === p[1])).join(' | ')} |`);
  o.push(`| **All** | ${tally(d.rows).join(' | ')} |`);
  let last = ''; for (const r of d.rows) { if (r.state === 'context') continue; const s = `${r.part}: ${r.section}`;
    if (s !== last) { o.push('', `## ${s}`, '', '| Row | Line | State | What is asked | Evidence, build | Next |', '| --- | ---: | --- | --- | --- | --- |'); last = s; }
    o.push(`| ${r.id} | ${r.line} | ${r.state}${r.ref ? ' ' + r.ref : ''} | ${cell(r.text)} | ${cell([r.evidence, r.build, r.seen].filter(Boolean).join('; '))} | ${cell([r.decision, r.next, r.note].filter(Boolean).join('; '))} |`); }
  writeFileSync(OUT, o.join('\n') + '\n'); console.log(`FINISH-LEDGER.md: ${d.rows.length} rows`); }
function check() { const d = load(), src = lines(), have = new Set(d.rows.map(r => r.line)); let bad = 0; const say = t => { bad++; console.log('FAIL ' + t); };
  if (hash(src) !== d.source.sha) say('the assignment file has changed since init');
  src.forEach((raw, i) => { const t = raw.trim(); if (t && t !== '---' && !/^\|?[\s:|-]+$/.test(t) && !t.startsWith('```') && !have.has(i + 1)) say(`line ${i + 1} has no row`); });
  const ids = new Set(); for (const r of d.rows) { if (ids.has(r.id)) say(`${r.id} twice`); ids.add(r.id); if (r.state === 'done' && !(r.evidence && r.build && r.seen)) say(`${r.id} done without evidence`); }
  console.log(`${d.rows.length} rows, ${bad} faults; ` + STATES.map((s, i) => `${s} ${tally(d.rows)[i]}`).join(', ')); process.exitCode = bad ? 1 : 0; }
if (cmd === 'init') locked(init); else if (cmd === 'set') locked(() => set(a[0], a.slice(1))); else if (cmd === 'batch') locked(() => batch(a[0])); else if (cmd === 'split') locked(() => split(a[0], a.slice(1)));
else if (cmd === 'find') { const w = a.map(s => s.toLowerCase()); load().rows.filter(r => w.every(x => `${r.id} ${r.section} ${r.text}`.toLowerCase().includes(x))).forEach(r => console.log(`${r.id} [${r.state}] ${r.text.slice(0, 200)}`)); }
else if (cmd === 'report') report(); else if (cmd === 'check') check(); else fail('init | set | batch | split | find | report | check');
