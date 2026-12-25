// What the owner has not read is not in the game: not one file of the drafts can be reached from the engine the Steam client runs
// or from the website, and what does ship is word for word what they said yes to.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLUTE, TUNES } from '../tunes';
import { YARD, YARD_ID, YARD_TASKS } from './invented';
import { SHIPPED_EVENTS, SHIPPED_RUMOURS, SHIPPED_TELLERS } from '../living/shipped';
import { SHIPPED_ROOMS } from '../rooms/shipped';
import { ROOM_KINDS } from '../rooms/uses';
import { SHIPPED_DEFS } from '../works/shipped';
import { settle, waitsFor } from './close';
import { APPROVED, APPROVED_MORE, APPROVED_ROOMS, approvedOf, approvedRooms, loadDrafts, loadMore } from './list';
import { SHIPPED_FLUTE, SHIPPED_SPOTS, SHIPPED_TASKS, SHIPPED_TUNES } from './shipped';

/** Every file a build from here takes in, by its imports. One that brings only types is left out, as the build leaves it out. */
function reach(entry: string): Map<string, string> {
  const seen = new Map<string, string>();
  const todo = [entry];
  while (todo.length) {
    const file = todo.pop()!;
    if (seen.has(file)) continue;
    const text = readFileSync(file, 'utf8');
    seen.set(file, text);
    if (!/\.tsx?$/.test(file)) continue;
    for (const m of text.matchAll(/(?:^|\n)\s*(?:import|export)\s+(?!type\s)(?:[^;'"]*?\sfrom\s*)?['"](\.[^'"]+)['"]|import\(\s*['"](\.[^'"]+)['"]/g)) {
      const at = join(dirname(file), (m[1] ?? m[2]).split('?')[0]).replaceAll('\\', '/');
      const found = [at, `${at}.ts`, `${at}.tsx`, `${at}/index.ts`, `${at}/index.tsx`].find((x) => existsSync(x) && /\.\w+$/.test(x));
      if (found && /\.(tsx?|json)$/.test(found)) todo.push(found);
    }
  }
  return seen;
}
const DRAFT = /^src\/steam\/(rooms\/(more|drafts)|checks\/|spots\/(lands\/|more\/|list|close|faults|invented)|works\/(faults|merge)|tasks\/(lands\/|drafts|playing)|rooms\/uses|living\/(drafts\/|list)|tunes\.ts$)/;

describe('what the owner has not read is not in the game', () => {
  it('a draft would be found, however far down it is imported', () => {
    expect([...reach('src/steam/spots/gate.test.ts').keys()].filter((x) => DRAFT.test(x))).toEqual(expect.arrayContaining(['src/steam/spots/list.ts', 'src/steam/tasks/drafts.ts', 'src/steam/tunes.ts', 'src/steam/rooms/uses.ts']));
  });

  it.each(['src/steam/engine.ts', 'src/main.tsx'])('%s reaches no draft', (entry) => {
    const files = reach(entry);
    expect(files.size).toBeGreaterThan(100);
    if (entry.includes('steam')) for (const x of ['src/steam/spots/shipped.ts', 'src/steam/doorSpot.ts', 'src/steam/doorRoom.ts', 'src/steam/rooms/shipped.ts', 'src/steam/doorTune.ts', 'src/steam/tasks/list.ts']) expect([...files.keys()]).toContain(x);
    expect([...files.keys()].filter((x) => DRAFT.test(x))).toEqual([]);
    // A list of files by pattern would bring them in with no import to see.
    for (const [file, text] of files) for (const m of text.matchAll(/import\.meta\.glob\([^)]*\)/g)) expect(m[0], file).not.toMatch(/lands|steam/);
  });

  it('what ships is what they said yes to. A word changed since then wants a new yes, and then `node scripts/ship-spots.mjs`', async () => {
    const drafts = await loadDrafts();
    const more = (await loadMore()).flatMap((m) => m.more);
    const all = { spots: drafts.flatMap((d) => d.spots), tasks: drafts.flatMap((d) => d.tasks), more };
    const { ship } = settle(all);
    expect(SHIPPED_DEFS).toEqual(JSON.parse(JSON.stringify(ship.defs)));
    expect(APPROVED_MORE.filter((id) => !APPROVED.includes(id) || !more.some((m) => m.id === id))).toEqual([]);
    expect({ spots: SHIPPED_SPOTS, tasks: SHIPPED_TASKS, tunes: SHIPPED_TUNES, flute: SHIPPED_FLUTE }).toEqual(JSON.parse(JSON.stringify({ spots: ship.spots, tasks: ship.tasks, tunes: ship.tunes, flute: ship.flute })));
    expect(SHIPPED_SPOTS.map((x) => x.id).sort()).toEqual([...new Set(APPROVED)].sort());
    expect(SHIPPED_ROOMS).toEqual(JSON.parse(JSON.stringify(ship.rooms)));
    expect(SHIPPED_ROOMS.map((x) => x.id).sort()).toEqual([...new Set(APPROVED_ROOMS)].sort());
    expect({ events: SHIPPED_EVENTS, rumours: SHIPPED_RUMOURS, tellers: SHIPPED_TELLERS }).toEqual(JSON.parse(JSON.stringify(ship.living)));
    expect(approvedRooms(ROOM_KINDS, ['inn']).map((x) => x.id)).toEqual(['inn']);
  });

  it('one line lets in a place, all that is done there and the tune it answers, and nothing else', () => {
    const other: typeof YARD = { id: 'redDust:inventedWell', people: [], things: [{ id: 'well', name: 'The well', use: 'Look down', text: [{ says: ['It is deep.'] }], offers: ['redDust:inventedWell.rope'] }] };
    const all = { spots: [YARD, other], tasks: [...YARD_TASKS, { ...YARD_TASKS[0], id: `${other.id}.rope`, when: { done: [YARD_TASKS[1].id] } }] };
    expect(approvedOf(all, [])).toEqual({ spots: [], tasks: [], tunes: [], flute: '' });
    expect(approvedOf(all, [YARD_ID])).toEqual({ spots: [YARD], tasks: YARD_TASKS, tunes: [], flute: '' });
    const yes = (...places: string[]) => ({ places, second: [], rooms: [], events: [], hearsay: [] });
    expect(waitsFor(all, yes(YARD_ID, other.id)).filter((x) => x.includes(`${other.id}.rope`))).toEqual([]);
    expect(waitsFor(all, yes(other.id)).find((x) => x.startsWith(`task ${other.id}.rope`))).toBe(`task ${other.id}.rope is held back. It waits for the deed ${YARD_TASKS[1].id}, which would come with a yes to ${YARD_ID}`);
    const canes = approvedOf(all, [TUNES[0].place]);
    expect([canes.tunes, canes.flute]).toEqual([[TUNES[0]], FLUTE]);
  });
});
