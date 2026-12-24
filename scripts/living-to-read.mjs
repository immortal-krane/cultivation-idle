#!/usr/bin/env node
// Writes docs/world-plan/read/livingWorld.md for the owner to read: the days on which something is on at a new place, and what
// people tell of the others (src/steam/living/drafts), with a line for a yes or changes at each day and at each land's hearsay.
//
//   node scripts/living-to-read.mjs
//
// It never writes over an answer, as spots-to-read.mjs does not.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { answered, landPage } from './spots-to-read.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = 'docs/world-plan/read/livingWorld.md';
const clock = (h) => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const YES = 'Owner: [ ] yes  [ ] changes:';

/** `spots`: every place as it is written, for the names of those who are always there. `onWords`: living/run.ts. */
export function livingPage({ events, rumours, tellers, regions, spots, words, names, onWords }) {
  const placeName = (id) => words[id]?.name ?? spots.find((x) => x.id === id)?.name ?? id;
  const personName = (place, id) => spots.find((x) => x.id === place)?.people.find((p) => p.id === id)?.name ?? id;
  const out = [
    '# The living world: to read', '',
    `${events.length} days on which something is on at a new place, and one sentence about each of ${rumours.length} places that people tell on the road. These are drafts: none of it is in the game, and nothing goes in until you say yes.`, '',
    'A day comes round again for ever, so nobody misses anything for good. A day in the walk lasts 24 minutes, and a season 15 of those days. The nine festivals are the game’s own, by the date on the wall.', '',
    'The sentences are told by innkeepers, cooks, ferrymen, travelling merchants, over the tea in a town, and by the people named at the end. Each tells one a day: first about a place you have not been to and are strong enough for. It is on your map from then on, as hearsay. Where nobody has a name for the place, the map only says what they call it, in a wide circle.', '',
    'Write an x in `yes`, or what you want different after `changes:`. What is left blank stays out, and a day or a sentence only goes in once its place has a yes of its own. If you like all of it, tick only the line below.', '',
    'All of them: [ ] yes  [ ] changes:', '',
  ];
  for (const land of regions) {
    const days = events.filter((e) => e.place.startsWith(`${land.id}:`)), said = rumours.filter((r) => r.of.startsWith(`${land.id}:`));
    if (!days.length && !said.length) continue;
    out.push(`## ${land.name}`, '');
    for (const e of days) {
      out.push(`### ${e.name}, at ${placeName(e.place)}`, '', `*${onWords(e.on).replace(/^./, (c) => c.toUpperCase())}.*`, '');
      if (e.says?.length) out.push('Those who are always there say on that day:', '', ...e.says.map((l) => `- **${personName(e.place, l.who)}**${l.hours ? ` *(${clock(l.hours[0])} to ${clock(l.hours[1])})*` : ''}: ${l.says}`), '');
      // People, things and what is done are written out as on a land's own page.
      const page = landPage({ title: '', spots: [{ id: e.place, people: e.people ?? [], things: e.things ?? [] }], tasks: e.tasks ?? [], places: [], words, names });
      const body = page.slice(page.indexOf('\n## ')).split('\n').slice(2).join('\n').split('Owner: [ ]')[0].replace(/^[^#]*?(?=### |$)/, '').replace(/^### /gm, '#### ').trim();
      if (body) out.push(body, '');
      out.push(YES, '');
    }
    if (said.length) {
      out.push(`### What is said about ${land.name}`, '');
      for (const r of said) out.push(`- **${placeName(r.of)}**${r.as ? ` *(on the map only as “${r.as}”)*` : ''}: ${r.says}`);
      out.push('', YES, '');
    }
  }
  out.push('## Who else tells', '', ...tellers.map((t) => { const cut = t.lastIndexOf('.'); return `- ${personName(t.slice(0, cut), t.slice(cut + 1))}, at ${placeName(t.slice(0, cut))}`; }), '');
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { readDrafts } = await import('./ship-spots.mjs');
  const { morePlaces } = await import('./check-world.mjs');
  const [drafts, , { LIVING }, { onWords }, { ITEMS }, { REALMS }, { DAOS }, { TECHNIQUES }, { REGIONS }, { SECTS, SECT_RANKS }] = await readDrafts(['src/steam/spots/list.ts', 'src/steam/living/list.ts', 'src/steam/living/run.ts', 'src/data/items.ts', 'src/data/realms.ts', 'src/data/daos.ts', 'src/data/combat.ts', 'src/data/combat.ts', 'src/data/sects.ts']);
  const words = { ...Object.fromEntries(morePlaces().filter((p) => p.name).map((p) => [p.id, { name: p.name }])), ...JSON.parse(readFileSync(join(ROOT, 'shared/world/places-words.json'), 'utf8')).words };
  const nameOf = (all) => Object.fromEntries(Object.entries(all).map(([k, x]) => [k, x.name]));
  const names = { items: nameOf(ITEMS), realms: REALMS.map((r) => r.name), daos: nameOf(DAOS), arts: nameOf(TECHNIQUES), sects: Object.fromEntries(SECTS.map((x) => [x.id, x.name])), ranks: SECT_RANKS.map((r) => r.name) };
  if (existsSync(join(ROOT, FILE)) && answered(readFileSync(join(ROOT, FILE), 'utf8'))) { console.error(`${FILE} has answers in it, and was left as it is.`); process.exit(1); }
  const page = livingPage({ ...LIVING, regions: REGIONS, spots: drafts.flatMap((d) => d.spots), words, names, onWords });
  writeFileSync(join(ROOT, FILE), page);
  console.log(`${FILE}: ${LIVING.events.length} days, ${LIVING.rumours.length} places told of, ${page.split(/\s+/).length} words`);
  process.exit(0);
}
