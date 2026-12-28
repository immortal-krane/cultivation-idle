// Writes the list for the owner to read from what waits in src/steam/spots/more/waiting/, so that the two never differ:
//   node docs/world-plan/finish/words-of.mjs landsBD docs/world-plan/finish/WORDS-lands-b-d.md
// The heading and the sentence on each group stand in <file>.about.json beside the list. Boxes that are ticked already are kept.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [name, out] = process.argv.slice(2);
if (!name || !out) { console.error('words-of.mjs <file in waiting/> <list.md>'); process.exit(1); }
const { WAITING } = await import(pathToFileURL(resolve(`src/steam/spots/more/waiting/${name}.ts`)).href);
const about = JSON.parse(readFileSync(out.replace(/\.md$/, '.about.json'), 'utf8')), old = existsSync(out) ? readFileSync(out, 'utf8') : '';
const { ITEMS } = await import(pathToFileURL(resolve('src/data/items.ts')).href).catch(() => ({ ITEMS: {} }));
const item = (id) => ITEMS[id]?.name ?? id.replaceAll('_', ' ');
const L = [];
const say = (depth, text) => L.push(`${'  '.repeat(depth)}- ${text}`);
function task(t) {
  L.push('', `**${t.title}**`, '');
  for (const a of t.asks) say(0, a);
  for (const p of t.parts) {
    if (p.says) say(0, `*${p.says}*`); else say(0, '*(the part itself)*');
    for (const m of p.marks ?? []) if (m.says) say(1, m.says);
    for (const o of p.options ?? []) say(1, `${o.label}: ${o.says ?? ''}`);
    for (const g of p.among ?? []) say(1, `${g.label}: ${g.tell ?? ''}`);
    if (p.right) say(1, `In this order: ${p.right.map((id) => p.turns.find((x) => x.id === id).label).join(' · ')}`);
    const spare = p.turns?.filter((x) => !p.right.includes(x.id)).map((x) => x.label) ?? [];
    if (spare.length) say(1, `Also offered, and wrong: ${spare.join(' · ')}`);
    if (p.wrong) say(1, `If it is wrong: ${p.wrong}`);
    for (const s of Object.values(p.spoilt ?? {})) say(1, `If it goes wrong: ${s}`);
  }
  if (t.end) say(0, `At the end: ${t.end}`);
  for (const a of t.later?.asks ?? []) say(0, `On later days: ${a}`);
  for (const e of t.later?.ends ?? []) say(0, `At the end of a later day: ${e}`);
  if (t.pay) say(0, `It pays: ${'stones' in t.pay ? `${t.pay.stones} spirit stones` : `one ${item(t.pay.itemId)}`}, once a day at most`);
  const each = (x) => (typeof x === 'string' || x?.is ? [x] : Object.values(x ?? {}));
  for (const k of each(t.keep)) say(0, `You keep: ${k}`);
  for (const u of each(t.use)) say(0, `When you use it: ${u.says ?? u.line ?? u.name}`);
}
for (const w of WAITING) {
  if (!about.groups[w.id]) throw new Error(`${w.id} has no sentence in the about file`);
  const box = old.match(new RegExp(`## ${w.id}\\n[\\s\\S]*?\\n(Owner: .*)\\n`))?.[1] ?? 'Owner: [ ] yes  [ ] changes:';
  L.push('', `## ${w.id}`, '', about.groups[w.id], '', box, '');
  for (const m of w.more) {
    for (const x of [...Object.values(m.people ?? {}), ...Object.values(m.things ?? {})]) {
      for (const l of x.lines ?? []) say(0, l.says);
      for (const a of x.asks ?? []) say(0, `“${a.ask}” ${a.says}`);
      for (const t of x.text ?? []) say(0, t.says.join(' '));
      for (const k of x.works ?? []) if (k.label) say(0, `A new button: ${k.label}`);
      if (x.goods) say(0, `On the counter: ${x.goods.map(item).join(', ')}`);
    }
    for (const d of m.makers ?? []) {
      say(0, `**${d.name}**: ${d.says}`);
      for (const k of d.makes) say(1, `${k.n} ${item(k.what)}, out of ${k.uses.map(([id, n]) => `${n} ${item(id)}`).join(' and ')}, in ${k.hours} hours`);
      say(1, `When it is done: ${d.done}`);
    }
    for (const t of m.topics ?? []) say(0, `Something to know, **${t.name}**: ${t.says}`);
    for (const t of m.tasks ?? []) task(t);
  }
}
writeFileSync(out, `${about.head.join('\n\n')}\n${L.join('\n')}\n`.replace(/\n{3,}/g, '\n\n'));
console.log(`${WAITING.length} groups written to ${out}`);
