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
import { loadDrafts, loadMore, mergeDrafts, placeOf } from '../spots/list';
import { SPOT_BY_ID } from '../spots/run';
import { DRAFTS } from '../tasks/drafts';
import { TASK_BY_ID, TASKS } from '../tasks/list';
import { nextDay, open, playEveryWay, reopen, setClock, state } from '../tasks/playing';
import type { Task } from '../tasks/types';
import { addDefs, defsOf } from '../works/defs';
import { approvedLiving, LIVING, livingWaits } from './list';
import { eventOn, EVENT_BY_ID, HEARSAY, isOn, onWords, RUMOUR_OF, rumourFor, saidId, saysNow, TELLERS, tells, withEvents } from './run';
import type { LivingEvent, Rumour } from './types';

const json = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
type Place = World['places'][number] & { realm: number; name?: string; access?: { is: string }; map?: { known: string } };
const { events: EVENTS, tellers } = LIVING;
/** One sentence for each place, and beside them what is true only now and then. */
const RUMOURS = LIVING.rumours.filter((r) => !r.id), HEARD = LIVING.rumours.filter((r) => r.id);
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
      const own = [...(e.people ?? []), ...(e.things ?? []), ...(e.put ?? []), ...(e.leaves ?? [])].map((x) => x.id);
      const there = [...spot.people, ...spot.things].map((x) => x.id);
      // An object that the place gains by a choice is a place to stand beside as well.
      const beside = new Set([...there, ...(spot.changed ?? []).map((x) => x.id)]);
      for (const x of [...(e.people ?? []), ...(e.things ?? []), ...(e.put ?? []), ...(e.leaves ?? [])]) if (!beside.has(x.by)) faults.push(`${e.id}.${x.id}: beside "${x.by}", which is not there (${[...beside].join(' ')})`);
      for (const x of own) if (beside.has(x)) faults.push(`${e.id}: "${x}" is there already`);
      if (new Set(own).size !== own.length) faults.push(`${e.id}: one id twice`);
      for (const l of e.says ?? []) {
        if (!spot.people.some((p) => p.id === l.who)) faults.push(`${e.id}: nobody there is "${l.who}"`);
        // A festival is some days long on the wall and much longer in walking days, so nobody has only one thing to say for all of it.
        if ('festival' in e.on && !l.hours) faults.push(`${e.id}: ${l.who} says it at all hours, through the whole festival`);
      }
      for (const a of e.asks ?? []) {
        const p = spot.people.find((x) => x.id === a.who);
        if (!p) faults.push(`${e.id}: nobody there is "${a.who}"`);
        else if (p.asks?.some((x) => x.id === a.id)) faults.push(`${e.id}: "${a.id}" can be asked of ${a.who} already`);
      }
      for (const o of e.leaves ?? []) if (!o.when.length) faults.push(`${e.id}.${o.id}: is there without anybody having done anything`);
      for (const o of [...(e.put ?? []), ...(e.leaves ?? [])]) if (!kit.has(o.model)) faults.push(`${e.id}.${o.id}: the kit has no "${o.model}"`);
      if ('every' in e.on && (e.on.every < 2 || e.on.day < 0 || e.on.day >= e.on.every)) faults.push(`${e.id}: never on, or always`);
      if (!e.people?.length && !e.says?.length && !e.things?.length && !e.put?.length) faults.push(`${e.id}: nothing happens`);
      for (const t of e.tasks ?? []) {
        if (placeOf(t.id) !== e.place) faults.push(`${t.id}: not at ${e.place}`);
        if (drafts.some((d) => d.tasks.some((x) => x.id === t.id))) faults.push(`${t.id}: the place has it already`);
        if (!t.again) faults.push(`${t.id}: whoever misses it misses it for ever`);
        if (![...(e.people ?? []), ...(e.things ?? [])].some((x) => x.offers?.includes(t.id))) faults.push(`${t.id}: nobody of that day offers it`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('none of it is there already in what the lands’ own writers laid over their places', async () => {
    const merged = mergeDrafts(drafts, await loadMore()), faults: string[] = [];
    const tasks = new Set(merged.flatMap((d) => d.tasks).map((t) => t.id)), by = new Map(merged.flatMap((d) => d.spots).map((x) => [x.id, x]));
    for (const e of EVENTS) {
      const spot = by.get(e.place)!;
      const there = new Set([...spot.people, ...spot.things, ...(spot.changed ?? [])].map((x) => x.id));
      for (const x of [...(e.people ?? []), ...(e.things ?? []), ...(e.put ?? []), ...(e.leaves ?? [])]) if (there.has(x.id)) faults.push(`${e.id}: "${x.id}" is there already`);
      for (const t of e.tasks ?? []) if (tasks.has(t.id)) faults.push(`${t.id}: the place has it already`);
      for (const a of e.asks ?? []) if (spot.people.find((p) => p.id === a.who)?.asks?.some((x) => x.id === a.id)) faults.push(`${e.id}: "${a.id}" can be asked already`);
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
      places: [...places.values()], words, looks: (loadKnown() as { looks: Set<string> }).looks, events: new Set([...EVENTS.map((e) => e.id), ...HEARD.map(saidId)]),
      tasks: new Map<string, Task>([...TASKS.filter((t) => !eventTasks.some((e) => e.id === t.id)), ...DRAFTS.filter((t) => !drafts.some((d) => d.land === t.land))].map((t) => [t.id, t])), errands,
    });
    const merged = drafts.map((d) => ({ ...d, spots: withEvents(d.spots, EVENTS, HEARD), tasks: [...d.tasks, ...eventTasks.filter((t) => d.spots.some((x) => x.id === placeOf(t.id)))] }));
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

  it('beside it there is what is true only now and then: of a place, a day, an activity and a topic that there are, and it is of use', () => {
    const tasks = new Map([...TASKS, ...DRAFTS, ...eventTasks].map((t) => [t.id, t]));
    for (const d of drafts) for (const t of d.tasks) tasks.set(t.id, t);
    const topics = new Set(json('docs/world-plan/improve/topics.json').map((t: { id: string }) => t.id));
    const faults: string[] = [], use = { map: 0, asks: 0, helps: 0 };
    if (new Set(HEARD.map(saidId)).size !== HEARD.length || HEARD.some((r) => RUMOURS.some((x) => saidId(x) === saidId(r)))) faults.push('two are kept under one name');
    for (const r of HEARD) {
      const me = saidId(r), p = places.get(r.of), town = r.of.includes(':town');
      const bad = (what: string) => faults.push(`${me}: ${what}`);
      if (!/^said\.[A-Za-z]+\.[a-z][A-Za-z0-9]{0,23}$/.test(me)) bad('no name for the save');
      if (!spots.has(r.of)) bad(`nobody has written ${r.of}`);
      if (p && r.realm < p.realm) bad(`wants realm ${p.realm}, not ${r.realm}`);
      const called = words[r.of]?.name.replaceAll("'", '’') ?? p?.name;
      if (called && called !== r.name) bad(`is called "${called}"`);
      if (!p && !town && !spots.get(r.of)?.id) bad('is nowhere');
      const secret = r.as || p?.map?.known === 'never' || p?.map?.known === 'rumoured' || p?.access?.is === 'hidden';
      if (secret && r.says.toLowerCase().includes(r.name.replace(/^The /, '').toLowerCase())) bad('gives the name away');
      const longest = r.says.replace(/\[(in [^\]]*|today|tomorrow)\]/g, 'in three days').replace(/\[[^\]]*\]/g, 'x'.repeat(45));
      if (longest.length > 260 || !/[.?!”]$/.test(r.says)) bad(`${longest.length} letters, or no end`);
      if (/[—"']| – /.test(JSON.stringify([r.says, r.opens?.ask ?? '', r.opens?.says ?? '']).slice(1, -1).replaceAll('","', ' ').slice(1, -1))) bad('a dash or a straight quote');
      const has = (id: string) => { if (!tasks.has(id)) bad(`there is no activity ${id}`); };
      for (const w of r.when ?? []) {
        if ('day' in w && !EVENTS.some((e) => e.id === w.day)) bad(`there is no day ${w.day}`);
        if ('opens' in w) { has(w.opens); if (!tasks.get(w.opens)?.when?.every) bad(`${w.opens} has no day of its own`); }
        if ('did' in w) has(w.did);
        if ('undone' in w) has(w.undone);
        if ('chose' in w) { has(w.chose); if (!tasks.get(w.chose)?.parts.some((x) => x.is === 'choose' && x.options.some((o) => o.id === w.as))) bad(`nobody can answer ${w.as}`); }
        if ('unknown' in w && !topics.has(w.unknown)) bad(`there is no topic ${w.unknown}`);
        if ('in' in w && (w.in[0] < 0 || w.in[1] < w.in[0] || w.in[1] > 5)) bad('too far off to be told today');
      }
      if (/\[(in [^\]]*|today|tomorrow)\]/.test(r.says) && !(r.when ?? []).some((w) => 'in' in w)) bad('says a day and waits for none');
      if (r.helps) { has(r.helps); use.helps++; }
      if (r.says.includes('[not ') && !tasks.get(r.helps ?? '')?.parts.some((x) => x.is === 'guess')) bad('there is no wrong answer to tell');
      if (r.opens) { use.asks++; if (!spots.get(r.of)?.people.some((x) => x.id === r.opens!.who)) bad(`nobody there is "${r.opens.who}"`); if (r.opens.ask.length > 42) bad('the question is too long'); }
      if (RUMOURS.some((x) => x.of === r.of)) use.map++;
      if (!r.helps && !r.opens && !r.when?.length) bad('is of no use');
    }
    expect(faults).toEqual([]);
    const lands = new Map<string, number>();
    for (const r of HEARD) lands.set(r.of.split(':')[0], (lands.get(r.of.split(':')[0]) ?? 0) + 1);
    expect(lands.size).toBe(16);
    expect(Math.min(...lands.values())).toBeGreaterThanOrEqual(8);
    expect(Math.min(use.map, use.asks, use.helps)).toBeGreaterThan(20);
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

describe('hearsay that is true only now and then', () => {
  const LEFT: LivingEvent = { ...goatDay({ every: 4, day: 0 }), asks: [{ who: 'keeper', id: 'goatWhy', ask: 'Why a goat?', says: 'It was here first.' }], leaves: [{ id: 'goatPost', model: 'stoneLantern', by: 'keeper', when: [{ did: `${YARD_ID}.rope` }] }] };
  const tale = (id: string, says: string, more?: Partial<Rumour>): Rumour => ({ ...said(YARD_ID), id, says, ...more });
  let undo: (() => void) | undefined;
  const tellNow = (all: Rumour[]) => { HEARSAY.clear(); for (const r of all) HEARSAY.set(saidId(r), r); };
  beforeEach(() => { for (const t of [...YARD_TASKS, ...TASKS, ...DRAFTS, ...drafts.flatMap((d) => d.tasks)]) if (!TASK_BY_ID.has(t.id)) TASK_BY_ID.set(t.id, t); open('redDust'); });
  afterEach(() => { undo?.(); undo = undefined; TASK_BY_ID.clear(); for (const t of TASKS) TASK_BY_ID.set(t.id, t); SPOT_BY_ID.delete(YARD_ID); EVENT_BY_ID.clear(); RUMOUR_OF.clear(); HEARSAY.clear(); });

  it('every sentence that waits for a day or for the weather is told on some days and not on others, whole and with nothing left in brackets', async () => {
    const layer = (await loadMore()).flatMap((m) => m.more), written = new Set(layer.map((m) => m.id));
    undo = addDefs(defsOf(layer));
    for (const e of EVENTS) EVENT_BY_ID.set(e.id, e);
    const s = state(), faults: string[] = [];
    // Two years: every season, and every stop of what moves.
    const days = Array.from({ length: 120 }, (_, d) => ({ ...s, time: { ...s.time, worldSec: d * WALK_DAY_SEC } }) as GameState);
    for (const r of HEARD) {
      const w = (r.when ?? []).filter((x) => 'sky' in x || 'turns' in x || 'season' in x || 'day' in x || 'opens' in x || 'stands' in x || 'unknown' in x || 'undone' in x);
      const own = w.length === (r.when ?? []).length;
      const told = days.map((x) => saysNow(x, { ...r, when: w }));
      const festival = w.some((x) => 'day' in x && 'festival' in EVENT_BY_ID.get(x.day)!.on);
      // What can be learned at a place is written with its second layer. Until that place has one, nobody tells of it.
      const waits = w.some((x) => ('unknown' in x && !written.has(placeOf(x.unknown))) || ('stands' in x && !written.has(x.stands)));
      if (own && !festival && !waits && !told.some((x) => x !== null)) faults.push(`${saidId(r)}: is never true`);
      if (w.some((x) => 'day' in x || 'opens' in x || 'turns' in x) && told.every((x) => x !== null)) faults.push(`${saidId(r)}: is always true`);
      for (const x of new Set(told)) if (x !== null && (/[[\]]|undefined| {2}|\.\./.test(x) || x.length > 260)) faults.push(`${saidId(r)}: "${x}"`);
    }
    expect(faults).toEqual([]);
  });

  it('says on which day, and holds its tongue when it is over', () => {
    lay([goatDay({ every: 5, day: (today() + 2) % 5 })]);
    const r = tale('goat', 'It is goat day [in two days].', { when: [{ day: 'goatDay', in: [0, 2] }] });
    const heard = [0, 1, 2, 3].map((i) => { if (i) nextDay(); return saysNow(state(), r); });
    expect(heard).toEqual(['It is goat day in two days.', 'It is goat day tomorrow.', 'It is goat day today.', null]);
  });

  it('tells nothing twice before everything has been told once', () => {
    lay([], [said('redDust:inventedA')]);
    tellNow([tale('one', 'One.', { of: 'redDust:inventedA' }), tale('two', 'Two.', { of: 'redDust:inventedB' }), tale('hard', 'Hard.', { of: 'redDust:inventedB', realm: 6 }), tale('never', 'Never.', { of: 'redDust:inventedB', when: [{ did: `${YARD_ID}.rope` }] })]);
    const inn = SPOT_BY_ID.get(YARD_ID)!; inn.people[0].serves = ['bed'];
    const told: string[] = [];
    for (let i = 0; i < 6; i++) { if (i) nextDay(); told.push(answer('keeper', 'hear').page!.text.find((x) => /^“(One|Two|Hard|Never|Somebody)/.test(x))!); }
    expect(new Set(told.slice(0, 3)).size).toBe(3);
    expect(new Set(told.slice(3)).size).toBe(3);
    expect(told.join()).not.toMatch(/Hard|Never/);
    expect(rumourFor(state(), 'nobody', 'redDust')).not.toBeNull();
    expect(state().known.steps['said.redDust.one']).toBe(2);
  });

  it('opens a question at the place for whoever has heard it, and for nobody else', () => {
    const r = tale('rope', 'He knows about ropes.', { opens: { who: 'keeper', ask: 'What about ropes?', says: 'They are long.' } });
    tellNow([r]);
    SPOT_BY_ID.set(YARD_ID, withEvents([structuredClone(YARD)], [], [r])[0]);
    expect(labels(speak('keeper'))).not.toContain('What about ropes?');
    const s = state();
    s.known.steps[saidId(r)] = 1;
    reopen(s);
    expect(eventOn(state(), saidId(r))).toBe(true);
    expect(labels(speak('keeper'))).toContain('What about ropes?');
  });

  it('something of a day may wait for the work of that day as well', () => {
    const more = { ...goatDay({ every: 4, day: today() % 4 }).things![0], id: 'secondGoat', after: [{ did: `${YARD_ID}.rope` }] };
    lay([{ ...goatDay({ every: 4, day: today() % 4 }), things: [more] }]);
    expect(JSON.stringify(now().things)).not.toContain('secondGoat');
    const s = state();
    s.known.steps[`${YARD_ID}.rope`] = 1;
    reopen(s);
    expect(JSON.stringify(now().things)).toContain('secondGoat');
    nextDay();
    expect(JSON.stringify(now().things)).not.toContain('secondGoat');
  });

  it('a day leaves something behind for whoever did its work, and its questions go with it', () => {
    lay([{ ...LEFT, on: { every: 4, day: today() % 4 } }]);
    expect(labels(speak('keeper'))).toContain('Why a goat?');
    expect(JSON.stringify(now().there)).not.toContain('goatPost');
    const s = state();
    s.known.steps[`${YARD_ID}.rope`] = 1;
    s.known.steps[`${YARD_ID}.rope.done`] = 1;
    reopen(s);
    nextDay();
    expect(labels(speak('keeper'))).not.toContain('Why a goat?');
    expect(JSON.stringify(now().there)).toContain('goatPost');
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
