#!/usr/bin/env node
// Writes unity/out/world-plan/reader.html: every new place, day, rumour and kind of house on one page the owner can go through, land by land, with a yes, a box for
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
import { moreAsk } from './more-to-read.mjs';
import { livingPage } from './living-to-read.mjs';
import { landPage, roomsPage } from './spots-to-read.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'unity/out/world-plan/reader.html';
/** The two lands that were written and read first, then the plan's own groups, emptiest land first. */
const ORDER = ['willowmere', 'azureFoothills', 'redDust', 'soulValley', 'frostpeak', 'cloudpiercer', 'venomJungle', 'blackwindMarsh', 'ghostlightFens', 'kunlun', 'fallenBattlefield', 'southernWilds', 'emberWastes', 'leviathanCoast', 'mirageSands', 'thousandIsles'];

/** The short list to begin with: with these the Tipsy Heron, which has its yes, can be done to the end (docs/world-plan/improve/APPROVAL-ORDER.md). */
const FIRST = ['willowmere:roofsBelow', 'willowmere:gooseBlueClayPits', 'willowmere:rainCupSpring', 'willowmere:heronwatch', 'azureFoothills:yusBeeCliff', 'azureFoothills:coldPineHollow', 'azureFoothills:blueBowlKiln', 'azureFoothills:halfwayKettle'];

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
    if ((m = line.match(/^#{3,4} (.*)/))) { shut(); out.push(`<h3>${inline(m[1])}</h3>`); }
    else if ((m = line.match(/^(\d+)\. (.*)/))) { if (m[1] === '1') shut(); open('ol'); if (deep) { out.push('</ul>'); deep = false; } if (step) out.push('</li>'); out.push(`<li>${inline(m[2])}`); step = true; }
    else if ((m = line.match(/^\s+- (.*)/))) { if (!list) open('ul'); if (list === 'ol' && !deep) { out.push('<ul>'); deep = true; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = line.match(/^- (.*)/))) { open('ul'); out.push(`<li>${inline(m[1])}</li>`); }
    else { shut(); out.push(`<p>${inline(line)}</p>`); }
  }
  shut();
  return out.join('');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [drafts, list, { ITEMS }, { REALMS }, { DAOS }, { TECHNIQUES, REGIONS }, { SECTS, SECT_RANKS }, { TUNES }, { LIVING }, { onWords }, { ROOM_KINDS }, { SKILLS }, { PIECES }, { ROOM_DEFS }, { DEF_LISTS }, { withMore }] = await readDrafts(['src/steam/spots/list.ts', 'src/data/items.ts', 'src/data/realms.ts', 'src/data/daos.ts', 'src/data/combat.ts', 'src/data/sects.ts', 'src/steam/tunes.ts', 'src/steam/living/list.ts', 'src/steam/living/run.ts', 'src/steam/rooms/uses.ts', 'src/data/skills.ts', 'src/data/steamCrafts.ts', 'src/steam/rooms/more.ts', 'src/steam/works/types.ts', 'src/steam/works/merge.ts']);
  const json = (f) => JSON.parse(readFileSync(join(ROOT, 'shared/world', f), 'utf8'));
  const more = morePlaces(), plan = json('places-words.json').words;
  const words = { ...Object.fromEntries(more.filter((p) => p.name).map((p) => [p.id, { name: p.name }])), ...plan };
  const nameOf = (all) => Object.fromEntries(Object.entries(all).map(([k, x]) => [k, x.name]));
  const names = { items: nameOf(ITEMS), realms: REALMS.map((r) => r.name), daos: nameOf(DAOS), arts: nameOf(TECHNIQUES), sects: Object.fromEntries(SECTS.map((x) => [x.id, x.name])), ranks: SECT_RANKS.map((r) => r.name), lands: Object.fromEntries(REGIONS.map((r) => [r.id, r.name])) };
  const layer = await list.loadMore(), second = layer.flatMap((m) => m.more);
  const broken = [...drafts, ...layer].flatMap((d) => d.broken);
  /** Any definition of the second layer by its list and id, of a place or of a house; `lent` is a thing somebody lends. */
  const known = Object.fromEntries(DEF_LISTS.map((k) => [k, new Map([...second.flatMap((m) => m[k] ?? []), ...ROOM_DEFS[k]].map((d) => [d.id, d]))]));
  known.lent = new Map([...known.lenders.values()].flatMap((l) => l.things.map((x) => [x.id, x])));
  const layerTasks = second.flatMap((m) => m.tasks ?? []), allTasks = new Map([...drafts.flatMap((d) => d.tasks), ...layerTasks].map((t) => [t.id, t]));
  Object.assign(names, {
    find: (k, id) => known[k].get(id), skills: nameOf(SKILLS), pieces: Object.fromEntries(PIECES.map((p) => [p.id, p.name])), events: Object.fromEntries(LIVING.events.map((e) => [e.id, e.name])), places: (id) => words[id]?.name ?? id,
    ask: (a) => ('realm' in a ? `from ${names.realms[a.realm]}` : 'sense' in a ? 'with a keen enough spiritual sense' : 'sectRank' in a ? `from ${names.ranks[a.sectRank] ?? a.sectRank} in your sect` : 'sect' in a ? `if you are of the ${names.sects[a.sect] ?? a.sect}` : 'has' in a ? `with ${names.items[a.has] ?? a.has} in your ring` : moreAsk(a, names.find, { ...names, tasks: (id) => allTasks.get(id) }, () => 'the keeper')) || 'later',
    gain: (g) => [g.insight ? `a little insight into the ${names.daos[g.insight] ?? g.insight}` : '', g.body ? 'a body lesson' : '', g.item ? `${names.items[g.item] ?? g.item}, to keep` : '', g.skill ? `a lesson in ${(names.skills[g.skill] ?? g.skill).toLowerCase()}` : '', g.recipe ? 'a recipe' : '', g.art ? `the art ${names.arts[g.art] ?? g.art}` : '', g.karma ? 'karma' : '', g.topic ? `you know “${known.topics.get(g.topic)?.name ?? g.topic}” from then on` : ''].filter(Boolean),
  });
  if (broken.length) { console.error(broken.join('\n')); process.exit(1); }
  const tasks = drafts.flatMap((d) => d.tasks), spots = drafts.flatMap((d) => d.spots.map((s) => ({ s, kind: d.land === 'towns' ? 2 : d.land === 'sects' ? 1 : 0 })));
  const byId = new Map(spots.map(({ s }) => [s.id, s]));
  const nameAt = (place, what) => { const s = byId.get(place); const added = second.filter((m) => m.id === place).flatMap((m) => [...(m.newPeople ?? []), ...(m.newThings ?? [])]); return [...(s?.people ?? []), ...(s?.things ?? []), ...added].find((x) => x.id === what)?.name; };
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
  // The second layer of a place has a page and a yes of its own, right after the first: what was read stays as it was read.
  for (const m of second) {
    const s = byId.get(m.id), whole = withMore(s, m), home = places.find((p) => p.id === m.id);
    const extra = (x, y, kind) => ({ ...x, ...(kind === 'p' ? { who: 'You have met them on the page before this.', lines: y.lines ?? [], asks: y.asks, hours: undefined, comes: undefined } : { use: 'As before', text: y.text ?? [], hidden: undefined, seat: y.seat }), offers: y.offers, serves: y.serves, goods: y.goods, works: y.works });
    const pseudo = {
      id: m.id, whole, defs: m,
      people: [...Object.entries(m.people ?? {}).map(([id, y]) => extra(s.people.find((x) => x.id === id), y, 'p')), ...(m.newPeople ?? [])],
      things: [...Object.entries(m.things ?? {}).map(([id, y]) => extra(s.things.find((x) => x.id === id), y, 't')), ...(m.newThings ?? [])],
    };
    const page = landPage({ title: '', spots: [pseudo], tasks: [...tasks, ...layerTasks].filter((t) => !t.id.startsWith(`${m.id}.`) || m.tasks?.includes(t)), places: [], words, names });
    let md = page.slice(page.indexOf('\n## ') + 1);
    md = plain(md.slice(md.indexOf('\n') + 1, md.lastIndexOf('\nOwner: [ ]')).trim());
    places.splice(places.indexOf(home) + 1, 0, { id: `more:${m.id}`, land: home.land, kind: home.kind, name: `${home.name}: what is new`, why: '', does: (m.tasks ?? []).length, n: md.split(/\s+/).length, mark: createHash('sha1').update(md).digest('hex').slice(0, 6), yes: list.APPROVED_MORE.includes(m.id), html: html(md) });
  }
  // The days, the hearsay of each land and the kinds of house, cut out of their own reading pages at each line for a yes.
  const cut = (page, from) => page.slice(page.indexOf(from)).split(/^Owner: \[ \] yes.*$/m);
  const add = (id, land, kind, name, md, yes) => { const text = plain(md.trim()); places.push({ id, land, kind, name, why: '', does: 0, n: text.split(/\s+/).length, mark: createHash('sha1').update(text).digest('hex').slice(0, 6), yes, html: html(text) }); };
  for (const region of ORDER) {
    const one = (all, of) => all.filter((x) => x[of].startsWith(`${region}:`));
    const events = one(LIVING.events, 'place'), rumours = one(LIVING.rumours, 'of');
    const parts = cut(livingPage({ events, rumours, tellers: [], regions: REGIONS.filter((r) => r.id === region), spots: drafts.flatMap((d) => d.spots), words, names, onWords }), '\n### ');
    if (parts.length !== events.length + (rumours.length ? 1 : 0) + 1) { console.error(`${region}: ${parts.length - 1} parts for ${events.length} days`); process.exit(1); }
    parts.slice(0, -1).forEach((part, i) => {
      const [head, ...rest] = part.trim().split('\n'), e = events[i];
      add(e ? `day:${e.id}` : `said:${region}`, region, 3, head.replace(/^### /, ''), rest.join('\n'), e ? list.APPROVED_EVENTS.includes(e.id) : list.APPROVED_RUMOURS.includes(region));
    });
  }
  const rooms = cut(roomsPage(ROOM_KINDS, names, (k) => list.defsFor([k])), '\n## ');
  ROOM_KINDS.forEach((k, i) => add(`house:${k.id}`, 'houses', 4, k.name, rooms[i].trim().split('\n').slice(1).join('\n'), list.APPROVED_ROOMS.includes(k.id)));
  ORDER.push('houses');
  const left = places.filter((p) => !ORDER.includes(p.land)).map((p) => p.id);
  if (left.length) { console.error(`no land for ${left.join(', ')}`); process.exit(1); }
  const raw = places.filter((p) => /\b[a-z][A-Za-z]+:[a-z]\w*\.\w+/.test(p.html)).map((p) => p.id);
  const lands = ORDER.map((id) => ({ id, name: REGIONS.find((r) => r.id === id)?.name ?? (id === 'houses' ? 'Ordinary houses, in every land' : id) }));
  const base = (p) => p.id.replace(/^more:/, ''), said = new Set(places.filter((p) => p.yes).map((p) => p.id));
  places.sort((a, b) => ORDER.indexOf(a.land) - ORDER.indexOf(b.land) || a.kind - b.kind || Number(said.has(base(b))) - Number(said.has(base(a))));
  const first = FIRST.filter((id) => places.some((p) => p.id === id && !p.yes));
  if (FIRST.some((id) => !places.some((p) => p.id === id))) { console.error('a place of the short list is not there'); process.exit(1); }
  if (first.length) lands.unshift({ id: 'first', name: 'Read these first', ids: first });
  const data = JSON.stringify({ lands, places }).replace(/</g, '\\u003c');
  const file = readFileSync(join(ROOT, 'scripts/places-reader.html'), 'utf8').replace('/*DATA*/', () => data);
  mkdirSync(dirname(join(ROOT, OUT)), { recursive: true });
  writeFileSync(join(ROOT, OUT), file);
  console.log(`${OUT}: ${places.filter((p) => p.kind < 3).length} places with ${places.reduce((n, p) => n + p.does, 0)} things to do, ${LIVING.events.length} days, ${places.filter((p) => p.id.startsWith('said:')).length} pages of hearsay, ${ROOM_KINDS.length} kinds of house, ${places.reduce((n, p) => n + p.n, 0)} words, ${places.filter((p) => p.yes).length} approved${raw.length ? `; ids left in the words of ${raw.join(', ')}` : ''}`);
  process.exit(0);
}
