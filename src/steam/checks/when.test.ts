// Hours, seasons, weather and days that have to meet: a contest while whoever holds it is there, a ride that goes while somebody
// stands by it, one mark after another within the hours that a task has. What waits for them alone is reach.test.ts.
import { describe, expect, it } from 'vitest';
import { LIVING } from '../living/list';
import { saidId } from '../living/run';
import type { Ask, Spot, SpotPerson, Work } from '../spots/types';
import { inHours } from '../tasks/run';
import type { Hours } from '../tasks/types';
import { landOf } from '../spots/run';
import { Reach, type Entry } from './reach';
import { base, byLand, defs, GROUPS, rooms, spots, taskBy, tasks } from './world';

const reach = new Reach({ spots, tasks: taskBy, given: new Set(base.map((t) => t.id)), defs, rooms, events: LIVING.events, hearsay: new Set(LIVING.rumours.map(saidId)) });
const HOURS = Array.from({ length: 48 }, (_, i) => i / 2);

interface Holder { spot: Spot; who?: SpotPerson; at: string; w: Work }
const holders: Holder[] = spots.flatMap((spot) => [
  ...spot.people.flatMap((who) => (who.works ?? []).map((w) => ({ spot, who, at: `${spot.id}.${who.id}`, w }))),
  ...spot.things.flatMap((x) => (x.works ?? []).map((w) => ({ spot, at: `${spot.id}.${x.id}`, w }))),
]);
/** Whether there is a day and an hour for it, with these besides. */
const meets = (h: Holder, more: Partial<Entry>, asks: Ask[] = []): boolean => { const e: Entry = { at: h.at, when: [], spot: h.spot, who: h.who, ...more }; return reach.together(e, [...(h.who?.seen ?? []), ...(h.w.when ?? []), ...asks]); };

describe('an hour of the day', () => {
  it('may run over midnight, begins when it says and is over when it says', () => {
    const night: Hours = [20, 5];
    expect([19.5, 20, 23.5, 0, 4.5, 5, 12].map((h) => inHours(h, night))).toEqual([false, true, true, true, true, false, false]);
    expect([5.5, 6, 17.5, 18].map((h) => inHours(h, [6, 18]))).toEqual([false, true, true, false]);
    expect([0, 12, 23.5].map((h) => inHours(h, [0, 24]))).toEqual([true, true, true]);
  });
  const hours: [string, Hours][] = [];
  const walk = (at: string, x: unknown): void => {
    if (Array.isArray(x)) x.forEach((y) => { walk(at, y); });
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { const id = 'id' in x && typeof x.id === 'string' && x.id.includes(':') ? x.id : at; if (k === 'hours' && Array.isArray(v)) hours.push([id, v as Hours]); else walk(id, v); }
  };
  walk('houses', [spots, tasks, defs, rooms, LIVING.events]);
  const none = byLand(hours.filter(([, h]) => !HOURS.some((x) => inHours(x, h)) || h.some((x) => !(x >= 0 && x <= 24))).map(([id, h]) => `${id}: from ${h[0]} to ${h[1]} is never`));
  it('is written nowhere so that it never comes', () => {
    expect(hours.length).toBeGreaterThan(200);
    expect([...none.values()].flat()).toEqual([]);
  });
});

describe('what is held on its own day is held while somebody is there for it', () => {
  const never = holders.flatMap((h) => {
    if (h.w.is !== 'contest') return [];
    const id = h.w.contest, d = defs.contests.find((x) => x.id === id);
    if (!d) return [`${h.at}: holds "${id}", which is none`];
    const ok = 'event' in d.on ? meets(h, {}, [{ event: d.on.event }]) : meets(h, { every: { days: d.on.every, on: d.on.day } });
    return ok ? [] : [`${h.at}: is not there on a day of ${d.id} (${JSON.stringify(d.on)})`];
  });
  it.each(GROUPS)('%s', (land) => { expect(byLand(never).get(land)).toEqual([]); });
});

describe('a ride goes while somebody stands by it, to every stop', () => {
  const never = holders.flatMap((h) => {
    if (h.w.is !== 'ride') return [];
    const id = h.w.line, d = defs.rides.find((x) => x.id === id);
    if (!d) return [`${h.at}: drives "${id}", which is none`];
    const more = { ...(d.hours && { hours: [d.hours] }), ...(d.sky && { sky: d.sky }) };
    return d.stops.filter((x) => !meets(h, more, x.when)).map((x) => `${h.at}: ${d.id} never goes to ${x.place} (${JSON.stringify([d.hours, d.sky, x.when])})`);
  });
  it.each(GROUPS)('%s', (land) => { expect(byLand(never).get(land)).toEqual([]); });
});

describe('the marks of a task can be reached one after another', () => {
  // A part against the clock is over in seconds, and nobody waits in it for another hour of the day; nor in one whose task has hours itself.
  const never = tasks.flatMap((t) => t.parts.flatMap((p, i) => {
    if (p.is !== 'marks') return [];
    const own = p.marks.flatMap((m) => (m.hours ? [m.hours] : []));
    if (p.within !== undefined || t.course) return HOURS.some((h) => own.every((x) => inHours(h, x))) ? [] : [`${t.id}: part ${i + 1} is against the clock, and its marks have hours that never meet`];
    return own.every((x) => HOURS.some((h) => inHours(h, x))) ? [] : [`${t.id}: part ${i + 1} has a mark whose hour never comes`];
  }));
  it.each(GROUPS)('%s', (land) => { expect(byLand(never).get(land)).toEqual([]); });
});

describe('the check itself', () => {
  it('sees a contest whose holder comes on other days, and a ride in weather that the land has not', () => {
    const spot = spots.find((x) => landOf(x) === 'redDust')!, who = { ...spot.people[0], hours: [6, 10] as Hours, comes: undefined, seen: undefined };
    const h: Holder = { spot, who, at: 'x', w: { is: 'ride', line: 'x' } as Work };
    expect(meets(h, { hours: [[8, 12]] })).toBe(true);
    expect(meets(h, { hours: [[12, 20]] })).toBe(false);
    expect(meets(h, { sky: ['dust'] })).toBe(true);
    expect(meets(h, { sky: ['snow'] })).toBe(false);
  });
});
