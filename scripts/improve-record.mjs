#!/usr/bin/env node
// Writes docs/world-plan/improve/CHECKLIST.md and checklist.json: the owner's 472 entries of 24 December 2026, one row each, with what
// was there, what was asked, what has been done and what is left. The rows come from record/*.json (HOW.md, "The record"), and what
// can be counted is counted from the files themselves, so that no row says more than is there.
//
//   node scripts/improve-record.mjs           writes both, and says what is still open
//   node scripts/improve-record.mjs --check   fails when an entry has no row, or a row names a place that is none
//
// The three last columns before the approval (Unity, seen, packed build) come from seen.json beside the records, and from nowhere else:
// whoever has seen it in the editor or in the packed game writes it there, with the day.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { morePlaces } from './check-world.mjs';
import { readDrafts } from './ship-spots.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), DIR = 'docs/world-plan/improve';
const json = (f) => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
const asked = json(`${DIR}/asked.json`), seen = existsSync(join(ROOT, DIR, 'seen.json')) ? json(`${DIR}/seen.json`) : {};
const rows = readdirSync(join(ROOT, DIR, 'record')).filter((f) => f.endsWith('.json')).flatMap((f) => json(`${DIR}/record/${f}`).map((r) => ({ ...r, file: f })));
const [drafts, list, { ROOM_KINDS }, { LIVING }] = await readDrafts(['src/steam/spots/list.ts', 'src/steam/rooms/uses.ts', 'src/steam/living/list.ts']);
const layer = await list.loadMore();
const spots = new Map(drafts.flatMap((d) => d.spots).map((x) => [x.id, x])), tasks = drafts.flatMap((d) => d.tasks), more = new Map(layer.flatMap((m) => m.more).map((m) => [m.id, m]));
const places = new Set([...json('shared/world/places.json').places, ...morePlaces()].map((p) => p.id));
const houses = new Map(ROOM_KINDS.map((k) => [k.id, k]));

const laid = {};
for (const f of readdirSync(join(ROOT, 'shared/world/spots')).filter((x) => x.endsWith('.json'))) for (const [key, x] of Object.entries(json(`shared/world/spots/${f}`).places ?? {})) laid[`${f.slice(0, -5)}:${key}`] = x;

const faults = [], out = [];
const both = (row, more) => ({ ...row, ...Object.fromEntries(['did', 'how', 'needsModel', 'layout', 'left'].map((k) => [k, [...new Set([row, ...more].flatMap((x) => x[k] ?? []))]])) });
const LISTS = ['tasks', 'ladders', 'makers', 'libraries', 'writings', 'topics', 'beasts', 'grounds', 'eyes', 'lenders', 'contests', 'rides', 'inns', 'pools', 'supplies', 'roams', 'boards', 'newPeople', 'newThings', 'changed'];
const NAMED = { tasks: 'activities', ladders: 'ladders of opponents', makers: 'makers to order', libraries: 'libraries', writings: 'books', topics: 'things to know', beasts: 'kept animals', grounds: 'grounds to sit at', eyes: 'eyes to train', lenders: 'lenders', contests: 'contests', rides: 'rides', inns: 'inns', pools: 'baths', supplies: 'houses to supply', roams: 'moving places', boards: 'boards to play at', newPeople: 'new people', newThings: 'new things', changed: 'lasting changes' };
for (const e of asked) {
  // What was done to where a place lies (layout.json) is added to the row of its land.
  const ways = rows.filter((r) => r.n === e.n && r.file === 'layout.json'), all = rows.filter((r) => r.n === e.n && r.file !== 'layout.json'), living = all.find((r) => r.file === 'living.json');
  // A day or a page of hearsay is written from two sides: the calendar has the row, and what its land built for it is added to it.
  const mine = living ? [living] : all, r = living ? both(living, all.filter((x) => x !== living && x.decision === 'build')) : all[0] && ways.length ? both(all[0], ways) : all[0];
  if (mine.length > 1) faults.push(`${e.n} ${e.name}: ${mine.length} rows (${mine.map((x) => x.file).join(', ')})`);
  if (!r) faults.push(`${e.n} ${e.name}: no row yet`);
  const id = r?.id ?? '', spot = spots.get(id), add = more.get(id), house = houses.get(id.replace(/^house:/, '')), day = LIVING.events.find((x) => `day:${x.id}` === id), lay = laid[id], said = id.startsWith('said:');
  if (r && !spot && !house && !day && !said && !places.has(id)) faults.push(`${e.n} ${e.name}: "${id}" is no place, day or house`);
  const had = spot ? `${spot.people.length} people, ${spot.things.length} things, ${tasks.filter((t) => t.id.startsWith(`${id}.`)).length} activities` : house ? `${house.things.length} things` : day ? 'a day with its people' : said ? 'a page of hearsay' : '';
  const adds = add ? LISTS.filter((k) => add[k]?.length).map((k) => `${add[k].length} ${NAMED[k]}`).join(', ') : '';
  const yes = spot ? [list.APPROVED.includes(id) ? 'first words: yes' : 'first words: waiting', add ? (list.APPROVED_MORE.includes(id) ? 'new: yes' : 'new: waiting') : ''].filter(Boolean).join('; ') : (house ? list.APPROVED_ROOMS.includes(house.id) : day ? list.APPROVED_EVENTS.includes(day.id) : said && list.APPROVED_RUMOURS.includes(id.slice(5))) ? 'yes' : 'waiting';
  const see = seen[id] ?? {};
  out.push({
    n: e.n, land: e.land, entry: e.name, id, existing: had, improvements: e.asked, decision: r?.decision ?? '', did: r?.did ?? [], content: adds, code: r ? (r.how ?? []).join(', ') : '',
    models: r?.needsModel?.length ? `needs ${r.needsModel.map((x) => (typeof x === 'string' ? x : x.model ?? x.name ?? JSON.stringify(x))).join('; ')}` : r ? 'none missing' : '',
    layout: lay ? `${lay.status}${lay.reachBy ? `, reached by ${lay.reachBy.is ?? lay.reachBy}` : ''}${lay.flags?.length ? ` (${lay.flags.join('; ')})` : ''}` : r?.layout?.length ? r.layout.join('; ') : '',
    interactions: spot || house ? 'on its pages, outside Unity' : '', tests: r ? (add || house ? 'more.test / houses.test' : spot ? 'lands.test' : day || said ? 'living.test' : '') : '',
    unity: see.unity ?? 'not opened', visual: see.visual ?? 'not seen', packed: see.packed ?? 'not packed', approval: yes, left: r?.left ?? [],
  });
}
for (const r of rows) if (!asked.some((e) => e.n === r.n)) faults.push(`${r.file}: ${r.n} is no entry`);

if (process.argv.includes('--check')) {
  console.log(faults.length ? faults.join('\n') : 'all 472 entries have their row');
  process.exit(faults.length ? 1 : 0);
}
const cell = (x) => String(x ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');
const count = (f) => out.filter(f).length;
const md = [
  '# The 472 entries: what has been done, and what is left', '',
  'Written by `node scripts/improve-record.mjs` from `record/*.json` and the files themselves. Do not edit it. What was asked for each stands in `asked.json`.', '',
  '**None of this has been seen in Unity or in the packed game** unless its row says so with a day. "Done" here means written and checked outside Unity.', '',
  `- Entries with a row: ${count((x) => x.decision)} of ${out.length}`, `- Built on: ${count((x) => x.decision === 'build')}`, `- Was there already: ${count((x) => x.decision === 'there')}`, `- Later, with the reason: ${count((x) => x.decision === 'later')}`,
  `- With something left to do: ${count((x) => x.left.length)}`, `- Seen in Unity: ${count((x) => x.unity !== 'not opened')}`, `- Seen in the packed game: ${count((x) => x.packed !== 'not packed')}`, '',
];
for (const land of [...new Set(out.map((x) => x.land))]) {
  md.push(`## ${land.charAt(0)}${land.slice(1).toLowerCase()}`, '');
  for (const x of out.filter((y) => y.land === land)) {
    md.push(`### ${x.n}. ${x.entry}`, '', '| | |', '| --- | --- |');
    for (const [k, v] of [['Existing', x.existing], ['Improvements', x.did.join('. ')], ['Code', x.code], ['Content', x.content], ['Models', x.models], ['Layout', x.layout], ['Interactions', x.interactions], ['Tests', x.tests], ['Unity', x.unity], ['Visual check', x.visual], ['Packed build', x.packed], ['Approval', x.approval], ['Remaining work', x.left.join('. ') || (x.decision ? 'Unity, seeing it, the packed game' : 'everything')]]) md.push(`| ${k} | ${cell(v) || '-'} |`);
    md.push('');
  }
}
writeFileSync(join(ROOT, DIR, 'CHECKLIST.md'), md.join('\n'));
writeFileSync(join(ROOT, DIR, 'checklist.json'), `${JSON.stringify(out, null, 1)}\n`);
console.log(`${count((x) => x.decision)} of ${out.length} entries have a row; ${count((x) => x.decision === 'build')} built on, ${count((x) => x.decision === 'there')} there already, ${count((x) => x.decision === 'later')} later, ${count((x) => x.left.length)} with something left`);
const other = faults.filter((x) => !x.endsWith('no row yet'));
if (other.length) console.log(other.join('\n'));
process.exit(0);
