// The owner's answers to WHAT-WAITS-FOR-YOU.html (29 December 2026, adopted in chat), as a checklist that keeps
// decision, build, heard and played apart. An answer is never proof: rows are closed in rows.json, with evidence, by its one writer.
//   node answers.mjs                                   writes ANSWERS.md from answers.json and says the counts
//   node answers.mjs set c52 built="World-e5" evidence="..."     (also: pack= heard= played= who= state= note=)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), at = (f) => path.join(here, f);
const cards = JSON.parse(fs.readFileSync(at('answers.json'), 'utf8'));
const [cmd, key, ...sets] = process.argv.slice(2);
const MAY = ['who', 'pack', 'built', 'evidence', 'heard', 'played', 'state', 'note'];
if (cmd === 'set') {
  const c = cards.find((x) => x.key === key);
  if (!c) throw new Error(`no card ${key}`);
  for (const s of sets) {
    const [k, ...v] = s.split('=');
    if (!MAY.includes(k)) throw new Error(`cannot set ${k}`);
    c[k] = v.join('=');
  }
  fs.writeFileSync(at('answers.json'), JSON.stringify(cards, null, 1) + '\n');
}
const ledger = new Map(JSON.parse(fs.readFileSync(at('rows.json'), 'utf8')).rows.map((r) => [r.id, r.state]));
const count = (f) => cards.filter(f).reduce((n, c) => n + c.points, 0);
const cell = (s) => String(s || '').replace(/\|/g, '/');
const KINDS = { ask: 'Decisions', words: 'Words and lore', sound: 'Sounds', walk: 'The walk' };
const states = [...new Set(cards.map((c) => c.state))];
let md = `# The owner's answers, 137 cards and ${count(() => true)} points\n\nWritten by \`answers.mjs\` from \`answers.json\`; change those, not this page. The answer to a card is not proof of its rows.\n\n`;
md += `| State | Cards | Points |\n| --- | --- | --- |\n${states.map((s) => `| ${s} | ${cards.filter((c) => c.state === s).length} | ${count((c) => c.state === s)} |`).join('\n')}\n`;
md += `| built | ${cards.filter((c) => c.built).length} | ${count((c) => c.built)} |\n| heard by the owner | ${cards.filter((c) => c.heard).length} | ${count((c) => c.heard)} |\n| played by the owner | ${cards.filter((c) => c.played).length} | ${count((c) => c.played)} |\n\n`;
for (const [kind, name] of Object.entries(KINDS)) {
  md += `## ${name}\n\n| Card | Points | State | Who | Pack | Built | Evidence | Rows (state in the overhaul's ledger) | Note |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n`;
  for (const c of cards.filter((x) => x.kind === kind)) {
    md += `| **${c.key}** ${cell(c.title)} | ${c.points} | ${c.state} | ${c.who} | ${cell(c.pack)} | ${cell(c.built)} | ${cell(c.evidence)} | ${c.rows.map((r) => (ledger.has(r) ? `${r} ${ledger.get(r)}` : r)).join(', ')} | ${cell(c.note)} |\n`;
  }
  md += '\n';
}
fs.writeFileSync(at('ANSWERS.md'), md);
console.log(`${cards.length} cards, ${count(() => true)} points:`, states.map((s) => `${s} ${count((c) => c.state === s)}`).join(', '), `| built ${count((c) => c.built)}`);
