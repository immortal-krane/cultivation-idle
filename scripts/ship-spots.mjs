#!/usr/bin/env node
// Writes src/steam/spots/shipped.ts: the new places the owner has said yes to (APPROVED in src/steam/spots/list.ts), with what is
// done there and the tunes they answer. It is all the game's engine knows of them. And src/steam/rooms/shipped.ts, the kinds of
// ordinary building they have said yes to (APPROVED_ROOMS there), and src/steam/living/shipped.ts, the days and the hearsay
// (APPROVED_EVENTS and APPROVED_RUMOURS there). Then run
// `npm test -- src/steam/spots/gate.test.ts`.
//
//   node scripts/ship-spots.mjs            write it, and say what is held back, for whom, and which yes would free most of it
//   node scripts/ship-spots.mjs --check    say only what would be written
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/steam/spots/shipped.ts';
const ROOMS_OUT = 'src/steam/rooms/shipped.ts';
const LIVING_OUT = 'src/steam/living/shipped.ts';
const DEFS_OUT = 'src/steam/works/shipped.ts';

/** Everything the writers have left, read as the game's own build reads it. */
export async function readDrafts(files = ['src/steam/spots/list.ts']) {
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const all = await Promise.all(files.map((f) => vite.ssrLoadModule(`/${f}`)));
    const drafts = await all[0].loadDrafts();
    await all[0].loadMore?.(); // while the server still reads
    return [drafts, ...all];
  } finally { await vite.close(); }
}

/**
 * What ships, a line for each thing, to be read by the engine as it starts. As a literal it is seven megabytes that the type checker cannot get
 * through (TS2590); the drafts it is made from are checked in full.
 */
const lines = (x) => (Array.isArray(x) ? (x.length ? `[\n${x.map((y) => JSON.stringify(y)).join(',\n')}\n]` : '[]') : `{\n${Object.entries(x).map(([k, v]) => `${JSON.stringify(k)}: ${lines(v)}`).join(',\n')}\n}`);
const data = (x) => `JSON.parse(String.raw\`${lines(x).replaceAll('`', '\\u0060').replaceAll('${', '\\u0024{')}\`)`;

export const text = ({ spots, tasks, tunes, flute }) => {
  const list = data;
  return `// The places whose words the owner has read, and what is done at them: this is all the game's engine knows of the new places.
// Written by \`node scripts/ship-spots.mjs\` from the drafts (lands/, tasks/lands/) and the list APPROVED in list.ts. Do not edit it.
import type { Task } from '../tasks/types';
import type { Tune } from '../tunes.types';
import type { Spot } from './types';

export const SHIPPED_SPOTS: Spot[] = ${list(spots)};
export const SHIPPED_TASKS: Task[] = ${list(tasks)};
export const SHIPPED_TUNES: Tune[] = ${list(tunes)};
/** The activity that leaves a flute of one's own, or empty while its place has not shipped. */
export const SHIPPED_FLUTE = '${flute}';
`;
};

export const defsText = (defs) => `// The definitions of the second layer whose words the owner has read: this is all the game's engine knows of them.
// Written by \`node scripts/ship-spots.mjs\` from the drafts and the lists in spots/list.ts. Do not edit it.
import type { Defs } from './types';

export const SHIPPED_DEFS: Defs = ${data(defs)};
`;

export const roomText = (rooms) => `// The kinds of building whose words the owner has read: this is all the game's engine knows of them.
// Written by \`node scripts/ship-spots.mjs\` from uses.ts and the list APPROVED_ROOMS in spots/list.ts. Do not edit it.
import type { RoomKind } from './types';

export const SHIPPED_ROOMS: RoomKind[] = ${data(rooms)};
`;

export const livingText = ({ events, rumours, tellers }) => `// The events and the hearsay whose words the owner has read: this is all the game's engine knows of them.
// Written by \`node scripts/ship-spots.mjs\` from living/drafts and the lists in spots/list.ts. Do not edit it.
import type { LivingEvent, Rumour } from './types';

export const SHIPPED_EVENTS: LivingEvent[] = ${data(events)};
export const SHIPPED_RUMOURS: Rumour[] = ${data(rumours)};
/** Who tells of other places, beside those who keep an inn, a kitchen, a ferry or a caravan. */
export const SHIPPED_TELLERS: string[] = ${JSON.stringify(tellers, null, 2)};
`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [drafts, list, living, close] = await readDrafts(['src/steam/spots/list.ts', 'src/steam/living/list.ts', 'src/steam/spots/close.ts']);
  const broken = drafts.flatMap((d) => d.broken);
  const layer = await list.loadMore();
  const all = { spots: drafts.flatMap((d) => d.spots), tasks: drafts.flatMap((d) => d.tasks), more: layer.flatMap((m) => m.more) };
  const unread = layer.filter((m) => m.broken.length).flatMap((m) => m.broken);
  if (unread.length && list.APPROVED_MORE.length) { console.error(unread.join('\n'), '\nnothing was written.'); process.exit(1); }
  // Whatever wants something that has no yes yet is held back, the piece alone (src/steam/spots/close.ts).
  const { ship } = close.settle(all);
  const missing = list.APPROVED.filter((id) => !ship.spots.some((x) => x.id === id));
  // A land its writer has not finished keeps no other land back, unless something of it is approved.
  const half = drafts.filter((d) => d.broken.length && d.spots.some((x) => list.APPROVED.includes(x.id))).length > 0;
  if (!missing.length && !half && broken.length) console.log(broken.map((x) => `note: ${x.split('\n')[0]}`).join('\n'));
  if (missing.length || half) {
    console.error([...broken, ...missing.map((id) => `${id} is approved, and no writer has written it`)].join('\n'), `\n${OUT} was not written.`);
    process.exit(1);
  }
  for (const x of close.waitsFor(all)) console.log(`note: ${x}`);
  for (const x of close.promises(all, ship)) console.log(`read: ${x.at} speaks of ${x.names} (${x.from}), which is not in the game: “${x.says}”`);
  const next = close.freesMost(all);
  if (next.length) console.log(`A yes that would let most of it through:\n${next.map((x) => `  ${x.frees} with ${x.yes}`).join('\n')}`);
  const { rooms, living: days } = ship;
  for (const x of living.livingWaits()) console.log(`note: ${x}`);
  if (!process.argv.includes('--check')) { writeFileSync(join(ROOT, OUT), text(ship)); writeFileSync(join(ROOT, ROOMS_OUT), roomText(rooms)); writeFileSync(join(ROOT, LIVING_OUT), livingText(days)); writeFileSync(join(ROOT, DEFS_OUT), defsText(ship.defs)); }
  console.log(`${process.argv.includes('--check') ? 'would ship' : `${OUT}:`} ${ship.spots.length} of ${all.spots.length} places, ${ship.tasks.length} activities, ${ship.tunes.length} tunes, ${rooms.length} kinds of building, ${days.events.length} days, hearsay of ${days.rumours.length} places`);
  process.exit(0);
}
