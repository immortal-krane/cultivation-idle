// Whether the save has room for all of it: every name that somebody would leave behind who did everything there is to do, in every
// town. A full list takes nothing more, and then a task cannot be finished and an eye is shut for good.
import { describe, expect, it } from 'vitest';
import TOWNS from '../../../shared/world/town-spots.json';
import { CRAFTS, PIECES } from '../../data/steamCrafts';
import type { Gain } from '../../engine/systems/knownGain';
import { KNOWN_MOST, PEOPLE_MOST } from '../../engine/systems/known';
import { INSIGHT_EVERY } from '../../engine/systems/world/ground';
import { isKey, newWorld, repairWorld, WORLD_MOST } from '../../engine/systems/world/state';
import { LIVING } from '../living/list';
import { mapId, saidId } from '../living/run';
import { usesOf } from '../tasks/keeps';
import { choiceName } from '../tasks/run';
import type { MoreWork } from '../works/types';
import { defs, LANDS, rooms, spots, tasks } from './world';

/** What known.ts takes for a name. */
const NAME = /^[A-Za-z][\w:.-]{0,59}$/;
const kept = (g: Gain | undefined): boolean => !!(g && (g.insight || g.item || g.karma));

const steps = new Set<string>(['karma.given']);
for (const t of tasks) {
  steps.add(t.id);
  if (usesOf(t).some(([, u]) => u.is === 'show' || u.is === 'opens')) steps.add(`${t.id}.used`);
  if ([t.gives, ...Object.values(t.givesBy ?? {})].some(kept)) steps.add(`${t.id}.given`);
  t.course?.tiers.forEach((x, i) => { if (kept(x.gives)) steps.add(`${t.id}.t${i + 1}.given`); });
}
for (const d of defs.eyes) (d.gives ?? []).forEach((g, i) => { if (g) steps.add(`${d.id}.gave${i + 1}`); if (kept(g)) steps.add(`${d.id}.r${i + 1}.given`); });
for (const d of defs.beasts) if (d.gives?.length) { steps.add(`${d.id}.gave`); for (const x of d.gives) if (kept(x.gain)) steps.add(`${d.id}.g${x.of}.given`); }
for (const d of defs.ladders) { steps.add(`${d.id}.gave`); d.rungs.forEach((r, i) => { if (kept(r.gives)) steps.add(`${d.id}.g${i + 1}.given`); }); }
for (const d of defs.contests) if (d.gives) { steps.add(`${d.id}.gave`); if (kept(d.gives)) steps.add(`${d.id}.won.given`); }
for (const d of defs.grounds) for (let n = INSIGHT_EVERY; n <= d.depths.length; n += INSIGHT_EVERY) steps.add(`${d.id}.d${n}.given`);
for (const d of defs.writings) if (kept(d.study?.gives)) steps.add(`${d.id}.book.given`);
for (const x of spots) steps.add(mapId(x.id));
for (const r of LIVING.rumours) steps.add(saidId(r));
for (const c of Object.keys(CRAFTS)) steps.add(`craft.${c}`);
for (const p of PIECES) { steps.add(`made.${p.id}`); if (p.taught) steps.add(`recipe.${p.id}`); }

const read = new Set<string>([...spots.flatMap((s) => s.things.map((x) => `${s.id}.${x.id}`)), ...defs.writings.map((w) => `${w.id}.end`)]);
const chose = new Set<string>(tasks.flatMap((t) => t.parts.flatMap((p, i) => (p.is === 'choose' ? [choiceName(t, i)] : []))));
const people = new Set<string>([
  ...spots.flatMap((s) => [`${s.id}.today`, ...s.people.flatMap((p) => [`${s.id}.${p.id}`, `${s.id}.${p.id}.told`])]),
  ...tasks.flatMap((t) => [t.id, ...(t.pay ? [`${t.id}.paid`] : []), ...t.parts.flatMap((p, i) => (p.is === 'guess' ? [`${t.id}.tries`, ...p.among.map((_, n) => `${t.id}.tries${i}.${n}`)] : []))]),
]);

/** The lists of the second layer: a definition of a place writes one name, one of a kind of house one in every town for each kind that has it. */
const TABLES = { rungs: ['spar', 'ladders'], eyes: ['judge', 'eyes'], grounds: ['dwell', 'grounds'], contests: ['contest', 'contests'], supply: ['supply', 'supplies'], beasts: ['care', 'beasts'] } as const;
const idOf = (w: MoreWork): string => ('ladder' in w ? w.ladder : 'eye' in w ? w.eye : 'ground' in w ? w.ground : 'contest' in w ? w.contest : 'beast' in w ? w.beast : 'house' in w ? w.house : '');
function rows(is: string, list: 'ladders' | 'eyes' | 'grounds' | 'contests' | 'supplies' | 'beasts'): { places: string[]; houses: string[] } {
  const places = (defs[list] as { id: string; place: string }[]).filter((d) => d.place).map((d) => d.id), houses = new Set<string>();
  for (const k of rooms) for (const x of k.things) for (const a of x.does ?? []) if (a.is === 'use' && a.work.is === is) {
    for (const t of TOWNS.places) if ((!a.lands || a.lands.includes(t.land as never)) && (!x.lands || x.lands.includes(t.land as never))) houses.add(`${t.land}:room.${t.site}.${k.id}.${idOf(a.work)}`);
  }
  return { places, houses: [...houses] };
}

describe('the save has room for everything that is in the world', () => {
  it('for every step, book, answer and face', () => {
    expect(tasks.length).toBeGreaterThan(1200);
    const all = { steps: steps.size, read: read.size, chose: chose.size };
    for (const [what, n] of Object.entries(all)) expect(n, `${what}: known.ts keeps ${KNOWN_MOST}`).toBeLessThan(KNOWN_MOST);
    expect(people.size, `people: known.ts keeps ${PEOPLE_MOST}`).toBeLessThan(PEOPLE_MOST);
  });
  it('and is still small enough for the save service, which takes two megabytes for the whole save', () => {
    const w = newWorld(), all = (table: keyof typeof TABLES): string[] => { const [is, list] = TABLES[table], { places, houses } = rows(is, list); return [...places, ...houses]; };
    const table = <T>(keys: string[], one: T): Record<string, T> => Object.fromEntries(keys.map((k) => [k, one]));
    // The day stands only with the eyes of the last day (eye.ts): as many as there are in the land that has the most, all in one day.
    const eyes = all('eyes'), of = (land: string) => eyes.filter((k) => k.startsWith(`${land}:`)), most = LANDS.map(of).sort((a, b) => b.length - a.length)[0];
    w.eyes = { ...table(eyes, { right: 40, seen: 120 }), ...table(most, { right: 40, seen: 120, day: 98765, today: 3 }) };
    w.supply = table(all('supply'), { times: 120, week: 14109 });
    w.rungs = table(all('rungs'), { rung: 7, won: 120, lost: 120, day: 98765, today: 5 });
    w.grounds = table(all('grounds'), { depth: 5, since: 0 });
    w.contests = table(all('contests').flatMap((k) => [k, `${k}.now`]), { day: 98765, times: 120, won: 12, best: 1 });
    w.bonds = table([...all('beasts'), ...spots.flatMap((s) => s.people.map((p) => `${s.id}.${p.id}`))], { p: 25, day: 98765, today: 7 });
    w.courses = table(tasks.filter((t) => t.course).map((t) => t.id), { best: 12.3, runs: 120, tier: 4 });
    const books = defs.writings.map((b) => b.id);
    w.shelf = { ...w.shelf, marks: table(books, 9), studied: books, copied: books, mended: books };
    w.topics = defs.topics.map((d) => d.id);
    const known = { read: [...read], people: table([...people], { met: 120, day: 98765 }), steps: table([...steps], 1), chose: table([...chose], 'somebody'), doing: null };
    // Whatever else a cultivator owns needs its half megabyte too.
    expect(JSON.stringify({ w, known }).length).toBeLessThan(1_500_000);
    expect(repairWorld(JSON.parse(JSON.stringify(w)), 1e9)).toEqual(w);
  });
  it('under names that it takes', () => {
    expect([...steps, ...read, ...chose, ...people].filter((n) => !NAME.test(n))).toEqual([]);
  });
  it.each(Object.entries(TABLES))('for all the %s of the places and of every house in every town', (table, [is, list]) => {
    const { places, houses } = rows(is, list), each = table === 'contests' ? 2 : 1;
    expect(houses.length).toBeGreaterThan(50);
    expect([...places, ...houses].map((k) => (each > 1 ? `${k}.now` : k)).filter((k) => !isKey(k))).toEqual([]);
    const need = (places.length + houses.length) * each + (table === 'beasts' ? spots.reduce((n, s) => n + s.people.length, 0) : 0);
    expect(need, `${table}: state.ts keeps ${WORLD_MOST}`).toBeLessThanOrEqual(WORLD_MOST);
  });
});
