// The days, the hearsay and the map (living/types.ts), twice: the drafts as they are written, all of them, whether or not they
// have a yes; and what the engine does with days and hearsay, by an invented place (spots/invented.ts).
//
//   npm test -- src/steam/living/living.test.ts --maxWorkers=1
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error a plain script, run by hand as `node scripts/check-world.mjs`
import { loadKnown, morePlaces } from '../../../scripts/check-world.mjs';
import { FESTIVALS } from '../../data/festivals';
import { WALK_DAY_SEC } from '../../data/time';
import { SAVE_VERSION, type GameState } from '../../engine/state';
import type { PlaceNow } from '../doorSpot';
import { SIGNS, type PlaceOnMap } from '../doorPlace';
import * as steam from '../engine';
import * as lamp from '../lore/lamp';
import * as orders from '../lore/orders';
import type { Came, Near } from '../page';
import { check, type World } from '../spots/faults';
import { YARD, YARD_ID, YARD_TASKS } from '../spots/invented';
import { loadDrafts, placeOf } from '../spots/list';
import { SPOT_BY_ID } from '../spots/run';
import { DRAFTS } from '../tasks/drafts';
import { TASK_BY_ID, TASKS } from '../tasks/list';
import { nextDay, open, playEveryWay, reopen, setClock, state } from '../tasks/playing';
import type { Task } from '../tasks/types';
import { approvedLiving, LIVING, livingWaits } from './list';
import { EVENT_BY_ID, isOn, onWords, RUMOUR_OF, TELLERS, tells, withEvents } from './run';
import type { LivingEvent, Rumour } from './types';

const json = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
type Place = World['places'][number] & { realm: number; access?: { is: string }; map?: { known: string } };
const { events: EVENTS, rumours: RUMOURS, tellers } = LIVING;
const eventTasks = EVENTS.flatMap((e) => e.tasks ?? []);
const drafts = await loadDrafts();
const spots = new Map(drafts.flatMap((d) => d.spots).map((x) => [x.id, x]));
const places = new Map<string, Place>([...json('shared/world/places.json').places, ...morePlaces()].map((p: Place) => [p.id, p]));
const words = json('shared/world/places-words.json').words as Record<string, { name: string }>;

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
afterEach(() => { vi.useRealTimers(); });

describe('the days as they are written', () => {
  it('each is one of a kind, at a place that is written, by whom and what is there', () => {
    const kit = new Set((json('art/models/steam/kit/kit.json').variants as { name: string }[]).map((v) => v.name));
    const faults: string[] = [];
    if (new Set(EVENTS.map((e) => e.id)).size !== EVENTS.length) faults.push('two days have one id');
    for (const e of EVENTS) {
      const spot = spots.get(e.place);
      if (!spot) { faults.push(`${e.id}: nobody has written ${e.place}`); continue; }
      const own = [...(e.people ?? []), ...(e.things ?? []), ...(e.put ?? [])].map((x) => x.id);
      const there = [...spot.people, ...spot.things].map((x) => x.id);
      // An object that the place gains by a choice is a place to stand beside as well.
      const beside = new Set([...there, ...(spot.changed ?? []).map((x) => x.id)]);
      for (const x of [...(e.people ?? []), ...(e.things ?? []), ...(e.put ?? [])]) if (!beside.has(x.by)) faults.push(`${e.id}.${x.id}: beside "${x.by}", which is not there (${[...beside].join(' ')})`);
      for (const x of own) if (beside.has(x)) faults.push(`${e.id}: "${x}" is there already`);
      if (new Set(own).size !== own.length) faults.push(`${e.id}: one id twice`);
      for (const l of e.says ?? []) {
        if (!spot.people.some((p) => p.id === l.who)) faults.push(`${e.id}: nobody there is "${l.who}"`);
        // A festival is some days long on the wall and much longer in walking days, so nobody has only one thing to say for all of it.
        if ('festival' in e.on && !l.hours) faults.push(`${e.id}: ${l.who} says it at all hours, through the whole festival`);
      }
      for (const o of e.put ?? []) if (!kit.has(o.model)) faults.push(`${e.id}.${o.id}: the kit has no "${o.model}"`);
      if ('every' in e.on && (e.on.every < 2 || e.on.day < 0 || e.on.day >= e.on.every)) faults.push(`${e.id}: never on, or always`);
      if (!e.people?.length && !e.says?.length && !e.things?.length && !e.put?.length) faults.push(`${e.id}: nothing happens`);
      for (const t of e.tasks ?? []) {
        if (placeOf(t.id) !== e.place) faults.push(`${t.id}: not at ${e.place}`);
        if (!t.again) faults.push(`${t.id}: whoever misses it misses it for ever`);
        if (![...(e.people ?? []), ...(e.things ?? [])].some((x) => x.offers?.includes(t.id))) faults.push(`${t.id}: nobody of that day offers it`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('every one of them comes, and comes again', () => {
    for (const e of EVENTS) {
      const { on } = e;
      if ('festival' in on) { expect(FESTIVALS.some((f) => f.id === on.festival), e.id).toBe(true); continue; }
      const day = (d: number) => ({ time: { worldSec: d * WALK_DAY_SEC } }) as GameState;
      expect(onWords(on), e.id).toMatch(/^(every (other|[a-z]+th|third) day|every \d+ days|one day)( in (spring|summer|autumn|winter))?$/);
      expect(Array.from({ length: 240 }, (_, d) => d).filter((d) => isOn(day(d), on)).length, e.id).toBeGreaterThan(1);
    }
  });

  it('there is a handful in every land, and none of the nine festivals is forgotten', () => {
    const lands = new Map<string, number>();
    for (const e of EVENTS) lands.set(e.place.split(':')[0], (lands.get(e.place.split(':')[0]) ?? 0) + 1);
    expect(lands.size).toBe(16);
    expect(Math.max(...lands.values())).toBeLessThanOrEqual(5);
    expect(new Set(EVENTS.flatMap((e) => ('festival' in e.on ? [e.on.festival] : [])))).toEqual(new Set(FESTIVALS.map((f) => f.id)));
  });

  it('no place gains a fault by them', async () => {
    const errands = new Set([...JSON.stringify([lamp, orders]).matchAll(/"id":"((?:lamp|order)\.[\w.]+)"/g)].map((m) => m[1]));
    const world = (): World => ({
      places: [...places.values()], words, looks: (loadKnown() as { looks: Set<string> }).looks, events: new Set(EVENTS.map((e) => e.id)),
      tasks: new Map<string, Task>([...TASKS, ...DRAFTS.filter((t) => !drafts.some((d) => d.land === t.land))].map((t) => [t.id, t])), errands,
    });
    const merged = drafts.map((d) => ({ ...d, spots: withEvents(d.spots, EVENTS), tasks: [...d.tasks, ...eventTasks.filter((t) => d.spots.some((x) => x.id === placeOf(t.id)))] }));
    const was = check(drafts, world()), is = check(merged, world());
    // What a land has wrong without them is lands.test.ts's to say, and its writer's to mend.
    const more = [...is].flatMap(([land, told]) => told.faults.filter((f) => !was.get(land)?.faults.includes(f)).map((f) => `${land}: ${f}`));
    expect(more).toEqual([]);
  });

  describe('what can be done on them', () => {
    beforeEach(() => { for (const t of eventTasks) TASK_BY_ID.set(t.id, t); });
    afterEach(() => { for (const t of eventTasks) TASK_BY_ID.delete(t.id); });
    it.each(eventTasks.map((t) => [t.id, t] as const))('%s, from start to end', (_, t) => { playEveryWay(t); }, 30_000);
  });
});

describe('the hearsay as it is written', () => {
  it('is one true sentence for each place, by its right name or by none', () => {
    const faults: string[] = [];
    if (new Set(RUMOURS.map((r) => r.of)).size !== RUMOURS.length) faults.push('a place is spoken of twice');
    for (const r of RUMOURS) {
      const p = places.get(r.of);
      if (!p || !spots.has(r.of)) { faults.push(`${r.of}: no such place`); continue; }
      const known = p.map?.known;
      if (known === 'never') faults.push(`${r.of}: nobody knows of it`);
      if (words[r.of].name.replaceAll("'", '’') !== r.name) faults.push(`${r.of}: is called "${words[r.of].name}"`);
      if (r.realm !== p.realm) faults.push(`${r.of}: wants realm ${p.realm}, not ${r.realm}`);
      // The plan (docs/world-plan/overview.md): what is rumoured is a wide circle and no point, and nobody has the name of what is
      // hidden. A place in the open that they have yet to find may be told of by its name, or as somebody saw it from the road.
      if ((known === 'rumoured' || p.access?.is === 'hidden') && !r.as) faults.push(`${r.of} (${known}, ${p.access?.is}): nobody has the name of it`);
      if ((known === 'heard' || known === 'common') && r.as) faults.push(`${r.of} (${known}): has a name that everybody knows`);
      // The name of a place that is only guessed at is given away by neither.
      if (r.as && [r.as, r.says].some((t) => t.toLowerCase().includes(r.name.replace(/^The /, '').toLowerCase()))) faults.push(`${r.of}: gives the name away`);
      for (const t of [r.says, r.as ?? '']) if (/[—"']| – /.test(t)) faults.push(`${r.of}: a dash or a straight quote`);
      if (r.says.length > 260 || !/[.?!”]$/.test(r.says)) faults.push(`${r.of}: too long, or no end`);
      if ((r.as ?? r.name).length > 40) faults.push(`${r.of}: the name is too long for the map`);
    }
    expect(faults).toEqual([]);
  });

  it('is told by people who are there, in every land', () => {
    const wrong = tellers.filter((t) => !spots.get(placeOf(t))?.people.some((p) => p.id === t.slice(t.lastIndexOf('.') + 1)));
    expect(wrong).toEqual([]);
    for (const t of tellers) TELLERS.add(t);
    const silent = [...new Set(RUMOURS.map((r) => r.of.split(':')[0]))].filter((land) => [...spots.values()].filter((x) => x.id.startsWith(`${land}:`)).flatMap((x) => x.people.filter((p) => tells(x, p))).length < 3);
    TELLERS.clear();
    expect(silent).toEqual([]);
  });
});

describe('what may ship', () => {
  const [e, r] = [EVENTS[0], RUMOURS[0]];
  it('is nothing without a yes, and nothing about a place that has none', () => {
    expect(approvedLiving(LIVING, [], [], [])).toEqual({ events: [], rumours: [], tellers: [] });
    expect(approvedLiving(LIVING, [], [e.id], [r.of.split(':')[0]])).toEqual({ events: [], rumours: [], tellers: [] });
    expect(approvedLiving(LIVING, [e.place], [e.id], []).events).toEqual([e]);
    expect(approvedLiving(LIVING, [r.of], [], [r.of.split(':')[0]]).rumours).toEqual([r]);
    expect(livingWaits(LIVING, [], [e.id, 'noSuchDay'])).toEqual([`the day "${e.id}" waits for a yes to ${e.place}`, 'the day "noSuchDay" is approved, and nobody has written it']);
  });
});

// ---- The engine

const id = (what: string, hour = 12) => `${YARD_ID}.${what}@${hour}`;
const speak = (what: string, hour?: number) => JSON.parse(steam.speak('spot', id(what, hour))) as Came;
const answer = (what: string, button: string) => JSON.parse(steam.answer('spot', id(what), button)) as Came;
const now = () => (JSON.parse(steam.changed('redDust', 12)) as { places: PlaceNow[] }).places.find((p) => p.id === YARD_ID)!;
const map = () => (JSON.parse(steam.mapWords()) as { places: PlaceOnMap[] }).places;
const on = (place: string) => map().find((p) => p.id === place);
const reach = (place: string) => JSON.parse(steam.reach('spot', place) || 'null') as Came | null;
const card = (place: string, button?: string) => JSON.parse(button ? steam.answer('place', place, button) : steam.speak('place', place)) as Came;
const today = () => Math.floor(state().time.worldSec / WALK_DAY_SEC);
const labels = (c: Came) => (c.page?.buttons ?? []).map((b) => b.label);
const ASK = 'Ask what they hear on the road';

function lay(events: LivingEvent[], rumours: Rumour[] = []): void {
  for (const e of events) EVENT_BY_ID.set(e.id, e);
  for (const r of rumours) RUMOUR_OF.set(r.of, r);
  SPOT_BY_ID.set(YARD_ID, withEvents([structuredClone(YARD)], events)[0]);
}
const goatDay = (on: LivingEvent['on']): LivingEvent => ({
  id: 'goatDay', place: YARD_ID, name: 'Goat day', on,
  people: [{ id: 'judge', by: 'keeper', name: 'The judge', who: 'He judges goats.', look: 'oldMan', lines: [{ says: 'Too thin.' }, { says: 'Thinner.', when: [{ met: 'judge', days: 1 }] }] }],
  says: [{ who: 'keeper', says: 'Today it is about the goat.' }],
  put: [{ id: 'goatFlag', model: 'bannerRed', by: 'keeper' }],
  things: [{ id: 'scales', by: 'keeper', name: 'The goat scales', use: 'Look at the scales', text: [{ says: ['They are set for a cat.'] }] }],
});
const said = (of: string, realm = 0, as?: string): Rumour => ({ of, name: `Name of ${of.split(':')[1]}`, realm, says: `Somebody said something of ${of}.`, ...(as && { as }) });

describe('a day at a place', () => {
  beforeEach(() => { for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t); open('redDust'); });
  afterEach(() => { for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id); SPOT_BY_ID.delete(YARD_ID); EVENT_BY_ID.clear(); RUMOUR_OF.clear(); });

  it('brings its people, its things and other words, and takes them away again', () => {
    lay([goatDay({ every: 3, day: (today() + 1) % 3 })]);
    const there = () => { const { people, things, there: put } = now(); return JSON.stringify([people, things, put]); };
    expect(there()).not.toMatch(/judge|scales|goatFlag/);
    expect(now().gone).toContain('goatFlag');
    expect(speak('keeper').page!.text).toEqual(['“Mind the rope.”']);
    expect(speak('judge').page).toBeNull();
    nextDay();
    expect(there()).toMatch(/judge/);
    expect(there()).toMatch(/scales/);
    expect(there()).toMatch(/goatFlag/);
    expect(speak('keeper').page!.text).toEqual(['“Today it is about the goat.”']);
    expect(speak('judge').page!.text).toEqual(['“Too thin.”']);
    nextDay();
    expect(there()).not.toMatch(/judge|scales|goatFlag/);
    nextDay(2);
    expect(speak('judge').page!.text).toEqual(['“Thinner.”']); // it came round, and he knows them
  });

  it('follows the wall for a festival', () => {
    lay([goatDay({ festival: 'midAutumn' })]);
    expect(JSON.stringify(now())).not.toContain('judge');
    vi.setSystemTime(Date.UTC(2026, 8, 25, 12));
    reopen(state());
    expect(JSON.stringify(now())).toContain('judge');
  });

  it('is said once to whoever walks in, and stands on the card of the place', () => {
    lay([goatDay({ every: 3, day: today() % 3 })]);
    expect(reach(YARD_ID)!.toast).toBe('Today here: goat day.');
    expect(reach(YARD_ID)).toBeNull();
    expect(on(YARD_ID)!.days).toEqual(['Goat day: every third day. It is today.']);
    nextDay();
    expect(reach(YARD_ID)).toBeNull();
    expect(on(YARD_ID)!.days).toEqual(['Goat day: every third day. The next is in 2 days.']);
  });
});

describe('hearsay', () => {
  // The invented keeper pours tea and would tell it over the tea, so here he keeps an inn.
  const A = 'redDust:inventedA', B = 'redDust:inventedB', FAR = 'thousandIsles:inventedFar';
  const inn = () => { const x = SPOT_BY_ID.get(YARD_ID)!; x.people[0].serves = ['bed']; };
  beforeEach(() => { for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t); open('redDust'); });
  afterEach(() => { for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id); SPOT_BY_ID.delete(YARD_ID); EVENT_BY_ID.clear(); RUMOUR_OF.clear(); });

  it('is nobody’s to tell while nothing is written', () => {
    lay([]); inn();
    expect(labels(speak('keeper'))).not.toContain(ASK);
    expect(map().map((p) => [p.id, p.depth])).toEqual([[YARD_ID, 'known']]); // having spoken with somebody there is having been there
  });

  it('comes once a day from each, and is on the map from then on', () => {
    lay([], [said(A), said(B), said(YARD_ID), said(FAR)]); inn();
    expect(labels(speak('keeper'))).toContain(ASK);
    const first = answer('keeper', 'hear');
    const heard = () => map().filter((p) => p.depth === 'heard');
    const one = heard();
    expect(one).toHaveLength(1);
    expect(first.page!.text).toContain(`“${one[0].says}”`);
    expect(one[0]).toMatchObject({ depth: 'heard', days: [], sign: '' });
    expect([A, B]).toContain(one[0].id);
    expect(speak('keeper').page!.buttons.find((b) => b.label === ASK)).toMatchObject({ can: false });
    answer('keeper', 'hear');
    expect(heard()).toHaveLength(1);
    nextDay();
    answer('keeper', 'hear'); // the other one: what they have not heard yet comes first
    expect(heard().map((p) => p.id).sort()).toEqual([A, B]);
    nextDay();
    answer('keeper', 'hear'); // never of his own yard, nor of a land a sea away
    expect(heard()).toHaveLength(2);
  });

  it('is told over the tea in a town, once a day', () => {
    lay([], [said(A), said(B)]);
    const tea = (b?: string) => JSON.parse(b ? steam.answer('towns', 'redDust|teaMaster|1', b) : steam.speak('towns', 'redDust|teaMaster|1')) as Came;
    expect(labels(tea())).toContain(ASK);
    const told = tea('hear');
    expect(map()).toHaveLength(1);
    expect(JSON.stringify(told.page)).toContain(map()[0].says);
    tea('hear');
    expect(map()).toHaveLength(1);
    RUMOUR_OF.clear();
    nextDay();
    expect(labels(tea())).not.toContain(ASK); // nothing written, nothing asked
  });

  it('speaks first of where they have not been, and never of what is beyond them', () => {
    lay([], [said(A), said(B), said('redDust:inventedHard', 6)]); inn();
    const s = state();
    s.known.people[`${A}.somebody.met`] = { met: 1, day: 1 };
    reopen(s);
    expect(on(A)!.depth).toBe('known');
    answer('keeper', 'hear');
    expect(on(B)!.depth).toBe('heard');
    expect(on('redDust:inventedHard')).toBeUndefined();
  });

  it('a guess keeps the name to itself until they stand there', () => {
    lay([], [said(YARD_ID, 0, 'Somewhere with a goat')]);
    const s = state();
    s.known.steps[`map.${YARD_ID}`] = 1;
    reopen(s);
    expect(on(YARD_ID)).toMatchObject({ depth: 'guessed', name: 'Somewhere with a goat' });
    expect(JSON.stringify(on(YARD_ID))).not.toContain('Name of');
    expect(card(YARD_ID).page).toMatchObject({ title: 'Somewhere with a goat', sub: 'Nobody could say quite where.' });
    expect(reach(YARD_ID)!.toast).toBe('So this is what they meant: Name of inventedYard.');
    expect(on(YARD_ID)).toMatchObject({ depth: 'known', name: 'Name of inventedYard' });
    expect(reach(YARD_ID)).toBeNull();
  });
});

describe('their own signs on the map', () => {
  beforeEach(() => { open('redDust'); lay([]); reach(YARD_ID); });
  afterEach(() => { SPOT_BY_ID.delete(YARD_ID); });

  it('are put, changed and rubbed out, and the save keeps its shape', () => {
    expect(card(YARD_ID).page!.buttons.map((b) => b.label)).toEqual(['Put a sign on it']);
    expect(labels(card(YARD_ID, 'write'))).toEqual([...SIGNS.slice(1), 'Back']);
    card(YARD_ID, 'sign:1');
    expect(on(YARD_ID)!.sign).toBe('Come back here');
    card(YARD_ID, 'sign:4');
    const s = state();
    expect(s.version).toBe(SAVE_VERSION);
    expect(SAVE_VERSION).toBe(172);
    reopen(s);
    expect(on(YARD_ID)!.sign).toBe('Something is hidden here');
    expect(labels(card(YARD_ID, 'write'))).toEqual([...SIGNS.slice(1, 4), ...SIGNS.slice(5), 'Rub it out', 'Back']);
    card(YARD_ID, 'sign:0');
    expect(on(YARD_ID)!.sign).toBe('');
    card(YARD_ID, 'sign:9');
    expect(on(YARD_ID)!.sign).toBe('');
  });

  it('cannot be put on a place that is not on their map', () => {
    expect(card('redDust:inventedA').page).toBeNull();
    expect(card('redDust:inventedA', 'sign:1').page).toBeNull();
    expect((JSON.parse(steam.beside('place', 'redDust:inventedA')) as Near).key).toBe(false);
  });
});
