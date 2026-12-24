// Every land's places and what is done at them, as drafts. NOTHING OF THE GAME MAY IMPORT THIS FILE: the engine knows only
// shipped.ts, which `node scripts/ship-spots.mjs` writes from here with the approved places and nothing else.
//
// When the owner has said yes to a place (docs/world-plan/read/<land>.md):
//   1. add its id to APPROVED below, one line;
//   2. run `node scripts/ship-spots.mjs`;
//   3. run `npm test -- src/steam/spots/gate.test.ts`.
// A word changed after the yes makes gate.test.ts fail, and needs a new yes before step 2 is done again.
import { ROOM_KINDS } from '../rooms/uses';
import type { RoomKind } from '../rooms/types';
import { DRAFTS } from '../tasks/drafts';
import { usesOf } from '../tasks/keeps';
import type { Task } from '../tasks/types';
import { FLUTE, TUNES } from '../tunes';
import type { Tune } from '../tunes.types';
import type { Spot } from './types';

/** The places whose words the owner has read and said yes to. */
export const APPROVED: string[] = [
  'willowmere:tipsyHeron', // 24 December 2026, docs/world-plan/TIPSY-HERON-TO-READ.md
  'willowmere:gooseDroverAtNight', // 24 December 2026, docs/world-plan/GOOSE-DROVER-TO-READ.md
];

/**
 * The days whose words they have said yes to, by their ids (living/drafts/events.ts, read in docs/world-plan/read/livingWorld.md).
 * One goes into the game only with a yes to its place as well.
 */
export const APPROVED_EVENTS: string[] = [
];
/** The lands whose hearsay they have said yes to. What is said of a place goes into the game only with a yes to that place as well. */
export const APPROVED_RUMOURS: string[] = [
];

/** The kinds of building (rooms/uses.ts: "inn", "home" and the rest) whose words the owner has read and said yes to. */
export const APPROVED_ROOMS: string[] = [
];
export const approvedRooms = (all: RoomKind[] = ROOM_KINDS, approved: string[] = APPROVED_ROOMS): RoomKind[] => all.filter((k) => approved.includes(k.id));

/** One land as its writer left it. `broken`: why a file of it could not be read at all. */
export interface LandDraft { land: string; spots: Spot[]; tasks: Task[]; broken: string[] }

type Files = Record<string, () => Promise<unknown>>;
const SPOTS: Files = import.meta.glob(['./lands/*.ts', '!./lands/*.test.ts']);
const TASKS: Files = import.meta.glob(['../tasks/lands/*.ts', '!../tasks/lands/*.test.ts']);
const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1, -'.ts'.length);
/** RED_DUST_SPOTS for redDust. */
const listName = (land: string, what: string): string => `${land.replace(/([A-Z])/g, '_$1').toUpperCase()}_${what}`;

/**
 * Every land that has a file. One that cannot be read keeps nobody else from being read. The activities of the two first lands
 * were written before their places (tasks/drafts.ts), and count as those lands' own.
 */
export async function loadDrafts(): Promise<LandDraft[]> {
  const lands = new Map<string, LandDraft>();
  const of = (land: string): LandDraft => {
    if (!lands.has(land)) lands.set(land, { land, spots: [], tasks: [], broken: [] });
    return lands.get(land)!;
  };
  const read = async (files: Files, what: 'SPOTS' | 'TASKS', keep: (d: LandDraft, all: never[]) => void) => {
    for (const [path, load] of Object.entries(files)) {
      const land = nameOf(path);
      const d = of(land);
      try {
        const all = ((await load()) as Record<string, unknown>)[listName(land, what)];
        if (Array.isArray(all)) keep(d, all as never[]);
        else d.broken.push(`${path.replace(/^\.\.?\//, '')} has no list called ${listName(land, what)}`);
      } catch (e) {
        d.broken.push(`${path.replace(/^\.\.?\//, '')} cannot be read: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  };
  await read(SPOTS, 'SPOTS', (d, all) => { d.spots = all; });
  await read(TASKS, 'TASKS', (d, all) => { d.tasks = all; });
  for (const d of lands.values()) {
    const own = new Set(d.tasks.map((t) => t.id));
    d.tasks = [...d.tasks, ...DRAFTS.filter((t) => t.land === d.land && !own.has(t.id))];
  }
  return [...lands.values()].sort((a, b) => a.land.localeCompare(b.land));
}

/** The place a task belongs to, from its id: "redDust:someWell.rope" is done at "redDust:someWell". */
export const placeOf = (task: string): string => task.slice(0, task.lastIndexOf('.'));

export interface Shipped { spots: Spot[]; tasks: Task[]; tunes: Tune[]; flute: string }
/** What may ship of these: approved places, what is done there, and the tunes they answer. */
export const approvedOf = (all: { spots: Spot[]; tasks: Task[]; tunes?: Tune[] }, approved: string[] = APPROVED): Shipped => ({
  spots: all.spots.filter((x) => approved.includes(x.id)),
  tasks: all.tasks.filter((t) => approved.includes(placeOf(t.id))),
  tunes: (all.tunes ?? TUNES).filter((t) => approved.includes(t.place)),
  flute: approved.includes(placeOf(FLUTE)) ? FLUTE : '',
});
/** What approved places ask for that has no yes yet: until it has, nobody can do it, and what waits for it stays shut. */
export function waitsFor(all: { spots: Spot[]; tasks: Task[] }, approved: string[] = APPROVED): string[] {
  const ship = approvedOf(all, approved);
  const here = new Set(ship.tasks.map((t) => t.id));
  const later = new Set(all.tasks.map((t) => t.id).filter((id) => !here.has(id)));
  const out: string[] = [];
  for (const x of [...ship.spots, ...ship.tasks, ...ship.tunes]) {
    for (const id of new Set([...JSON.stringify(x).matchAll(/"([A-Za-z]+:[\w.]+)"/g)].map((m) => m[1]))) if (later.has(id)) out.push(`${x.id} asks for ${id}, whose place has no yes yet`);
  }
  const homes = new Set(ship.spots.map((x) => x.id));
  // A keepsake is shown, used or points somewhere (tasks/keeps.ts).
  for (const t of ship.tasks) for (const [, u] of usesOf(t)) {
    const where = u.is === 'show' ? placeOf(u.to) : u.is === 'opens' ? placeOf(u.at) : u.is === 'map' ? u.place : '';
    if (where && !homes.has(where)) out.push(`${t.id} leaves something for ${where}, whose place has no yes yet`);
  }
  return out;
}
