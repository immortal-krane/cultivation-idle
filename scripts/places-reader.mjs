#!/usr/bin/env node
// Writes unity/out/world-plan/reader.html: every new place on one page the owner can go through, land by land, with a yes, a box for
// changes, and one button that copies the answers to send back. The words come from the drafts, by the same writer as docs/world-plan/read.
//
//   node scripts/places-reader.mjs
//
// The page keeps the answers in the browser it was opened in, and approves nothing: src/steam/spots/list.ts does (APPROVED).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { morePlaces } from './check-world.mjs';
import { readDrafts } from './ship-spots.mjs';
import { landPage } from './spots-to-read.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'unity/out/world-plan/reader.html';
/** The two lands that were written and read first, then the plan's own groups, emptiest land first. */
const ORDER = ['willowmere', 'azureFoothills', 'redDust', 'soulValley', 'frostpeak', 'cloudpiercer', 'venomJungle', 'blackwindMarsh', 'ghostlightFens', 'kunlun', 'fallenBattlefield', 'southernWilds', 'emberWastes', 'leviathanCoast', 'mirageSands', 'thousandIsles'];

const safe = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (x) => safe(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
/** The little of Markdown that the pages use: headings, paragraphs, lists and numbered steps with lists in them. */
export function html(md) {
  const out = [];
  let list = '', step = false, deep = false;
  const shut = () => { if (deep) { out.push('</ul>'); deep = false; } if (step) { out.push('</li>'); step = false; } if (list) { out.push(`</${list}>`); list = ''; } };
  const open = (kind) => { if (list !== kind) { shut(); out.push(`<${kind}>`); list = kind; } };
  for (const line of md.split('\n')) {
    let m;
    if (!line.trim()) { if (list === 'ul') shut(); continue; }
    if ((m = line.match(/^### (.*)/))) { shut(); out.push(`<h3>${inline(m[1])}</h3>`); }
    else if ((m = line.match(/^(\d+)\. (.*)/))) { if (m[1] === '1') shut(); open('ol'); if (deep) { out.push('</ul>'); deep = false; } if (step) out.push('</li>'); out.push(`<li>${inline(m[2])}`); step = true; }
    else if ((m = line.match(/^\s+- (.*)/))) { if (!list) open('ul'); if (list === 'ol' && !deep) { out.push('<ul>'); deep = true; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = line.match(/^- (.*)/))) { open('ul'); out.push(`<li>${inline(m[1])}</li>`); }
    else { shut(); out.push(`<p>${inline(line)}</p>`); }
  }
  shut();
  return out.join('');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [drafts, list, { ITEMS }, { REALMS }, { DAOS }, { TECHNIQUES, REGIONS }, { SECTS, SECT_RANKS }, { TUNES }] = await readDrafts(['src/steam/spots/list.ts', 'src/data/items.ts', 'src/data/realms.ts', 'src/data/daos.ts', 'src/data/combat.ts', 'src/data/sects.ts', 'src/steam/tunes.ts']);
  const json = (f) => JSON.parse(readFileSync(join(ROOT, 'shared/world', f), 'utf8'));
  const more = morePlaces(), plan = json('places-words.json').words;
  const words = { ...Object.fromEntries(more.filter((p) => p.name).map((p) => [p.id, { name: p.name }])), ...plan };
  const nameOf = (all) => Object.fromEntries(Object.entries(all).map(([k, x]) => [k, x.name]));
  const names = { items: nameOf(ITEMS), realms: REALMS.map((r) => r.name), daos: nameOf(DAOS), arts: nameOf(TECHNIQUES), sects: Object.fromEntries(SECTS.map((x) => [x.id, x.name])), ranks: SECT_RANKS.map((r) => r.name) };
  const broken = drafts.flatMap((d) => d.broken);
  if (broken.length) { console.error(broken.join('\n')); process.exit(1); }
  const tasks = drafts.flatMap((d) => d.tasks), spots = drafts.flatMap((d) => d.spots.map((s) => ({ s, kind: d.land === 'towns' ? 2 : d.land === 'sects' ? 1 : 0 })));
  const byId = new Map(spots.map(({ s }) => [s.id, s]));
  const nameAt = (place, what) => { const s = byId.get(place); return [...(s?.people ?? []), ...(s?.things ?? [])].find((x) => x.id === what)?.name; };
  const plain = (md) => md.replace(/\b([a-z][A-Za-z]+:\w+)\.(\w+)/g, (all, place, what) => { const n = nameAt(place, what), at = words[place]?.name; return n && at ? `${n} (${at})` : all; });

  const places = spots.map(({ s, kind }) => {
    const land = s.id.split(':')[0], w = words[s.id] ?? {};
    const page = landPage({ title: '', spots: [s], tasks, places: [], words, names });
    let md = page.slice(page.indexOf('\n## ') + 1);
    md = plain(md.slice(md.indexOf('\n') + 1, md.lastIndexOf('\nOwner: [ ]')).trim());
    for (const t of TUNES.filter((x) => x.place === s.id)) md += `\n\n### A tune for the flute, “${t.name}”\n\n- *The hint, before it is known:* ${t.hint}\n- *Played here the first time:* ${t.answers}\n- *After that:* ${t.again}`;
    const does = tasks.filter((t) => t.id.startsWith(`${s.id}.`)).length;
    return { id: s.id, land, kind, name: w.name ?? s.id, why: plan[s.id]?.why ?? '', does, n: md.split(/\s+/).length, mark: createHash('sha1').update(md).digest('hex').slice(0, 6), yes: list.APPROVED.includes(s.id), html: html(md) };
  });
  const left = places.filter((p) => !ORDER.includes(p.land)).map((p) => p.id);
  if (left.length) { console.error(`no land for ${left.join(', ')}`); process.exit(1); }
  const raw = places.filter((p) => /\b[a-z][A-Za-z]+:[a-z]\w*\.\w+/.test(p.html)).map((p) => p.id);
  const lands = ORDER.map((id) => ({ id, name: REGIONS.find((r) => r.id === id)?.name ?? id }));
  places.sort((a, b) => ORDER.indexOf(a.land) - ORDER.indexOf(b.land) || a.kind - b.kind || Number(b.yes) - Number(a.yes));
  const data = JSON.stringify({ lands, places }).replace(/</g, '\\u003c');
  const file = readFileSync(join(ROOT, 'scripts/places-reader.html'), 'utf8').replace('/*DATA*/', () => data);
  mkdirSync(dirname(join(ROOT, OUT)), { recursive: true });
  writeFileSync(join(ROOT, OUT), file);
  console.log(`${OUT}: ${places.length} places, ${places.reduce((n, p) => n + p.does, 0)} things to do, ${places.reduce((n, p) => n + p.n, 0)} words, ${places.filter((p) => p.yes).length} approved${raw.length ? `; ids left in the words of ${raw.join(', ')}` : ''}`);
  process.exit(0);
}
